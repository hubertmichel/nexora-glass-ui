import { useEffect, useLayoutEffect, useId, useRef, useState, type ReactNode, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import type { Theme } from '../model';
import { GlassButton } from './Glass';
import { GlassInput } from './Controls';
import { filterCommands, type Command, type Toast } from '../design/interaction';
import { newToastAnnouncements } from '../design/toastAnnouncements';
export interface GlassModalProps {open:boolean;onClose:()=>void;title:string;children:ReactNode;footer?:ReactNode}
export function GlassModal({open,onClose,title,children,footer}:GlassModalProps){
 const ref=useRef<HTMLDialogElement>(null),uid=useId(),returnFocus=useRef<HTMLElement|null>(null);
 useEffect(()=>{
  const dialog=ref.current;if(!dialog)return;
  if(open&&!dialog.open){returnFocus.current=document.activeElement instanceof HTMLElement?document.activeElement:null;dialog.showModal();dialog.querySelector<HTMLElement>('[data-initial-focus]')?.focus();}
  if(!open&&dialog.open){dialog.close();returnFocus.current?.focus();}
  return ()=>{if(dialog.open){dialog.close();returnFocus.current?.focus();}};
 },[open]);
 return <dialog ref={ref} className="glass-modal glass" aria-labelledby={uid} onCancel={e=>{e.preventDefault();onClose();}} onClick={e=>{if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)onClose();}}}><header className="glass-modal-header"><h2 id={uid}>{title}</h2><GlassButton variant="ghost" size="sm" aria-label="Close dialog" onClick={onClose}>×</GlassButton></header><div className="glass-modal-body">{children}</div>{footer&&<footer className="glass-modal-footer">{footer}</footer>}</dialog>;
}
export interface GlassDialogProps {open:boolean;onClose:()=>void;onConfirm:()=>void;title:string;description:string;confirmLabel?:string;cancelLabel?:string}
export function GlassDialog({open,onClose,onConfirm,title,description,confirmLabel='Confirm',cancelLabel='Cancel'}:GlassDialogProps){
 return <GlassModal open={open} onClose={onClose} title={title} footer={<><GlassButton onClick={onClose}>{cancelLabel}</GlassButton><GlassButton variant="primary" onClick={()=>{onConfirm();onClose();}}>{confirmLabel}</GlassButton></>}><p>{description}</p></GlassModal>;
}
export interface GlassToastProps {items:readonly Toast[];onDismiss:(id:string)=>void;theme?:Theme}
export function GlassToast({items,onDismiss,theme}:GlassToastProps){
 const anchor=useRef<HTMLSpanElement>(null),[inheritedTheme,setInheritedTheme]=useState<Theme|null>(null);
 const previous=useRef<readonly Toast[]>([]);
 const [announcement,setAnnouncement]=useState({sequence:0,text:''});
 useEffect(()=>{
  if(inheritedTheme===null)return;
  const messages=newToastAnnouncements(previous.current,items);
  previous.current=items.map(item=>({...item}));
  if(messages.length)setAnnouncement(old=>({sequence:old.sequence+1,text:messages.join('. ')}));
  else if(!items.some(item=>item.tone!=='error'))setAnnouncement(old=>old.text?{sequence:old.sequence+1,text:''}:old);
 },[items,inheritedTheme]);
 useLayoutEffect(()=>{
  const node=anchor.current;if(!node)return;
  const sync=()=>setInheritedTheme(node.closest('.light,.night')?.classList.contains('night')?'night':'light');
  sync();const observer=new MutationObserver(sync);
  for(let parent:HTMLElement|null=node.parentElement;parent;parent=parent.parentElement)observer.observe(parent,{attributes:true,attributeFilter:['class']});
  return()=>observer.disconnect();
 },[]);
 return <><span ref={anchor} hidden aria-hidden="true"/>{inheritedTheme!==null&&createPortal(<><div className="nexora-scope glass-toast-announcement" role="status" aria-live="polite" aria-atomic="true"><span key={announcement.sequence}>{announcement.text}</span></div><div className={'nexora-scope glass-toast-stack '+(theme??inheritedTheme)} aria-label="Notifications">{items.map(t=><div className="glass glass-toast" key={t.id} data-tone={t.tone}><div role={t.tone==='error'?'alert':undefined}><strong>{t.title}</strong>{t.description&&<small>{t.description}</small>}</div><GlassButton variant="ghost" size="sm" aria-label={'Dismiss '+t.title} onClick={()=>onDismiss(t.id)}>×</GlassButton></div>)}</div></>,document.body)}</>;
}
export interface GlassCommandPaletteProps {open:boolean;onClose:()=>void;commands:readonly Command[];onSelect:(id:string)=>void}
export function GlassCommandPalette({open,onClose,commands,onSelect}:GlassCommandPaletteProps){
 const [query,setQuery]=useState(''),[active,setActive]=useState(0);
 const listRef=useRef<HTMLDivElement>(null),activeRef=useRef<HTMLButtonElement>(null);
 const results=filterCommands(commands,query),selected=results[Math.min(active,Math.max(0,results.length-1))];
 useEffect(()=>{if(!open){setQuery('');setActive(0);}},[open]);
 useEffect(()=>{
  const list=listRef.current,item=activeRef.current;if(!open||!list||!item)return;
  const top=item.offsetTop,bottom=top+item.offsetHeight;
  if(top<list.scrollTop)list.scrollTop=top;
  else if(bottom>list.scrollTop+list.clientHeight)list.scrollTop=bottom-list.clientHeight;
 },[open,selected?.id,query]);
 function choose(id:string){onClose();onSelect(id);}
 function submit(e:FormEvent){e.preventDefault();if(selected)choose(selected.id);}
 return <GlassModal open={open} onClose={onClose} title="Command palette"><form onSubmit={submit}><GlassInput label="Search commands" value={query} onChange={e=>{setQuery(e.target.value);setActive(0);}} onKeyDown={e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const delta=e.key==='ArrowDown'?1:-1;setActive(i=>(Math.min(i,Math.max(0,results.length-1))+delta+results.length)%Math.max(1,results.length));}}} placeholder="Type a command…" data-initial-focus="" autoComplete="off"/><p className="command-hint" aria-live="polite">{results.length} commands · ↑ ↓ and Enter{selected?' · Selected: '+selected.label:''}</p><div ref={listRef} className="glass-command-list">{results.map(c=><button ref={selected?.id===c.id?activeRef:undefined} type="button" className={'glass-command '+(selected?.id===c.id?'command-active':'')} key={c.id} onClick={()=>choose(c.id)}>{c.label}{c.hint&&<small>{c.hint}</small>}</button>)}{!results.length&&<p>No matching commands.</p>}</div></form></GlassModal>;
}
