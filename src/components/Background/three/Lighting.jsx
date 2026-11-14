import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MathUtils } from 'three';
import { COLOR_PALETTE } from './config.js';
import { depthState } from '../../../utils/depth.js';

const AMBIENT_INTENSITY = 0.55;
const SUN_INTENSITY = 1.05;

/**
 * Two key lights plus two cool fills. Nothing casts shadows — shadow maps are
 * the single most expensive thing in a scene this size and buy almost nothing
 * underwater, where light is diffuse anyway.
 *
 * The ambient and sun lights dim with depth; the two point fills do not, so
 * deep down the creatures' own glow is what is left lighting the scene.
 */
export default function Lighting() {
  const ambientRef = useRef(null);
  const sunRef = useRef(null);

  useFrame(() => {
    const depth = depthState.progress;
    if (ambientRef.current) {
      ambientRef.current.intensity = AMBIENT_INTENSITY * MathUtils.lerp(1.2, 0.5, depth);
    }
    if (sunRef.current) {
      sunRef.current.intensity = SUN_INTENSITY * MathUtils.lerp(1.15, 0.2, depth);
    }
  });

  return (
    <>
      <ambientLight ref={ambientRef} color={COLOR_PALETTE.ambient} intensity={AMBIENT_INTENSITY} />
      <directionalLight
        ref={sunRef}
        color={COLOR_PALETTE.sunRays}
        intensity={SUN_INTENSITY}
        position={[10, 22, 8]}
        castShadow={false}
      />
      <pointLight color="#66d9ff" intensity={28} distance={45} position={[-8, 6, -6]} />
      <pointLight color="#88eeff" intensity={16} distance={40} position={[9, -2, -8]} />
    </>
  );
}
