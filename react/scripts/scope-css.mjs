import postcss from 'postcss';
import {readFile,writeFile} from 'node:fs/promises';
const scope=':where(.nexora-scope)';
const tokens=postcss.parse(await readFile('src/design/tokens.css','utf8'));
tokens.walkRules(rule=>{
 if(rule.selector===':root, .light')rule.selector='.nexora-scope, '+scope+' .light';
 // Keep root and nested theme tokens at one-class specificity so a later exported theme can override them.
 else if(rule.selector==='.night')rule.selector=scope+'.night, '+scope+' .night';
 else throw Error('Unexpected token selector '+rule.selector);
});
const source=postcss.parse(await readFile('src/styles.css','utf8'));
source.walkAtRules('import',rule=>rule.remove());
const animations=new Map();
source.walkAtRules(/keyframes$/,rule=>{const name=rule.params;animations.set(name,'nexora-'+name);rule.params='nexora-'+name;});
source.walkDecls(/^(?:-webkit-)?animation(?:-name)?$/,decl=>{for(const [name,replacement] of animations)decl.value=decl.value.replace(new RegExp('(^|[\\s,])'+name+'(?=[\\s,]|$)','g'),'$1'+replacement);});
source.walkRules(rule=>{
 for(let p=rule.parent;p;p=p.parent)if(p.type==='atrule'&&/keyframes$/.test(p.name))return;
 const selectors=[];
 for(const raw of postcss.list.comma(rule.selector)){
  const selector=raw.trim();
  if(/^body\[data-effects=reduced\]\s+/.test(selector)){
   selectors.push(selector.replace(/^body\[data-effects=reduced\]/,'.nexora-scope[data-effects=reduced]'));
   continue;
  }
  // Body decoration/layout belongs to the standalone demo, never the host.
  if(/^body(?:$|[.:[\s])/.test(selector))continue;
  if(selector==='*'){selectors.push(scope,scope+' *');continue;}
  selectors.push(scope+' '+selector);
  if(/^\.glass-toast-(?:stack|announcement)(?:$|[.:[\s])/.test(selector))selectors.push(scope+selector);
 }
 if(selectors.length)rule.selector=selectors.join(', ');else rule.remove();
});
const base=postcss.parse(`
.nexora-scope { font-family: var(--font-ui); color: var(--ink); font-size: var(--font-body); line-height: 1.5; }
:where(.nexora-scope) *, .nexora-scope { box-sizing: border-box; }
:where(.nexora-scope) h1, :where(.nexora-scope) h2, :where(.nexora-scope) p { margin: 0; }
:where(.nexora-scope) button, :where(.nexora-scope) input, :where(.nexora-scope) select, :where(.nexora-scope) textarea { font-family: inherit; }
`);
const root=postcss.root();root.append(tokens.nodes);root.append(base.nodes);root.append(source.nodes);
await writeFile('src/library/scoped.generated.css',root.toString()+'\n');
