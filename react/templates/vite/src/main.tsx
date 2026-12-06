import {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {GlassCard,GlassButton,GlassInput,GlassToast,NexoraScope,type Toast} from 'nexora-glass-ui/core';
import {GlassChart} from 'nexora-glass-ui/layouts';
import {themePresets,themeVariables} from 'nexora-glass-ui/theme';
import type {CSSProperties} from 'react';
import './host.css';
import 'nexora-glass-ui/styles.css';
function App(){
 const [count,setCount]=useState(0),[toasts,setToasts]=useState<Toast[]>([]);
 return <><div className="host-area light" data-testid="host-area"><h1>Host application</h1><article data-testid="host-card" className="card glass host-card">Host card</article><button className="glass-button host-button">Host button</button></div><NexoraScope data-testid="consumer-scope" theme="light" style={{...themeVariables(themePresets.ocean),padding:24,minHeight:'100vh',background:'var(--bg)',color:'var(--ink)'} as CSSProperties}><GlassCard><h1>Nexora consumer</h1><GlassInput label="Workspace name" defaultValue="Demo"/><GlassButton variant="primary" onClick={()=>setCount(c=>c+1)}>Count {count}</GlassButton><GlassChart label="Sample" values={[2,4,3,7]} large/><GlassButton onClick={()=>setToasts([{id:'demo',title:'Saved',tone:'success'}])}>Show toast</GlassButton></GlassCard><GlassToast items={toasts} onDismiss={id=>setToasts(items=>items.filter(t=>t.id!==id))}/></NexoraScope><NexoraScope data-testid="night-scope" theme="night" effects="reduced"><GlassCard><GlassButton variant="primary">Night action</GlassButton></GlassCard></NexoraScope></>;
}
createRoot(document.getElementById('root')!).render(<App/>);
