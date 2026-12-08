import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { GlassButton } from './Glass';
import type { GlassTone } from './AdvancedComponents';
import { placeTooltip, type TooltipPlacement } from '../design/tooltip';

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
export function GlassAlert({title, children, tone = 'info', announcement = 'off', action, onDismiss, dismissLabel = 'Dismiss '+title}: GlassAlertProps) {
  return <div className="glass-alert" data-tone={tone}>
    <div className="glass-alert-message" role={announcement === 'polite' ? 'status' : announcement === 'assertive' ? 'alert' : undefined}>
      <div className="glass-alert-heading"><span className="glass-alert-tone">{toneLabels[tone]}</span><strong>{title}</strong></div>
      {children != null && <div className="glass-alert-description">{children}</div>}
    </div>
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
  const [position, setPosition] = useState<{left:number;top:number;placement:TooltipPlacement}|null>(null);
  const open = !dismissed && (hovered || focused || touch);
  useEffect(() => {
    if (!open) return;
    function update() {
      if (!root.current || !trigger.current || !tip.current) return;
      const anchor = trigger.current.getBoundingClientRect(), parent = root.current.getBoundingClientRect(), bounds = tip.current.getBoundingClientRect();
      const next = placeTooltip(anchor, bounds, {width:document.documentElement.clientWidth,height:document.documentElement.clientHeight}, placement);
      const left = next.left-parent.left, top = next.top-parent.top;
      setPosition(old => old && old.left===left && old.top===top && old.placement===next.placement ? old : {left,top,placement:next.placement});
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
      onClick={onClick}>{label}</button>
    <span ref={tip} id={id} role="tooltip" hidden={!open} className="glass-tooltip"
      data-placement={position?.placement ?? placement}
      style={position ? {left:position.left,top:position.top} : {visibility:'hidden'}}>
      <span className="glass-tooltip-content">{content}</span>
    </span>
  </span>;
}
