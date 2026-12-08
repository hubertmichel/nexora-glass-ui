export type TooltipPlacement = 'top' | 'bottom';
export interface TooltipRect { left: number; top: number; right: number; bottom: number }
export interface TooltipSize { width: number; height: number }
export function placeTooltip(anchor: TooltipRect, tip: TooltipSize, viewport: TooltipSize, preferred: TooltipPlacement = 'top') {
  const edge = 8;
  const above = anchor.top - edge, below = viewport.height - anchor.bottom - edge;
  const placement: TooltipPlacement = preferred === 'top'
    ? above >= tip.height || above >= below ? 'top' : 'bottom'
    : below >= tip.height || below >= above ? 'bottom' : 'top';
  const clamp = (value: number, limit: number) => Math.max(edge, Math.min(value, Math.max(edge, limit)));
  return {
    placement,
    left: clamp((anchor.left + anchor.right - tip.width) / 2, viewport.width - tip.width - edge),
    top: clamp(placement === 'top' ? anchor.top - tip.height : anchor.bottom, viewport.height - tip.height - edge)
  };
}
