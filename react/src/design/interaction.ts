export interface Command {id:string;label:string;hint?:string;keywords?:string}
export interface Toast {id:string;title:string;description?:string;tone:'success'|'info'|'error'}
export function filterCommands(commands:readonly Command[],query:string):Command[]{
 const words=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
 return commands.filter(c=>words.every(w=>[c.label,c.hint,c.keywords].filter(Boolean).join(' ').toLowerCase().includes(w)));
}
export function addToast(items:readonly Toast[],toast:Toast,limit=4):Toast[]{
 return [...items.filter(t=>t.id!==toast.id),toast].slice(-Math.max(1,limit));
}
export function removeToast(items:readonly Toast[],id:string):Toast[]{return items.filter(t=>t.id!==id);}
