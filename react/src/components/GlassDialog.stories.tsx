import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassDialog, type GlassDialogProps } from './Overlays';
import { GlassButton } from './Glass';
import { fn } from 'storybook/test';
function Interactive(args:GlassDialogProps){const [open,setOpen]=useState(args.open),[confirmed,setConfirmed]=useState(false);return <><GlassButton onClick={()=>{setConfirmed(false);setOpen(true);}}>Confirm changes</GlassButton><p role="status">{confirmed?'Confirmed':''}</p><GlassDialog {...args} open={open} onClose={()=>{setOpen(false);args.onClose();}} onConfirm={()=>{setConfirmed(true);args.onConfirm();}}/></>;}
const meta={title:'Components/GlassDialog',component:GlassDialog,args:{open:false,onClose:fn(),onConfirm:fn(),title:'Confirm changes',description:'Save the changes to your demo workspace?'}} satisfies Meta<typeof GlassDialog>;
export default meta;
type Story=StoryObj<typeof meta>;
export const Confirmation:Story={render:args=><Interactive {...args}/>};
