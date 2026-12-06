import {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {GlassCard,GlassButton,GlassInput} from 'nexora-glass-ui/core';
import {GlassChart} from 'nexora-glass-ui/layouts';
import {themePresets,themeVariables} from 'nexora-glass-ui/theme';
import type {CSSProperties} from 'react';
import 'nexora-glass-ui/styles.css';
function App(){
 const [count,setCount]=useState(0);
 return <div className="light" style={{...themeVariables(themePresets.ocean),padding:24,minHeight:'100vh',background:'var(--bg)',color:'var(--ink)'} as CSSProperties}><GlassCard><h1>Nexora consumer</h1><GlassInput label="Workspace name" defaultValue="Demo"/><GlassButton variant="primary" onClick={()=>setCount(c=>c+1)}>Count {count}</GlassButton><GlassChart label="Sample" values={[2,4,3,7]} large/></GlassCard></div>;
}
createRoot(document.getElementById('root')!).render(<App/>);
