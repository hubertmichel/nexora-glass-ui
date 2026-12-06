import { lazy, Suspense, useEffect, useReducer, useRef, type ReactNode } from 'react';
const ThemeBuilder=lazy(()=>import('./components/ThemeBuilder').then(m=>({default:m.ThemeBuilder})));
const GlassDashboard=lazy(()=>import('./components/GlassDashboard').then(m=>({default:m.GlassDashboard})));
const Playground=lazy(()=>import('./components/Playground').then(m=>({default:m.Playground})));
import { PageErrorBoundary } from './components/PageErrorBoundary';
import { Sidebar } from './components/Sidebar';
import { Dashboard, Analytics, Projects, Messages, Settings } from './components/Views';
import { initialState, pages, reducer, unreadCount, type Page } from './model';
import { useTheme } from './useTheme';
import { useEffectsMode } from './useEffectsMode';
const mobile=()=>window.matchMedia('(max-width:500px)').matches;
export default function App() {
 const [state,dispatch]=useReducer(reducer,undefined,()=>initialState(window.matchMedia('(max-width:700px)').matches));
 const {theme,toggleTheme}=useTheme();
 const {effects,setEffects}=useEffectsMode();
 const mainRef=useRef<HTMLElement>(null),activeRef=useRef<HTMLElement>(null),lastPage=useRef(state.page);
 useEffect(()=>{if(lastPage.current!==state.page){lastPage.current=state.page;activeRef.current?.focus();}},[state.page]);
 const toggleRef=useRef<HTMLButtonElement>(null);
 useEffect(()=>{
   const onKey=(e:KeyboardEvent)=>{if(e.key==='Escape'&&!e.defaultPrevented&&!document.querySelector('dialog[open]')&&!state.collapsed){dispatch({type:'collapse'});toggleRef.current?.focus();}};
   window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey);
 },[state.collapsed]);
 const content:Record<Page,ReactNode>={Dashboard:<Dashboard/>,Analytics:<Analytics/>,Projects:<Projects filter={state.filter}/>,Messages:<Messages read={state.read} selected={state.selectedMessage} onRead={id=>dispatch({type:'read-message',id})}/>,Playground:<Playground enabled={state.page==='Playground'}/>,Builder:<GlassDashboard/>,Themes:<ThemeBuilder/>,Settings:<Settings theme={theme} onTheme={toggleTheme} effects={effects} onEffects={setEffects}/>};
 return <div className="shell">
 <a className="skip-link" href="#workspace-main" onClick={e=>{e.preventDefault();mainRef.current?.focus();}}>Skip to content</a>
 <Sidebar effects={effects} collapsed={state.collapsed} projectsOpen={state.projectsOpen} active={state.page} filter={state.filter} unread={unreadCount(state)} theme={theme} toggleRef={toggleRef} onToggle={()=>dispatch({type:'toggle-sidebar'})} onToggleProjects={()=>dispatch({type:'toggle-projects'})} onNavigate={page=>dispatch({type:'navigate',page,mobile:mobile()})} onProject={filter=>dispatch({type:'select-project',filter,mobile:mobile()})} onTheme={toggleTheme}/>
 <main id="workspace-main" ref={mainRef} tabIndex={-1}><header><span>Workspace / <b>{state.page}</b></span><span className="online flex items-center gap-2"><i className="size-2 rounded-full bg-emerald-500"/> All systems online</span></header>
 <div className="viewport">{pages.map(page=><section key={page} ref={state.page===page?activeRef:undefined} aria-label={page} tabIndex={-1} className={'page '+(state.page===page?'show':state.previous===page?'exit':'')} aria-hidden={state.page!==page} inert={state.page!==page}>{state.visited.includes(page)&&<PageErrorBoundary page={page}><Suspense fallback={<p role="status" className="muted">Loading {page}…</p>}>{content[page]}</Suspense></PageErrorBoundary>}</section>)}</div>
 </main></div>;
}
