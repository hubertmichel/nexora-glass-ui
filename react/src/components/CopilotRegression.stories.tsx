import { useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassInput } from './Controls';
import { GlassButton } from './Glass';
import { GlassToast, GlassCommandPalette } from './Overlays';
import { Playground } from './Playground';
import type { Toast } from '../design/interaction';
const meta={title:'Regression/Copilot',parameters:{docs:{disable:true}}} satisfies Meta;
export default meta;
type Story=StoryObj<typeof meta>;
export const InputDescriptions:Story={render:()=> <div><p id="external-help">External validation guidance.</p><GlassInput id="external-only" label="External validation" aria-invalid="grammar" aria-describedby="external-help"/><GlassInput id="with-hint" label="Combined descriptions" aria-invalid={true} aria-describedby="external-help external-help" hint="Internal hint."/><GlassInput id="with-error" label="Error priority" aria-invalid={false} aria-describedby="external-help" error="Internal error."/></div>};
function ToastDemo(){
 const [theme,setTheme]=useState<'light'|'night'>('night'),[items,setItems]=useState<Toast[]>([]);
 return <div className={theme} style={{color:'var(--ink)',background:'var(--bg)',padding:12}}>
 <GlassButton onClick={()=>setTheme(t=>t==='night'?'light':'night')}>Toggle scope theme</GlassButton>
 <div data-testid="scroll-page" style={{height:220,overflow:'auto',transform:'translateX(0)'}}>
 <GlassButton onClick={()=>setItems([{id:'notice',title:'Viewport notification',tone:'info'}])}>Send toast</GlassButton>
 <div style={{height:1000}}/>
 <GlassToast items={items} onDismiss={()=>setItems([])}/>
 </div></div>;
}
export const ViewportToast:Story={render:()=> <ToastDemo/>};
function LongCommands(){
 const [open,setOpen]=useState(false),[selected,setSelected]=useState('');
 return <><GlassButton onClick={()=>setOpen(true)}>Open long list</GlassButton><p role="status">{selected}</p><GlassCommandPalette open={open} onClose={()=>setOpen(false)} commands={Array.from({length:24},(_,i)=>({id:String(i+1),label:'Command '+(i+1)}))} onSelect={setSelected}/></>;
}
export const LongCommandList:Story={render:()=> <LongCommands/>};
export const NestedPlayground:Story={render:()=> <div className="night" style={{background:'var(--bg)',color:'var(--ink)',padding:16}}><Playground/></div>};

function AnnouncementDemo(){
 const [items,setItems]=useState<Toast[]>([]);
 const nextId=useRef(0);
 const add=(tone:Toast['tone'])=>{
  const id=String(++nextId.current);
  setItems(current=>[...current,{id,title:tone==='error'?'Connection failed':tone==='success'?'Saved':'Workspace ready',description:tone==='success'?'Changes stored.':undefined,tone}]);
 };
 return <><GlassButton onClick={()=>add('success')}>Send success</GlassButton><GlassButton onClick={()=>add('info')}>Send info</GlassButton><GlassButton onClick={()=>add('error')}>Send error</GlassButton><GlassButton onClick={()=>setItems([])}>Clear notifications</GlassButton><GlassToast items={items} onDismiss={id=>setItems(current=>current.filter(t=>t.id!==id))}/></>;
}
export const PersistentAnnouncements:Story={render:()=> <AnnouncementDemo/>};
