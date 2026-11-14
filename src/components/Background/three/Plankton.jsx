import { useEffect, useMemo, useRef } from 'react';
import PropTypes from 'prop-types';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, Color, MathUtils } from 'three';
import { depthState } from '../../../utils/depth.js';
import { createDotTexture } from './dotTexture.js';

const PALETTE = ['#5eead4', '#7dd3fc', '#a78bfa'].map((hex) => new Color(hex));
const TWINKLE_INTERVAL_MS = 50;

/**
 * Bioluminescent plankton: points that flash on and off, each on its own
 * clock. They are invisible near the surface and come up as the water goes
 * dark, so the bottom of the page is lit by the things living in it.
 *
 * Each point's brightness is its vertex colour (the blending is additive, so
 * black is "off"); recolouring a couple of hundred points 20 times a second
 * costs nothing next to the marine-snow field.
 */
export default function Plankton({ count = 220, animate = true }) {
  const pointsRef = useRef(null);
  const materialRef = useRef(null);
  const lastUpdateRef = useRef(0);

  const dot = useMemo(() => createDotTexture(), []);
  useEffect(() => () => dot.dispose(), [dot]);

  const { positions, colors, base, phases, speeds } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const bas = new Float32Array(count * 3);
    const pha = new Float32Array(count);
    const spe = new Float32Array(count);

    for (let i = 0; i < count; i += 1) {
      const i3 = i * 3;
      pos[i3] = (Math.random() - 0.5) * 60;
      pos[i3 + 1] = -10 + Math.random() * 22;
      pos[i3 + 2] = -30 + Math.random() * 34;

      const tint = PALETTE[i % PALETTE.length];
      bas[i3] = tint.r;
      bas[i3 + 1] = tint.g;
      bas[i3 + 2] = tint.b;

      pha[i] = Math.random() * Math.PI * 2;
      spe[i] = 0.5 + Math.random() * 1.3;
    }

    return { positions: pos, colors: col, base: bas, phases: pha, speeds: spe };
  }, [count]);

  useFrame((state, delta) => {
    const points = pointsRef.current;
    const material = materialRef.current;
    if (!points || !material) return;

    const presence = MathUtils.smoothstep(depthState.progress, 0.4, 0.75);
    points.visible = presence > 0.01;
    if (!points.visible) return;

    material.opacity = presence;
    if (animate) points.rotation.y += delta * 0.012;

    const elapsedMs = state.clock.elapsedTime * 1000;
    if (elapsedMs - lastUpdateRef.current < TWINKLE_INTERVAL_MS) return;
    lastUpdateRef.current = elapsedMs;

    const t = state.clock.elapsedTime;
    for (let i = 0; i < count; i += 1) {
      // Raising the sine to a power turns a smooth pulse into a brief flash
      // with a long dark gap, which is how the real thing looks.
      const flash = animate ? Math.max(0, Math.sin(t * speeds[i] + phases[i])) ** 4 : 0.5;
      const brightness = 0.1 + flash * 0.9;
      const i3 = i * 3;
      colors[i3] = base[i3] * brightness;
      colors[i3 + 1] = base[i3 + 1] * brightness;
      colors[i3 + 2] = base[i3 + 2] * brightness;
    }
    points.geometry.attributes.color.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} frustumCulled={false} visible={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        ref={materialRef}
        map={dot}
        size={0.42}
        vertexColors
        transparent
        opacity={0}
        blending={AdditiveBlending}
        depthWrite={false}
        sizeAttenuation
        fog={false}
      />
    </points>
  );
}

Plankton.propTypes = {
  count: PropTypes.number,
  animate: PropTypes.bool,
};
