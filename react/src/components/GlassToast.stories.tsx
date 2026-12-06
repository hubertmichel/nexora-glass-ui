import { useState, useRef } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassToast } from './Overlays';
import { GlassButton } from './Glass';
import { addToast,removeToast,type Toast } from '../design/interaction';
import { fn } from 'storybook/test';
function Interactive(){const [items,setItems]=useState<Toast[]>([]),next=useRef(0);return <><div className="playground-actions">{(['success','info','error'] as const).map(tone=><GlassButton key={tone} onClick={()=>{const id=String(++next.current);setItems(old=>addToast(old,{id,title:tone+' notification',tone,description:'Example message.'}));}}>{tone}</GlassButton>)}</div><GlassToast items={items} onDismiss={id=>setItems(old=>removeToast(old,id))}/></>;}
const meta={title:'Components/GlassToast',component:GlassToast,args:{items:[],onDismiss:fn()}} satisfies Meta<typeof GlassToast>;
export default meta;
type Story=StoryObj<typeof meta>;
export const Notifications:Story={render:()=> <Interactive/>};
