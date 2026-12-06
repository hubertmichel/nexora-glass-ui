import { useId, useRef, useState, type ReactNode, type PointerEvent, type KeyboardEvent } from 'react';
import { GlassButton, GlassCard } from './Glass';
import { clampSplit, type WidgetSize } from '../design/dashboard';
export interface GlassChartProps {label:string;values:readonly number[];large?:boolean}
export function GlassChart({label,values,large=false}:GlassChartProps){
 const uid=useId(),[active,setActive]=useState<number|null>(null);
 const data=values.filter(Number.isFinite),min=Math.min(0,...data),max=Math.max(1,...data),range=max-min||1;
 const x=(i:number)=>12+i*256/Math.max(1,data.length-1),y=(v:number)=>90-(v-min)*72/range;
 const points=data.map((v,i)=>x(i)+','+y(v)).join(' ');
 const selected=active===null?null:data[active];
 return <div className={'glass-chart '+(large?'large':'')}><svg viewBox="0 0 280 106" role="img" aria-labelledby={uid}><title id={uid}>{label}: {data.join(', ')}</title>{[18,42,66,90].map(t=><line key={t} x1="12" x2="268" y1={t} y2={t} stroke="currentColor" opacity=".12"/>)}<polyline points={points} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinejoin="round"/>{data.map((v,i)=><circle key={i} cx={x(i)} cy={y(v)} r={active===i?5:3} fill="var(--accent)" onPointerEnter={()=>setActive(i)} onPointerLeave={()=>setActive(null)}/>)}</svg>{large&&<div className="chart-periods" aria-label={label+' periods'}>{data.map((v,i)=><button type="button" key={i} aria-pressed={active===i} aria-label={'Period '+(i+1)+': '+v} onFocus={()=>setActive(i)} onClick={()=>setActive(i)}>Period {i+1}</button>)}</div>}{large&&<p className="chart-reading" aria-live="polite">{selected===null||selected===undefined?'Select a period': 'Period '+((active??0)+1)+' · '+selected}</p>}</div>;
}
export interface GlassSplitViewProps {value:number;onChange:(value:number)=>void;primary:ReactNode;secondary:ReactNode;label?:string}
export function GlassSplitView({value,onChange,primary,secondary,label='Dashboard panels'}:GlassSplitViewProps){
 const root=useRef<HTMLDivElement>(null),dragging=useRef<number|null>(null);
 const update=(e:PointerEvent<HTMLDivElement>)=>{const r=root.current?.getBoundingClientRect();if(r&&r.width>0)onChange(clampSplit((e.clientX-r.left)/r.width*100));};
 const key=(e:KeyboardEvent<HTMLDivElement>)=>{const target=e.key==='ArrowLeft'?value-2:e.key==='ArrowRight'?value+2:e.key==='Home'?45:e.key==='End'?80:null;if(target!==null){e.preventDefault();onChange(clampSplit(target));}};
 return <div className="glass-split" ref={root} style={{gridTemplateColumns:'minmax(0,'+value+'fr) 12px minmax(0,'+(100-value)+'fr)'}}><div className="glass-split-primary">{primary}</div><div className="glass-split-handle" role="separator" aria-label={label} aria-orientation="vertical" aria-valuemin={45} aria-valuemax={80} aria-valuenow={value} tabIndex={0} onKeyDown={key} onPointerDown={e=>{if(e.button!==0)return;dragging.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId);update(e);}} onPointerMove={e=>{if(dragging.current===e.pointerId)update(e);}} onPointerUp={e=>{if(dragging.current===e.pointerId){update(e);dragging.current=null;}}} onPointerCancel={()=>{dragging.current=null;}} onLostPointerCapture={()=>{dragging.current=null;}}/><div className="glass-split-secondary">{secondary}</div></div>;
}
export interface GlassWidgetProps {id:string;title:string;size:WidgetSize;children:ReactNode;onResize:(size:WidgetSize)=>void;onMove:(delta:number)=>void;onDropWidget:(id:string)=>void;canMoveEarlier:boolean;canMoveLater:boolean;editable?:boolean}
export function GlassWidget({id,title,size,children,onResize,onMove,onDropWidget,canMoveEarlier,canMoveLater,editable=true}:GlassWidgetProps){
 const [over,setOver]=useState(false);
 return <GlassCard className={'dashboard-widget '+(size===2?'wide':'')+(over?' drop-target':'')} data-widget-id={id} onDragOver={e=>{if(editable&&e.dataTransfer.types.includes('application/x-nexora-widget')){e.preventDefault();e.dataTransfer.dropEffect='move';setOver(true);}}} onDragLeave={e=>{if(!(e.relatedTarget instanceof Node)||!e.currentTarget.contains(e.relatedTarget))setOver(false);}} onDrop={e=>{e.preventDefault();setOver(false);if(editable){const source=e.dataTransfer.getData('application/x-nexora-widget');if(source&&source!==id)onDropWidget(source);}}}>
 <div className="widget-heading"><h2>{title}</h2>{editable&&<span className="widget-grip" draggable onDragStart={e=>{e.dataTransfer.setData('application/x-nexora-widget',id);e.dataTransfer.effectAllowed='move';}} title="Drag to reorder" aria-hidden="true">⠿</span>}</div>{children}{editable&&<div className="widget-actions"><GlassButton size="sm" disabled={!canMoveEarlier} aria-label={'Move '+title+' earlier'} onClick={()=>onMove(-1)}>←</GlassButton><GlassButton size="sm" disabled={!canMoveLater} aria-label={'Move '+title+' later'} onClick={()=>onMove(1)}>→</GlassButton><GlassButton size="sm" aria-label={(size===2?'Compact':'Wide')+' '+title} onClick={()=>onResize(size===2?1:2)}>{size===2?'Compact':'Wide'}</GlassButton></div>}</GlassCard>;
}
export interface NavigationGroup {id:string;label:string;items:readonly {id:string;label:string}[]}
export function GlassNavigation({groups,active,onSelect}:{groups:readonly NavigationGroup[];active:string;onSelect:(id:string)=>void}){
 const uid=useId(),[closed,setClosed]=useState<string[]>([]);
 return <nav className="glass-nested-nav" aria-label="Dashboard templates">{groups.map(g=>{const open=!closed.includes(g.id);return <div key={g.id}><button className="nested-group" type="button" aria-expanded={open} aria-controls={uid+'-'+g.id} onClick={()=>setClosed(old=>open?[...old,g.id]:old.filter(x=>x!==g.id))}><span>{g.label}</span><span aria-hidden="true">{open?'−':'+'}</span></button><div id={uid+'-'+g.id} hidden={!open}>{g.items.map(item=><button type="button" className="nested-item" key={item.id} aria-current={active===item.id?'page':undefined} onClick={()=>onSelect(item.id)}>{item.label}</button>)}</div></div>;})}</nav>;
}
