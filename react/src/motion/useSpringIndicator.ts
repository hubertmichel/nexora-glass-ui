import { useLayoutEffect, useRef } from 'react';
import { stepSpring, settled, type SpringState } from './spring';
import { useReducedMotion } from './useReducedMotion';
/** Tracks active navigation geometry, including the moving Projects accordion. */
export function useSpringIndicator(active:string){
  const navRef=useRef<HTMLElement>(null);
  const indicatorRef=useRef<HTMLSpanElement>(null);
  const current=useRef<SpringState|null>(null);
  const reduced=useReducedMotion();
  useLayoutEffect(()=>{
    const nav=navRef.current, indicator=indicatorRef.current;
    if(!nav||!indicator)return;
    const button=nav.querySelector<HTMLElement>('[data-motion-active="true"]');
    if(!button)return;
    let target=0, frame=0, previous=0;
    const paint=(y:number)=>{indicator.style.transform='translate3d(0,'+y+'px,0)';};
    const tick=(now:number)=>{
      frame=0;
      const dt=previous?Math.min((now-previous)/1000,0.05):1/60;
      previous=now;
      const next=stepSpring(current.current??{position:target,velocity:0},target,dt);
      if(settled(next,target)){current.current={position:target,velocity:0};paint(target);previous=0;return;}
      current.current=next;paint(next.position);frame=requestAnimationFrame(tick);
    };
    const measure=()=>{
      const n=nav.getBoundingClientRect(), b=button.getBoundingClientRect();
      target=b.top-n.top;
      indicator.style.height=b.height+'px';
      indicator.style.opacity='1';
      if(reduced||current.current===null){
        if(frame)cancelAnimationFrame(frame);
        frame=0;previous=0;current.current={position:target,velocity:0};paint(target);
      }else if(!frame&&!settled(current.current,target)){previous=0;frame=requestAnimationFrame(tick);}
    };
    measure();
    const observer=new ResizeObserver(measure);
    observer.observe(nav);observer.observe(button);
    const submenu=nav.querySelector('.submenu');if(submenu)observer.observe(submenu);
    window.addEventListener('resize',measure);
    return()=>{observer.disconnect();window.removeEventListener('resize',measure);if(frame)cancelAnimationFrame(frame);};
  },[active,reduced]);
  return {navRef,indicatorRef};
}
