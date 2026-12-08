import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFile, cp, lstat, mkdir, mkdtemp, readFile, readdir, rename, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
const root=process.cwd(),dist=resolve('package-dist'),report=resolve('quality-reports');
await mkdir(report,{recursive:true});
const npm=process.platform==='win32'?'npm.cmd':'npm';
const run=(cmd,args,cwd)=>execFileSync(cmd,args,{cwd,stdio:'inherit',env:{...process.env,NEXT_TELEMETRY_DISABLED:'1'}});
const packed=JSON.parse(execFileSync(npm,['pack','--json','--pack-destination',report],{cwd:dist,encoding:'utf8'}))[0];
assert.ok(packed.filename);
const archive=join(report,packed.filename);
const sha256=createHash('sha256').update(await readFile(archive)).digest('hex');
const entries=new Set(packed.files.map(f=>f.path));
for(const file of ['index.js','core.js','layouts.js','theme.js','styles.css','package.json','LICENSE','THIRD_PARTY_NOTICES.txt','types/library/index.d.ts','types/library/core.d.ts','types/library/layouts.d.ts','types/library/theme.d.ts','bin/create-nexora.mjs','templates/vite/src/main.tsx','templates/next/app/page.tsx'])assert.ok(entries.has(file),'Missing '+file);
assert.ok(![...entries].some(f=>f.includes('.stories.')||f.includes('node_modules/')));
const pkg=JSON.parse(await readFile(join(dist,'package.json'),'utf8'));
assert.equal(pkg.private,false);assert.equal(pkg.license,'MIT');assert.ok(pkg.peerDependencies.react);assert.ok(pkg.peerDependencies['react-dom']);
const temp=await mkdtemp(join(tmpdir(),'nexora-consumer-'));
try{
 // Test registry-mode scaffolding without installing an as-yet unpublished version.
 for(const template of ['vite','next']){
  const target=join(temp,'registry-'+template);
  run(process.execPath,[join(dist,'bin/create-nexora.mjs'),target,'--template',template],root);
  const manifest=JSON.parse(await readFile(join(target,'package.json'),'utf8'));
  assert.equal(manifest.dependencies['nexora-glass-ui'],pkg.version);
  assert.ok(!(await readdir(target)).includes('nexora-glass-ui.tgz'));
  const duplicate=spawnSync(process.execPath,[join(dist,'bin/create-nexora.mjs'),target,'--template',template],{encoding:'utf8'});
  assert.equal(duplicate.status,1);assert.match(duplicate.stderr,/must be empty/);
 }
 const missingTarget=spawnSync(process.execPath,[join(dist,'bin/create-nexora.mjs'),'--template','next'],{cwd:temp,encoding:'utf8'});
 assert.equal(missingTarget.status,1);
 assert.match(missingTarget.stderr,/target directory is required/);
 assert.ok(!(await readdir(temp)).includes('--template'),'No scaffold may be created without a target');
 const malformed=spawnSync(process.execPath,[join(dist,'bin/create-nexora.mjs'),join(temp,'invalid'),'--package'],{encoding:'utf8'});
 assert.equal(malformed.status,1);
 for(const template of ['vite','next']){
  let target=join(temp,template);
  if(template==='vite'){
   const source=join(temp,'source.tgz'),alias=join(temp,'latest.tgz');
   await copyFile(archive,source);
   await symlink(source,alias,'file');
   run(process.execPath,[join(dist,'bin/create-nexora.mjs'),target,'--package',alias,'--template',template],root);
   const copied=join(target,'nexora-glass-ui.tgz');
   assert.ok((await lstat(copied)).isFile(),'Generated archive must be a regular file');
   await rm(alias);await rm(source);
   const moved=join(temp,'relocated-vite');
   await rename(target,moved);target=moved;
   assert.deepEqual(await readFile(join(target,'nexora-glass-ui.tgz')),await readFile(archive));
  }else{
   run(process.execPath,[join(dist,'bin/create-nexora.mjs'),target,'--package',archive,'--template',template],root);
  }
  const duplicate=spawnSync(process.execPath,[join(dist,'bin/create-nexora.mjs'),target,'--package',archive,'--template',template],{encoding:'utf8'});
  assert.equal(duplicate.status,1);assert.match(duplicate.stderr,/must be empty/);
  run(npm,['install','--no-audit','--no-fund'],target);
  const installed=join(target,'node_modules','nexora-glass-ui');
  const installedPkg=JSON.parse(await readFile(join(installed,'package.json'),'utf8'));
  assert.equal(installedPkg.license,'MIT');
  assert.equal(installedPkg.private,false);
  assert.equal(await readFile(join(installed,'LICENSE'),'utf8'),await readFile(join(root,'..','LICENSE'),'utf8'),'Installed archive must preserve MIT license text');
  assert.equal(await readFile(join(installed,'THIRD_PARTY_NOTICES.txt'),'utf8'),await readFile(join(dist,'THIRD_PARTY_NOTICES.txt'),'utf8'),'Installed archive must preserve third-party notices');
  run(npm,['run','build'],target);
  if(template==='vite'){
   await writeFile(join(target,'node-resolution.mts'),[
    "import { createElement } from 'react';",
    "import { GlassCard, type GlassCardProps, NexoraScope, type NexoraScopeProps } from 'nexora-glass-ui';",
    "import { GlassInput, type GlassInputProps, type Toast, GlassDataTable, type GlassDataColumn, GlassBadge, GlassProgress, GlassAccordion, GlassTimeline, GlassEmptyState, GlassSkeleton, GlassAlert, GlassTooltip, type GlassSkeletonProps, type GlassAlertProps, type GlassTooltipProps } from 'nexora-glass-ui/core';",
    "import { GlassChart, type DashboardLayout, defaultLayout } from 'nexora-glass-ui/layouts';",
    "import { themePresets, type ThemeDraft } from 'nexora-glass-ui/theme';",
    "const card: GlassCardProps = { variant: 'elevated' };",
    "const scope: NexoraScopeProps = { theme: 'night', effects: 'reduced' };",
    "const field: GlassInputProps = { label: 'Name' };",
    "const layout: DashboardLayout = defaultLayout();",
    "const theme: ThemeDraft = themePresets.ocean;",
    "const toast: Toast = { id: '1', title: 'Ready', tone: 'success' };",
    "const columns: GlassDataColumn<{id:string;count:number}>[] = [{id:'count',label:'Count',value:row=>row.count}];",
    "const table = createElement(GlassDataTable<{id:string;count:number}>, {label:'Rows',rows:[{id:'1',count:1}],columns,getRowId:row=>row.id});",
    "const skeleton: GlassSkeletonProps = {label:'Loading',variant:'card'};",
    "const alert: GlassAlertProps = {title:'Review',tone:'warning',announcement:'polite'};",
    "const tooltip: GlassTooltipProps = {label:'Help',content:'More information'};",
    "void [createElement(GlassSkeleton,skeleton),createElement(GlassAlert,alert),createElement(GlassTooltip,tooltip)];",
    "void [table,GlassBadge,GlassProgress,GlassAccordion,GlassTimeline,GlassEmptyState];",
    "void [createElement(NexoraScope, scope, createElement(GlassCard, card)), createElement(GlassInput, field), GlassChart, layout, theme, toast];"
   ].join('\n'));
   for(const mode of ['NodeNext','Node16']){
    run(process.execPath,[join(target,'node_modules/typescript/bin/tsc'),'--noEmit','--strict','--skipLibCheck','false','--noUncheckedSideEffectImports','--target','ES2022','--lib','ES2022,DOM,DOM.Iterable','--jsx','react-jsx','--module',mode,'--moduleResolution',mode,'node-resolution.mts'],target);
   }
   await writeFile(join(target,'smoke.mjs'),"import assert from 'node:assert/strict';\nimport {createElement} from 'react';\nimport {renderToString} from 'react-dom/server';\nimport {GlassCard} from 'nexora-glass-ui';\nimport {GlassButton} from 'nexora-glass-ui/core';\nimport {GlassChart} from 'nexora-glass-ui/layouts';\nimport {themePresets} from 'nexora-glass-ui/theme';\nassert.match(renderToString(createElement(GlassCard,null,createElement(GlassButton,null,'Ready'))),/Ready/);\nassert.equal(typeof GlassChart,'function');assert.equal(themePresets.ocean.mode,'light');\n");
   run(process.execPath,['smoke.mjs'],target);
   assert.ok((await readdir(join(target,'dist','assets'))).some(f=>f.endsWith('.css')));
   const consumerDist=resolve(root,'package-consumer-dist');
   await rm(consumerDist,{recursive:true,force:true});
   await cp(join(target,'dist'),consumerDist,{recursive:true});
  }
 }
 await writeFile(join(report,'package-smoke.json'),JSON.stringify({archive:packed.filename,sha256,bytes:packed.size,unpackedBytes:packed.unpackedSize,files:packed.files.length,license:pkg.license,checks:['tarball contents','MIT license metadata and installed license text','third-party notices included and preserved','React peers','CLI non-overwrite and required target directory','Registry CLI pins exact version for Vite and Next without copying a tarball','CLI symlink dereference and relocated project','Vite build and types','NodeNext and Node16 declaration typechecks','Node ESM and server render','Next.js production build','installed Vite consumer for browser isolation checks']},null,2));
}finally{await rm(temp,{recursive:true,force:true});}
