import test from 'node:test';
import assert from 'node:assert/strict';
import { stepSpring, settled } from '../src/motion/spring.ts';
test('spring converges to target with damping',()=>{
  let s={position:0,velocity:0};
  for(let i=0;i<240;i++)s=stepSpring(s,200,1/60);
  assert.ok(settled(s,200));assert.ok(Number.isFinite(s.position));
});
test('retargeting reverses direction and converges',()=>{
  let s={position:0,velocity:0};
  for(let i=0;i<10;i++)s=stepSpring(s,200,1/60);
  for(let i=0;i<240;i++)s=stepSpring(s,-40,1/60);
  assert.ok(settled(s,-40));
});
test('large frame gaps are bounded',()=>{
  const s={position:0,velocity:0};
  assert.deepEqual(stepSpring(s,100,10),stepSpring(s,100,0.05));
});
test('zero or negative elapsed time leaves state unchanged',()=>{
  const s={position:5,velocity:4};
  assert.deepEqual(stepSpring(s,100,0),s);assert.deepEqual(stepSpring(s,100,-1),s);
});
