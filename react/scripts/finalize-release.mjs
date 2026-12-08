import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,appendFile} from 'node:fs/promises';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {validateArchive,validateVersion} from './check-stage-candidate.mjs';

export const repository='hubertmichel/nexora-glass-ui';
const packageName='nexora-glass-ui';
const registry='https://registry.npmjs.org';
const workflowPath='.github/workflows/publish-npm.yml';
const shaPattern=/^[0-9a-f]{40}$/;
const hashPattern=/^[0-9a-f]{64}$/;
export function validateId(id) {
  assert.match(String(id),/^[1-9][0-9]{0,15}$/,'Expected a numeric GitHub ID');
  assert.ok(Number.isSafeInteger(Number(id)),'GitHub ID exceeds safe integer range');
  return String(id);
}
export function validateSource(run,jobs,runId) {
  assert.equal(String(run.id),validateId(runId));
  assert.equal(run.repository?.full_name,repository,'Wrong repository');
  assert.equal(run.head_repository?.full_name,repository,'Wrong head repository');
  assert.equal(run.path,workflowPath,'Wrong workflow');
  assert.equal(run.event,'workflow_dispatch','Expected a manual staging run');
  assert.equal(run.head_branch,'main','Staging must originate on main');
  assert.equal(run.status,'completed');
  assert.equal(run.conclusion,'success','Staging run did not succeed');
  assert.match(run.head_sha,shaPattern);
  for (const name of ['verify','verify-transfer','stage']) {
    const matches=jobs.filter(job=>job.name===name);
    assert.equal(matches.length,1,'Missing or ambiguous job: '+name);
    assert.equal(matches[0].status,'completed');
    assert.equal(matches[0].conclusion,'success','Job did not succeed: '+name);
  }
  return run.head_sha;
}
export function selectArtifact(artifacts,run,requestedId='') {
  const pattern=new RegExp('^nexora-verified-release-'+validateId(run.id)+'-[1-9][0-9]*$');
  const matches=artifacts.filter(a=>pattern.test(a.name)&&a.expired===false
    &&String(a.workflow_run?.id)===String(run.id)
    &&a.workflow_run?.head_sha===run.head_sha
    &&a.workflow_run?.head_branch==='main');
  const selected=requestedId ? matches.filter(a=>String(a.id)===validateId(requestedId)) : matches;
  assert.equal(selected.length,1,'Expected exactly one verified archive; if multiple attempts exist, supply the artifact ID from the successful staging run');
  return validateId(selected[0].id);
}
export function verifyPublishedMetadata(metadata,version) {
  validateVersion(version);
  assert.equal(metadata.name,packageName);
  assert.equal(metadata['dist-tags']?.latest,version,'Requested version is not the public latest; approve the correct staged package first');
  const published=metadata.versions?.[version];
  assert.ok(published,'Version is not publicly available');
  assert.equal(published.name,packageName);
  assert.equal(published.version,version);
  assert.equal(published.license,'MIT');
  assert.equal(published.repository?.url,'git+https://github.com/'+repository+'.git');
  const tarball=registry+'/'+packageName+'/-/'+packageName+'-'+version+'.tgz';
  assert.equal(published.dist?.tarball,tarball,'Unexpected tarball URL');
  assert.match(published.dist.integrity,/^sha512-[A-Za-z0-9+/]+={0,2}$/,'Missing SHA-512 registry integrity');
  return published.dist;
}
export function verifyPublishedBytes(dist,bytes,expected) {
  assert.match(expected,hashPattern);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),expected,'Public tarball differs from the tested archive');
  assert.equal('sha512-'+createHash('sha512').update(bytes).digest('base64'),dist.integrity,'Registry integrity mismatch');
  if(dist.shasum!==undefined)assert.equal(createHash('sha1').update(bytes).digest('hex'),dist.shasum,'Registry shasum mismatch');
}
async function registryMetadata(version,fetcher=fetch) {
  const response=await fetcher(registry+'/'+packageName,{signal:AbortSignal.timeout(20000),headers:{accept:'application/json','cache-control':'no-cache'},redirect:'error'});
  assert.ok(response.ok,'Registry metadata unavailable (HTTP '+response.status+')');
  return verifyPublishedMetadata(await response.json(),version);
}
export async function verifyPublication(dir,version,fetcher=fetch) {
  const candidate=await validateArchive(dir,version);
  const bytes=await readFile(join(dir,candidate.archive));
  const dist=await registryMetadata(version,fetcher);
  const response=await fetcher(dist.tarball,{signal:AbortSignal.timeout(20000),redirect:'error',headers:{'cache-control':'no-cache'}});
  assert.ok(response.ok,'Public tarball unavailable (HTTP '+response.status+')');
  const published=Buffer.from(await response.arrayBuffer());
  assert.equal(published.length,bytes.length,'Public tarball size differs');
  verifyPublishedBytes(dist,published,candidate.sha256);
  return {...candidate,bytes:bytes.length,integrity:dist.integrity};
}
function githubClient(token,fetcher=fetch) {
  assert.ok(token,'Missing GitHub token');
  return async (path,{method='GET',body,missing=false}={})=>{
    const response=await fetcher('https://api.github.com/repos/'+repository+path,{
      method,headers:{accept:'application/vnd.github+json',authorization:'Bearer '+token,'X-GitHub-Api-Version':'2022-11-28','content-type':'application/json'},
      ...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(30000),redirect:'error'
    });
    if(missing&&response.status===404)return null;
    assert.ok(response.ok,'GitHub API '+method+' '+path+' failed (HTTP '+response.status+')');
    return await response.json();
  };
}
async function paginated(api,path,field) {
  const result=[];
  for(let page=1;page<=10;page++){
    const data=await api(path+(path.includes('?')?'&':'?')+'per_page=100&page='+page);
    assert.ok(Array.isArray(data[field]),'Unexpected GitHub list response');
    result.push(...data[field]);
    if(data[field].length<100)return result;
  }
  throw Error('Too many GitHub records; refusing a partial result');
}
export async function inspectStaging(api,runId,requestedId,workflowSha) {
  validateId(runId);
  assert.match(workflowSha,shaPattern);
  const run=await api('/actions/runs/'+runId);
  const jobs=await paginated(api,'/actions/runs/'+runId+'/jobs?filter=latest','jobs');
  const source=validateSource(run,jobs,runId);
  const comparison=await api('/compare/'+source+'...'+workflowSha);
  assert.ok(['ahead','identical'].includes(comparison.status),'Staged commit is not an ancestor of this main workflow revision');
  const artifacts=await paginated(api,'/actions/runs/'+runId+'/artifacts','artifacts');
  return {source,artifactId:selectArtifact(artifacts,run,requestedId)};
}
async function tagCommit(api,tag) {
  const ref=await api('/git/ref/tags/'+tag,{missing:true});
  if(!ref)return null;
  let object=ref.object;
  for(let depth=0;object?.type==='tag'&&depth<8;depth++){
    assert.match(object.sha,shaPattern);
    object=(await api('/git/tags/'+object.sha)).object;
  }
  assert.equal(object?.type,'commit','Tag does not resolve to a commit');
  assert.match(object.sha,shaPattern);
  return object.sha;
}
// Match the exact verification records written by the finalizer. Missing,
 // malformed or duplicate evidence requires manual review, not a silent edit.
function verificationEvidence({version,source,sha256,runId,artifactId}) {
  return [
    ['Verified public npm package:', 'Verified public npm package: `'+packageName+'@'+version+'`.'],
    ['- Source commit:', '- Source commit: `'+source+'`'],
    ['- SHA-256 of tested and published tarball:', '- SHA-256 of tested and published tarball: `'+sha256+'`'],
    ['- [Successful staging workflow]', '- [Successful staging workflow](https://github.com/'+repository+'/actions/runs/'+runId+')'],
    ['- [Verified artifact]', '- [Verified artifact](https://github.com/'+repository+'/actions/runs/'+runId+'/artifacts/'+artifactId+')'],
    ['- [npm package]', '- [npm package](https://www.npmjs.com/package/'+packageName+'/v/'+version+')']
  ];
}
export function validateReleaseEvidence(release,candidate) {
  assert.equal(typeof release.body,'string','Existing release lacks verification evidence; review manually');
  const lines=release.body.split(/\r?\n/).map(line=>line.trim());
  for(const [prefix,expected] of verificationEvidence(candidate)){
    const identify=value=>value.trim().replace(/^(?:[-+*]|\d{1,9}[.)])\s+/,'').replace(/\s+/g,' ').toLowerCase();
    const records=lines.filter(line=>identify(line).startsWith(identify(prefix)));
    assert.deepEqual(records,[expected],'Release verification evidence missing, duplicate or conflicting: '+prefix+'; review manually');
  }
}
export async function ensureRelease(api,{version,source,sha256,runId,artifactId}) {
  validateVersion(version);assert.match(source,shaPattern);assert.match(sha256,hashPattern);
  validateId(runId);validateId(artifactId);
  const candidate={version,source,sha256,runId,artifactId};
  const tag='v'+version;
  const existingTag=await tagCommit(api,tag);
  const existingRelease=await api('/releases/tags/'+tag,{missing:true});
  if(existingTag!==null)assert.equal(existingTag,source,'Existing tag points to another commit; never move it');
  if(existingRelease){
    assert.equal(existingTag,source,'Existing release has no verified tag');
    assert.equal(existingRelease.tag_name,tag);
    assert.equal(existingRelease.draft,false,'Existing release is a draft; review manually');
    assert.equal(existingRelease.prerelease,false,'Existing release is a prerelease; review manually');
    validateReleaseEvidence(existingRelease,candidate);
    return {created:false,url:existingRelease.html_url,tag,source};
  }
  if(existingTag===null){
    await api('/git/refs',{method:'POST',body:{ref:'refs/tags/'+tag,sha:source}});
  }
  assert.equal(await tagCommit(api,tag),source,'Tag verification failed');
  const [intro,...records]=verificationEvidence(candidate).map(([,line])=>line);
  const body=[
    intro,
    '',
    ...records,
    '',
    'Published on npm before finalization; no npm write or approval performed by this workflow.'
  ].join('\n');
  const release=await api('/releases',{method:'POST',body:{tag_name:tag,target_commitish:source,name:'Nexora UI Kit '+tag,body,draft:false,prerelease:false,generate_release_notes:true,make_latest:'legacy'}});
  assert.equal(release.tag_name,tag);
  assert.equal(release.draft,false);
  assert.equal(release.prerelease,false);
  validateReleaseEvidence(release,candidate);
  assert.equal(await tagCommit(api,tag),source);
  return {created:true,url:release.html_url,tag,source};
}
async function outputs(values) {
  assert.ok(process.env.GITHUB_OUTPUT,'Expected GitHub Actions output file');
  for(const [key,value] of Object.entries(values)){
    assert.match(String(value),/^[A-Za-z0-9._:/=+-]+$/,'Unsafe workflow output');
    await appendFile(process.env.GITHUB_OUTPUT,key+'='+value+'\n');
  }
}
async function main(){
  assert.equal(process.env.GITHUB_REPOSITORY,repository);
  assert.equal(process.env.GITHUB_REF,'refs/heads/main');
  assert.equal(process.env.GITHUB_EVENT_NAME,'workflow_dispatch');
  const [command]=process.argv.slice(2);
  const version=validateVersion(process.env.RELEASE_VERSION);
  const runId=validateId(process.env.STAGING_RUN_ID);
  if(command==='inspect'){
    const result=await inspectStaging(githubClient(process.env.GH_TOKEN),runId,process.env.ARTIFACT_ID||'',process.env.GITHUB_SHA);
    await outputs(result);
    console.log(JSON.stringify(result));
  } else if(command==='verify'){
    const result=await verifyPublication('release-input',version);
    await outputs({sha256:result.sha256});
    console.log(JSON.stringify(result,null,2));
  } else if(command==='release'){
    const source=process.env.SOURCE_SHA,sha256=process.env.VERIFIED_SHA256,artifactId=validateId(process.env.ARTIFACT_ID);
    assert.match(source,shaPattern);assert.match(sha256,hashPattern);
    // Recheck the public version before granting GitHub metadata writes.
    await registryMetadata(version);
    const result=await ensureRelease(githubClient(process.env.GH_TOKEN),{version,source,sha256,runId,artifactId});
    console.log(JSON.stringify(result,null,2));
    if(process.env.GITHUB_STEP_SUMMARY)await appendFile(process.env.GITHUB_STEP_SUMMARY,'## Release finalized\n\n- '+result.tag+' at `'+source+'`\n- SHA-256: `'+sha256+'`\n- '+result.url+'\n- '+(result.created?'Created':'Already existed; no changes')+'\n');
  } else throw Error('Unknown finalization command');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await main();
