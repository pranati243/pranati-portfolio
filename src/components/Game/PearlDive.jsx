import { useCallback, useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import Modal from '../common/Modal.jsx';
import { createPearlDive, GAME_LIVES, GAME_SECONDS } from './pearlDiveEngine.js';
import './pearlDive.css';

const BEST_KEY = 'pa-pearl-dive-best';

const readBest = () => {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
};

const saveBest = (score) => {
  try {
    localStorage.setItem(BEST_KEY, String(score));
  } catch {
    /* private mode — the score just won't be remembered */
  }
};

/**
 * Pearl Dive: the React shell around the canvas game. It owns the dialog, the
 * score read-out and the start / game-over screens; the game itself lives in
 * pearlDiveEngine.js and only reports back when something visible changes.
 *
 * This whole component is lazy-loaded, so nobody downloads the game unless
 * they ask to play.
 */
export default function PearlDive({ onClose }) {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const bestRef = useRef(readBest());

  const [phase, setPhase] = useState('ready');
  const [hud, setHud] = useState({ score: 0, lives: GAME_LIVES, seconds: GAME_SECONDS });
  const [result, setResult] = useState(null);

  useEffect(() => {
    const engine = createPearlDive(canvasRef.current, {
      onHud: setHud,
      onGameOver: ({ score, reason }) => {
        const isNewBest = score > bestRef.current;
        if (isNewBest) {
          bestRef.current = score;
          saveBest(score);
        }
        setResult({ score, reason, isNewBest, best: bestRef.current });
        setPhase('over');
      },
    });
    engineRef.current = engine;
    return () => engine.destroy();
  }, []);

  const play = useCallback(() => {
    setResult(null);
    setPhase('playing');
    engineRef.current?.start();
  }, []);

  return (
    <Modal isOpen onClose={onClose} title="Pearl Dive">
      <div className="pearl-dive">
        <div className="pearl-dive__hud" aria-hidden={phase !== 'playing'}>
          <span className="pearl-dive__lives" aria-label={`${hud.lives} lives left`}>
            {Array.from({ length: GAME_LIVES }, (_, i) => (
              <span key={i} className={i < hud.lives ? 'is-full' : ''} aria-hidden="true">
                ♥
              </span>
            ))}
          </span>
          <span className="pearl-dive__score">
            <strong>{hud.score}</strong> pearls
          </span>
          <span className="pearl-dive__time">
            <strong>{hud.seconds}</strong>s
          </span>
        </div>

        <div className="pearl-dive__stage">
          <canvas ref={canvasRef} className="pearl-dive__canvas" />

          {phase === 'ready' && (
            <div className="pearl-dive__screen">
              <p className="pearl-dive__headline">Help Coral collect pearls</p>
              <p className="pearl-dive__copy">
                Move with your mouse or finger (arrow keys work too). Grab pearls, gold ones count
                for five, and stay away from the pufferfish. {GAME_SECONDS} seconds, {GAME_LIVES}{' '}
                lives.
              </p>
              <button type="button" className="btn btn--primary" onClick={play} autoFocus>
                Start diving
              </button>
              {bestRef.current > 0 && (
                <p className="pearl-dive__best">Your best: {bestRef.current} pearls</p>
              )}
            </div>
          )}

          {phase === 'over' && result && (
            <div className="pearl-dive__screen" role="status">
              <p className="pearl-dive__headline">
                {result.reason === 'lives' ? 'Ouch, too many pufferfish' : 'Time’s up!'}
              </p>
              <p className="pearl-dive__final">
                <strong>{result.score}</strong> {result.score === 1 ? 'pearl' : 'pearls'}
              </p>
              <p className="pearl-dive__best">
                {result.isNewBest ? 'New personal best!' : `Your best: ${result.best} pearls`}
              </p>
              <div className="pearl-dive__actions">
                <button type="button" className="btn btn--primary" onClick={play} autoFocus>
                  Play again
                </button>
                <button type="button" className="btn btn--secondary" onClick={onClose}>
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}

PearlDive.propTypes = {
  onClose: PropTypes.func.isRequired,
};
