import ts from 'typescript';
import { readdir, readFile, writeFile, stat } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';

const root=resolve('package-dist/types');
async function exists(path){try{return (await stat(path)).isFile();}catch(error){if(error.code==='ENOENT'||error.code==='ENOTDIR')return false;throw error;}}
async function declarations(dir){
 const entries=await readdir(dir,{withFileTypes:true});
 const nested=await Promise.all(entries.map(e=>e.isDirectory()?declarations(resolve(dir,e.name)):e.name.endsWith('.d.ts')?[resolve(dir,e.name)]:[]));
 return nested.flat();
}
async function qualified(file,specifier){
 if(!specifier.startsWith('./')&&!specifier.startsWith('../'))return specifier;
 if(/\.js$/.test(specifier)){
  if(await exists(resolve(dirname(file),specifier.replace(/\.js$/,'.d.ts'))))return specifier;
  throw Error('Unresolved declaration reference: '+specifier+' in '+file);
 }
 const stem=specifier.replace(/\.(?:tsx?|d\.ts)$/,'');
 if(await exists(resolve(dirname(file),stem+'.d.ts')))return stem+'.js';
 if(await exists(resolve(dirname(file),stem,'index.d.ts')))return stem+'/index.js';
 throw Error('Unresolved declaration reference: '+specifier+' in '+file);
}
for(const file of await declarations(root)){
 const source=await readFile(file,'utf8');
 const ast=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TS);
 const literals=[],edits=[];
 function visit(node){
  if(ts.isImportDeclaration(node)&&!node.importClause&&ts.isStringLiteral(node.moduleSpecifier)&&node.moduleSpecifier.text==='./scoped.generated.css'&&file===resolve(root,'library/index.d.ts')){
   // The emitted library JS has extracted CSS. Consumers import the CSS
   // subpath explicitly; there is no corresponding file under types/.
   edits.push({start:node.getStart(ast),end:node.end,text:''});
   return;
  }
  if((ts.isImportDeclaration(node)||ts.isExportDeclaration(node))&&node.moduleSpecifier&&ts.isStringLiteral(node.moduleSpecifier))literals.push(node.moduleSpecifier);
  if(ts.isImportTypeNode(node)&&ts.isLiteralTypeNode(node.argument)&&ts.isStringLiteral(node.argument.literal))literals.push(node.argument.literal);
  if(ts.isExternalModuleReference(node)&&node.expression&&ts.isStringLiteral(node.expression))literals.push(node.expression);
  ts.forEachChild(node,visit);
 }
 visit(ast);
 for(const literal of literals){
  const next=await qualified(file,literal.text);
  if(next!==literal.text)edits.push({start:literal.getStart(ast),end:literal.end,text:JSON.stringify(next)});
 }
 let output=source;
 for(const edit of edits.sort((a,b)=>b.start-a.start))output=output.slice(0,edit.start)+edit.text+output.slice(edit.end);
 if(output!==source)await writeFile(file,output);
}
console.log('Verified and qualified relative ESM declaration imports.');
