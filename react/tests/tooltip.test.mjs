import test from 'node:test';
import assert from 'node:assert/strict';
import {placeTooltip,fitTooltip} from '../src/design/tooltip.ts';
const viewport={width:400,height:300},tip={width:160,height:48};
test('preferred top and bottom positions align to anchor center',()=>{
 const anchor={left:180,right:220,top:100,bottom:140};
 assert.deepEqual(placeTooltip(anchor,tip,viewport),{placement:'top',left:120,top:52});
 assert.deepEqual(placeTooltip(anchor,tip,viewport,'bottom'),{placement:'bottom',left:120,top:140});
});
test('flips at viewport edges and clamps horizontal position',()=>{
 assert.deepEqual(placeTooltip({left:350,right:390,top:10,bottom:50},tip,viewport),{placement:'bottom',left:232,top:50});
 assert.deepEqual(placeTooltip({left:0,right:40,top:250,bottom:290},tip,viewport,'bottom'),{placement:'top',left:8,top:202});
});
test('constrained vertical space chooses the larger side and clamps',()=>{
 assert.deepEqual(placeTooltip({left:180,right:220,top:100,bottom:140},{width:160,height:200},viewport),{placement:'bottom',left:120,top:92});
});

test('oversized tooltips fit the available side instead of covering the trigger',()=>{
 const anchor={left:180,right:220,top:24,bottom:68};
 assert.deepEqual(fitTooltip(anchor,{width:160,height:900},{width:400,height:220}),{placement:'bottom',left:120,top:68,maxHeight:144});
});
test('extremely short viewports still bound the tooltip height',()=>{
 const fit=fitTooltip({left:20,right:60,top:8,bottom:32},{width:100,height:900},{width:120,height:40});
 assert.equal(fit.maxHeight,24);
 assert.equal(fit.top,8);
});
