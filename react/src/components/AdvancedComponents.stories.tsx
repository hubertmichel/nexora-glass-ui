import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassCard, GlassButton } from './Glass';
import { GlassDataTable, GlassBadge, GlassProgress, GlassAccordion, GlassTimeline, GlassEmptyState, type GlassDataColumn, type GlassTone } from './AdvancedComponents';

type Project = { id: string; name: string; owner: string; completion: number; status: string; tone: GlassTone };
const projects: Project[] = [
  {id:'p1',name:'Atlas',owner:'Morgan',completion:72,status:'In progress',tone:'info'},
  {id:'p2',name:'Beacon',owner:'Alex',completion:100,status:'Complete',tone:'success'},
  {id:'p3',name:'Cobalt',owner:'Sam',completion:20,status:'Blocked',tone:'error'},
  {id:'p4',name:'Delta',owner:'Taylor',completion:48,status:'At risk',tone:'warning'},
  {id:'p5',name:'Echo',owner:'Morgan',completion:0,status:'Planned',tone:'neutral'}
];
const columns: GlassDataColumn<Project>[] = [
  {id:'name',label:'Project',value:row=>row.name},
  {id:'owner',label:'Owner',value:row=>row.owner},
  {id:'progress',label:'Completion',value:row=>row.completion,render:row=><GlassProgress label={row.name+' completion'} value={row.completion}/>},
  {id:'status',label:'Status',value:row=>row.status,render:row=><GlassBadge tone={row.tone}>{row.status}</GlassBadge>}
];
function ProjectTable(){return <GlassCard><GlassDataTable label="Projects" rows={projects} columns={columns} getRowId={row=>row.id} pageSize={2}/></GlassCard>;}
function Overview(){
 return <div className="glass-advanced-demo">
  <ProjectTable/>
  <GlassCard><h2>Delivery progress</h2><GlassProgress label="Release readiness" value={75}/><div className="glass-badge-row">{(['neutral','info','success','warning','error'] as const).map(tone=><GlassBadge key={tone} tone={tone}>{tone}</GlassBadge>)}</div></GlassCard>
  <GlassCard><h2>Deployment history</h2><GlassTimeline label="Deployment history" items={[
   {id:'1',title:'Build verified',time:'09:10',dateTime:'2026-12-07T09:10:00Z',description:'Unit and browser checks passed.',status:'Complete',tone:'success'},
   {id:'2',title:'Release staged',time:'09:18',dateTime:'2026-12-07T09:18:00Z',description:'Waiting for human review.',status:'Pending',tone:'warning'}
  ]}/></GlassCard>
  <GlassCard><GlassAccordion label="Release details" items={[{id:'checks',title:'Quality checks',content:<p>Tests and package integrity.</p>},{id:'security',title:'Security policy',content:<p>Human approval remains required.</p>} ]}/></GlassCard>
  <GlassCard><GlassEmptyState title="No notifications" description="You are up to date." action={<GlassButton>Refresh notifications</GlassButton>}/></GlassCard>
 </div>;
}
const meta={title:'Components/AdvancedComponents',component:Overview} satisfies Meta<typeof Overview>;
export default meta;
type Story=StoryObj<typeof meta>;
export const Workspace:Story={};
export const DataTable:Story={render:()=> <ProjectTable/>};
export const EmptyTable:Story={render:()=> <GlassDataTable label="Projects" rows={[]} columns={columns} getRowId={row=>row.id}/>};
