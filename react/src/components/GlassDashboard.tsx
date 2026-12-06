import { useEffect, useState } from 'react';
import { GlassButton, GlassCard, PageHeading } from './Glass';
import { GlassChart, GlassNavigation, GlassSplitView, GlassWidget } from './AdvancedLayouts';
import { defaultLayout, moveWidget, normalizeLayout, readLayout, resizeWidget, saveLayout, templateIds, templates, type DashboardLayout, type DashboardTemplate } from '../design/dashboard';
const groups=[{id:'business',label:'Business intelligence',items:templateIds.slice(0,2).map(id=>({id,label:templates[id].label}))},{id:'engineering',label:'Engineering & AI',items:templateIds.slice(2).map(id=>({id,label:templates[id].label}))}];
function load(){try{return readLayout(window.localStorage);}catch{return defaultLayout();}}
export function GlassDashboard(){
 const [layout,setLayout]=useState<DashboardLayout>(load),[editing,setEditing]=useState(true),[saved,setSaved]=useState(true),[notice,setNotice]=useState('');
 const preset=templates[layout.template];
 useEffect(()=>{try{setSaved(saveLayout(window.localStorage,layout));}catch{setSaved(false);}},[layout]);
 function choose(id:string){if(templateIds.includes(id as DashboardTemplate)){setLayout(defaultLayout(id as DashboardTemplate));setNotice('Loaded '+templates[id as DashboardTemplate].label);}}
 function update(next:DashboardLayout,message:string){setLayout(normalizeLayout(next));setNotice(message);}
 return <div className="dashboard-builder"><PageHeading eyebrow="WORKSPACE BUILDER" title="Dashboard builder">Design your workspace. All metrics are fictional demonstration data.</PageHeading>
 <div className="builder-toolbar"><div><h2>{preset.label}</h2><p>{preset.description}</p></div><div className="builder-actions"><GlassButton aria-pressed={editing} onClick={()=>setEditing(v=>!v)}>{editing?'Finish editing':'Edit layout'}</GlassButton><GlassButton onClick={()=>update(defaultLayout(layout.template),'Layout reset')}>Reset layout</GlassButton></div></div>
 <div className="builder-status"><span>{saved?'Saved on this device':'Local storage unavailable'}</span><span role="status">{notice}</span></div>
 <GlassSplitView value={layout.split} onChange={split=>setLayout(old=>({...old,split}))} primary={<div className="dashboard-widget-grid">{layout.widgets.map((item,i)=>{const widget=preset.widgets.find(w=>w.id===item.id);if(!widget)return null;return <GlassWidget key={item.id} id={item.id} title={widget.title} size={item.size} editable={editing} canMoveEarlier={i>0} canMoveLater={i<layout.widgets.length-1} onMove={delta=>update(moveWidget(layout,item.id,i+delta),widget.title+' moved')} onResize={size=>update(resizeWidget(layout,item.id,size),widget.title+' resized')} onDropWidget={id=>update(moveWidget(layout,id,i),'Widget reordered')}><strong className="widget-value">{widget.value}</strong><p className="widget-trend">{widget.trend}</p><GlassChart label={widget.title} values={widget.series} large={widget.kind==='chart'}/></GlassWidget>;})}</div>} secondary={<GlassCard className="builder-inspector"><div className="eyebrow">WORKSPACE MANAGER</div><h2>Templates</h2><GlassNavigation groups={groups} active={layout.template} onSelect={choose}/><div className="builder-help"><h2>Layout controls</h2><p>Drag the grip to reorder widgets, or use the arrow buttons. Switch between compact and wide. Drag the divider or use its arrow keys.</p><label>Primary panel: {layout.split}%<input aria-label="Primary panel width" type="range" min={45} max={80} value={layout.split} onChange={e=>setLayout(old=>({...old,split:Number(e.target.value)}))}/></label></div></GlassCard>}/>
 </div>;
}
