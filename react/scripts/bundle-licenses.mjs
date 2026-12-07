import {mkdir,readFile,readdir,writeFile} from 'node:fs/promises';
import {resolve,dirname,relative,join} from 'node:path';

const project=process.cwd();
const normalized=id=>id.replaceAll('\\','/');
async function dependencyRoot(id){
 const clean=id.replace(/^\0/,'').split('?')[0];
 const marker='/node_modules/';
 const path=normalized(clean);
 const i=path.lastIndexOf(marker);
 if(i<0)return null;
 const parts=path.slice(i+marker.length).split('/');
 const name=parts[0]?.startsWith('@')?parts.slice(0,2).join('/'):parts[0];
 return name?resolve(path.slice(0,i+marker.length),name):null;
}
async function inspectPackage(root){
 const pkg=JSON.parse(await readFile(join(root,'package.json'),'utf8'));
 const names=(await readdir(root)).filter(name=>/^(licen[cs]e|copying|notice)([._-].*)?$/i.test(name)).sort();
 const texts=[];
 for(const name of names) {
  try{const content=await readFile(join(root,name),'utf8');if(content.trim())texts.push({name,text:content});}catch(error){if(error.code!=='EISDIR')throw error;}
 }
 return {name:pkg.name,version:pkg.version,license:pkg.license??null,texts};
}
export function bundleLicenses(){
 return {
  name:'nexora-bundle-license-inventory',
  async generateBundle(_options,bundle){
   const roots=new Map(),virtual=new Set(),local=new Set();
   for(const chunk of Object.values(bundle)){
    if(chunk.type!=='chunk')continue;
    for(const id of Object.keys(chunk.modules)){
     const root=await dependencyRoot(id);
     if(root){if(!roots.has(root))roots.set(root,new Set());roots.get(root).add(normalized(relative(root,id.replace(/^\0/,'').split('?')[0])));}
     else if(id.startsWith('\0')||id.startsWith('virtual:'))virtual.add(id.replace(/^\0/,''));
     else local.add(normalized(relative(project,id.split('?')[0])));
    }
   }
   const packages=[];
   for(const [root,modules] of roots){
    const pkg=await inspectPackage(root);
    packages.push({...pkg,modules:[...modules].sort()});
   }
   packages.sort((a,b)=>(a.name+'@'+a.version).localeCompare(b.name+'@'+b.version));
   // React and React DOM remain external peer dependencies; these are not bundled notices.
   const peers=['react','react-dom'];
   const notice=[
    'Nexora UI Kit — Third-party notices',
    'Nexora original source: MIT; see LICENSE. Third-party code retains its own terms.',
    'This inventory is generated from modules in the emitted JavaScript chunks. It does not establish legal compliance for all assets or generated tooling code.',
    'React and React DOM are external peer dependencies, provided by the consuming application.',
    '',
    ...(packages.length?packages.flatMap(pkg=>['--- '+pkg.name+'@'+pkg.version+' ---','Declared license: '+(pkg.license??'UNKNOWN'),...pkg.texts.flatMap(t=>['--- '+t.name+' ---',t.text,''])]):['No node_modules package modules were identified in the emitted JavaScript chunks.']),
    '',
    'Generated/virtual modules (review separately):',
    ...([...virtual].sort().length?[...virtual].sort():['None']),
    ''
   ].join('\n');
   this.emitFile({type:'asset',fileName:'THIRD_PARTY_NOTICES.txt',source:notice});
   const report={scope:'emitted JS chunks only; review CSS/assets and generated code separately',bundled:packages.map(({texts,...p})=>({...p,noticeFiles:texts.map(t=>t.name)})),externalPeers:peers,virtualModules:[...virtual].sort(),localModules:[...local].sort(),reviewRequired:packages.filter(p=>!p.license||!p.texts.length).map(p=>p.name+'@'+p.version)};
   await mkdir('quality-reports',{recursive:true});
   await writeFile('quality-reports/bundled-licenses.json',JSON.stringify(report,null,2)+'\n');
   if(report.reviewRequired.length)this.error('Bundled packages lack license metadata or notice text: '+report.reviewRequired.join(', '));
  }
 };
}
