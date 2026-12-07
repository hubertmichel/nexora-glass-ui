import test from 'node:test';
import assert from 'node:assert/strict';
import { validateVersion,validateRegistry,validateCandidate,validateArchive } from '../scripts/check-stage-candidate.mjs';
import { mkdtemp,mkdir,writeFile,readFile,rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
test('stage version requires exact stable semver',()=>{
 assert.equal(validateVersion('1.0.1'),'1.0.1');
 for(const v of ['','1.0','latest','v1.0.1','1.0.1-rc.1','01.0.1','1.0.1; echo bad'])assert.throws(()=>validateVersion(v));
});
test('existing version and missing registry metadata fail closed',()=>{
 const metadata={name:'nexora-glass-ui',versions:{'1.0.0':{}}};
 assert.throws(()=>validateRegistry(metadata,'1.0.0'),/already published/);
 assert.doesNotThrow(()=>validateRegistry(metadata,'1.0.1'));
 assert.throws(()=>validateRegistry({name:'other',versions:{}},'1.0.1'));
 assert.throws(()=>validateRegistry({name:'nexora-glass-ui'},'1.0.1'));
});
test('staging checks verified archive, registry and exact version',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'nexora-stage-'));
 try{
 const name='nexora-glass-ui',version='1.0.1',filename=name+'-'+version+'.tgz';
 await mkdir(join(dir,'package'));
 const manifest={name,version,private:false,license:'MIT',repository:{url:'git+https://github.com/hubertmichel/nexora-glass-ui.git'}};
 await writeFile(join(dir,'package','package.json'),JSON.stringify(manifest));
 execFileSync('tar',['-czf',join(dir,filename),'-C',dir,'package']);
 const bytes=await readFile(join(dir,filename)),sha256=createHash('sha256').update(bytes).digest('hex');
 const report={archive:filename,name,version,private:false,license:'MIT',bytes:bytes.length,sha256};
 const path=join(dir,'release-preflight.json');
 await writeFile(path,JSON.stringify(report));
 const registry=async()=>({ok:true,json:async()=>({name,versions:{'1.0.0':{}}})});
 assert.equal((await validateArchive(dir,version)).sha256,sha256);
 assert.equal((await validateCandidate(dir,version,registry)).sha256,sha256);
 await assert.rejects(validateCandidate(dir,version,async()=>({ok:false,status:503})),/Registry check failed/);
 await assert.rejects(validateCandidate(dir,version,async()=>({ok:true,json:async()=>({name,versions:{[version]:{}}})})),/already published/);
 await assert.rejects(validateCandidate(dir,'1.0.2',registry));
 await writeFile(path,JSON.stringify({...report,sha256:'bad'}));
 await assert.rejects(validateCandidate(dir,version,registry));
 }finally{await rm(dir,{recursive:true,force:true});}
});
