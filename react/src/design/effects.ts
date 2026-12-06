export type EffectsMode='full'|'reduced';
export const effectsStorageKey='nexora-effects-v1';
export function normalizeEffects(value:unknown):EffectsMode{return value==='reduced'?'reduced':'full';}
export function readEffects(storage:Pick<Storage,'getItem'>):EffectsMode{try{return normalizeEffects(storage.getItem(effectsStorageKey));}catch{return 'full';}}
export function saveEffects(storage:Pick<Storage,'setItem'>,mode:EffectsMode):boolean{try{storage.setItem(effectsStorageKey,normalizeEffects(mode));return true;}catch{return false;}}
