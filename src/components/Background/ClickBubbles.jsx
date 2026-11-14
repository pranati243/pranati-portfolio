import { useEffect, useRef } from 'react';
import { useOcean } from '../../context/OceanContext.jsx';

/** Clicks on these do their own thing — no bubbles on top of a button press. */
const IGNORE = 'a, button, input, textarea, select, label, [role="dialog"], .glass, .nav';
const MAX_NODES = 70;
const LIFETIME_MS = 2600;

const random = (min, max) => min + Math.random() * (max - min);

function spawnBurst(layer, x, y) {
  const nodes = [];

  const ring = document.createElement('span');
  ring.className = 'click-bubbles__ring';
  ring.style.left = `${x}px`;
  ring.style.top = `${y}px`;
  nodes.push(ring);

  const count = 5 + Math.floor(Math.random() * 4);
  for (let i = 0; i < count; i += 1) {
    const bubble = document.createElement('span');
    const size = random(6, 20);
    bubble.className = 'click-bubbles__bubble';
    bubble.style.width = `${size}px`;
    bubble.style.height = `${size}px`;
    bubble.style.left = `${x + random(-18, 18) - size / 2}px`;
    bubble.style.top = `${y + random(-10, 10) - size / 2}px`;
    bubble.style.setProperty('--rise', `${-random(120, 280)}px`);
    bubble.style.setProperty('--drift', `${random(-50, 50)}px`);
    bubble.style.animationDuration = `${random(1.1, 2.1)}s`;
    bubble.style.animationDelay = `${i * 40}ms`;
    nodes.push(bubble);
  }

  layer.append(...nodes);
  setTimeout(() => nodes.forEach((node) => node.remove()), LIFETIME_MS);
}

/**
 * Click open water and a burst of bubbles rises from the spot.
 *
 * Built imperatively — the bubbles are throwaway decoration, and putting them
 * in React state would re-render the app on every click. The layer sits
 * between the ocean and the content, so bubbles rise behind the cards.
 * Listens for `click` rather than `pointerdown` so a touch that starts a
 * scroll on a phone does not fire one.
 */
export default function ClickBubbles() {
  const layerRef = useRef(null);
  const { calm, reducedMotion } = useOcean();

  useEffect(() => {
    if (calm || reducedMotion) return undefined;

    const onClick = (event) => {
      const layer = layerRef.current;
      if (!layer || layer.childElementCount > MAX_NODES) return;
      if (event.target instanceof Element && event.target.closest(IGNORE)) return;
      spawnBurst(layer, event.clientX, event.clientY);
    };

    window.addEventListener('click', onClick);
    return () => window.removeEventListener('click', onClick);
  }, [calm, reducedMotion]);

  return <div ref={layerRef} className="click-bubbles" aria-hidden="true" />;
}
