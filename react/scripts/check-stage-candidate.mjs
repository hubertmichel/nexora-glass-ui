import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFile,readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export function validateVersion(version) {
 assert.match(version,/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/,'An exact stable version is required');
 return version;
}
export function validateRegistry(metadata,version) {
 assert.equal(metadata.name,'nexora-glass-ui','Expected existing package metadata');
 assert.ok(metadata.versions && typeof metadata.versions==='object' && !Array.isArray(metadata.versions),'Missing versions');
 assert.ok(!Object.hasOwn(metadata.versions,version),'Version already published; bump the release version first');
}
export async function validateArchive(dir,version) {
 validateVersion(version);
 const filename='nexora-glass-ui-'+version+'.tgz';
 const report=JSON.parse(await readFile(join(dir,'release-preflight.json'),'utf8'));
 assert.equal(report.archive,filename);
 assert.equal(report.name,'nexora-glass-ui');
 assert.equal(report.version,version);
 assert.equal(report.private,false);
 assert.equal(report.license,'MIT');
 assert.deepEqual((await readdir(dir)).filter(n=>n.endsWith('.tgz')).sort(),[filename]);
 const archive=join(dir,filename);
 const bytes=await readFile(archive);
 assert.equal(bytes.length,report.bytes);
 assert.equal(createHash('sha256').update(bytes).digest('hex'),report.sha256);
 const manifest=JSON.parse(execFileSync('tar',['-xOzf',archive,'package/package.json'],{encoding:'utf8'}));
 assert.equal(manifest.name,report.name);
 assert.equal(manifest.version,version);
 assert.equal(manifest.private,false);
 assert.equal(manifest.license,'MIT');
 assert.equal(manifest.repository.url,'git+https://github.com/hubertmichel/nexora-glass-ui.git');
 return {name:manifest.name,version,sha256:report.sha256,archive:filename};
}
export async function validateCandidate(dir,version,fetcher=fetch) {
 const candidate=await validateArchive(dir,version);
 const response=await fetcher('https://registry.npmjs.org/nexora-glass-ui',{signal:AbortSignal.timeout(15000),headers:{accept:'application/json','cache-control':'no-cache'}});
 assert.ok(response.ok,'Registry check failed; staging blocked (HTTP '+response.status+')');
 validateRegistry(await response.json(),version);
 return candidate;
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
 const [dir,version]=process.argv.slice(2);
 console.log(JSON.stringify(await validateCandidate(dir,version),null,2));
}
