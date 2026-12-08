import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
const expected={
 core:['GlassSkeleton','GlassAlert','GlassTooltip','GlassDataTable','GlassBadge','GlassProgress','GlassAccordion','GlassTimeline','GlassEmptyState','Avatar','GlassButton','GlassCard','GlassCommandPalette','GlassDialog','GlassDropdown','GlassInput','GlassModal','GlassTabs','GlassToast','Icon','NexoraScope','PageHeading','Sidebar','StatCard','addToast','filterCommands','motionPresets','removeToast','useReducedMotion'],
 layouts:['GlassChart','GlassDashboard','GlassNavigation','GlassSplitView','GlassWidget','clampSplit','defaultLayout','moveWidget','normalizeLayout','readLayout','resizeWidget','saveLayout','storageKey','templateIds','templates'],
 theme:['ThemeBuilder','bestButtonInk','contrastRatio','effectsStorageKey','exportThemeCss','exportThemeJson','importThemeJson','normalizeEffects','normalizeTheme','readEffects','readThemeDraft','saveEffects','saveThemeDraft','themeContrast','themePresets','themeStorageKey','themeVariables','useEffectsMode','useTheme']
};
const root=await import('../package-dist/index.js');
const report={};
for(const [entry,keys] of Object.entries(expected)){
 const module=await import('../package-dist/'+entry+'.js');
 assert.deepEqual(Object.keys(module).sort(),[...keys].sort(),entry+' public API drift');
 for(const key of keys)assert.equal(root[key],module[key],key+' root/subpath identity');
 report[entry]=[...keys].sort();
}
assert.deepEqual(Object.keys(root).sort(),Object.values(expected).flat().sort());
const manifest=JSON.parse(await readFile('package-dist/package.json','utf8'));
assert.equal(manifest.private,false,'Distribution manifest must be publishable');
assert.equal(JSON.parse(await readFile('package.json','utf8')).private,true,'Development workspace must remain private');
const template=JSON.parse(await readFile('package-template.json','utf8'));
const workspace=JSON.parse(await readFile('package.json','utf8'));
assert.equal(manifest.version,template.version);
assert.equal(manifest.version,workspace.version);
assert.match(manifest.version,/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/);
assert.equal(manifest.license,'MIT');
assert.equal(await readFile('package-dist/LICENSE','utf8'),await readFile('../LICENSE','utf8'),'Distribution must preserve the repository license');
await mkdir('quality-reports',{recursive:true});
await writeFile('quality-reports/public-api.json',JSON.stringify(report,null,2));
console.log('Public runtime API contract passed.');
