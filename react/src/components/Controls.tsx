import { useId, useRef, type InputHTMLAttributes, type SelectHTMLAttributes, type ReactNode, type KeyboardEvent } from 'react';
export interface GlassInputProps extends InputHTMLAttributes<HTMLInputElement> { label:string; hint?:string; error?:string }
export function GlassInput({label,hint,error,id,className='','aria-invalid':invalid,'aria-describedby':describedBy,...props}:GlassInputProps){
 const uid=useId(),fieldId=id??uid;
 const descriptionIds=[...new Set([...(describedBy??'').split(/\s+/).filter(Boolean),...((error||hint)?[fieldId+'-hint']:[])])].join(' ')||undefined;
 return <div className={'glass-field '+className}><label htmlFor={fieldId}>{label}</label><input {...props} id={fieldId} className="glass-control" aria-invalid={error?true:invalid} aria-describedby={descriptionIds}/>{(error||hint)&&<small id={fieldId+'-hint'} className={error?'field-error':''}>{error||hint}</small>}</div>;
}
export interface GlassDropdownProps extends SelectHTMLAttributes<HTMLSelectElement> {label:string; options:readonly {value:string;label:string;disabled?:boolean}[]}
export function GlassDropdown({label,options,id,className='',...props}:GlassDropdownProps){
 const uid=useId(),fieldId=id??uid;
 return <div className={'glass-field '+className}><label htmlFor={fieldId}>{label}</label><select {...props} id={fieldId} className="glass-control">{options.map(o=><option key={o.value} value={o.value} disabled={o.disabled}>{o.label}</option>)}</select></div>;
}
export interface GlassTab {id:string;label:string;content:ReactNode}
export interface GlassTabsProps {tabs:readonly GlassTab[];value:string;onChange:(id:string)=>void;label:string}
export function GlassTabs({tabs,value,onChange,label}:GlassTabsProps){
 const uid=useId(),refs=useRef<Array<HTMLButtonElement|null>>([]);
 const active=tabs.some(t=>t.id===value)?value:tabs[0]?.id;
 function key(e:KeyboardEvent<HTMLButtonElement>,i:number){
  let next:number;
  switch(e.key){case 'ArrowRight':next=(i+1)%tabs.length;break;case 'ArrowLeft':next=(i+tabs.length-1)%tabs.length;break;case 'Home':next=0;break;case 'End':next=tabs.length-1;break;default:return;}
  const tab=tabs[next];if(!tab)return;e.preventDefault();onChange(tab.id);refs.current[next]?.focus();
 }
 return <div><div className="glass-tabs" role="tablist" aria-label={label}>{tabs.map((t,i)=><button type="button" ref={el=>{refs.current[i]=el;}} key={t.id} role="tab" id={uid+'-tab-'+t.id} aria-controls={uid+'-panel-'+t.id} aria-selected={t.id===active} tabIndex={t.id===active?0:-1} onClick={()=>onChange(t.id)} onKeyDown={e=>key(e,i)}>{t.label}</button>)}</div>{tabs.map(t=><div key={t.id} role="tabpanel" id={uid+'-panel-'+t.id} aria-labelledby={uid+'-tab-'+t.id} tabIndex={0} hidden={t.id!==active} className="glass-tab-panel">{t.content}</div>)}</div>;
}
