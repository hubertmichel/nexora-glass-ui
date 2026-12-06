import {test,expect} from '@playwright/test';
for (const story of ['expanded','collapsed','interactive-workspace','interactive-collapsed']){
 test('toolbar and sidebar share theme: '+story,async({page})=>{
  await page.goto('/?path=/story/components-sidebar--'+story+'&globals=theme:night');
  const frame=page.frameLocator('#storybook-preview-iframe');
  const toggle=frame.getByRole('switch',{name:'Night mode'});
  const scope=frame.locator('.nexora-story');
  await expect(scope).toHaveClass(/\bnight\b/);
  await expect(toggle).toHaveAttribute('aria-checked','true');
  await toggle.click();
  await expect(scope).toHaveClass(/\blight\b/);
  await expect(toggle).toHaveAttribute('aria-checked','false');
  await toggle.click();
  await expect(scope).toHaveClass(/\bnight\b/);
  await expect(toggle).toHaveAttribute('aria-checked','true');
 });
}
test('nested themes use local primary foreground and mobile sidebar tokens',async({page})=>{
 await page.setViewportSize({width:480,height:800});
 await page.goto('/iframe.html?id=components-glassbutton--nested-theme-scopes&viewMode=story');
 const light=page.getByRole('button',{name:'Light primary'}),night=page.getByRole('button',{name:'Night primary'});
 await expect(light).toHaveCSS('color','rgb(255, 255, 255)');
 await expect(light).toHaveCSS('background-color','rgb(65, 74, 192)');
 await expect(night).toHaveCSS('color','rgb(24, 35, 72)');
 await expect(night).toHaveCSS('background-color','rgb(181, 191, 255)');
 await expect(page.locator('[data-test-scope="light"] .sidebar')).toHaveCSS('background-color','rgba(225, 234, 255, 0.92)');
 await expect(page.locator('[data-test-scope="night"] .sidebar')).toHaveCSS('background-color','rgba(26, 35, 68, 0.94)');
});
