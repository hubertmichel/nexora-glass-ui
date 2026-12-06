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
