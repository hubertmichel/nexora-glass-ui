import { useEffect, useState } from 'react';
import { readEffects, saveEffects, type EffectsMode } from './design/effects';
function initial():EffectsMode{try{return readEffects(window.localStorage);}catch{return 'full';}}
export function useEffectsMode(){
 const [effects,setEffects]=useState<EffectsMode>(initial);
 useEffect(()=>{
  document.body.dataset.effects=effects;
  try{saveEffects(window.localStorage,effects);}catch{}
  return()=>{delete document.body.dataset.effects;};
 },[effects]);
 return {effects,setEffects};
}
