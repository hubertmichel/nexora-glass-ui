import { Component, type ReactNode } from 'react';
import { GlassButton, GlassCard } from './Glass';
interface Props {page:string;children:ReactNode}
interface State {failed:boolean}
/** Isolate a rejected lazy import or render failure to its own page.
 * React.lazy caches a rejection; reload the document rather than promise
 * that resetting the boundary alone can retry a failed module.
 */
export class PageErrorBoundary extends Component<Props,State>{
 state:State={failed:false};
 static getDerivedStateFromError():State{return {failed:true};}
 render(){
  if(!this.state.failed)return this.props.children;
  return <GlassCard><h2>{this.props.page} unavailable</h2><p role="alert">This view could not load. Other workspace pages remain available.</p><p className="muted">Check your connection, then reload the workspace. Unsaved changes may be lost.</p><GlassButton onClick={()=>window.location.reload()}>Reload workspace</GlassButton></GlassCard>;
 }
}
