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

/** Constrain the tooltip to the selected side; exceptionally small viewports
 * still get a scrollable surface, even if it overlaps the trigger. */
export function fitTooltip(anchor: TooltipRect, tip: TooltipSize, viewport: TooltipSize, preferred: TooltipPlacement = 'top') {
  const edge = 8;
  const {placement} = placeTooltip(anchor, tip, viewport, preferred);
  const available = placement === 'top' ? anchor.top - edge : viewport.height - anchor.bottom - edge;
  const maxHeight = Math.min(Math.max(32, available), Math.max(1, viewport.height - edge * 2));
  const height = Math.min(tip.height, maxHeight);
  const left = Math.max(edge, Math.min((anchor.left + anchor.right - tip.width) / 2, Math.max(edge, viewport.width - tip.width - edge)));
  const top = Math.max(edge, Math.min(placement === 'top' ? anchor.top - height : anchor.bottom, Math.max(edge, viewport.height - height - edge)));
  return {placement, left, top, maxHeight};
}
