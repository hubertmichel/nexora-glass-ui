import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdtemp, mkdir, writeFile, rm, readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {validateSource,selectArtifact,verifyPublishedMetadata,verifyPublishedBytes,verifyPublication,inspectStaging,ensureRelease,repository} from '../scripts/finalize-release.mjs';
const source='a'.repeat(40),other='b'.repeat(40),version='1.1.1';
const run={id:123,repository:{full_name:repository},head_repository:{full_name:repository},path:'.github/workflows/publish-npm.yml',head_branch:'main',head_sha:source,event:'workflow_dispatch',status:'completed',conclusion:'success'};
const jobs=['verify','verify-transfer','stage'].map(name=>({name,status:'completed',conclusion:'success'}));
const artifact={id:456,name:'nexora-verified-release-123-1',expired:false,workflow_run:{id:123,head_branch:'main',head_sha:source}};
const digest=(algorithm,bytes,encoding)=>createHash(algorithm).update(bytes).digest(encoding);
const distFor=bytes=>({tarball:'https://registry.npmjs.org/nexora-glass-ui/-/nexora-glass-ui-'+version+'.tgz',integrity:'sha512-'+digest('sha512',bytes,'base64'),shasum:digest('sha1',bytes,'hex')});
const manifest={name:'nexora-glass-ui',version,private:false,license:'MIT',repository:{url:'git+https://github.com/'+repository+'.git'}};
const metadataFor=bytes=>({name:manifest.name,'dist-tags':{latest:version},versions:{[version]:{...manifest,dist:distFor(bytes)}}});
test('source requires successful explicit main staging, not preflight or PR',()=>{
 assert.equal(validateSource(run,jobs,'123'),source);
 assert.throws(()=>validateSource({...run,event:'pull_request'},jobs,'123'));
 assert.throws(()=>validateSource({...run,head_branch:'feature'},jobs,'123'));
 assert.throws(()=>validateSource({...run,path:'.github/workflows/other.yml'},jobs,'123'));
 assert.throws(()=>validateSource(run,jobs.map(j=>j.name==='stage'?{...j,conclusion:'skipped'}:j),'123'));
});
test('artifact must be unexpired and tied to the exact staging run and commit',()=>{
 assert.equal(selectArtifact([artifact],run),'456');
 assert.throws(()=>selectArtifact([{...artifact,expired:true}],run));
 assert.throws(()=>selectArtifact([{...artifact,workflow_run:{...artifact.workflow_run,head_sha:other}}],run));
 const second={...artifact,id:457,name:'nexora-verified-release-123-2'};
 assert.throws(()=>selectArtifact([artifact,second],run));
 assert.equal(selectArtifact([artifact,second],run,'457'),'457');
 assert.throws(()=>selectArtifact([artifact],run,'457'));
});
test('staging inspection requires ancestry on main',async()=>{
 const api=async path=>path.includes('/jobs')?{jobs}:path.includes('/artifacts')?{artifacts:[artifact]}:path.includes('/compare/')?{status:'ahead'}:run;
 assert.deepEqual(await inspectStaging(api,'123','',other),{source,artifactId:'456'});
 await assert.rejects(inspectStaging(async path=>path.includes('/compare/')?{status:'diverged'}:api(path),'123','',other));
});
test('public registry metadata rejects missing version, wrong latest, package and tarball origin',()=>{
 const bytes=Buffer.from('archive'),m=metadataFor(bytes);
 assert.deepEqual(verifyPublishedMetadata(m,version),distFor(bytes));
 assert.throws(()=>verifyPublishedMetadata({...m,'dist-tags':{latest:'1.1.0'}},version));
 assert.throws(()=>verifyPublishedMetadata({...m,versions:{}},version));
 assert.throws(()=>verifyPublishedMetadata({...m,name:'other'},version));
 assert.throws(()=>verifyPublishedMetadata({...m,versions:{[version]:{...m.versions[version],dist:{...distFor(bytes),tarball:'https://example.com/archive.tgz'}}}},version));
});
test('public bytes must match verified SHA-256 and registry SHA-512',()=>{
 const bytes=Buffer.from('archive'),sha256=digest('sha256',bytes,'hex');
 verifyPublishedBytes(distFor(bytes),bytes,sha256);
 assert.throws(()=>verifyPublishedBytes(distFor(bytes),Buffer.from('changed'),sha256));
 assert.throws(()=>verifyPublishedBytes({...distFor(bytes),integrity:distFor(Buffer.from('other')).integrity},bytes,sha256));
});
test('end-to-end tarball verification uses exact tested bytes and fails closed on registry errors',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'nexora-finalize-'));
 try{
  await mkdir(join(dir,'package'));
  await writeFile(join(dir,'package/package.json'),JSON.stringify(manifest));
  const archive='nexora-glass-ui-'+version+'.tgz';
  execFileSync('tar',['-czf',join(dir,archive),'-C',dir,'package']);
  const bytes=await readFile(join(dir,archive)),sha256=digest('sha256',bytes,'hex');
  await writeFile(join(dir,'release-preflight.json'),JSON.stringify({name:manifest.name,version,archive,sha256,bytes:bytes.length,private:false,license:'MIT'}));
  const mock=async url=>url.endsWith('.tgz')?new Response(bytes):Response.json(metadataFor(bytes));
  assert.equal((await verifyPublication(dir,version,mock)).sha256,sha256);
  await assert.rejects(verifyPublication(dir,version,async()=>new Response('',{status:404})));
  await assert.rejects(verifyPublication(dir,version,async url=>url.endsWith('.tgz')?new Response(Buffer.alloc(bytes.length)):Response.json(metadataFor(bytes))));
 }finally{await rm(dir,{recursive:true,force:true})}
});
function mockGitHub({tag=null,release=null,failRelease=false}={}){
 const writes=[];
 const api=async(path,{method='GET',body}={})=>{
  if(method==='POST'){
   writes.push({path,body});
   if(path==='/git/refs'){tag={object:{type:'commit',sha:body.sha}};return tag;}
   if(path==='/releases'){
    if(failRelease)throw Error('Release write failed');
    release={tag_name:body.tag_name,draft:body.draft,prerelease:body.prerelease,body:body.body,html_url:'https://github.com/'+repository+'/releases/tag/'+body.tag_name};return release;
   }
  }
  if(path.startsWith('/git/ref/tags/'))return tag;
  if(path.startsWith('/releases/tags/'))return release;
  if(path.startsWith('/git/tags/'))return {object:{type:'commit',sha:source}};
  throw Error('Unexpected API request '+path);
 };
 return {api,writes};
}
const candidate={version,source,sha256:'c'.repeat(64),runId:'123',artifactId:'456'};
test('create exact tag and stable release, then repeat without writes',async()=>{
 const {api,writes}=mockGitHub();
 assert.equal((await ensureRelease(api,candidate)).created,true);
 assert.equal(writes.length,2);
 assert.deepEqual(writes[0].body,{ref:'refs/tags/v1.1.1',sha:source});
 assert.equal(writes[1].body.target_commitish,source);
 assert.match(writes[1].body.body,/SHA-256/);
 assert.equal((await ensureRelease(api,candidate)).created,false);
 assert.equal(writes.length,2);
});
test('recover from a prior tag-only finalization and support annotated tags',async()=>{
 const {api,writes}=mockGitHub({tag:{object:{type:'tag',sha:other}}});
 assert.equal((await ensureRelease(api,candidate)).created,true);
 assert.equal(writes.length,1);
 assert.equal(writes[0].path,'/releases');
});
test('never move a conflicting tag or overwrite an existing draft',async()=>{
 const wrong=mockGitHub({tag:{object:{type:'commit',sha:other}}});
 await assert.rejects(ensureRelease(wrong.api,candidate),/another commit/);
 assert.equal(wrong.writes.length,0);
 const draft=mockGitHub({tag:{object:{type:'commit',sha:source}},release:{tag_name:'v1.1.1',draft:true,prerelease:false}});
 await assert.rejects(ensureRelease(draft.api,candidate),/draft/);
 assert.equal(draft.writes.length,0);
});

test('reject conflicting checksum evidence without changing an existing stable release',async()=>{
 const initial=mockGitHub();
 await ensureRelease(initial.api,candidate);
 const body=initial.writes[1].body.body.replace(candidate.sha256,'d'.repeat(64));
 const existing=mockGitHub({tag:{object:{type:'commit',sha:source}},release:{tag_name:'v1.1.1',draft:false,prerelease:false,body}});
 await assert.rejects(ensureRelease(existing.api,candidate),/verification evidence.*SHA-256/);
 assert.equal(existing.writes.length,0);
});
test('reject missing, malformed, duplicate or contradictory release verification records without writes',async()=>{
 const initial=mockGitHub();
 await ensureRelease(initial.api,candidate);
 const body=initial.writes[1].body.body;
 const checksumLine=body.split('\n').find(line=>line.startsWith('- SHA-256'));
 for(const invalid of [null,'Legacy release notes',body.replace(checksumLine,''),body.replace(checksumLine,'- SHA-256 of tested and published tarball: invalid'),body+'\n'+checksumLine,body+'\n'+checksumLine.replace(candidate.sha256,'d'.repeat(64)),body.replace('/actions/runs/123/artifacts/456','/actions/runs/123/artifacts/789'),body.replace('- Source commit: `'+source+'`','- Source commit: `'+other+'`')]){
  const existing=mockGitHub({tag:{object:{type:'commit',sha:source}},release:{tag_name:'v1.1.1',draft:false,prerelease:false,body:invalid}});
  await assert.rejects(ensureRelease(existing.api,candidate),/verification evidence/i);
  assert.equal(existing.writes.length,0);
 }
});
test('generated release notes after the verification records do not prevent an idempotent retry',async()=>{
 const initial=mockGitHub();
 await ensureRelease(initial.api,candidate);
 const existing=mockGitHub({tag:{object:{type:'commit',sha:source}},release:{tag_name:'v1.1.1',draft:false,prerelease:false,body:initial.writes[1].body.body+'\r\n\r\n## Changes\r\n- Fix keyboard navigation',html_url:'https://github.com/'+repository+'/releases/tag/v1.1.1'}});
 assert.equal((await ensureRelease(existing.api,candidate)).created,false);
 assert.equal(existing.writes.length,0);
});

test('reject conflicting or duplicate evidence disguised with Markdown list markers or whitespace',async()=>{
 const initial=mockGitHub();
 await ensureRelease(initial.api,candidate);
 const body=initial.writes[1].body.body;
 const canonical=body.split('\n').find(line=>line.startsWith('- SHA-256'));
 for(const marker of ['-  ','* ','+ ','1. ','2) ','-\t','  * ']){
  for(const hash of [candidate.sha256,'d'.repeat(64)]){
   const variant=marker+canonical.slice(2).replace(candidate.sha256,hash);
   for(const invalid of [body+'\n'+variant,body.replace(canonical,variant)]){
    const existing=mockGitHub({tag:{object:{type:'commit',sha:source}},release:{tag_name:'v1.1.1',draft:false,prerelease:false,body:invalid}});
    await assert.rejects(ensureRelease(existing.api,candidate),/verification evidence.*SHA-256/);
    assert.equal(existing.writes.length,0);
   }
  }
 }
 const variant=canonical.replace('of tested','of  tested').replace(candidate.sha256,'d'.repeat(64));
 const existing=mockGitHub({tag:{object:{type:'commit',sha:source}},release:{tag_name:'v1.1.1',draft:false,prerelease:false,body:body+'\n'+variant}});
 await assert.rejects(ensureRelease(existing.api,candidate),/verification evidence.*SHA-256/);
 assert.equal(existing.writes.length,0);
});
