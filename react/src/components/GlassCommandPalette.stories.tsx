import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassCommandPalette, type GlassCommandPaletteProps } from './Overlays';
import { GlassButton } from './Glass';
import { fn } from 'storybook/test';
function Interactive(args:GlassCommandPaletteProps){const [open,setOpen]=useState(args.open),[last,setLast]=useState('');return <><GlassButton onClick={()=>setOpen(true)}>Open commands</GlassButton><p role="status">{last?'Selected: '+last:''}</p><GlassCommandPalette {...args} open={open} onClose={()=>{setOpen(false);args.onClose();}} onSelect={id=>{setLast(id);args.onSelect(id);}}/></>;}
const meta={title:'Components/GlassCommandPalette',component:GlassCommandPalette,args:{open:false,onClose:fn(),onSelect:fn(),commands:[{id:'projects',label:'Open projects',keywords:'workspace'},{id:'messages',label:'Open messages',keywords:'inbox'},{id:'theme',label:'Toggle theme',keywords:'dark light'}]}} satisfies Meta<typeof GlassCommandPalette>;
export default meta;
type Story=StoryObj<typeof meta>;
export const SearchCommands:Story={render:args=><Interactive {...args}/>};
