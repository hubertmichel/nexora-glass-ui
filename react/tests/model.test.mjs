import test from 'node:test';
import assert from 'node:assert/strict';
import { initialState, reducer, unreadCount } from '../src/model.ts';
test('sidebar expands and collapses',()=>{let s=initialState(true);s=reducer(s,{type:'toggle-sidebar'});assert.equal(s.collapsed,false);assert.equal(reducer(s,{type:'collapse'}).collapsed,true);});
test('projects opens sidebar and folds',()=>{let s=reducer(initialState(true),{type:'toggle-projects'});assert.equal(s.collapsed,false);assert.equal(s.projectsOpen,true);assert.equal(reducer(s,{type:'toggle-projects'}).projectsOpen,false);});
test('navigation tracks previous page and collapses on mobile',()=>{const s=reducer(initialState(),{type:'navigate',page:'Messages',mobile:true});assert.equal(s.page,'Messages');assert.equal(s.previous,'Dashboard');assert.equal(s.collapsed,true);});
test('project selection navigates and filters',()=>{const s=reducer(initialState(),{type:'select-project',filter:'Mobile app'});assert.equal(s.page,'Projects');assert.equal(s.filter,'Mobile app');});
test('read message is idempotent and invalid ids are ignored',()=>{let s=initialState();assert.equal(unreadCount(s),3);s=reducer(s,{type:'read-message',id:'sophia'});assert.equal(unreadCount(s),2);assert.equal(s.selectedMessage,'sophia');s=reducer(s,{type:'read-message',id:'sophia'});assert.equal(unreadCount(s),2);assert.equal(reducer(s,{type:'read-message',id:'invalid'}),s);});
test('reading every message clears the count',()=>{let s=initialState();for(const id of ['sophia','lucas','daniel'])s=reducer(s,{type:'read-message',id});assert.equal(unreadCount(s),0);});

test('only visited pages are retained for lazy mounting',()=>{let s=initialState();assert.deepEqual(s.visited,['Dashboard']);s=reducer(s,{type:'navigate',page:'Themes'});s=reducer(s,{type:'select-project',filter:'All projects'});s=reducer(s,{type:'navigate',page:'Themes'});assert.deepEqual(s.visited,['Dashboard','Themes','Projects']);});
