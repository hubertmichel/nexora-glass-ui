import { useId } from 'react';
import type { EffectsMode } from '../design/effects';
import { GlassDropdown } from './Controls';
import { Avatar, GlassCard, GlassButton, PageHeading, StatCard } from './Glass';
import { messages, projects, type ProjectFilter, type Theme } from '../model';
function Days() { return <div className="days">{['Mon','Tue','Wed','Thu','Fri'].map(d=><span key={d}>{d}</span>)}</div>; }
export function Dashboard() {
 const area=useId(), line=useId();
 return <><PageHeading eyebrow="OVERVIEW" title="Good morning, Emma.">A little progress every day makes a difference.</PageHeading>
 <div className="stats"><StatCard label="Total projects" value="24" trend="↗ 20% this month"/><StatCard label="Completion" value="87%" trend="↗ 6% this month"/><StatCard label="Team members" value="12" trend="↗ 9% this month"/><StatCard label="Revenue" value="$48,320" trend="↗ 18% this month"/></div>
 <GlassCard><h2>Project activity</h2><p className="muted">Tasks completed over time</p>
 <svg className="activity" viewBox="0 0 300 130" preserveAspectRatio="none" role="img" aria-label="Illustrative upward activity trend"><defs><linearGradient id={area} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#8985f6" stopOpacity=".5"/><stop offset="1" stopColor="#8985f6" stopOpacity="0"/></linearGradient><linearGradient id={line}><stop stopColor="#8575e9"/><stop offset="1" stopColor="#63c7e9"/></linearGradient></defs><path d="M0 20H300M0 55H300M0 90H300M0 125H300" stroke="currentColor" opacity=".13" fill="none"/><path d="M0 113C20 110 25 86 48 90S79 105 99 76 129 42 150 61 184 73 204 45 234 61 252 34 281 15 300 8V130H0Z" fill={'url(#'+area+')'}/><path d="M0 113C20 110 25 86 48 90S79 105 99 76 129 42 150 61 184 73 204 45 234 61 252 34 281 15 300 8" stroke={'url(#'+line+')'} strokeWidth="3" fill="none"/></svg><Days/></GlassCard></>;
}
export function Analytics() {
 return <><PageHeading eyebrow="INSIGHTS" title="Analytics">Your workspace in numbers.</PageHeading><div className="stats"><StatCard label="Tasks completed" value="142" trend="↗ 18%"/><StatCard label="Team members" value="12" trend="↗ 9%"/></div><GlassCard><h2>Weekly performance</h2><div className="bars" role="img" aria-label="Illustrative weekly performance">{[40,65,52,85,100].map((n,i)=><i key={i} style={{height:n+'%'}}/>)}</div><Days/></GlassCard></>;
}
export function Projects({filter}:{filter:ProjectFilter}) {
 return <><PageHeading eyebrow="YOUR WORK" title={filter}>Ideas becoming reality.</PageHeading>{projects.filter(p=>filter==='All projects'||p.name===filter).map(p=><GlassCard key={p.name}><h2>{p.name}</h2><small>{p.description} · {p.progress}%</small><div className="progress" role="progressbar" aria-label={p.name} aria-valuenow={p.progress}><i style={{width:p.progress+'%'}}/></div></GlassCard>)}</>;
}
export function Messages({read,selected,onRead}:{read:readonly string[];selected:string|null;onRead:(id:string)=>void}) {
 const unread=messages.filter(m=>!read.includes(m.id)).length;
 const detail=messages.find(m=>m.id===selected);
 return <><PageHeading eyebrow="COMMUNICATION" title="Messages"><span aria-live="polite">{unread?unread+' unread conversation'+(unread===1?'':'s'):'You’re all caught up'}</span></PageHeading><div className="glass inbox">{messages.map(m=><button type="button" key={m.id} className={'message '+(selected===m.id?'selected':'')} aria-pressed={selected===m.id} onClick={()=>onRead(m.id)}><Avatar initials={m.initials}/><span className="copy"><b>{m.sender}</b><small>{m.preview}</small></span><time>{m.time}</time>{!read.includes(m.id)&&<i className="unread-dot" aria-label="Unread"/>}</button>)}</div><div aria-live="polite">{detail&&<GlassCard key={detail.id} className="message-detail"><h2>{detail.sender}</h2><p>{detail.body}</p></GlassCard>}</div></>;
}
export function Settings({theme,onTheme,effects='full',onEffects}:{theme:Theme;onTheme:()=>void;effects?:EffectsMode;onEffects?:(mode:EffectsMode)=>void}) {
 return <><PageHeading eyebrow="PREFERENCES" title="Settings">Make Nexora yours.</PageHeading><GlassCard className="setting"><span>Appearance</span><GlassButton onClick={onTheme}>Switch to {theme==='night'?'light':'night'}</GlassButton></GlassCard>{onEffects&&<GlassCard><h2>Rendering preferences</h2><GlassDropdown label="Glass effects" value={effects} options={[{value:'full',label:'Full glass effects'},{value:'reduced',label:'Reduced effects (opaque surfaces)'}]} onChange={e=>onEffects(e.target.value==='reduced'?'reduced':'full')}/><p className="muted">Reduced effects disable blur and pointer highlights. System reduced motion and reduced transparency preferences still apply.</p></GlassCard>}</>;
}
