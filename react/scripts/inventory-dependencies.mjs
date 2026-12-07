import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
const lock=JSON.parse(await readFile('package-lock.json','utf8'));
const entries=[];
for(const [path,meta] of Object.entries(lock.packages??{})){
 if(!path||!path.includes('node_modules/'))continue;
 let installed=null;
 try{installed=JSON.parse(await readFile(join(path,'package.json'),'utf8'));}catch(error){if(error.code!=='ENOENT')throw error;}
 entries.push({path,name:installed?.name??meta.name??path.split('node_modules/').at(-1),version:installed?.version??meta.version??null,license:installed?.license??meta.license??null,devOnly:meta.dev===true,optional:meta.optional===true,installed:installed!==null});
}
entries.sort((a,b)=>a.path.localeCompare(b.path));
const licenses={};
for(const entry of entries.filter(e=>e.installed)){const key=typeof entry.license==='string'?entry.license:'UNKNOWN';licenses[key]=(licenses[key]??0)+1;}
const report={scope:'npm install tree (including build/test tools; not a distribution inventory)',installed:entries.filter(e=>e.installed).length,licenses,unknown:entries.filter(e=>e.installed&&typeof e.license!=='string').map(e=>({name:e.name,version:e.version,path:e.path})),entries};
await mkdir('quality-reports',{recursive:true});
await writeFile('quality-reports/dependency-licenses.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({installed:report.installed,licenses,unknown:report.unknown},null,2));
