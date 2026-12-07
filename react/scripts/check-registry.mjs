import {readFile,mkdir,writeFile} from 'node:fs/promises';
const manifest=JSON.parse(await readFile('package-template.json','utf8'));
const url='https://registry.npmjs.org/'+encodeURIComponent(manifest.name);
let result={name:manifest.name,version:manifest.version,checkedAt:new Date().toISOString(),status:'unknown',note:'No package was published or reserved.'};
try{
 const response=await fetch(url,{headers:{accept:'application/json'},signal:AbortSignal.timeout(15000)});
 if(response.status===404){result.status='not-found';result.note='No public registry entry found; this is not a reservation or guarantee of availability.';}
 else if(response.ok){const metadata=await response.json();result.status='exists';result.latest=metadata['dist-tags']?.latest??null;result.versionExists=Object.hasOwn(metadata.versions??{},manifest.version);result.note='Public package exists; ownership must be verified before publication.';}
 else{result.httpStatus=response.status;}
}catch(error){result.error=String(error);}
await mkdir('quality-reports',{recursive:true});
await writeFile('quality-reports/npm-registry.json',JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result,null,2));
