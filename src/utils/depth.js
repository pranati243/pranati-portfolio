import { getScrollProgress } from './scrollUtils.js';

/**
 * How deep the visitor has "dived" — scroll progress, shared by everything
 * that reacts to it: the water colour in the 3D scene, the CSS gradient
 * behind it, the surface waves and the depth gauge.
 *
 * One passive scroll listener writes to a plain object (read every frame by
 * the WebGL scene, no React involved) and to the `--depth` custom property
 * (read by CSS), so nothing re-renders just because the page moved.
 */

/** The page bottom, in metres. Deep enough to cross into the midnight zone. */
export const MAX_DEPTH_M = 1200;

/** Real ocean zones, by depth in metres. */
const ZONES = [
  { until: 5, name: 'Surface' },
  { until: 200, name: 'Sunlight zone' },
  { until: 1000, name: 'Twilight zone' },
  { until: Infinity, name: 'Midnight zone' },
];

export const depthState = { progress: 0 };

const listeners = new Set();
let started = false;

function measure() {
  const progress = getScrollProgress();
  if (progress === depthState.progress) return;

  depthState.progress = progress;
  document.documentElement.style.setProperty('--depth', progress.toFixed(4));
  listeners.forEach((listener) => listener(progress));
}

/** Idempotent — safe to call from several components and under StrictMode. */
export function startDepthTracking() {
  if (started || typeof window === 'undefined') return;
  started = true;

  let frame = null;
  const onScroll = () => {
    if (frame !== null) return;
    frame = requestAnimationFrame(() => {
      frame = null;
      measure();
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  measure();
}

export function subscribeDepth(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const depthToMeters = (progress) => Math.round(progress * MAX_DEPTH_M);

export const getZoneName = (meters) => ZONES.find((zone) => meters < zone.until).name;
