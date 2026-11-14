import { useEffect, useMemo, useRef } from 'react';
import PropTypes from 'prop-types';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, CanvasTexture, MathUtils } from 'three';
import { depthState } from '../../../utils/depth.js';

/**
 * The alpha mask every shaft shares: soft across its width (no visible edge)
 * and fading to nothing toward the bottom (no visible end). Drawn once to a
 * small canvas — a gradient needs no resolution to speak of.
 */
function createRayTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const across = ctx.createLinearGradient(0, 0, canvas.width, 0);
  across.addColorStop(0, 'rgba(255,255,255,0)');
  across.addColorStop(0.3, 'rgba(255,255,255,0.35)');
  across.addColorStop(0.5, 'rgba(255,255,255,1)');
  across.addColorStop(0.7, 'rgba(255,255,255,0.35)');
  across.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = across;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Keep only what the vertical falloff allows: full at the surface, gone
  // well before the seabed.
  ctx.globalCompositeOperation = 'destination-in';
  const down = ctx.createLinearGradient(0, 0, 0, canvas.height);
  down.addColorStop(0, 'rgba(0,0,0,1)');
  down.addColorStop(0.5, 'rgba(0,0,0,0.45)');
  down.addColorStop(0.9, 'rgba(0,0,0,0)');
  ctx.fillStyle = down;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  return new CanvasTexture(canvas);
}

/** Top edge of every shaft, safely above the camera's view at ray distance. */
const RAY_TOP = 25;

/**
 * Sun shafts from the surface: flat camera-facing planes with a gradient
 * alpha mask. They used to be open-ended cones, which showed hard silhouette
 * edges and a visible disc where each one met the seabed — stage spotlights
 * rather than sunlight. They also fade out with depth, since sunlight does.
 */
export default function LightRays({ count = 6, animate = true }) {
  const texture = useMemo(() => createRayTexture(), []);
  const rayRefs = useRef([]);

  useEffect(() => () => texture.dispose(), [texture]);

  const rays = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const height = 30 + Math.random() * 8;
        return {
          key: i,
          x: -15 + (i / Math.max(count - 1, 1)) * 30 + (Math.random() - 0.5) * 3,
          y: RAY_TOP - height / 2,
          z: -14 - Math.random() * 12,
          width: 3.2 + Math.random() * 3.6,
          height,
          tilt: 0.1 + Math.random() * 0.14,
          phase: Math.random() * Math.PI * 2,
          opacity: 0.1 + Math.random() * 0.09,
        };
      }),
    [count]
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    // Strong in the sunlight zone, gone by the time the water turns navy.
    const sunlight = 1 - MathUtils.smoothstep(depthState.progress, 0.08, 0.55);

    rayRefs.current.forEach((ref, i) => {
      if (!ref) return;
      const ray = rays[i];

      // A slow shimmer, as if the surface above were moving.
      const shimmer = animate ? 0.82 + Math.sin(t * 0.5 + ray.phase) * 0.18 : 1;
      ref.material.opacity = ray.opacity * sunlight * shimmer;
      ref.visible = sunlight > 0.01;

      if (animate) {
        ref.rotation.z = ray.tilt + Math.sin(t * 0.18 + ray.phase) * 0.05;
        ref.position.x = ray.x + Math.sin(t * 0.12 + ray.phase) * 0.7;
      }
    });
  });

  return (
    <group>
      {rays.map((ray, i) => (
        <mesh
          key={ray.key}
          ref={(el) => {
            rayRefs.current[i] = el;
          }}
          position={[ray.x, ray.y, ray.z]}
          rotation={[0, 0, ray.tilt]}
        >
          <planeGeometry args={[ray.width, ray.height]} />
          <meshBasicMaterial
            map={texture}
            color="#9fe3ff"
            transparent
            opacity={ray.opacity}
            blending={AdditiveBlending}
            depthWrite={false}
            fog={false}
          />
        </mesh>
      ))}
    </group>
  );
}

LightRays.propTypes = {
  count: PropTypes.number,
  animate: PropTypes.bool,
};
