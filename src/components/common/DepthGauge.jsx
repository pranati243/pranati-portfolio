import { useEffect, useState } from 'react';
import {
  depthState,
  depthToMeters,
  getZoneName,
  startDepthTracking,
  subscribeDepth,
} from '../../utils/depth.js';
import './depthGauge.css';

const STEP_M = 5;

/**
 * A dive-computer readout in the corner: how deep the visitor has scrolled,
 * and which real ocean zone that is. Purely decorative, so it is hidden from
 * assistive tech rather than announcing a number on every scroll.
 *
 * The marker on the track is positioned by the `--depth` custom property in
 * CSS; React only re-renders when the reading changes by a whole step.
 */
export default function DepthGauge() {
  const [meters, setMeters] = useState(0);

  useEffect(() => {
    startDepthTracking();

    const update = (progress) =>
      setMeters(Math.round(depthToMeters(progress) / STEP_M) * STEP_M);

    update(depthState.progress);
    return subscribeDepth(update);
  }, []);

  // Stays out of the way at the very top, where the hero has its own
  // "scroll to descend" prompt in the same corner.
  const visible = meters >= 20;

  return (
    <div className={`depth-gauge glass${visible ? ' is-visible' : ''}`} aria-hidden="true">
      <span className="depth-gauge__track">
        <span className="depth-gauge__marker" />
      </span>
      <span className="depth-gauge__readout">
        <span className="depth-gauge__meters">
          {meters}
          <small>m</small>
        </span>
        <span className="depth-gauge__zone">{getZoneName(meters)}</span>
      </span>
    </div>
  );
}
