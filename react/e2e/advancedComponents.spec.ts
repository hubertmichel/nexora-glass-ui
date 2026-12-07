import {test,expect} from '@playwright/test';
const table='/iframe.html?id=components-advancedcomponents--data-table&viewMode=story';
const workspace='/iframe.html?id=components-advancedcomponents--workspace&viewMode=story';
test('data table sorts numeric values with keyboard and announces direction',async({page})=>{
 await page.goto(table);
 const grid=page.getByRole('table',{name:'Projects'});
 await expect(grid.getByRole('row').nth(1)).toContainText('Atlas');
 const sort=grid.getByRole('button',{name:'Completion'});
 await sort.focus();await sort.press('Enter');
 await expect(grid.getByRole('columnheader',{name:'Completion'})).toHaveAttribute('aria-sort','ascending');
 await expect(grid.getByRole('row').nth(1)).toContainText('Echo');
 await sort.press('Enter');
 await expect(grid.getByRole('columnheader',{name:'Completion'})).toHaveAttribute('aria-sort','descending');
 await expect(grid.getByRole('row').nth(1)).toContainText('Beacon');
});
test('paging, search and empty results stay consistent',async({page})=>{
 await page.goto(table);
 const grid=page.getByRole('table',{name:'Projects'});
 await page.getByRole('button',{name:'Next page'}).click();
 await expect(grid.getByRole('row').nth(1)).toContainText('Cobalt');
 await expect(page.getByRole('status')).toContainText('Page 2 of 3');
 await page.getByRole('searchbox',{name:'Search Projects'}).fill('Morgan');
 await expect(grid.getByRole('row')).toHaveCount(3);
 await expect(page.getByRole('status')).toContainText('2 of 5 records · Page 1 of 1');
 await expect(page.getByRole('button',{name:'Next page'})).toBeDisabled();
 await page.getByRole('searchbox',{name:'Search Projects'}).fill('no match');
 await expect(grid.getByText('No matching records')).toBeVisible();
 await expect(page.getByRole('status')).toContainText('0 of 5 records');
});
test('native accordion works with keyboard and progress exposes value',async({page})=>{
 await page.goto(workspace);
 const summary=page.locator('summary').filter({hasText:'Quality checks'});
 await summary.focus();await summary.press('Enter');
 await expect(page.getByText('Tests and package integrity.')).toBeVisible();
 await summary.press('Space');
 await expect(page.getByText('Tests and package integrity.')).not.toBeVisible();
 await expect(page.getByRole('progressbar',{name:'Release readiness'})).toHaveAttribute('value','75');
 await expect(page.getByRole('list',{name:'Deployment history'})).toContainText('Pending');
});
test('narrow table scrolls within its own keyboard-focusable region',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto(table);
 const region=page.getByRole('region',{name:'Projects table'});
 await region.focus();await expect(region).toBeFocused();
 expect(await region.evaluate(el=>el.scrollWidth>el.clientWidth)).toBe(true);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(391);
});
