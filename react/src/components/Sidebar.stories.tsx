import { useReducer } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useGlobals } from 'storybook/preview-api';
import { Sidebar, type SidebarProps } from './Sidebar';
import { initialState, reducer, unreadCount, type Theme } from '../model';
import { fn } from 'storybook/test';
function useStoryTheme(){
 const [globals,updateGlobals]=useGlobals();
 const theme:Theme=globals.theme==='night'?'night':'light';
 return {theme,toggleTheme:()=>updateGlobals({theme:theme==='light'?'night':'light'})};
}
function Interactive({initiallyCollapsed=false,theme,onTheme}:{initiallyCollapsed?:boolean;theme:Theme;onTheme:()=>void}){
 const [state,dispatch]=useReducer(reducer,initiallyCollapsed,initialState);
 return <div style={{display:'flex',gap:24,minHeight:620,color:'var(--ink)',background:'var(--bg)',padding:16,borderRadius:24}}>
 <Sidebar collapsed={state.collapsed} projectsOpen={state.projectsOpen} active={state.page} filter={state.filter} unread={unreadCount(state)} theme={theme} onToggle={()=>dispatch({type:'toggle-sidebar'})} onToggleProjects={()=>dispatch({type:'toggle-projects'})} onNavigate={page=>dispatch({type:'navigate',page})} onProject={filter=>dispatch({type:'select-project',filter})} onTheme={onTheme}/>
 <div style={{flex:1,minWidth:0}}><h2>{state.page}</h2><p>{state.page==='Projects'?state.filter:'Interact with the sidebar.'}</p>{state.page==='Messages'&&<button className="glass-button" onClick={()=>dispatch({type:'read-message',id:'sophia'})}>Read one message</button>}</div>
 </div>;
}
const meta={title:'Components/Sidebar',component:Sidebar,args:{collapsed:false,projectsOpen:true,active:'Dashboard',filter:'All projects',unread:3,theme:'light',onToggle:fn(),onToggleProjects:fn(),onNavigate:fn(),onProject:fn(),onTheme:fn()},argTypes:{theme:{control:false,description:'Controlled by the Storybook theme toolbar.'}}} satisfies Meta<typeof Sidebar>;
export default meta;
type Story=StoryObj<typeof meta>;
function renderStatic(args:SidebarProps){
 const {theme,toggleTheme}=useStoryTheme();
 return <div style={{display:'flex',minHeight:620}}><Sidebar {...args} theme={theme} onTheme={()=>{toggleTheme();args.onTheme();}}/></div>;
}
export const Expanded:Story={render:renderStatic};
export const Collapsed:Story={...Expanded,args:{collapsed:true}};
export const InteractiveWorkspace:Story={render:function Render(){const {theme,toggleTheme}=useStoryTheme();return <Interactive theme={theme} onTheme={toggleTheme}/>;}};
export const InteractiveCollapsed:Story={render:function Render(){const {theme,toggleTheme}=useStoryTheme();return <Interactive initiallyCollapsed theme={theme} onTheme={toggleTheme}/>;}};
