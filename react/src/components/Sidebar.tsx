import { useId, type Ref } from 'react';
import type { Page, ProjectFilter, Theme } from '../model';
import { Icon, type IconName } from './Icon';
import { Avatar } from './Glass';
import { useSpringIndicator } from '../motion/useSpringIndicator';
import type { EffectsMode } from '../design/effects';
import { useGlassLight } from '../motion/useGlassLight';
type NavigationPage = Exclude<Page, 'Projects'>;
const primary: {page:NavigationPage; icon:IconName}[] = [{page:'Dashboard',icon:'home'},{page:'Analytics',icon:'chart'}];
const secondary: {page:NavigationPage; icon:IconName}[] = [{page:'Messages',icon:'message'},{page:'Playground',icon:'layers'},{page:'Builder',icon:'chart'},{page:'Themes',icon:'sun'},{page:'Settings',icon:'settings'}];
const filters: ProjectFilter[] = ['All projects','Nexora redesign','Mobile app','Marketing campaign'];
export interface SidebarProps {
  effects?:EffectsMode; collapsed:boolean; projectsOpen:boolean; active:Page; filter:ProjectFilter; unread:number; theme:Theme;
  onToggle:()=>void; onToggleProjects:()=>void; onNavigate:(page:Page)=>void; onProject:(filter:ProjectFilter)=>void; onTheme:()=>void; toggleRef?:Ref<HTMLButtonElement>;
}
export function Sidebar({effects='full',collapsed,projectsOpen,active,filter,unread,theme,onToggle,onToggleProjects,onNavigate,onProject,onTheme,toggleRef}: SidebarProps) {
  const menuId=useId(), sidebarId=useId();
  const {navRef,indicatorRef}=useSpringIndicator(active);
  const glassRef=useGlassLight(effects!=='reduced');
  const expanded=projectsOpen && !collapsed;
  const toggleLabel=collapsed?'Expand sidebar':'Collapse sidebar';
  const themeLabel=theme==='night'?'Light mode':'Night mode';
  const item=({page,icon}:{page:NavigationPage;icon:IconName})=><button type="button" key={page} className={'nav '+(active===page?'active':'')} data-motion-active={active===page} aria-current={active===page?'page':undefined} aria-label={page==='Messages' && unread ? 'Messages, '+unread+' unread' : page} title={page} onClick={()=>onNavigate(page)}><Icon name={icon}/><span className="label">{page}</span>{page==='Messages' && unread>0 && <span className="count label">{unread}</span>}</button>;
  return <aside ref={glassRef} id={sidebarId} className={'sidebar glass '+(collapsed?'collapsed':'')} aria-label="Workspace navigation">
    <div className="brand"><span className="logo" aria-hidden="true">N</span><div className="label"><strong>Nexora.</strong><small>Project workspace · v1.0 preview</small></div></div>
    <button type="button" className="toggle" ref={toggleRef} aria-controls={sidebarId} aria-expanded={!collapsed} aria-label={toggleLabel} title={toggleLabel} onClick={onToggle}><Icon name="panel"/><span className="label">{toggleLabel}</span></button>
    <nav ref={navRef} className="motion-nav" aria-label="Workspace"><span ref={indicatorRef} className="spring-indicator" aria-hidden="true"/><p className="section-label label">WORKSPACE</p>{primary.map(item)}
      <button type="button" className={'nav '+(active==='Projects'?'active':'')} data-motion-active={active==='Projects'} aria-expanded={expanded} aria-controls={menuId} aria-label="Toggle projects" title="Projects" onClick={onToggleProjects}><Icon name="layers"/><span className="label">Projects</span><Icon name="right" className={'chevron label '+(expanded?'rotated':'')}/></button>
      <div id={menuId} className={'submenu '+(expanded?'open':'')} inert={!expanded}><div>{filters.map(name=><button type="button" key={name} onClick={()=>onProject(name)} aria-current={active==='Projects' && filter===name?'page':undefined}>{name}</button>)}</div></div>
      {secondary.map(item)}
    </nav>
    <div className="bottom"><button type="button" className="nav" role="switch" aria-checked={theme==='night'} aria-label="Night mode" title={themeLabel} onClick={onTheme}><Icon name={theme==='night'?'sun':'moon'}/><span className="label">{themeLabel}</span><span className="switch label"/></button><div className="profile"><Avatar initials="EC"/><div className="label"><b>Emma Carter</b><small>Product Lead</small></div></div></div>
  </aside>;
}
