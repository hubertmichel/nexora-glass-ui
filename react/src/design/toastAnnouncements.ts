import type { Toast } from './interaction';
/** Return newly added or changed non-error messages; dismissals never reannounce surviving items. */
export function newToastAnnouncements(previous:readonly Toast[],current:readonly Toast[]):string[]{
 const byId=new Map(previous.map(t=>[t.id,t]));
 return current.filter(t=>{
  if(t.tone==='error')return false;
  const old=byId.get(t.id);
  return !old||old.tone!==t.tone||old.title!==t.title||old.description!==t.description;
 }).map(t=>[t.title,t.description].filter(Boolean).join('. '));
}
