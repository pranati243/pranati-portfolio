import { useRef } from 'react';
import PropTypes from 'prop-types';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, MathUtils, Vector3 } from 'three';
import { depthState } from '../../../utils/depth.js';

const scratch = new Vector3();
const LURE_COLOR = '#8dffe0';
const TOOTH_OFFSETS = [-0.16, -0.08, 0, 0.08, 0.16];

/**
 * The midnight zone's resident: a nearly black fish you mostly see by its own
 * lure. It only turns up near the bottom of the page, where the water is dark
 * enough for a single point of light to matter.
 *
 * `withLight` adds a real point light at the lure so it actually lights the
 * fish's face; it is skipped on low-power devices, where the glow alone has
 * to carry it.
 */
export default function Anglerfish({
  position = [0, 0, -7],
  speed = 1,
  scale = 1,
  withLight = true,
  animate = true,
}) {
  const groupRef = useRef(null);
  const lureRef = useRef(null);
  const glowRef = useRef(null);
  const lightRef = useRef(null);
  const tailRef = useRef(null);
  const phase = useRef(Math.random() * Math.PI * 2);

  useFrame((state) => {
    const group = groupRef.current;
    if (!group) return;

    const presence = MathUtils.smoothstep(depthState.progress, 0.68, 0.86);
    group.visible = presence > 0.01;
    if (!group.visible) return;

    const t = state.clock.elapsedTime * speed + phase.current;

    if (animate) {
      const at = (time, target) =>
        target.set(
          position[0] + Math.sin(time * 0.35) * 4,
          position[1] + Math.sin(time * 0.5) * 0.9,
          position[2] + Math.cos(time * 0.35) * 2
        );

      at(t, group.position);
      group.lookAt(at(t + 0.1, scratch));

      if (tailRef.current) tailRef.current.rotation.y = Math.sin(t * 5) * 0.35;
    }

    // The lure breathes: never off, never steady.
    const pulse = animate ? 0.75 + Math.sin(t * 2.3) * 0.25 : 0.85;
    if (lureRef.current) lureRef.current.scale.setScalar(0.9 + pulse * 0.3);
    if (glowRef.current) glowRef.current.material.opacity = 0.32 * pulse * presence;
    if (lightRef.current) lightRef.current.intensity = 7 * pulse * presence;
  });

  return (
    <group ref={groupRef} position={position} scale={scale} visible={false}>
      {/* body, facing +z */}
      <mesh scale={[0.85, 0.8, 1]}>
        <sphereGeometry args={[0.5, 18, 14]} />
        <meshStandardMaterial color="#132332" emissive="#0a1826" roughness={0.55} />
      </mesh>

      {/* underbite */}
      <mesh position={[0, -0.2, 0.26]} scale={[0.7, 0.24, 0.6]}>
        <sphereGeometry args={[0.5, 14, 10]} />
        <meshStandardMaterial color="#0f1c29" roughness={0.6} />
      </mesh>

      {TOOTH_OFFSETS.map((x) => (
        <mesh key={x} position={[x, -0.1, 0.5 - Math.abs(x) * 0.5]}>
          <coneGeometry args={[0.022, 0.1, 5]} />
          <meshBasicMaterial color="#d9fff4" />
        </mesh>
      ))}

      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.25, 0.12, 0.32]}>
          <sphereGeometry args={[0.055, 10, 10]} />
          <meshBasicMaterial color="#eafffa" />
        </mesh>
      ))}

      {/* tail */}
      <group ref={tailRef} position={[0, 0, -0.5]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} scale={[0.5, 1, 1]}>
          <coneGeometry args={[0.3, 0.45, 5]} />
          <meshStandardMaterial color="#132332" roughness={0.6} />
        </mesh>
      </group>

      {/* stalk, arching forward over the head */}
      <mesh position={[0, 0.56, 0.24]} rotation={[0.95, 0, 0]}>
        <cylinderGeometry args={[0.012, 0.02, 0.62, 5]} />
        <meshStandardMaterial color="#1b3144" roughness={0.6} />
      </mesh>

      {/* the lure */}
      <group position={[0, 0.74, 0.5]}>
        <mesh ref={lureRef}>
          <sphereGeometry args={[0.07, 12, 12]} />
          <meshBasicMaterial color="#e6fff8" />
        </mesh>
        <mesh ref={glowRef}>
          <sphereGeometry args={[0.24, 14, 14]} />
          <meshBasicMaterial
            color={LURE_COLOR}
            transparent
            opacity={0.3}
            blending={AdditiveBlending}
            depthWrite={false}
            fog={false}
          />
        </mesh>
        {withLight && (
          <pointLight ref={lightRef} color={LURE_COLOR} intensity={0} distance={7} />
        )}
      </group>
    </group>
  );
}

Anglerfish.propTypes = {
  position: PropTypes.arrayOf(PropTypes.number),
  speed: PropTypes.number,
  scale: PropTypes.number,
  withLight: PropTypes.bool,
  animate: PropTypes.bool,
};
