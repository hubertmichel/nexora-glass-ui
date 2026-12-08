import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { GlassButton } from './Glass';
import type { GlassTone } from './AdvancedComponents';
import { fitTooltip, type TooltipPlacement } from '../design/tooltip';

export type GlassSkeletonVariant = 'text' | 'avatar' | 'card';
export interface GlassSkeletonProps {
  label: string;
  variant?: GlassSkeletonVariant;
  lines?: number;
}
export function GlassSkeleton({label, variant = 'text', lines = 3}: GlassSkeletonProps) {
  const count = Number.isFinite(lines) ? Math.min(12, Math.max(1, Math.floor(lines))) : 3;
  return <div className="glass-skeleton" role="status" aria-label={label}>
    <span className="glass-feedback-sr">{label}</span>
    <div aria-hidden="true" className={'glass-skeleton-shapes glass-skeleton--'+variant}>
      {variant !== 'text' && <span className={variant === 'avatar' ? 'glass-skeleton-circle' : 'glass-skeleton-block'}/>}
      {variant !== 'avatar' && Array.from({length: count}, (_, i) => <span key={i} className="glass-skeleton-line"/>)}
    </div>
  </div>;
}

export interface GlassAlertProps {
  title: string;
  children?: ReactNode;
  tone?: GlassTone;
  announcement?: 'off' | 'polite' | 'assertive';
  action?: ReactNode;
  onDismiss?: () => void;
  dismissLabel?: string;
}
const toneLabels: Record<GlassTone, string> = {neutral:'Notice',info:'Information',success:'Success',warning:'Warning',error:'Error'};
function AlertMessage({announcement, children}: {announcement: NonNullable<GlassAlertProps['announcement']>; children: ReactNode}) {
  const [ready,setReady] = useState(announcement === 'off');
  useEffect(() => {
    if (announcement === 'off') return;
    // Register the empty live region before inserting its first message.
    const timer = window.setTimeout(() => setReady(true), 50);
    return () => window.clearTimeout(timer);
  }, [announcement]);
  return <div className="glass-alert-message" role={announcement === 'polite' ? 'status' : announcement === 'assertive' ? 'alert' : undefined}
    aria-atomic={announcement === 'off' ? undefined : true}>{ready ? children : null}</div>;
}

export function GlassAlert({title, children, tone = 'info', announcement = 'off', action, onDismiss, dismissLabel = 'Dismiss '+title}: GlassAlertProps) {
  return <div className="glass-alert" data-tone={tone}>
    <AlertMessage key={announcement} announcement={announcement}>
      <div className="glass-alert-heading"><span className="glass-alert-tone">{toneLabels[tone]}</span><strong>{title}</strong></div>
      {children != null && <div className="glass-alert-description">{children}</div>}
    </AlertMessage>
    {(action != null || onDismiss) && <div className="glass-alert-actions">
      {action}{onDismiss && <GlassButton size="sm" variant="ghost" aria-label={dismissLabel} onClick={onDismiss}>Dismiss</GlassButton>}
    </div>}
  </div>;
}

export type GlassTooltipPlacement = TooltipPlacement;
export interface GlassTooltipProps {
  label: string;
  content: string;
  placement?: GlassTooltipPlacement;
  onClick?: () => void;
}
export function GlassTooltip({label, content, placement = 'top', onClick}: GlassTooltipProps) {
  const id = useId();
  const root = useRef<HTMLSpanElement>(null), trigger = useRef<HTMLButtonElement>(null), tip = useRef<HTMLSpanElement>(null);
  const [hovered, setHovered] = useState(false), [focused, setFocused] = useState(false), [touch, setTouch] = useState(false), [dismissed, setDismissed] = useState(false);
  const [position, setPosition] = useState<{left:number;top:number;placement:TooltipPlacement;maxHeight:number}|null>(null);
  const [overflowing, setOverflowing] = useState(false);
  const open = !dismissed && (hovered || focused || touch);
  useEffect(() => {
    if (!open) return;
    function update() {
      if (!root.current || !trigger.current || !tip.current) return;
      const anchor = trigger.current.getBoundingClientRect(), parent = root.current.getBoundingClientRect(), bounds = tip.current.getBoundingClientRect();
      const cueHeight = tip.current.querySelector<HTMLElement>('.glass-tooltip-scroll-hint')?.offsetHeight ?? 0;
      const naturalHeight = Math.max(bounds.height, tip.current.scrollHeight) - cueHeight;
      const viewport = {width:document.documentElement.clientWidth,height:document.documentElement.clientHeight};
      const next = fitTooltip(anchor, {width:bounds.width,height:naturalHeight}, viewport, placement);
      const left = next.left-parent.left, top = next.top-parent.top;
      setOverflowing(naturalHeight > next.maxHeight + 1);
      setPosition(old => old && old.left===left && old.top===top && old.placement===next.placement && old.maxHeight===next.maxHeight ? old : {left,top,placement:next.placement,maxHeight:next.maxHeight});
    }
    function key(event: KeyboardEvent) {
      if (event.key === 'Escape') {event.preventDefault();event.stopPropagation();setDismissed(true);setTouch(false);}
    }
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) {setDismissed(true);setTouch(false);}
    }
    update();
    window.addEventListener('resize',update);
    window.addEventListener('scroll',update,true);
    document.addEventListener('keydown',key,true);
    document.addEventListener('pointerdown',outside,true);
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    if (trigger.current) observer?.observe(trigger.current);
    if (tip.current) observer?.observe(tip.current);
    return () => {window.removeEventListener('resize',update);window.removeEventListener('scroll',update,true);document.removeEventListener('keydown',key,true);document.removeEventListener('pointerdown',outside,true);observer?.disconnect();};
  }, [open,placement,content]);
  return <span ref={root} className="glass-tooltip-anchor"
    onPointerEnter={event=>{if(event.pointerType!=='touch'){setHovered(true);setDismissed(false);}}}
    onPointerLeave={event=>{if(event.pointerType!=='touch')setHovered(false);}}>
    <button ref={trigger} type="button" className="glass-button glass-button--default glass-button--md glass-tooltip-trigger" aria-describedby={id}
      onFocus={()=>{setFocused(true);setDismissed(false);}}
      onBlur={()=>{setFocused(false);setTouch(false);}}
      onPointerDown={event=>{if(event.pointerType==='touch'){setTouch(true);setDismissed(false);}}}
      aria-keyshortcuts={open && overflowing ? 'ArrowDown ArrowUp PageDown PageUp Home End' : undefined}
      onKeyDown={event=>{
        const node=tip.current;
        if(!open || !node || node.scrollHeight<=node.clientHeight) return;
        const delta=event.key==='ArrowDown'?32:event.key==='ArrowUp'?-32:event.key==='PageDown'?node.clientHeight:event.key==='PageUp'?-node.clientHeight:null;
        if(delta!==null){event.preventDefault();node.scrollTop+=delta;}
        else if(event.key==='Home'||event.key==='End'){event.preventDefault();node.scrollTop=event.key==='Home'?0:node.scrollHeight;}
      }}
      onClick={onClick}>{label}</button>
    <span ref={tip} id={id} role="tooltip" tabIndex={-1} hidden={!open} className="glass-tooltip"
      data-placement={position?.placement ?? placement}
      style={position ? {left:position.left,top:position.top,maxHeight:position.maxHeight} : {visibility:'hidden'}}>
      {overflowing && <span className="glass-tooltip-scroll-hint" aria-hidden="true">↑ ↓ / PgUp / PgDn to scroll</span>}
      <span className="glass-tooltip-content">{content}</span>
    </span>
  </span>;
}
