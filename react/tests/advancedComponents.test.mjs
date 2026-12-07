import test from 'node:test';
import assert from 'node:assert/strict';
import {filterRows,sortRows,paginateRows,normalizePageSize,normalizeProgress} from '../src/design/advancedComponents.ts';
const rows=[{id:'a',n:10,name:'Item 10'},{id:'b',n:2,name:'Item 2'},{id:'c',n:null,name:'Other'},{id:'d',n:2,name:'item 2'}];
test('filter ignores case and surrounding whitespace, preserves source',()=>{
 assert.deepEqual(filterRows(rows,' ITEM 2 ',r=>[r.name,r.n]).map(r=>r.id),['b','d']);
 assert.deepEqual(filterRows(rows,' ',r=>[r.name]),rows);
 assert.equal(rows.length,4);
});
test('numeric sort is stable and missing stays last in both directions',()=>{
 assert.deepEqual(sortRows(rows,r=>r.n,'ascending').map(r=>r.id),['b','d','a','c']);
 assert.deepEqual(sortRows(rows,r=>r.n,'descending').map(r=>r.id),['a','b','d','c']);
 assert.deepEqual(rows.map(r=>r.id),['a','b','c','d']);
});
test('text sorts natural numeric labels without changing input',()=>{
 assert.deepEqual(sortRows(rows,r=>r.name,'ascending').map(r=>r.id),['b','d','a','c']);
});
test('pagination clamps empty and out-of-range requests',()=>{
 assert.deepEqual(paginateRows(rows,99,3),{page:1,pageCount:2,pageSize:3,items:[rows[3]]});
 assert.deepEqual(paginateRows([],99,2),{page:0,pageCount:1,pageSize:2,items:[]});
 assert.equal(paginateRows(rows,-2,2).page,0);
 assert.equal(normalizePageSize(Infinity),10);
 assert.equal(normalizePageSize(0),1);
 assert.equal(normalizePageSize(500),100);
});
test('progress clamps invalid and overflowing values',()=>{
 assert.deepEqual(normalizeProgress(150),{value:100,max:100,percent:100});
 assert.deepEqual(normalizeProgress(-10),{value:0,max:100,percent:0});
 assert.deepEqual(normalizeProgress(NaN,0),{value:0,max:100,percent:0});
 assert.deepEqual(normalizeProgress(1,3),{value:1,max:3,percent:33});
});
