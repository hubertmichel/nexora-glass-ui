import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';
const root=document.getElementById('root');
if (!root) throw new Error('Missing root');
createRoot(root).render(<StrictMode><App/></StrictMode>);

if(new URLSearchParams(location.search).get('metrics')==='1')void import('./metrics').then(m=>m.observeVitals()).catch(error=>console.warn('Local metrics unavailable',error));
