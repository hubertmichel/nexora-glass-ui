import test from 'node:test';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import ts from 'typescript';
import {playgroundSnippet} from '../src/design/playgroundSnippet.ts';
test('generated Playground TSX passes the project TypeScript compiler',()=>{
 const config=ts.readConfigFile('tsconfig.json',ts.sys.readFile);
 assert.equal(config.error,undefined);
 const parsed=ts.parseJsonConfigFileContent(config.config,ts.sys,process.cwd());
 const options={...parsed.options,noEmit:true};
 const generated=resolve('src/__generated_playground_test__.tsx');
 const source=playgroundSnippet('A "quoted" title {with braces} <tag>','elevated',36);
 assert.match(source,/import type \{ CSSProperties \}/);
 const host=ts.createCompilerHost(options);
 const original=host.getSourceFile.bind(host);
 host.getSourceFile=(name,languageVersion,...args)=>resolve(name)===generated?ts.createSourceFile(name,source,languageVersion,true,ts.ScriptKind.TSX):original(name,languageVersion,...args);
 const program=ts.createProgram([generated],options,host);
 const diagnostics=ts.getPreEmitDiagnostics(program);
 assert.equal(diagnostics.length,0,ts.formatDiagnosticsWithColorAndContext(diagnostics,host));
});
test('empty titles match preview fallback and material/blur are retained',()=>{
 const source=playgroundSnippet('','subtle',0);
 assert.ok(source.includes('{"Untitled"}'));
 assert.ok(source.includes('variant="subtle"'));
 assert.ok(source.includes('"--glass-blur": "0px"'));
});
