import { useEffect, useRef } from 'react';
import { useReducedMotion } from './useReducedMotion';
/** Pointer-local light, coalesced to one paint per animation frame; no React rerenders. */
export function useGlassLight(){
  const ref=useRef<HTMLElement>(null);
  const reduced=useReducedMotion();
  useEffect(()=>{
    const element=ref.current;if(!element)return;
    const fine=window.matchMedia('(hover: hover) and (pointer: fine)');
    let frame=0,x=50,y=0;
    const reset=()=>{
      if(frame)cancelAnimationFrame(frame);frame=0;
      element.style.setProperty('--light-x','50%');element.style.setProperty('--light-y','0%');
      element.removeAttribute('data-lit');
    };
    const move=(event:PointerEvent)=>{
      if(reduced||!fine.matches||event.pointerType==='touch')return;
      const rect=element.getBoundingClientRect();
      if(!rect.width||!rect.height)return;
      x=Math.max(0,Math.min(100,(event.clientX-rect.left)/rect.width*100));
      y=Math.max(0,Math.min(100,(event.clientY-rect.top)/rect.height*100));
      if(!frame)frame=requestAnimationFrame(()=>{
        frame=0;element.style.setProperty('--light-x',x+'%');
        element.style.setProperty('--light-y',y+'%');element.setAttribute('data-lit','');
      });
    };
    element.addEventListener('pointermove',move,{passive:true});
    element.addEventListener('pointerleave',reset);
    element.addEventListener('pointercancel',reset);
    fine.addEventListener('change',reset);
    return()=>{reset();element.removeEventListener('pointermove',move);element.removeEventListener('pointerleave',reset);element.removeEventListener('pointercancel',reset);fine.removeEventListener('change',reset);};
  },[reduced]);
  return ref;
}
