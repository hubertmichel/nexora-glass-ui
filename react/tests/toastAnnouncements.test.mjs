import test from 'node:test';
import assert from 'node:assert/strict';
import {newToastAnnouncements} from '../src/design/toastAnnouncements.ts';
const toast=(id,title,tone='info',description)=>({id,title,tone,description});
test('announces new success and info messages but not errors',()=>{
 assert.deepEqual(newToastAnnouncements([],[toast('1','Saved','success'),toast('2','Offline','error'),toast('3','Ready','info','Workspace ready')]),['Saved','Ready. Workspace ready']);
});
test('does not reannounce surviving messages on dismissal or rerender',()=>{
 const a=toast('1','Saved'),b=toast('2','Ready');
 assert.deepEqual(newToastAnnouncements([a,b],[b]),[]);
 assert.deepEqual(newToastAnnouncements([b],[{...b}]),[]);
});
test('announces changed content or a new ID with identical text',()=>{
 const a=toast('1','Saved');
 assert.deepEqual(newToastAnnouncements([a],[toast('1','Updated'),toast('2','Saved')]),['Updated','Saved']);
});
