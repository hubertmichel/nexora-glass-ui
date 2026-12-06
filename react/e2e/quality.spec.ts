import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const app='http://127.0.0.1:4173/';
test.use({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
const gatedRules=new Set(['label','button-name','aria-valid-attr','aria-valid-attr-value','aria-allowed-attr','aria-required-attr','aria-hidden-focus','duplicate-id-aria','link-name','aria-command-name','aria-input-field-name','aria-toggle-field-name','select-name','nested-interactive','aria-dialog-name','image-alt','html-has-lang','document-title','label-content-name']);
const tags=['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'];
for(const theme of ['light','night'] as const){
 test('axe WCAG checks: '+theme+' workspace',async({page},testInfo)=>{
  test.setTimeout(90000);
  await page.addInitScript(mode=>localStorage.setItem('nexora-theme',mode),theme);
  await page.goto(app);
  await expect(page.getByRole('heading',{name:'Good morning, Emma.'})).toBeVisible();
  const nav=page.getByRole('navigation',{name:'Workspace',exact:true});
  const audit=async(name:string)=>{
   const result=await new AxeBuilder({page}).withTags(tags).analyze();
   await testInfo.attach('axe-'+theme+'-'+name,{body:JSON.stringify({url:result.url,violations:result.violations,incomplete:result.incomplete,passedRules:result.passes.map(p=>p.id)},null,2),contentType:'application/json'});
   const blocked=result.violations.filter(v=>gatedRules.has(v.id));
   expect.soft(blocked.map(v=>({id:v.id,help:v.help,nodes:v.nodes.map(n=>n.target)})),name+' structural accessibility rules').toEqual([]);
  };
  await audit('dashboard');
  for(const [name,heading] of [['Playground','Playground'],['Builder','Dashboard builder'],['Themes','Theme builder'],['Settings','Settings']]){
   await nav.getByRole('button',{name,exact:true}).click();
   await expect(page.getByRole('heading',{name:heading,exact:true})).toBeVisible();
   await audit(name.toLowerCase());
  }
 });
}
test('skip link and route focus keep keyboard users out of inactive views',async({page})=>{
 await page.goto(app);
 await expect(page.getByRole('heading',{name:'Good morning, Emma.'})).toBeVisible();
 await page.keyboard.press('Tab');
 const skip=page.getByRole('link',{name:'Skip to content'});
 await expect(skip).toBeFocused();
 await page.keyboard.press('Enter');
 await expect(page.getByRole('main')).toBeFocused();
 await page.getByRole('navigation',{name:'Workspace',exact:true}).getByRole('button',{name:'Playground',exact:true}).click();
 const playground=page.getByRole('region',{name:'Playground',exact:true});
 await expect(playground).toBeFocused();
 await expect(playground.getByRole('heading',{name:'Playground'})).toBeVisible();
 await page.getByRole('navigation',{name:'Workspace',exact:true}).getByRole('button',{name:'Dashboard',exact:true}).click();
 await expect(page.getByRole('region',{name:'Dashboard',exact:true})).toBeFocused();
 const inactive=page.locator('section[aria-label="Playground"]');
 await expect(inactive).toHaveAttribute('inert','');
 await expect(inactive).toHaveAttribute('aria-hidden','true');
 await expect(inactive).not.toBeVisible();
});
test('heavy views load on first visit, then retain their state',async({page})=>{
 const requests:string[]=[];
 page.on('request',req=>requests.push(req.url()));
 await page.goto(app);
 await expect(page.getByRole('heading',{name:'Good morning, Emma.'})).toBeVisible();
 expect(requests.some(url=>/\/assets\/ThemeBuilder-[^/]+\.js/.test(url))).toBe(false);
 const nav=page.getByRole('navigation',{name:'Workspace',exact:true});
 await nav.getByRole('button',{name:'Themes',exact:true}).click();
 const theme=page.getByRole('region',{name:'Themes',exact:true});
 await expect(theme.getByRole('heading',{name:'Theme builder'})).toBeVisible();
 expect(requests.some(url=>/\/assets\/ThemeBuilder-[^/]+\.js/.test(url))).toBe(true);
 await theme.getByLabel('Theme preset',{exact:true}).selectOption('ocean');
 await nav.getByRole('button',{name:'Dashboard',exact:true}).click();
 await nav.getByRole('button',{name:'Themes',exact:true}).click();
 await expect(theme.getByLabel('Theme preset',{exact:true})).toHaveValue('ocean');
});
test('reduced effects persist and disable backdrop blur',async({page})=>{
 await page.goto(app);
 await page.getByRole('navigation',{name:'Workspace',exact:true}).getByRole('button',{name:'Settings',exact:true}).click();
 await page.getByLabel('Glass effects',{exact:true}).selectOption('reduced');
 await expect(page.locator('body')).toHaveAttribute('data-effects','reduced');
 await expect(page.locator('.sidebar')).toHaveCSS('backdrop-filter','none');
 await expect(page.locator('.sidebar')).not.toHaveAttribute('data-lit',/.*/);
 await page.reload();
 await expect(page.locator('body')).toHaveAttribute('data-effects','reduced');
 await expect(page.locator('.sidebar')).toHaveCSS('backdrop-filter','none');
 await page.getByRole('navigation',{name:'Workspace',exact:true}).getByRole('button',{name:'Settings',exact:true}).click();
 await expect(page.getByLabel('Glass effects',{exact:true})).toHaveValue('reduced');
 await page.getByLabel('Glass effects',{exact:true}).selectOption('full');
 await expect(page.locator('body')).toHaveAttribute('data-effects','full');
});
test('forced colors remove glass blur and preserve navigation focus',async({page})=>{
 await page.emulateMedia({forcedColors:'active'});
 await page.goto(app);
 const dashboard=page.getByRole('navigation',{name:'Workspace',exact:true}).getByRole('button',{name:'Dashboard',exact:true});
 await dashboard.focus();
 await expect(dashboard).toBeFocused();
 await expect(dashboard).toHaveCSS('outline-style','solid');
 await expect(page.locator('.sidebar')).toHaveCSS('backdrop-filter','none');
});
test('opt-in Core Web Vitals diagnostics report locally in Chromium',async({page},testInfo)=>{
 await page.addInitScript(()=>{
  const received:{name:string;value:number;rating:string}[]=[];
  Object.defineProperty(window,'__testVitals',{value:received});
  window.addEventListener('nexora:vital',event=>received.push((event as CustomEvent).detail));
 });
 await page.goto(app+'?metrics=1');
 await expect(page.getByRole('heading',{name:'Good morning, Emma.'})).toBeVisible();
 const read=()=>page.evaluate(()=>((window as unknown as {__testVitals:{name:string;value:number;rating:string}[]}).__testVitals));
 await expect.poll(async()=> (await read()).some(m=>m.name==='LCP'),{timeout:10000}).toBe(true);
 await page.getByRole('navigation',{name:'Workspace',exact:true}).getByRole('button',{name:'Analytics',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Analytics',exact:true})).toBeVisible();
 const metrics=await read();
 expect(metrics.every(m=>['LCP','CLS','INP'].includes(m.name)&&Number.isFinite(m.value)&&m.value>=0)).toBe(true);
 const latest=Object.fromEntries(['LCP','CLS','INP'].map(name=>[name,metrics.filter(m=>m.name===name).at(-1)??null]));
 await testInfo.attach('lab-web-vitals',{body:JSON.stringify({environment:'Chromium lab; not field data',latest,missing:'null means not emitted during this short session'},null,2),contentType:'application/json'});
});

test('failed lazy view is isolated and reload recovers when connectivity returns',async({page})=>{
 const chunk=/\/assets\/ThemeBuilder-[^/]+\.js(?:\?.*)?$/;
 await page.route(chunk,route=>route.abort('failed'));
 await page.goto(app);
 const nav=page.getByRole('navigation',{name:'Workspace',exact:true});
 await nav.getByRole('button',{name:'Themes',exact:true}).click();
 const theme=page.getByRole('region',{name:'Themes',exact:true});
 await expect(theme.getByRole('alert')).toContainText('Other workspace pages remain available');
 await expect(theme.getByRole('button',{name:'Reload workspace'})).toBeVisible();
 await nav.getByRole('button',{name:'Dashboard',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Good morning, Emma.'})).toBeVisible();
 await nav.getByRole('button',{name:'Themes',exact:true}).click();
 await page.unroute(chunk);
 await Promise.all([page.waitForNavigation(),theme.getByRole('button',{name:'Reload workspace'}).click()]);
 await expect(page.getByRole('heading',{name:'Good morning, Emma.'})).toBeVisible();
 await nav.getByRole('button',{name:'Themes',exact:true}).click();
 await expect(theme.getByRole('heading',{name:'Theme builder'})).toBeVisible();
});
test('forced colors active navigation keeps the system highlight foreground and background together',async({page})=>{
 await page.emulateMedia({forcedColors:'active'});
 await page.goto(app);
 const nav=page.getByRole('navigation',{name:'Workspace',exact:true});
 const colors=await page.evaluate(()=>{
  const probe=document.createElement('span');probe.style.cssText='forced-color-adjust:none;background:Highlight;color:HighlightText';document.body.append(probe);
  const css=getComputedStyle(probe),result={background:css.backgroundColor,color:css.color};probe.remove();return result;
 });
 const dashboard=nav.getByRole('button',{name:'Dashboard',exact:true});
 await expect(dashboard).toHaveCSS('background-color',colors.background);
 await expect(dashboard).toHaveCSS('color',colors.color);
 await nav.getByRole('button',{name:'All projects',exact:true}).click();
 const projects=nav.getByRole('button',{name:'Toggle projects'});
 await expect(projects).toHaveClass(/active/);
 await expect(projects).toHaveCSS('background-color',colors.background);
 await expect(projects).toHaveCSS('color',colors.color);
});
