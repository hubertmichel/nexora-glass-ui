import type { SVGProps } from 'react';
const paths = {
  home:'m3 10 9-7 9 7v10H15v-7H9v7H3z',
  chart:'M3 21V13h4v8zM10 21V8h4v13zM17 21V3h4v18z',
  layers:'m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5',
  message:'M21 11a8 8 0 0 1-8 8H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4zM7 11h.01M12 11h.01M17 11h.01',
  settings:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM10 3l-1 3-3 1-3 3 2 2-2 2 3 3 3 1 1 3h4l1-3 3-1 3-3-2-2 2-2-3-3-3-1-1-3z',
  panel:'M3 4h18v16H3zM10 4v16m5-12-3 4 3 4',
  right:'m9 6 6 6-6 6',
  moon:'M20 15a9 9 0 0 1-11-11 9 9 0 1 0 11 11z',
  sun:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2'
} as const;
export type IconName = keyof typeof paths;
export function Icon({name,...props}: SVGProps<SVGSVGElement> & {name:IconName}) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}><path d={paths[name]}/></svg>;
}
