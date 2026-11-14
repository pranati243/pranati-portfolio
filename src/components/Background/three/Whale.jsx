import { useEffect, useMemo, useRef } from 'react';
import PropTypes from 'prop-types';
import { useFrame } from '@react-three/fiber';
import { MathUtils, MeshStandardMaterial } from 'three';
import { depthState } from '../../../utils/depth.js';

/** One crossing, then a pause before the next one comes back the other way. */
const TRAVEL_SECONDS = 48;
const CYCLE_SECONDS = 64;
const HALF_SPAN = 52;

const CRUISE_Y = -3.5;

/**
 * The scene's one big moment: a whale crossing far behind the page.
 *
 * It is kept distant on purpose, so the fog turns it into a pale silhouette
 * and it reads as scale rather than as detail. It cruises a little below eye
 * level, which on the hero puts it in the open water beside the intro rather
 * than behind the headline. It is around from the surface down to roughly
 * 1000 m on the depth gauge, fades out before the midnight zone (which
 * belongs to the anglerfish), and alternates direction on each pass.
 */
export default function Whale({ animate = true }) {
  const rootRef = useRef(null);
  const bodyRef = useRef(null);
  const tailRef = useRef(null);
  const flukesRef = useRef(null);

  // One material for every part, so fading the whale is a single opacity write.
  const material = useMemo(
    () =>
      new MeshStandardMaterial({
        color: '#2a5f85',
        emissive: '#134a70',
        emissiveIntensity: 0.45,
        roughness: 0.9,
        transparent: true,
      }),
    []
  );

  useEffect(() => () => material.dispose(), [material]);

  useFrame((state) => {
    const root = rootRef.current;
    if (!root) return;

    const presence = 1 - MathUtils.smoothstep(depthState.progress, 0.78, 0.9);

    const t = state.clock.elapsedTime;
    const phase = (t % CYCLE_SECONDS) / TRAVEL_SECONDS;

    root.visible = animate && presence > 0.01 && phase <= 1;
    if (!root.visible) return;

    material.opacity = presence;

    const direction = Math.floor(t / CYCLE_SECONDS) % 2 === 0 ? 1 : -1;
    root.position.x = direction * MathUtils.lerp(-HALF_SPAN, HALF_SPAN, phase);
    root.position.y = CRUISE_Y + Math.sin(t * 0.21) * 1.5;
    root.rotation.y = direction === 1 ? 0 : Math.PI;

    // The body rocks slightly against the tail beat, which is what makes the
    // motion read as swimming rather than sliding.
    const beat = t * 1.1;
    if (bodyRef.current) bodyRef.current.rotation.z = Math.sin(beat + 1) * 0.03;
    if (tailRef.current) tailRef.current.rotation.z = Math.sin(beat) * 0.12;
    if (flukesRef.current) flukesRef.current.rotation.z = Math.sin(beat - 0.6) * 0.3;
  });

  return (
    <group ref={rootRef} position={[-HALF_SPAN, CRUISE_Y, -22]} visible={false}>
      <group ref={bodyRef}>
        {/* body, nose toward +x */}
        <mesh material={material} scale={[5.2, 1.25, 1.3]}>
          <sphereGeometry args={[1, 24, 16]} />
        </mesh>

        {/* dorsal fin */}
        <mesh material={material} position={[-2.1, 1.15, 0]} rotation={[0, 0, 0.5]} scale={[1, 1, 0.3]}>
          <coneGeometry args={[0.45, 0.9, 8]} />
        </mesh>

        {/* pectoral fins */}
        {[-1, 1].map((side) => (
          <mesh
            key={side}
            material={material}
            position={[1.6, -0.75, side * 1.25]}
            rotation={[side * 0.35, side * -0.6, -0.3]}
            scale={[1.3, 0.1, 0.45]}
          >
            <sphereGeometry args={[1, 12, 8]} />
          </mesh>
        ))}

        {/* tail stock and flukes, pivoting where the body narrows */}
        <group ref={tailRef} position={[-3.4, 0, 0]}>
          <mesh material={material} position={[-2.1, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <coneGeometry args={[0.98, 4.4, 14]} />
          </mesh>

          <group ref={flukesRef} position={[-4.2, 0, 0]}>
            {[-1, 1].map((side) => (
              <mesh
                key={side}
                material={material}
                position={[-0.2, 0, side * 0.8]}
                rotation={[0, side * 0.55, 0]}
                scale={[1.15, 0.12, 0.55]}
              >
                <sphereGeometry args={[1, 12, 8]} />
              </mesh>
            ))}
          </group>
        </group>
      </group>
    </group>
  );
}

Whale.propTypes = {
  animate: PropTypes.bool,
};
