import test from 'node:test';
import assert from 'node:assert/strict';
import {filterCommands,addToast,removeToast} from '../src/design/interaction.ts';
const commands=[{id:'a',label:'Open modal',keywords:'overlay'},{id:'b',label:'Show toast',hint:'Notification'}];
test('empty search returns all commands',()=>assert.deepEqual(filterCommands(commands,' '),commands));
test('search matches multiple words and keywords case-insensitively',()=>assert.deepEqual(filterCommands(commands,'OPEN overlay'),[commands[0]]));
test('no match returns empty list',()=>assert.deepEqual(filterCommands(commands,'unknown'),[]));
test('toast queue deduplicates and bounds notifications',()=>{let items=[];for(let i=0;i<5;i++)items=addToast(items,{id:String(i),title:'toast',tone:'info'});assert.deepEqual(items.map(t=>t.id),['1','2','3','4']);items=addToast(items,{id:'2',title:'updated',tone:'success'});assert.deepEqual(items.map(t=>t.id),['1','3','4','2']);assert.equal(items.at(-1).title,'updated');});
test('toast dismiss leaves other notifications unchanged',()=>assert.deepEqual(removeToast([{id:'1'},{id:'2'}],'1'),[{id:'2'}]));
