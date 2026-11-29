// iPad Safari can leave the visual viewport shifted after a bottom overscroll
// while pinch scale stays 1. The shell is nudged only in that case.
//
// Pinch-zoom and the browser's page-scale zoom fire the same resize and scroll
// events, then report a much smaller visual viewport. Sizing the shell to that
// slice reflows the designed layout into the visible window (header stacks,
// the title breaks mid-word, section tabs wrap). Those gestures have to keep
// magnifying and panning the layout viewport instead.

export const VISUAL_ZOOM_SCALE = 1.01;
// Both axes, so a keyboard or URL bar (height only) still pins.
export const VISUAL_ZOOM_RATIO = 0.92;

export function shellPinForVisualViewport(viewport, shell, layout = {}) {
  if (!viewport || !shell) return { action: "skip" };
  const scale = Number.isFinite(viewport.scale) ? viewport.scale : 1;
  if (scale <= 0) return { action: "skip" };
  if (isVisualZoom(viewport, scale, layout)) return { action: "clear" };

  const top = Math.max(0, viewport.offsetTop);
  const left = Math.max(0, viewport.offsetLeft);
  const shifted = top > 0.5 || left > 0.5;
  const heightGap = Math.abs(shell.height - viewport.height);
  if (!shifted && heightGap <= 2 && !shell.pinned) return { action: "skip" };

  return {
    action: "pin",
    frameHeight: `${Math.round((shifted ? top : 0) + viewport.height)}px`,
    shellHeight: `${Math.round(viewport.height)}px`,
    transform: shifted ? `translate(${left}px, ${top}px)` : "",
    width: left > 0.5 ? `${Math.round(viewport.width)}px` : "",
  };
}

function isVisualZoom(viewport, scale, layout) {
  if (scale > VISUAL_ZOOM_SCALE) return true;
  const layoutWidth = layout.width || 0;
  const layoutHeight = layout.height || 0;
  if (!(layoutWidth > 0) || !(layoutHeight > 0)) return false;
  // Scale sometimes updates a frame after width and height. A magnified
  // viewport is smaller on both axes; the layout viewport is not.
  return viewport.width / layoutWidth < VISUAL_ZOOM_RATIO
    && viewport.height / layoutHeight < VISUAL_ZOOM_RATIO;
}
