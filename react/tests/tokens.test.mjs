import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {motionPresets} from '../src/design/motion.ts';
import {glide,stepSpring,settled} from '../src/motion/spring.ts';
const css=readFileSync(new URL('../src/design/tokens.css',import.meta.url),'utf8');
test('semantic light and night colors define matching token names',()=>{
 const keys=block=>new Set([...block.matchAll(/--([\w-]+):/g)].map(m=>m[1]));
 const root=keys(css.split('.night')[0]),night=keys(css.split('.night')[1]);
 for(const token of ['ink','muted','accent','glass','edge','selected','bg','glass-rim','glass-shade','glass-light','glass-depth']){assert.ok(root.has(token),token);assert.ok(night.has(token),token);}
});
test('default motion retains v0.3 behavior',()=>assert.deepEqual(glide,{stiffness:300,damping:27,mass:1}));
test('all named motion presets converge',()=>{for(const options of Object.values(motionPresets)){let s={position:0,velocity:0};for(let i=0;i<240;i++)s=stepSpring(s,100,1/60,options);assert.ok(settled(s,100));}});

const styles=readFileSync(new URL('../src/styles.css',import.meta.url),'utf8');
test('theme-scoped foreground and mobile surface are declared in both palettes',()=>{
 const [light,night]=css.split('.night');
 for(const name of ['button-on-accent','trend-positive','sidebar-mobile']){assert.match(light,new RegExp('--'+name+':'));assert.match(night,new RegExp('--'+name+':'));}
 assert.doesNotMatch(styles,/\.night\s+\.(glass-button--primary|sidebar|switch|stat)/);
});
function luminance(hex){const rgb=hex.match(/../g).map(c=>parseInt(c,16)/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4);return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;}
test('primary button palette meets WCAG AA normal-text contrast in both themes',()=>{
 for(const block of css.split('.night')){const a=block.match(/--accent:\s*#([0-9a-f]{6})/i)[1];const b=block.match(/--button-on-accent:\s*#([0-9a-f]{6})/i)[1];const values=[luminance(a),luminance(b)].sort((x,y)=>y-x);assert.ok((values[0]+.05)/(values[1]+.05)>=4.5);}
});
