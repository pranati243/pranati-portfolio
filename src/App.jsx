import { lazy, Suspense, useEffect, useState } from 'react';
import OceanBackground from './components/Background/OceanBackground.jsx';
import Navigation from './components/Navigation/Navigation.jsx';
import Hero from './components/Hero/Hero.jsx';
import Projects from './components/Projects/Projects.jsx';
import Skills from './components/Skills/Skills.jsx';
import About from './components/About/About.jsx';
import Resume from './components/Resume/Resume.jsx';
import Contact from './components/Contact/Contact.jsx';
import Footer from './components/common/Footer.jsx';
import Toast from './components/common/Toast.jsx';
import Tooltip from './components/common/Tooltip.jsx';
import WaveDivider from './components/common/WaveDivider.jsx';
import DepthGauge from './components/common/DepthGauge.jsx';
import CoralChat from './components/Coral/CoralChat.jsx';
import { useCoral } from './context/CoralContext.jsx';
import { applyPerformanceClass } from './utils/performanceUtils.js';
import { KeySequenceDetector, isFirstVisit, markVisited } from './utils/easterEggs.js';

// Only downloaded when someone actually opens the game.
const PearlDive = lazy(() => import('./components/Game/PearlDive.jsx'));

export default function App() {
  const { setUnread, gameOpen, openGame, closeGame } = useCoral();
  const [toastOpen, setToastOpen] = useState(false);
  const [tooltip, setTooltip] = useState({ open: false, message: '', position: { x: 0, y: 0 } });

  useEffect(() => {
    applyPerformanceClass();
  }, []);

  // First-time visitors get one nudge toward Coral, then never again.
  useEffect(() => {
    if (!isFirstVisit()) return undefined;

    const timer = setTimeout(() => {
      setToastOpen(true);
      setUnread(true);
      markVisited();
    }, 2600);

    return () => clearTimeout(timer);
  }, [setUnread]);

  useEffect(() => {
    const detector = new KeySequenceDetector()
      .register('hello', (cursor) =>
        setTooltip({ open: true, message: 'Hey there! 🐠', position: cursor })
      )
      .register('help', (cursor) =>
        setTooltip({
          open: true,
          message: 'Try asking Coral: "What projects has Pranati built?"',
          position: cursor,
        })
      )
      .register('play', () => openGame())
      .start();

    return () => detector.stop();
  }, [openGame]);

  return (
    <>
      <a className="skip-to-content" href="#main-content">
        Skip to content
      </a>

      <OceanBackground />
      <Navigation />

      <main id="main-content">
        <Hero />
        <WaveDivider />
        <Projects />
        <WaveDivider />
        <Skills />
        <WaveDivider />
        <About />
        <WaveDivider />
        <Resume />
        <WaveDivider />
        <Contact />
      </main>

      <Footer />

      <DepthGauge />

      <CoralChat />

      {gameOpen && (
        <Suspense fallback={null}>
          <PearlDive onClose={closeGame} />
        </Suspense>
      )}

      <Toast
        isOpen={toastOpen}
        onClose={() => setToastOpen(false)}
        message={
          <>
            Meet <strong>Coral</strong> — tap the glowing orb to ask anything about Pranati.
          </>
        }
      />

      <Tooltip
        isOpen={tooltip.open}
        message={tooltip.message}
        position={tooltip.position}
        onClose={() => setTooltip((prev) => ({ ...prev, open: false }))}
      />
    </>
  );
}
