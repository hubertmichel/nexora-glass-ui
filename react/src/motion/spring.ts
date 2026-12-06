import { motionPresets } from '../design/motion.ts';
/** Damped spring integrated with bounded semi-implicit Euler steps. */
export interface SpringState { position:number; velocity:number }
export interface SpringOptions { stiffness:number; damping:number; mass:number }
export const glide:SpringOptions = motionPresets.glide;
export function stepSpring(state:SpringState,target:number,elapsed:number,options=glide):SpringState {
  let {position,velocity}=state;
  let remaining=Math.min(Math.max(elapsed,0),0.05);
  while(remaining>1e-8){
    const dt=Math.min(remaining,1/120);
    const acceleration=(options.stiffness*(target-position)-options.damping*velocity)/options.mass;
    velocity+=acceleration*dt; position+=velocity*dt; remaining-=dt;
  }
  return {position,velocity};
}
export function settled(state:SpringState,target:number) {
  return Math.abs(state.position-target)<0.1 && Math.abs(state.velocity)<0.1;
}
