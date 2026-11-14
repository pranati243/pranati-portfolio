/**
 * One wavelength is 180 units, so sliding the 200%-wide SVG by half its width
 * (720 units) lands on an identical frame and the loop is seamless.
 */
const WAVE_PATH = (() => {
  let d = 'M0 12 Q 45 2 90 12';
  for (let x = 180; x <= 1440; x += 90) d += ` T ${x} 12`;
  return d;
})();

/** A drifting wave line between sections, in place of a straight rule. */
export default function WaveDivider() {
  return (
    <div className="wave-divider" aria-hidden="true">
      <svg className="wave-divider__line" viewBox="0 0 1440 24" preserveAspectRatio="none">
        <path d={WAVE_PATH} vectorEffect="non-scaling-stroke" />
      </svg>
      <svg
        className="wave-divider__line wave-divider__line--echo"
        viewBox="0 0 1440 24"
        preserveAspectRatio="none"
      >
        <path d={WAVE_PATH} vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}
