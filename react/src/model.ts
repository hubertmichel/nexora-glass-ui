export const pages = ['Dashboard', 'Analytics', 'Projects', 'Messages', 'Playground', 'Builder', 'Themes', 'Settings'] as const;
export type Page = typeof pages[number];
export type Theme = 'light' | 'night';
export type ProjectFilter = 'All projects' | 'Nexora redesign' | 'Mobile app' | 'Marketing campaign';
export interface Message { id: string; sender: string; initials: string; preview: string; body: string; time: string }
export const messages: readonly Message[] = [
  { id:'sophia', sender:'Sophia Chen', initials:'SC', preview:'New design files are ready.', body:'The new design files are ready for review. Let me know what you think about the updated navigation.', time:'2m' },
  { id:'lucas', sender:'Lucas Martin', initials:'LM', preview:'All three tasks are completed.', body:'Everything is ready for our next sprint.', time:'18m' },
  { id:'daniel', sender:'Daniel Kim', initials:'DK', preview:'Mobile prototype is available.', body:'The latest version includes smooth transitions and the new dark appearance.', time:'1h' }
];
export const projects = [
  { name:'Nexora redesign', description:'Product & UI', progress:78 },
  { name:'Mobile app', description:'Development', progress:62 },
  { name:'Marketing campaign', description:'Growth', progress:100 }
] as const;
export interface WorkspaceState { page: Page; previous: Page | null; visited: Page[]; collapsed: boolean; projectsOpen: boolean; filter: ProjectFilter; read: string[]; selectedMessage: string | null }
export type Action =
  | { type:'navigate'; page: Page; mobile?: boolean }
  | { type:'toggle-sidebar' } | { type:'collapse' } | { type:'toggle-projects' }
  | { type:'select-project'; filter: ProjectFilter; mobile?: boolean }
  | { type:'read-message'; id: string };
export function initialState(collapsed = false): WorkspaceState {
  return { page:'Dashboard', previous:null, visited:['Dashboard'], collapsed, projectsOpen:true, filter:'All projects', read:[], selectedMessage:null };
}
function navigate(state: WorkspaceState, page: Page, mobile = false): WorkspaceState {
  return { ...state, page, visited:state.visited.includes(page)?state.visited:[...state.visited,page], previous:page === state.page ? state.previous : state.page, collapsed:mobile || state.collapsed };
}
export function reducer(state: WorkspaceState, action: Action): WorkspaceState {
  switch(action.type) {
    case 'navigate': return navigate(state, action.page, action.mobile);
    case 'toggle-sidebar': return {...state, collapsed:!state.collapsed};
    case 'collapse': return {...state, collapsed:true};
    case 'toggle-projects': return state.collapsed ? {...state, collapsed:false, projectsOpen:true} : {...state, projectsOpen:!state.projectsOpen};
    case 'select-project': return navigate({...state, filter:action.filter}, 'Projects', action.mobile);
    case 'read-message':
      if (!messages.some(message => message.id === action.id)) return state;
      return {...state, selectedMessage:action.id, read:state.read.includes(action.id) ? state.read : [...state.read, action.id]};
  }
}
export function unreadCount(state: WorkspaceState) { return messages.filter(m => !state.read.includes(m.id)).length; }
