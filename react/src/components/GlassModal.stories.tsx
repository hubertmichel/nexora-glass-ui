import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassModal, type GlassModalProps } from './Overlays';
import { GlassButton } from './Glass';
import { fn } from 'storybook/test';
function Interactive(args:GlassModalProps){const [open,setOpen]=useState(args.open);return <><GlassButton onClick={()=>setOpen(true)}>Open modal</GlassButton><GlassModal {...args} open={open} onClose={()=>{setOpen(false);args.onClose();}}/></>;}
const meta={title:'Components/GlassModal',component:GlassModal,args:{open:false,onClose:fn(),title:'Project details',children:'This is a native dialog. Press Escape to close.'}} satisfies Meta<typeof GlassModal>;
export default meta;
type Story=StoryObj<typeof meta>;
export const InteractiveModal:Story={render:args=><Interactive {...args}/>};
