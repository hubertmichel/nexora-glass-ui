import type { HTMLAttributes, ReactNode, ButtonHTMLAttributes } from 'react';
export type GlassCardVariant = 'default' | 'subtle' | 'elevated';
export interface GlassCardProps extends HTMLAttributes<HTMLElement> { variant?: GlassCardVariant }
export function GlassCard({className = '', variant='default', ...props}: GlassCardProps) {
  return <article className={'glass card glass-card--'+variant+' '+className} {...props}/>;
}
export function StatCard({label, value, trend}: {label:string; value:string; trend:string}) {
  return <article className="glass stat"><small>{label}</small><strong>{value}</strong><em>{trend}</em></article>;
}
export function Avatar({initials}: {initials:string}) { return <span className="avatar" aria-hidden="true">{initials}</span>; }
export type GlassButtonVariant = 'default' | 'primary' | 'ghost';
export type GlassButtonSize = 'sm' | 'md' | 'lg';
export interface GlassButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> { variant?: GlassButtonVariant; size?: GlassButtonSize }
export function GlassButton({className='',variant='default',size='md', ...props}: GlassButtonProps) {
  return <button type="button" className={'glass-button glass-button--'+variant+' glass-button--'+size+' '+className} {...props}/>;
}
export function PageHeading({eyebrow, title, children}: {eyebrow:string; title:string; children:ReactNode}) {
  return <><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p className="muted">{children}</p></>;
}
