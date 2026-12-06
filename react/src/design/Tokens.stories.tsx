import type { Meta, StoryObj } from '@storybook/react-vite';
import { motionPresets } from './motion';
const palette=['ink','muted','accent','selected','glass','edge','glass-rim','glass-shade','glass-light','glass-depth'];
const spaces=[1,2,3,4,5,6];
function Tokens(){
  return <div className="space-y-6"><h1>Nexora Design Tokens</h1><p>Choose Light or Night in the toolbar. All samples use the same semantic CSS variables as the application.</p>
  <h2>Semantic colors & glass</h2><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{palette.map(name=><article key={name} className="glass card"><div style={{background:'var(--'+name+')',height:48,borderRadius:'var(--radius-md)',border:'1px solid var(--edge)'}}/><small style={{marginTop:8}}>--{name}</small></article>)}</div>
  <h2>Spacing</h2><div className="flex flex-wrap gap-4">{spaces.map(n=><div key={n}><div style={{background:'var(--accent)',width:'var(--space-'+n+')',height:24}}/><small>--space-{n}</small></div>)}</div>
  <h2>Typography</h2><div className="glass card"><h1>Display heading</h1><h2>Section heading</h2><p>Body text — every interaction glides.</p><small>Secondary label</small></div>
  <h2>Corner radius</h2><div className="flex flex-wrap gap-3">{['sm','md','lg','xl'].map(n=><div key={n} className="glass" style={{borderRadius:'var(--radius-'+n+')',padding:20}}>--radius-{n}</div>)}</div>
  <h2>Motion presets</h2><div className="grid gap-3 sm:grid-cols-3">{Object.entries(motionPresets).map(([name,value])=><article className="glass card" key={name}><h2>{name}</h2><small>Stiffness {value.stiffness} · Damping {value.damping} · Mass {value.mass}</small></article>)}</div></div>;
}
const meta={title:'Foundations/Design Tokens',component:Tokens} satisfies Meta<typeof Tokens>;
export default meta;
type Story=StoryObj<typeof meta>;
export const Overview:Story={};
