#!/usr/bin/env node
import { copyFile, cp, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, dirname, basename, join } from 'node:path';
const here=dirname(fileURLToPath(import.meta.url));
const root=resolve(here,'..');
const args=process.argv.slice(2);
if(args.includes('--help')||args.includes('-h')||!args.length){console.log('Usage: create-nexora <directory> --package <absolute-or-relative-tarball> [--template vite|next]');process.exit(0);}
const target=resolve(args[0]);
const option=(name)=>{const index=args.indexOf(name);return index<0?undefined:args[index+1];};
const template=option('--template')??'vite';
const archive=option('--package');
if(!['vite','next'].includes(template)||!archive||!archive.endsWith('.tgz')){console.error('Choose vite or next and supply a local .tgz using --package.');process.exit(1);}
const tarball=resolve(archive);
await readFile(tarball);
await mkdir(target,{recursive:true});
if((await readdir(target)).length){console.error('Target directory must be empty; no files were overwritten.');process.exit(1);}
await cp(join(root,'templates',template),target,{recursive:true});
const manifest=JSON.parse(await readFile(join(target,'package.json'),'utf8'));
manifest.name=basename(target).toLowerCase().replace(/[^a-z0-9._-]/g,'-')||'nexora-app';
manifest.dependencies['nexora-glass-ui']='file:./nexora-glass-ui.tgz';
// copyFile follows a source symlink and writes independent archive bytes.
await copyFile(tarball,join(target,'nexora-glass-ui.tgz'));
await writeFile(join(target,'package.json'),JSON.stringify(manifest,null,2)+'\n');
console.log('Created '+template+' project at '+target+'. Run npm install, then npm run dev. No installation was executed automatically.');
