import type { Theme } from '../model';
export interface ThemeDraft {
 version:1; mode:Theme; accent:string; ink:string; backgroundStart:string; backgroundEnd:string; surface:string;
 opacity:number; blur:number; saturation:number; radius:number; motion:number;
}
export const themeStorageKey='nexora-theme-builder-v1';
export const themePresets={
 light:{version:1,mode:'light',accent:'#414ac0',ink:'#203254',backgroundStart:'#a4c9f3',backgroundEnd:'#93a9e3',surface:'#ffffff',opacity:34,blur:28,saturation:155,radius:20,motion:100},
 night:{version:1,mode:'night',accent:'#b5bfff',ink:'#f0f3ff',backgroundStart:'#0c142b',backgroundEnd:'#222652',surface:'#1b264d',opacity:53,blur:28,saturation:155,radius:20,motion:100},
 ocean:{version:1,mode:'light',accent:'#075985',ink:'#12344c',backgroundStart:'#b7e5f4',backgroundEnd:'#83b8dd',surface:'#ffffff',opacity:48,blur:32,saturation:135,radius:24,motion:90},
 graphite:{version:1,mode:'night',accent:'#c9b8ff',ink:'#f5f2ff',backgroundStart:'#171923',backgroundEnd:'#343047',surface:'#272638',opacity:65,blur:20,saturation:120,radius:16,motion:80}
} as const satisfies Record<string,ThemeDraft>;
export type ThemePreset=keyof typeof themePresets;
const hex=/^#[0-9a-f]{6}$/i;
const color=(value:unknown,fallback:string)=>typeof value==='string'&&hex.test(value)?value.toLowerCase():fallback;
const bound=(value:unknown,min:number,max:number,fallback:number)=>typeof value==='number'&&Number.isFinite(value)?Math.min(max,Math.max(min,Math.round(value))):fallback;
export function normalizeTheme(value:unknown):ThemeDraft{
 const raw=value&&typeof value==='object'?value as Partial<ThemeDraft>:{};
 const mode=raw.mode==='night'?'night':'light',base=themePresets[mode];
 return {version:1,mode,accent:color(raw.accent,base.accent),ink:color(raw.ink,base.ink),backgroundStart:color(raw.backgroundStart,base.backgroundStart),backgroundEnd:color(raw.backgroundEnd,base.backgroundEnd),surface:color(raw.surface,base.surface),opacity:bound(raw.opacity,0,100,base.opacity),blur:bound(raw.blur,0,48,base.blur),saturation:bound(raw.saturation,80,200,base.saturation),radius:bound(raw.radius,8,36,base.radius),motion:bound(raw.motion,0,150,base.motion)};
}
function rgb(value:string):[number,number,number]{const safe=color(value,'#000000');return [parseInt(safe.slice(1,3),16),parseInt(safe.slice(3,5),16),parseInt(safe.slice(5,7),16)];}
function luminance(value:string){const [r,g,b]=rgb(value).map(c=>{const v=c/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;});return (r??0)*.2126+(g??0)*.7152+(b??0)*.0722;}
export function contrastRatio(a:string,b:string):number{const l=luminance(a),r=luminance(b);return (Math.max(l,r)+.05)/(Math.min(l,r)+.05);}
export function bestButtonInk(accent:string):string{return contrastRatio(accent,'#ffffff')>=contrastRatio(accent,'#000000')?'#ffffff':'#000000';}
function blend(foreground:string,background:string,opacity:number):string{const fg=rgb(foreground),bg=rgb(background);return '#'+fg.map((v,i)=>Math.round(v*opacity+(bg[i]??0)*(1-opacity)).toString(16).padStart(2,'0')).join('');}
export function themeContrast(value:ThemeDraft){const t=normalizeTheme(value),onAccent=bestButtonInk(t.accent);return {button:contrastRatio(t.accent,onAccent),surface:Math.min(...[t.backgroundStart,t.backgroundEnd].map(bg=>contrastRatio(t.ink,blend(t.surface,bg,t.opacity/100)))),onAccent};}
export function themeVariables(value:ThemeDraft):Record<string,string>{
 const t=normalizeTheme(value),[r,g,b]=rgb(t.surface),seconds=(n:number)=>(n*t.motion/100).toFixed(3)+'s';
 return {'--accent':t.accent,'--ink':t.ink,'--button-on-accent':bestButtonInk(t.accent),'--bg':'linear-gradient(140deg,'+t.backgroundStart+','+t.backgroundEnd+')','--glass':'rgba('+r+','+g+','+b+','+(t.opacity/100)+')','--glass-fallback':t.surface,'--glass-blur':t.blur+'px','--glass-saturation':t.saturation+'%','--radius-sm':Math.max(4,Math.round(t.radius*.4))+'px','--radius-md':Math.max(6,Math.round(t.radius*.6))+'px','--radius-lg':t.radius+'px','--radius-xl':(t.radius+6)+'px','--duration-fast':seconds(.32),'--duration-normal':seconds(.5),'--duration-sidebar':seconds(.52),'--duration-page':seconds(.62)};
}
export function exportThemeCss(value:ThemeDraft):string{const t=normalizeTheme(value);return '/* Import Nexora styles.css first. Add class="'+t.mode+' nexora-custom-theme" to your scope. */\n.nexora-custom-theme {\n'+Object.entries(themeVariables(t)).map(([key,v])=>'  '+key+': '+v+';').join('\n')+'\n  background: var(--bg);\n  color: var(--ink);\n}\n';}
export function exportThemeJson(value:ThemeDraft):string{return JSON.stringify(normalizeTheme(value),null,2);}
export function importThemeJson(source:string):ThemeDraft{const raw:unknown=JSON.parse(source);if(!raw||typeof raw!=='object'||Array.isArray(raw)||(raw as Partial<ThemeDraft>).version!==1||((raw as Partial<ThemeDraft>).mode!=='light'&&(raw as Partial<ThemeDraft>).mode!=='night'))throw new Error('Expected Nexora theme JSON version 1 with a light or night mode.');return normalizeTheme(raw);}
export function readThemeDraft(storage:Pick<Storage,'getItem'>):ThemeDraft{try{const raw=storage.getItem(themeStorageKey);return raw?importThemeJson(raw):normalizeTheme(themePresets.light);}catch{return normalizeTheme(themePresets.light);}}
export function saveThemeDraft(storage:Pick<Storage,'setItem'>,value:ThemeDraft):boolean{try{storage.setItem(themeStorageKey,exportThemeJson(value));return true;}catch{return false;}}
