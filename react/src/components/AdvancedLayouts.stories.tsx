import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassDashboard } from './GlassDashboard';
import { GlassSplitView, GlassChart, GlassNavigation } from './AdvancedLayouts';
import { GlassCard } from './Glass';
const meta={title:'Layouts/DashboardBuilder',component:GlassDashboard} satisfies Meta<typeof GlassDashboard>;
export default meta;
type Story=StoryObj<typeof meta>;
export const Workspace:Story={};
function SplitDemo(){const [value,setValue]=useState(65);return <GlassSplitView value={value} onChange={setValue} primary={<GlassCard>Primary panel</GlassCard>} secondary={<GlassCard>Secondary panel</GlassCard>}/>;}
export const SplitView:Story={render:()=> <SplitDemo/>};
export const InteractiveChart:Story={render:()=> <GlassCard><GlassChart label="Request volume" values={[12,16,15,22,18,24,28]} large/></GlassCard>};
function NavigationDemo(){const [active,setActive]=useState('cloud');return <GlassNavigation active={active} onSelect={setActive} groups={[{id:'ops',label:'Operations',items:[{id:'cloud',label:'Cloud'},{id:'agents',label:'AI Agents'}]}]}/>;}
export const NestedNavigation:Story={render:()=> <NavigationDemo/>};
