import { useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Color } from 'three';
import { depthState } from '../../../utils/depth.js';
import { DEPTH_COLORS } from './config.js';

/**
 * Tints the water by depth. Background and fog share one colour, so changing
 * both together darkens the whole scene the way real water does — distant
 * things fade into whatever colour the water is at this depth.
 *
 * Reads the shared depth value every frame instead of subscribing to scroll,
 * so there is no React work here at all.
 */
export default function DepthAtmosphere() {
  const { scene } = useThree();

  const { surface, mid, abyss, current } = useMemo(
    () => ({
      surface: new Color(DEPTH_COLORS.surface),
      mid: new Color(DEPTH_COLORS.mid),
      abyss: new Color(DEPTH_COLORS.abyss),
      current: new Color(DEPTH_COLORS.surface),
    }),
    []
  );

  useFrame(() => {
    const depth = depthState.progress;
    const { midAt } = DEPTH_COLORS;

    if (depth < midAt) {
      current.lerpColors(surface, mid, depth / midAt);
    } else {
      current.lerpColors(mid, abyss, (depth - midAt) / (1 - midAt));
    }

    if (scene.background?.isColor) scene.background.copy(current);
    if (scene.fog) scene.fog.color.copy(current);
  });

  return null;
}
