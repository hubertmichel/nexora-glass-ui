import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassButton, GlassCard, StatCard, Avatar, PageHeading } from './Glass';
import { fn } from 'storybook/test';
import { Sidebar } from './Sidebar';
const meta={title:'Components/GlassButton',component:GlassButton,args:{children:'Open workspace',onClick:fn()},argTypes:{variant:{control:'select',options:['default','primary','ghost']},size:{control:'select',options:['sm','md','lg']},disabled:{control:'boolean'}}} satisfies Meta<typeof GlassButton>;
export default meta;
type Story=StoryObj<typeof meta>;
export const Default:Story={};
export const Primary:Story={args:{variant:'primary'}};
export const Ghost:Story={args:{variant:'ghost'}};
export const Disabled:Story={args:{disabled:true}};
export const Small:Story={args:{size:'sm'}};
export const Large:Story={args:{size:'lg'}};
export const Composition:Story={render:args=><GlassCard><PageHeading eyebrow="WORKSPACE" title="Welcome to Nexora">A reusable glass composition.</PageHeading><div className="flex items-center gap-3"><Avatar initials="EC"/><GlassButton {...args}/></div><div className="stats" style={{marginTop:16}}><StatCard label="Projects" value="24" trend="↗ 20%"/><StatCard label="Completion" value="87%" trend="↗ 6%"/></div></GlassCard>};

export const NestedThemeScopes:Story={render:()=> <div>
 {(['light','night'] as const).map(theme=><div key={theme} className={theme==='light'?'night':'light'} style={{padding:12}}><div className={theme} data-test-scope={theme} style={{color:'var(--ink)',background:'var(--bg)',padding:12}}><GlassButton variant="primary">{theme==='light'?'Light primary':'Night primary'}</GlassButton><Sidebar collapsed={false} projectsOpen={true} active="Dashboard" filter="All projects" unread={0} theme={theme} onToggle={()=>{}} onToggleProjects={()=>{}} onNavigate={()=>{}} onProject={()=>{}} onTheme={()=>{}}/></div></div>)}
 </div>};
