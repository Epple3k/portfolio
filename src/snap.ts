/** The first maximum wins ties unless the direction favors the following panel. */
export function mostVisiblePanel<T extends {top:number;bottom:number}>(panels: T[], viewportHeight: number, direction: number): T | undefined {
  let best: T | undefined;
  let bestVisible = 0;
  for (const panel of panels) {
    const visible = Math.max(0, Math.min(panel.bottom, viewportHeight) - Math.max(panel.top, 0));
    if (visible > bestVisible || (visible > 0 && visible === bestVisible && direction > 0)) {
      best = panel;
      bestVisible = visible;
    }
  }
  return best;
}

/** Favor the next panel in the actual direction of travel after a short reveal.
 * Very small movements remain where the visitor left them, rather than
 * dragging them backwards. Natural scrolling can still skip multiple panels.
 */
export function responsivePanel<T extends {top:number;bottom:number}>(panels:T[], height:number, direction:number):T|undefined {
  const dominant=mostVisiblePanel(panels,height,direction);
  if(!dominant||!direction)return dominant;
  const adjacent=panels[panels.indexOf(dominant)+Math.sign(direction)];
  if(!adjacent)return dominant;
  const visible=Math.max(0,Math.min(adjacent.bottom,height)-Math.max(adjacent.top,0));
  const threshold=Math.min(96,Math.max(48,height*.12));
  if(visible>=threshold)return adjacent;
  if(visible>8)return undefined;
  return dominant;
}

/** Long case-study panels have a free-reading range. Align only when a
 * visitor is crossing an edge; never pull them back to the start mid-section. */
export function casePanelOffset(panel:{top:number;bottom:number},height:number):number {
  if(panel.bottom-panel.top<=height+4)return panel.top;
  if(panel.top>0)return panel.top;
  if(panel.bottom<height)return panel.bottom-height;
  return 0;
}
