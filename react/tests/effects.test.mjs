import test from 'node:test';
import assert from 'node:assert/strict';
import {effectsStorageKey,normalizeEffects,readEffects,saveEffects} from '../src/design/effects.ts';
test('effects preference only accepts supported modes',()=>{for(const v of [undefined,null,'unknown',{},'full'])assert.equal(normalizeEffects(v),'full');assert.equal(normalizeEffects('reduced'),'reduced');});
test('effects preference is persisted and storage failures are safe',()=>{const store=new Map(),storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};assert.equal(readEffects(storage),'full');assert.equal(saveEffects(storage,'reduced'),true);assert.equal(store.get(effectsStorageKey),'reduced');assert.equal(readEffects(storage),'reduced');assert.equal(readEffects({getItem(){throw Error('blocked')}}),'full');assert.equal(saveEffects({setItem(){throw Error('quota')}},'reduced'),false);});
