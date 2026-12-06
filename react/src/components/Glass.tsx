import type { HTMLAttributes, ReactNode, ButtonHTMLAttributes } from 'react';
export function GlassCard({className = '', ...props}: HTMLAttributes<HTMLElement>) {
  return <article className={'glass card ' + className} {...props}/>;
}
export function StatCard({label, value, trend}: {label:string; value:string; trend:string}) {
  return <article className="glass stat"><small>{label}</small><strong>{value}</strong><em>{trend}</em></article>;
}
export function Avatar({initials}: {initials:string}) { return <span className="avatar" aria-hidden="true">{initials}</span>; }
export function GlassButton({className='', ...props}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className={'glass-button '+className} {...props}/>;
}
export function PageHeading({eyebrow, title, children}: {eyebrow:string; title:string; children:ReactNode}) {
  return <><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p className="muted">{children}</p></>;
}
