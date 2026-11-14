import { useMemo } from 'react';
import PropTypes from 'prop-types';

/**
 * The base water column. Always rendered, behind everything else — it is what
 * keeps the page looking like the ocean while the WebGL scene is still
 * compiling, and it is the entire background in calm mode. Its gradient
 * slides with `--depth`, so calm mode gets the same descent as the 3D scene.
 */
export default function GradientBackground({ bubbleCount = 9 }) {
  const bubbles = useMemo(
    () =>
      Array.from({ length: bubbleCount }, (_, i) => ({
        key: i,
        left: `${4 + (i * 92) / bubbleCount + Math.random() * 5}%`,
        size: `${8 + Math.random() * 22}px`,
        duration: `${13 + Math.random() * 12}s`,
        delay: `${-Math.random() * 20}s`,
        drift: `${(Math.random() - 0.5) * 90}px`,
      })),
    [bubbleCount]
  );

  return (
    <div className="ocean-bg" aria-hidden="true">
      <div className="ocean-bg__gradient" />

      <ul className="ocean-bg__bubbles">
        {bubbles.map((bubble) => (
          <li
            key={bubble.key}
            className="ocean-bg__bubble"
            style={{
              left: bubble.left,
              width: bubble.size,
              height: bubble.size,
              animationDuration: bubble.duration,
              animationDelay: bubble.delay,
              '--drift': bubble.drift,
            }}
          />
        ))}
      </ul>

      <div className="ocean-bg__vignette" />
    </div>
  );
}

GradientBackground.propTypes = {
  bubbleCount: PropTypes.number,
};
