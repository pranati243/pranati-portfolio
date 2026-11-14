const VIEW_WIDTH = 1440;

/**
 * A wave whose shape repeats exactly, so sliding it by half its width loops
 * with no visible jump. `halfWave` must divide 720 (half the view box) for
 * that to hold — the SVG is drawn at 200% width and slid by 50%.
 */
function wavePath({ halfWave, base, amp, closed }) {
  let d = `M0 ${base} Q ${halfWave / 2} ${base + amp} ${halfWave} ${base}`;
  for (let x = halfWave * 2; x <= VIEW_WIDTH; x += halfWave) d += ` T ${x} ${base}`;
  return closed ? `${d} L${VIEW_WIDTH} 0 L0 0 Z` : d;
}

const LAYERS = [
  { name: 'back', halfWave: 360, base: 64, amp: 48, fill: 'rgba(150, 225, 255, 0.1)' },
  { name: 'mid', halfWave: 180, base: 46, amp: 32, fill: 'rgba(120, 215, 255, 0.12)' },
  { name: 'front', halfWave: 120, base: 30, amp: 22, fill: 'rgba(190, 240, 255, 0.14)' },
];

/**
 * The water's surface, seen from underneath, at the top of the page.
 *
 * Sits ABOVE the 3D canvas on purpose. The waves used to live in the gradient
 * layer underneath it, where the opaque canvas hid them completely — they
 * only ever showed in calm mode. CSS ties this layer to `--depth`, so it
 * rises out of view and fades as the visitor scrolls down.
 */
export default function SurfaceWaves() {
  return (
    <div className="ocean-surface" aria-hidden="true">
      <div className="ocean-surface__light" />
      {LAYERS.map((layer) => (
        <svg
          key={layer.name}
          className={`ocean-surface__wave ocean-surface__wave--${layer.name}`}
          viewBox={`0 0 ${VIEW_WIDTH} 120`}
          preserveAspectRatio="none"
        >
          <path d={wavePath({ ...layer, closed: true })} fill={layer.fill} />
          {/* The bright line where light catches the underside of each wave. */}
          <path
            d={wavePath({ ...layer, closed: false })}
            fill="none"
            stroke="rgba(215, 245, 255, 0.32)"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      ))}
    </div>
  );
}
