import { useEffect, useReducer, useRef, type ReactNode } from 'react';
import { ThemeBuilder } from './components/ThemeBuilder';
import { GlassDashboard } from './components/GlassDashboard';
import { Playground } from './components/Playground';
import { Sidebar } from './components/Sidebar';
import { Dashboard, Analytics, Projects, Messages, Settings } from './components/Views';
import { initialState, pages, reducer, unreadCount, type Page } from './model';
import { useTheme } from './useTheme';
const mobile=()=>window.matchMedia('(max-width:500px)').matches;
export default function App() {
 const [state,dispatch]=useReducer(reducer,undefined,()=>initialState(window.matchMedia('(max-width:700px)').matches));
 const {theme,toggleTheme}=useTheme();
 const toggleRef=useRef<HTMLButtonElement>(null);
 useEffect(()=>{
   const onKey=(e:KeyboardEvent)=>{if(e.key==='Escape'&&!e.defaultPrevented&&!document.querySelector('dialog[open]')&&!state.collapsed){dispatch({type:'collapse'});toggleRef.current?.focus();}};
   window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey);
 },[state.collapsed]);
 const content:Record<Page,ReactNode>={Dashboard:<Dashboard/>,Analytics:<Analytics/>,Projects:<Projects filter={state.filter}/>,Messages:<Messages read={state.read} selected={state.selectedMessage} onRead={id=>dispatch({type:'read-message',id})}/>,Playground:<Playground enabled={state.page==='Playground'}/>,Builder:<GlassDashboard/>,Themes:<ThemeBuilder/>,Settings:<Settings theme={theme} onTheme={toggleTheme}/>};
 return <div className="shell">
 <Sidebar collapsed={state.collapsed} projectsOpen={state.projectsOpen} active={state.page} filter={state.filter} unread={unreadCount(state)} theme={theme} toggleRef={toggleRef} onToggle={()=>dispatch({type:'toggle-sidebar'})} onToggleProjects={()=>dispatch({type:'toggle-projects'})} onNavigate={page=>dispatch({type:'navigate',page,mobile:mobile()})} onProject={filter=>dispatch({type:'select-project',filter,mobile:mobile()})} onTheme={toggleTheme}/>
 <main><header><span>Workspace / <b>{state.page}</b></span><span className="online flex items-center gap-2"><i className="size-2 rounded-full bg-emerald-500"/> All systems online</span></header>
 <div className="viewport">{pages.map(page=><section key={page} className={'page '+(state.page===page?'show':state.previous===page?'exit':'')} aria-hidden={state.page!==page} inert={state.page!==page}>{content[page]}</section>)}</div>
 </main></div>;
}
