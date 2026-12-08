import {test,expect} from '@playwright/test';
const workspace='/iframe.html?id=components-feedback--workspace&viewMode=story';
test('alerts expose textual severity and only announce their message; actions work',async({page})=>{
 await page.goto(workspace);
 const alert=page.locator('.glass-alert').filter({hasText:'Request failed'});
 await expect(alert.getByRole('status')).toContainText('Error');
 await expect(alert.getByRole('status').getByRole('button')).toHaveCount(0);
 await alert.getByRole('button',{name:'Retry'}).click();
 await expect(page.getByText('Retries: 1')).toBeVisible();
 await alert.getByRole('button',{name:'Dismiss Request failed'}).click();
 await expect(alert).toHaveCount(0);
 await page.getByRole('button',{name:'Restore alert'}).click();
 await expect(alert).toBeVisible();
});
test('tooltip describes its trigger, opens with focus and Escape dismisses without moving focus',async({page})=>{
 await page.goto(workspace);
 const trigger=page.getByRole('button',{name:'Release policy'});
 const tip=page.getByRole('tooltip');
 await expect(tip).not.toBeVisible();
 await expect(trigger).toHaveAccessibleDescription('Only maintainers can approve production releases.');
 await trigger.focus();await expect(tip).toBeVisible();
 await trigger.press('Escape');await expect(tip).not.toBeVisible();await expect(trigger).toBeFocused();
 await trigger.press('Tab');await expect(page.getByRole('button',{name:'Next control'})).toBeFocused();
 await page.getByRole('button',{name:'Next control'}).press('Shift+Tab');
 await expect(tip).toBeVisible();
});
test('hovered tooltip remains open over its content and dismisses on Escape',async({page})=>{
 await page.goto(workspace);
 const trigger=page.getByRole('button',{name:'Release policy'});
 await trigger.hover();const tip=page.getByRole('tooltip');await expect(tip).toBeVisible();
 await tip.hover();await expect(tip).toBeVisible();
 await page.keyboard.press('Escape');await expect(tip).not.toBeVisible();
});
test('tooltip flips and stays inside a narrow viewport',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/iframe.html?id=components-feedback--edge-tooltip&viewMode=story');
 await page.getByRole('button',{name:'Edge help'}).hover();
 const tip=page.getByRole('tooltip');
 await expect(tip).toHaveAttribute('data-placement','bottom');
 await expect.poll(async()=>{const r=await tip.boundingBox();return !!r&&r.x>=7&&r.x+r.width<=383&&r.y>=0&&r.y+r.height<=844;}).toBe(true);
});
test('skeleton has loading text, no interactive placeholders, and respects reduced motion',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto(workspace);
 const skeleton=page.getByRole('status',{name:'Loading project'});
 await expect(skeleton).toBeVisible();
 await expect(skeleton.getByRole('button')).toHaveCount(0);
 await expect(skeleton.locator('.glass-skeleton-block')).toHaveCSS('animation-name','none');
});
test('reduced effects disables skeleton animation independently of system motion',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.goto('/iframe.html?id=components-feedback--reduced-effects&viewMode=story');
 await expect(page.locator('.glass-skeleton-block')).toHaveCSS('animation-name','none');
});

test('conditionally mounted live alert starts empty then announces and keeps its node on update',async({page})=>{
 await page.goto(workspace);
 const alert=page.locator('.glass-alert').filter({hasText:'Request failed'});
 await alert.getByRole('button',{name:'Dismiss Request failed'}).click();
 await expect(alert).toHaveCount(0);
 await page.evaluate(()=>{
  let region:Element|null=null;
  const observer=new MutationObserver(()=>{
   const next=document.querySelector('.glass-alert-message[role="status"]');
   if(next && next!==region){
    region=next;
    next.setAttribute('data-initially-empty',String(!next.textContent?.trim()));
   }
  });
  observer.observe(document.body,{childList:true,subtree:true});
 });
 await page.getByRole('button',{name:'Restore alert'}).click();
 const status=alert.getByRole('status');
 await expect(status).toHaveAttribute('data-initially-empty','true');
 await expect(status).toHaveAttribute('aria-atomic','true');
 await expect(status).toContainText('Request failed');
 await status.evaluate(el=>el.setAttribute('data-persistent','yes'));
 await alert.getByRole('button',{name:'Retry'}).click();
 await expect(status).toHaveAttribute('data-persistent','yes');
 await expect(status).toContainText('Attempt 1.');
 await expect(status.getByRole('button')).toHaveCount(0);
});
test('oversized tooltip stays bounded and can be read with the keyboard while focus remains on trigger',async({page})=>{
 await page.setViewportSize({width:390,height:220});
 await page.goto('/iframe.html?id=components-feedback--long-tooltip&viewMode=story');
 const trigger=page.getByRole('button',{name:'Long help',exact:true});
 await trigger.focus();
 const tip=page.getByRole('tooltip');
 await expect(tip).toBeVisible();
 await expect(trigger).toHaveAttribute('aria-keyshortcuts',/PageDown/);
 await expect(tip).toHaveAttribute('tabindex','-1');
 const hint=tip.locator('.glass-tooltip-scroll-hint');
 await expect(hint).toHaveCSS('position','static');
 await expect.poll(async()=>{const r=await tip.boundingBox();return !!r&&r.y>=7&&r.y+r.height<=213;}).toBe(true);
 await expect.poll(()=>tip.evaluate(el=>el.scrollHeight>el.clientHeight)).toBe(true);
 await trigger.press('PageDown');
 await expect.poll(()=>tip.evaluate(el=>el.scrollTop)).toBeGreaterThan(0);
 await expect.poll(()=>tip.evaluate(el=>{const cue=el.querySelector('.glass-tooltip-scroll-hint');return !!cue&&cue.getBoundingClientRect().bottom<=el.getBoundingClientRect().top+1;})).toBe(true);
 await trigger.press('End');
 await expect.poll(()=>tip.evaluate(el=>Math.abs(el.scrollHeight-el.clientHeight-el.scrollTop))).toBeLessThan(2);
 await trigger.press('Home');
 await expect.poll(()=>tip.evaluate(el=>el.scrollTop)).toBe(0);
 await expect(trigger).toBeFocused();
 await trigger.press('Escape');
 await expect(tip).not.toBeVisible();
 await expect(trigger).toBeFocused();
});

test('Tab skips an overflowing tooltip and reaches the next control',async({page})=>{
 await page.setViewportSize({width:390,height:220});
 await page.goto('/iframe.html?id=components-feedback--long-tooltip&viewMode=story');
 const trigger=page.getByRole('button',{name:'Long help',exact:true});
 const next=page.getByRole('button',{name:'After long help',exact:true});
 await trigger.focus();
 const tip=page.getByRole('tooltip');
 await expect(tip).toBeVisible();
 await expect(trigger).toHaveAttribute('aria-keyshortcuts',/PageDown/);
 await trigger.press('Tab');
 await expect(next).toBeFocused();
 await expect(tip).not.toBeVisible();
 await next.press('Shift+Tab');
 await expect(trigger).toBeFocused();
 await expect(tip).toBeVisible();
});
