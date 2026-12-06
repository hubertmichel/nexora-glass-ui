import { useEffect, useRef } from 'react';
import { useReducedMotion } from './useReducedMotion';
/** Coalesce both geometry reads and pointer-light writes to one animation frame. */
export function useGlassLight(enabled=true){
 const ref=useRef<HTMLElement>(null),reduced=useReducedMotion();
 useEffect(()=>{
  const element=ref.current;if(!element)return;
  const fine=window.matchMedia('(hover: hover) and (pointer: fine)');
  const transparency=window.matchMedia('(prefers-reduced-transparency: reduce)');
  let frame=0,clientX=0,clientY=0;
  const reset=()=>{
   if(frame)cancelAnimationFrame(frame);frame=0;
   element.style.removeProperty('--light-x');element.style.removeProperty('--light-y');element.removeAttribute('data-lit');
  };
  const allowed=()=>enabled&&!reduced&&!transparency.matches&&fine.matches&&!document.hidden;
  const paint=()=>{
   frame=0;if(!allowed())return;
   const rect=element.getBoundingClientRect();if(!rect.width||!rect.height)return;
   const x=Math.max(0,Math.min(100,(clientX-rect.left)/rect.width*100)),y=Math.max(0,Math.min(100,(clientY-rect.top)/rect.height*100));
   element.style.setProperty('--light-x',x+'%');element.style.setProperty('--light-y',y+'%');element.setAttribute('data-lit','');
  };
  const move=(event:PointerEvent)=>{if(!allowed()||event.pointerType==='touch')return;clientX=event.clientX;clientY=event.clientY;if(!frame)frame=requestAnimationFrame(paint);};
  element.addEventListener('pointermove',move,{passive:true});element.addEventListener('pointerleave',reset);element.addEventListener('pointercancel',reset);
  fine.addEventListener('change',reset);transparency.addEventListener('change',reset);document.addEventListener('visibilitychange',reset);
  return()=>{reset();element.removeEventListener('pointermove',move);element.removeEventListener('pointerleave',reset);element.removeEventListener('pointercancel',reset);fine.removeEventListener('change',reset);transparency.removeEventListener('change',reset);document.removeEventListener('visibilitychange',reset);};
 },[enabled,reduced]);
 return ref;
}
