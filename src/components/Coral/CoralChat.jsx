import { useCallback, useEffect, useRef, useState } from 'react';
import CoralAvatar3D from './CoralAvatar3D.jsx';
import CoralOrb from './CoralOrb.jsx';
import CoralNudge from './CoralNudge.jsx';
import { useCoral } from '../../context/CoralContext.jsx';
import { usePrefersReducedMotion } from '../../hooks/useMediaQuery.js';
import { askCoral, CORAL_GREETING, SUGGESTED_QUESTIONS } from '../../services/coral.js';
import './coral.css';

const TYPE_INTERVAL_MS = 18;
/** Long replies type faster, so nothing takes more than about this long. */
const MAX_TYPING_MS = 2600;
const SEND_COOLDOWN_MS = 1200;

/**
 * "play a game", "pearl dive", "can we play?" — open the game, skip Gemini.
 * Deliberately narrow: a bare "play" would also catch "what role did she play
 * at InfinityPool?".
 */
const GAME_REQUEST =
  /\b(pearl dive|mini.?game|play (a |the |your )?game|(a|the|your) game|let'?s play|wanna play|can (we|i) play)\b/i;
const GAME_REPLY = "Let's dive! Grab the pearls and dodge the pufferfish 🫧";

let messageId = 0;
const nextId = () => {
  messageId += 1;
  return messageId;
};

export default function CoralChat() {
  const {
    isOpen,
    close,
    queuedQuestion,
    consumeQueuedQuestion,
    setUnread,
    gameOpen,
    openGame,
  } = useCoral();
  const reducedMotion = usePrefersReducedMotion();

  const [messages, setMessages] = useState([
    { id: nextId(), role: 'coral', text: CORAL_GREETING, done: true },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [cooldown, setCooldown] = useState(false);
  const [offline, setOffline] = useState(false);

  const inputRef = useRef(null);
  const logRef = useRef(null);
  /** The reply currently being typed out: { id, fullText, timer }. */
  const typingRef = useRef(null);

  /**
   * Completes the reply being typed, immediately. Anything that would
   * interrupt the typewriter calls this first — starting a second reply used
   * to simply cancel the first one's timer, leaving that bubble frozen
   * half-written with its caret still blinking.
   */
  const finishTyping = useCallback(() => {
    const typing = typingRef.current;
    if (!typing) return;

    clearInterval(typing.timer);
    typingRef.current = null;
    setMessages((prev) =>
      prev.map((m) => (m.id === typing.id ? { ...m, text: typing.fullText, done: true } : m))
    );
  }, []);

  /** Reveal a reply a few characters at a time. */
  const typeOut = useCallback(
    (id, fullText) => {
      finishTyping();

      // By code point, not UTF-16 unit, so an emoji is never shown as half of
      // a surrogate pair for a frame.
      const characters = Array.from(fullText);

      if (reducedMotion || characters.length === 0) {
        setMessages((prev) =>
          prev.map((m) => (m.id === id ? { ...m, text: fullText, done: true } : m))
        );
        return;
      }

      const ticks = Math.max(1, Math.floor(MAX_TYPING_MS / TYPE_INTERVAL_MS));
      const perTick = Math.max(1, Math.ceil(characters.length / ticks));
      let index = 0;

      const timer = setInterval(() => {
        index = Math.min(characters.length, index + perTick);
        if (index >= characters.length) {
          finishTyping();
          return;
        }
        const slice = characters.slice(0, index).join('');
        setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, text: slice } : m)));
      }, TYPE_INTERVAL_MS);

      typingRef.current = { id, fullText, timer };
    },
    [reducedMotion, finishTyping]
  );

  useEffect(() => () => clearInterval(typingRef.current?.timer), []);

  const send = useCallback(
    async (rawQuestion) => {
      const question = rawQuestion.trim();
      if (!question || isLoading) return;

      // Sending while Coral is still typing completes her line rather than
      // abandoning it. The history below is built from the same snapshot, so
      // it uses her full text, not the part that had been revealed so far.
      const typing = typingRef.current;
      finishTyping();

      setInput('');
      setMessages((prev) => [...prev, { id: nextId(), role: 'user', text: question, done: true }]);

      if (GAME_REQUEST.test(question)) {
        setMessages((prev) => [...prev, { id: nextId(), role: 'coral', text: GAME_REPLY, done: true }]);
        openGame();
        return;
      }

      setIsLoading(true);
      setCooldown(true);
      setTimeout(() => setCooldown(false), SEND_COOLDOWN_MS);

      const history = messages.map((m) => ({
        role: m.role === 'coral' ? 'model' : 'user',
        text: m.id === typing?.id ? typing.fullText : m.text,
      }));

      const { text, source } = await askCoral(question, history);
      setOffline(source === 'offline');

      const replyId = nextId();
      setMessages((prev) => [...prev, { id: replyId, role: 'coral', text: '', done: false }]);
      setIsLoading(false);
      typeOut(replyId, text);
    },
    [isLoading, messages, typeOut, finishTyping, openGame]
  );

  // A question handed over from elsewhere on the page (hero, project cards).
  useEffect(() => {
    if (!queuedQuestion) return;
    send(queuedQuestion.text);
    consumeQueuedQuestion();
  }, [queuedQuestion, send, consumeQueuedQuestion]);

  // Keep the newest message in view as it types — but not for the opening
  // greeting on its own, where scrolling to the bottom of a panel shorter than
  // the message just hides the first line of it.
  useEffect(() => {
    const log = logRef.current;
    if (!log) return;
    if (messages.length <= 1 && !isLoading) {
      log.scrollTop = 0;
      return;
    }
    log.scrollTop = log.scrollHeight;
  }, [messages, isLoading]);

  useEffect(() => {
    if (isOpen) {
      setUnread(false);
      // Wait for the open transition before stealing focus.
      const timer = setTimeout(() => inputRef.current?.focus(), 220);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [isOpen, setUnread]);

  useEffect(() => {
    // While the game is up, Escape belongs to it — closing it should not also
    // close the chat underneath.
    if (!isOpen || gameOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, gameOpen, close]);

  const isSpeaking = messages.some((m) => !m.done);
  const isThinking = isLoading || isSpeaking;
  const showSuggestions = messages.length <= 1 && !isLoading;

  // What the character is doing right now: waiting on Gemini, delivering a
  // line, or just floating there.
  const mood = isLoading ? 'thinking' : isSpeaking ? 'speaking' : 'idle';

  return (
    <>
      <CoralOrb isThinking={isThinking} />
      <CoralNudge />

      <section
        id="coral-chat-panel"
        className={`coral-panel glass${isOpen ? ' is-open' : ''}`}
        role="dialog"
        aria-modal="false"
        aria-label="Chat with Coral"
        aria-hidden={!isOpen}
        inert={!isOpen}
      >
        <header className="coral-panel__header">
          <div className="coral-panel__identity">
            <h2 className="coral-panel__name">Coral</h2>
            <p className="coral-panel__status">
              <span className={`coral-panel__dot${isThinking ? ' is-busy' : ''}`} />
              {isLoading
                ? 'thinking…'
                : isSpeaking
                  ? 'speaking'
                  : offline
                    ? 'offline answers'
                    : "Pranati's AI guide"}
            </p>
          </div>
          <button
            type="button"
            className="coral-panel__close coral-panel__game"
            onClick={openGame}
            aria-label="Play Pearl Dive, a mini-game"
            title="Play Pearl Dive"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path
                d="M7 8h10a5 5 0 0 1 4.6 7l-.7 1.6a2 2 0 0 1-3.4.5L15.8 15H8.2l-1.7 2.1a2 2 0 0 1-3.4-.5L2.4 15A5 5 0 0 1 7 8ZM8 11v3M6.5 12.5h3M16 11.5h.01M18 13.5h.01"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <button
            type="button"
            className="coral-panel__close"
            onClick={close}
            aria-label="Close chat"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </header>

        <CoralAvatar3D mood={mood} active={isOpen} />

        {/* Clicking the conversation skips the typewriter to the full reply. */}
        <div
          className="coral-panel__log"
          ref={logRef}
          role="log"
          aria-live="polite"
          onClick={finishTyping}
        >
          {messages.map((message) => (
            <article
              key={message.id}
              className={`coral-msg coral-msg--${message.role === 'coral' ? 'coral' : 'user'}`}
            >
              <p className="coral-msg__bubble">
                {message.text}
                {!message.done && <span className="coral-msg__caret" aria-hidden="true" />}
              </p>
            </article>
          ))}

          {isLoading && (
            <article className="coral-msg coral-msg--coral">
              <p className="coral-msg__bubble coral-msg__bubble--dots" aria-label="Coral is typing">
                <span />
                <span />
                <span />
              </p>
            </article>
          )}
        </div>

        {showSuggestions && (
          <ul className="coral-panel__suggestions" role="list">
            {SUGGESTED_QUESTIONS.map((question) => (
              <li key={question}>
                <button type="button" className="coral-suggestion" onClick={() => send(question)}>
                  {question}
                </button>
              </li>
            ))}
            <li>
              <button
                type="button"
                className="coral-suggestion coral-suggestion--game"
                onClick={openGame}
              >
                🎮 Play Pearl Dive
              </button>
            </li>
          </ul>
        )}

        <form
          className="coral-panel__form"
          onSubmit={(event) => {
            event.preventDefault();
            send(input);
          }}
        >
          <label className="visually-hidden" htmlFor="coral-input">
            Ask Coral a question
          </label>
          <input
            id="coral-input"
            ref={inputRef}
            className="coral-panel__input"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask Coral anything…"
            autoComplete="off"
            maxLength={400}
          />
          <button
            type="submit"
            className="coral-panel__send"
            disabled={!input.trim() || isLoading || cooldown}
            aria-label="Send message"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path
                d="M4 12h15M13 6l6 6-6 6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </form>
      </section>
    </>
  );
}
