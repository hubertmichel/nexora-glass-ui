import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
const root=process.cwd(),dist=resolve('package-dist'),report=resolve('quality-reports');
await mkdir(report,{recursive:true});
const npm=process.platform==='win32'?'npm.cmd':'npm';
const run=(cmd,args,cwd)=>execFileSync(cmd,args,{cwd,stdio:'inherit',env:{...process.env,NEXT_TELEMETRY_DISABLED:'1'}});
const packed=JSON.parse(execFileSync(npm,['pack','--json','--pack-destination',report],{cwd:dist,encoding:'utf8'}))[0];
assert.ok(packed.filename);
const archive=join(report,packed.filename);
const entries=new Set(packed.files.map(f=>f.path));
for(const file of ['index.js','core.js','layouts.js','theme.js','styles.css','package.json','types/library/index.d.ts','types/library/core.d.ts','types/library/layouts.d.ts','types/library/theme.d.ts','bin/create-nexora.mjs','templates/vite/src/main.tsx','templates/next/app/page.tsx'])assert.ok(entries.has(file),'Missing '+file);
assert.ok(![...entries].some(f=>f.includes('.stories.')||f.includes('node_modules/')));
const pkg=JSON.parse(await readFile(join(dist,'package.json'),'utf8'));
assert.equal(pkg.private,true);assert.ok(pkg.peerDependencies.react);assert.ok(pkg.peerDependencies['react-dom']);
const temp=await mkdtemp(join(tmpdir(),'nexora-consumer-'));
try{
 for(const template of ['vite','next']){
  const target=join(temp,template);
  run(process.execPath,[join(dist,'bin/create-nexora.mjs'),target,'--package',archive,'--template',template],root);
  const duplicate=spawnSync(process.execPath,[join(dist,'bin/create-nexora.mjs'),target,'--package',archive,'--template',template],{encoding:'utf8'});
  assert.equal(duplicate.status,1);assert.match(duplicate.stderr,/must be empty/);
  run(npm,['install','--no-audit','--no-fund'],target);
  run(npm,['run','build'],target);
  if(template==='vite'){
   await writeFile(join(target,'smoke.mjs'),"import assert from 'node:assert/strict';\nimport {createElement} from 'react';\nimport {renderToString} from 'react-dom/server';\nimport {GlassCard} from 'nexora-glass-ui';\nimport {GlassButton} from 'nexora-glass-ui/core';\nimport {GlassChart} from 'nexora-glass-ui/layouts';\nimport {themePresets} from 'nexora-glass-ui/theme';\nassert.match(renderToString(createElement(GlassCard,null,createElement(GlassButton,null,'Ready'))),/Ready/);\nassert.equal(typeof GlassChart,'function');assert.equal(themePresets.ocean.mode,'light');\n");
   run(process.execPath,['smoke.mjs'],target);
   assert.ok((await readdir(join(target,'dist','assets'))).some(f=>f.endsWith('.css')));
  }
 }
 await writeFile(join(report,'package-smoke.json'),JSON.stringify({archive:packed.filename,bytes:packed.size,unpackedBytes:packed.unpackedSize,files:packed.files.length,checks:['tarball contents','React peers','CLI non-overwrite','Vite build and types','Node ESM and server render','Next.js production build']},null,2));
}finally{await rm(temp,{recursive:true,force:true});}
