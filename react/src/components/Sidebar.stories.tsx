import { useReducer, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Sidebar } from './Sidebar';
import { initialState, reducer, unreadCount, type Theme } from '../model';
import { fn } from 'storybook/test';
function Interactive({initiallyCollapsed=false,initialTheme='light'}:{initiallyCollapsed?:boolean;initialTheme?:Theme}){
 const [state,dispatch]=useReducer(reducer,initiallyCollapsed,initialState);
 const [theme,setTheme]=useState<Theme>(initialTheme);
 return <div className={theme==='night'?'night':''} style={{display:'flex',gap:24,minHeight:620,color:'var(--ink)',background:'var(--bg)',padding:16,borderRadius:24}}>
 <Sidebar collapsed={state.collapsed} projectsOpen={state.projectsOpen} active={state.page} filter={state.filter} unread={unreadCount(state)} theme={theme} onToggle={()=>dispatch({type:'toggle-sidebar'})} onToggleProjects={()=>dispatch({type:'toggle-projects'})} onNavigate={page=>dispatch({type:'navigate',page})} onProject={filter=>dispatch({type:'select-project',filter})} onTheme={()=>setTheme(t=>t==='light'?'night':'light')}/>
 <div style={{flex:1,minWidth:0}}><h2>{state.page}</h2><p>{state.page==='Projects'?state.filter:'Interact with the sidebar.'}</p>{state.page==='Messages'&&<button className="glass-button" onClick={()=>dispatch({type:'read-message',id:'sophia'})}>Read one message</button>}</div>
 </div>;
}
const meta={title:'Components/Sidebar',component:Sidebar,args:{collapsed:false,projectsOpen:true,active:'Dashboard',filter:'All projects',unread:3,theme:'light',onToggle:fn(),onToggleProjects:fn(),onNavigate:fn(),onProject:fn(),onTheme:fn()}} satisfies Meta<typeof Sidebar>;
export default meta;
type Story=StoryObj<typeof meta>;
export const Expanded:Story={render:args=><div style={{display:'flex',minHeight:620}}><Sidebar {...args}/></div>};
export const Collapsed:Story={...Expanded,args:{collapsed:true}};
export const InteractiveWorkspace:Story={render:()=> <Interactive/>};
export const InteractiveNight:Story={render:()=> <Interactive initialTheme="night"/>};
