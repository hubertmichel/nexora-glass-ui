import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassButton, GlassCard } from './Glass';
import { GlassAlert, GlassSkeleton, GlassTooltip } from './Feedback';
import { NexoraScope } from '../library/NexoraScope';

function FeedbackDemo(){
 const [visible,setVisible]=useState(true),[attempts,setAttempts]=useState(0);
 return <div className="glass-feedback-demo">
  <GlassCard><h2>Loading states</h2><GlassSkeleton label="Loading project" variant="card"/><GlassSkeleton label="Loading owner" variant="avatar"/><GlassSkeleton label="Loading notes" lines={2}/></GlassCard>
  <GlassCard><h2>Contextual alerts</h2>
   <GlassAlert tone="success" title="Deployment completed">All quality gates passed.</GlassAlert>
   <GlassAlert tone="warning" title="Approval required">A human must approve this release.</GlassAlert>
   {visible && <GlassAlert tone="error" title="Request failed" announcement="polite" onDismiss={()=>setVisible(false)} action={<GlassButton onClick={()=>setAttempts(a=>a+1)}>Retry</GlassButton>}>Check the connection.{attempts > 0 ? ' Attempt '+attempts+'.' : ''}</GlassAlert>}
   <p role="status">Retries: {attempts}</p><GlassButton onClick={()=>setVisible(true)}>Restore alert</GlassButton>
  </GlassCard>
  <GlassCard><h2>Contextual help</h2><GlassTooltip label="Release policy" content="Only maintainers can approve production releases."/><GlassButton>Next control</GlassButton></GlassCard>
 </div>;
}
const meta={title:'Components/Feedback',component:FeedbackDemo} satisfies Meta<typeof FeedbackDemo>;
export default meta;
type Story=StoryObj<typeof meta>;
export const Workspace:Story={};
export const EdgeTooltip:Story={render:()=> <div style={{display:'flex',justifyContent:'flex-end'}}><GlassTooltip label="Edge help" content="This tooltip adapts to the available viewport space." placement="top"/></div>};
export const ReducedEffects:Story={render:()=> <NexoraScope effects="reduced"><GlassSkeleton label="Loading report" variant="card"/></NexoraScope>};

export const LongTooltip:Story={render:()=> <div style={{display:'flex',justifyContent:'flex-end'}}><GlassTooltip label="Long help" content={Array.from({length:24},(_,i)=>'Detail '+(i+1)+': Review the deployment and confirm the policy before continuing.').join(' ')+' End of help.'}/><GlassButton>After long help</GlassButton></div>};
