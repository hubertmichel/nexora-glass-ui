import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassTabs, type GlassTabsProps } from './Controls';
import { fn } from 'storybook/test';
function Interactive(args:GlassTabsProps){const [value,setValue]=useState(args.value);return <GlassTabs {...args} value={value} onChange={id=>{setValue(id);args.onChange(id);}}/>;}
const meta={title:'Components/GlassTabs',component:GlassTabs,args:{label:'Workspace',value:'overview',onChange:fn(),tabs:[{id:'overview',label:'Overview',content:'Overview content'},{id:'activity',label:'Activity',content:'Activity content'},{id:'settings',label:'Settings',content:'Settings content'}]}} satisfies Meta<typeof GlassTabs>;
export default meta;
type Story=StoryObj<typeof meta>;
export const InteractiveTabs:Story={render:args=><Interactive {...args}/>};
