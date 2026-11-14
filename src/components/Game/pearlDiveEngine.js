/**
 * Pearl Dive — the game itself, with no React in it.
 *
 * Coral follows the pointer (or the arrow keys); pearls and pufferfish drift
 * in from the right. Thirty seconds, three lives. The React shell around this
 * only shows the score and the start / game-over screens.
 *
 * Everything is drawn with canvas 2D primitives, so there are no image assets
 * to load, and the whole thing lives in a lazily loaded chunk.
 */

export const GAME_SECONDS = 30;
export const GAME_LIVES = 3;

const TAU = Math.PI * 2;
const rand = (min, max) => min + Math.random() * (max - min);
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const lerp = (a, b, t) => a + (b - a) * t;

const MOVE_KEYS = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  a: [-1, 0],
  d: [1, 0],
  w: [0, -1],
  s: [0, 1],
};

export function createPearlDive(canvas, { onHud, onGameOver } = {}) {
  const ctx = canvas.getContext('2d');

  let width = 640;
  let height = 400;
  /** Sizes and speeds scale with the canvas, so phones are not harder. */
  let unit = 1;

  const game = { mode: 'idle', time: GAME_SECONDS, score: 0, lives: GAME_LIVES };
  const player = { x: 160, y: 200, tx: 160, ty: 200, lean: 0, invulnerable: 0 };

  let pearls = [];
  let puffers = [];
  let sparks = [];
  let bubbles = [];
  let specks = [];
  let pearlTimer = 0;
  let pufferTimer = 0;
  let shake = 0;
  let clock = 0;
  let lastHud = '';
  let frame = null;
  let lastTime = 0;
  const heldKeys = new Set();

  // ---- sizing --------------------------------------------------------------

  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    unit = clamp(width / 640, 0.62, 1.1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    player.x = clamp(player.x, 30, width - 30);
    player.y = clamp(player.y, 30, height - 30);

    bubbles = Array.from({ length: 14 }, () => ({
      x: rand(0, width),
      y: rand(0, height),
      r: rand(1.5, 5),
      speed: rand(18, 46),
      phase: rand(0, TAU),
    }));
    specks = Array.from({ length: 34 }, () => ({
      x: rand(0, width),
      y: rand(0, height),
      r: rand(0.6, 1.6),
      speed: rand(14, 60),
    }));
  }

  // ---- input ---------------------------------------------------------------

  function onPointer(event) {
    const rect = canvas.getBoundingClientRect();
    player.tx = event.clientX - rect.left;
    // Keep Coral visible above the fingertip on touch screens.
    player.ty = event.clientY - rect.top - (event.pointerType === 'touch' ? 38 : 0);
  }

  function onKeyDown(event) {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (!(key in MOVE_KEYS) || game.mode !== 'playing') return;
    // Arrow keys would otherwise scroll the dialog behind the game.
    event.preventDefault();
    heldKeys.add(key);
  }

  function onKeyUp(event) {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    heldKeys.delete(key);
  }

  // ---- game flow -----------------------------------------------------------

  function reportHud() {
    const hud = { score: game.score, lives: game.lives, seconds: Math.max(0, Math.ceil(game.time)) };
    const signature = `${hud.score}|${hud.lives}|${hud.seconds}`;
    if (signature === lastHud) return;
    lastHud = signature;
    onHud?.(hud);
  }

  function start() {
    game.mode = 'playing';
    game.time = GAME_SECONDS;
    game.score = 0;
    game.lives = GAME_LIVES;
    pearls = [];
    puffers = [];
    sparks = [];
    pearlTimer = 0.3;
    // A short grace period before the first pufferfish shows up.
    pufferTimer = 1.4;
    player.invulnerable = 0;
    heldKeys.clear();
    reportHud();
  }

  function finish(reason) {
    game.mode = 'over';
    heldKeys.clear();
    reportHud();
    onGameOver?.({ score: game.score, reason });
  }

  function burst(x, y, color, count) {
    for (let i = 0; i < count; i += 1) {
      const angle = rand(0, TAU);
      const speed = rand(40, 150) * unit;
      sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: rand(0.35, 0.7),
        age: 0,
        r: rand(1.5, 3.5),
        color,
      });
    }
  }

  // ---- update --------------------------------------------------------------

  function update(dt) {
    clock += dt;

    for (const bubble of bubbles) {
      bubble.y -= bubble.speed * dt;
      if (bubble.y < -8) {
        bubble.y = height + 8;
        bubble.x = rand(0, width);
      }
    }
    for (const speck of specks) {
      speck.x -= speck.speed * dt;
      if (speck.x < -4) {
        speck.x = width + 4;
        speck.y = rand(0, height);
      }
    }

    if (heldKeys.size > 0) {
      const speed = 340 * unit;
      for (const key of heldKeys) {
        player.tx += MOVE_KEYS[key][0] * speed * dt;
        player.ty += MOVE_KEYS[key][1] * speed * dt;
      }
    }
    const margin = 24 * unit;
    player.tx = clamp(player.tx, margin, width - margin);
    player.ty = clamp(player.ty, margin, height - margin);

    // Eased follow: Coral trails the pointer slightly instead of sticking to it.
    const follow = 1 - Math.exp(-dt * 9);
    const dx = (player.tx - player.x) * follow;
    player.x += dx;
    player.y += (player.ty - player.y) * follow;
    player.lean = lerp(player.lean, clamp(dx * 0.6, -0.35, 0.35), 0.2);
    player.invulnerable = Math.max(0, player.invulnerable - dt);
    shake = Math.max(0, shake - dt);

    for (const spark of sparks) {
      spark.age += dt;
      spark.x += spark.vx * dt;
      spark.y += spark.vy * dt;
    }
    sparks = sparks.filter((spark) => spark.age < spark.life);

    if (game.mode !== 'playing') return;

    game.time -= dt;
    const difficulty = 1 - Math.max(0, game.time) / GAME_SECONDS;

    pearlTimer -= dt;
    if (pearlTimer <= 0) {
      const golden = Math.random() < 0.12;
      pearls.push({
        x: width + 20,
        baseY: rand(36, height - 36),
        y: 0,
        r: (golden ? 10 : 7.5) * unit,
        value: golden ? 5 : 1,
        golden,
        speed: rand(110, 170) * unit * (1 + difficulty * 0.5),
        amp: rand(6, 22) * unit,
        freq: rand(1.5, 3),
        phase: rand(0, TAU),
      });
      pearlTimer = rand(0.38, 0.62);
    }

    pufferTimer -= dt;
    if (pufferTimer <= 0) {
      puffers.push({
        x: width + 30,
        baseY: rand(46, height - 46),
        y: 0,
        r: 16 * unit,
        speed: rand(120, 190) * unit * (1 + difficulty * 0.7),
        amp: rand(10, 38) * unit,
        freq: rand(1, 2.4),
        phase: rand(0, TAU),
      });
      pufferTimer = lerp(1.5, 0.7, difficulty) * rand(0.8, 1.2);
    }

    const playerRadius = 20 * unit;

    for (const pearl of pearls) {
      pearl.x -= pearl.speed * dt;
      pearl.y = pearl.baseY + Math.sin(clock * pearl.freq + pearl.phase) * pearl.amp;
      // Generous on purpose: collecting should feel easy, dodging should not.
      if (Math.hypot(pearl.x - player.x, pearl.y - player.y) < playerRadius + pearl.r + 4) {
        pearl.collected = true;
        game.score += pearl.value;
        burst(pearl.x, pearl.y, pearl.golden ? '#ffd76a' : '#e8f4ff', pearl.golden ? 16 : 8);
      }
    }
    pearls = pearls.filter((pearl) => !pearl.collected && pearl.x > -30);

    for (const puffer of puffers) {
      puffer.x -= puffer.speed * dt;
      puffer.y = puffer.baseY + Math.sin(clock * puffer.freq + puffer.phase) * puffer.amp;
      const touching =
        Math.hypot(puffer.x - player.x, puffer.y - player.y) < playerRadius * 0.7 + puffer.r * 0.85;
      if (touching && player.invulnerable <= 0) {
        puffer.popped = true;
        game.lives -= 1;
        player.invulnerable = 1.3;
        shake = 0.35;
        burst(puffer.x, puffer.y, '#ffb86b', 14);
      }
    }
    puffers = puffers.filter((puffer) => !puffer.popped && puffer.x > -40);

    reportHud();

    if (game.lives <= 0) finish('lives');
    else if (game.time <= 0) finish('time');
  }

  // ---- drawing -------------------------------------------------------------

  function drawBackground() {
    const water = ctx.createLinearGradient(0, 0, 0, height);
    water.addColorStop(0, '#0e5f8a');
    water.addColorStop(0.55, '#0a3557');
    water.addColorStop(1, '#051a2e');
    ctx.fillStyle = water;
    ctx.fillRect(0, 0, width, height);

    // Light shafts, swaying slowly.
    for (let i = 0; i < 4; i += 1) {
      const x = (width / 4) * (i + 0.5) + Math.sin(clock * 0.3 + i * 1.7) * 26;
      const shaft = ctx.createLinearGradient(0, 0, 0, height * 0.85);
      shaft.addColorStop(0, 'rgba(170, 232, 255, 0.13)');
      shaft.addColorStop(1, 'rgba(170, 232, 255, 0)');
      ctx.fillStyle = shaft;
      ctx.beginPath();
      ctx.moveTo(x - 18, 0);
      ctx.lineTo(x + 26, 0);
      ctx.lineTo(x + 78, height * 0.85);
      ctx.lineTo(x - 54, height * 0.85);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(220, 244, 255, 0.5)';
    for (const speck of specks) {
      ctx.beginPath();
      ctx.arc(speck.x, speck.y, speck.r, 0, TAU);
      ctx.fill();
    }

    ctx.strokeStyle = 'rgba(210, 242, 255, 0.45)';
    ctx.lineWidth = 1;
    for (const bubble of bubbles) {
      ctx.beginPath();
      ctx.arc(bubble.x + Math.sin(clock * 1.4 + bubble.phase) * 4, bubble.y, bubble.r, 0, TAU);
      ctx.stroke();
    }
  }

  function drawPearl(pearl) {
    const { x, y, r, golden } = pearl;

    const glow = ctx.createRadialGradient(x, y, 0, x, y, r * 3);
    glow.addColorStop(0, golden ? 'rgba(255, 214, 102, 0.5)' : 'rgba(226, 244, 255, 0.42)');
    glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, r * 3, 0, TAU);
    ctx.fill();

    const body = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
    if (golden) {
      body.addColorStop(0, '#fff6cf');
      body.addColorStop(0.6, '#ffd257');
      body.addColorStop(1, '#d99a1e');
    } else {
      body.addColorStop(0, '#ffffff');
      body.addColorStop(0.6, '#e6eeff');
      body.addColorStop(1, '#b4c6ea');
    }
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }

  function drawPuffer(puffer) {
    const { x, y, r } = puffer;
    const wobble = Math.sin(clock * 6 + puffer.phase) * 0.06;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(wobble);

    // spikes
    ctx.fillStyle = '#c98a2b';
    const spikes = 12;
    for (let i = 0; i < spikes; i += 1) {
      const angle = (i / spikes) * TAU;
      ctx.save();
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(r * 0.82, -r * 0.2);
      ctx.lineTo(r * 1.42, 0);
      ctx.lineTo(r * 0.82, r * 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    const body = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
    body.addColorStop(0, '#ffe6a3');
    body.addColorStop(0.65, '#eab84e');
    body.addColorStop(1, '#b97a1f');
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();

    // Seen side-on and facing left, the way it is travelling: one eye, a
    // grumpy brow and a small round mouth.
    const eyeX = -r * 0.38;
    const eyeY = -r * 0.16;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, r * 0.3, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#1b2738';
    ctx.beginPath();
    ctx.arc(eyeX - r * 0.1, eyeY + r * 0.03, r * 0.14, 0, TAU);
    ctx.fill();

    ctx.strokeStyle = '#7a4a10';
    ctx.lineWidth = Math.max(1.5, r * 0.12);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-r * 0.78, -r * 0.36);
    ctx.lineTo(-r * 0.12, -r * 0.6);
    ctx.stroke();

    ctx.fillStyle = '#7a4a10';
    ctx.beginPath();
    ctx.arc(-r * 0.8, r * 0.3, r * 0.11, 0, TAU);
    ctx.fill();

    ctx.restore();
  }

  function drawCoral() {
    const s = unit;
    const { x, y } = player;
    const bob = Math.sin(clock * 2.2) * 2.5 * s;

    // Flicker while recovering from a hit.
    if (player.invulnerable > 0 && Math.floor(clock * 14) % 2 === 0) ctx.globalAlpha = 0.4;

    ctx.save();
    ctx.translate(x, y + bob);
    ctx.rotate(player.lean);

    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 46 * s);
    glow.addColorStop(0, 'rgba(56, 189, 248, 0.4)');
    glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 46 * s, 0, TAU);
    ctx.fill();

    // tentacles
    ctx.strokeStyle = 'rgba(125, 215, 255, 0.85)';
    ctx.lineWidth = 2.6 * s;
    ctx.lineCap = 'round';
    for (let i = 0; i < 5; i += 1) {
      const tx = (i - 2) * 6.5 * s;
      const sway = Math.sin(clock * 4 + i * 0.9) * 5 * s;
      ctx.beginPath();
      ctx.moveTo(tx, 12 * s);
      ctx.quadraticCurveTo(tx + sway, 24 * s, tx - sway * 0.6, (34 + (i % 2) * 6) * s);
      ctx.stroke();
    }

    // coral branches — the reason she is called Coral
    const branches = [
      { dx: -9, tilt: -0.5, color: '#ff6b9d', h: 13 },
      { dx: 0, tilt: 0, color: '#ffa07a', h: 17 },
      { dx: 9, tilt: 0.5, color: '#ffb6c1', h: 13 },
    ];
    ctx.lineWidth = 4.2 * s;
    for (const branch of branches) {
      const bx = branch.dx * s;
      const topX = bx + Math.sin(branch.tilt) * branch.h * s;
      const topY = -16 * s - Math.cos(branch.tilt) * branch.h * s;
      ctx.strokeStyle = branch.color;
      ctx.beginPath();
      ctx.moveTo(bx, -15 * s);
      ctx.lineTo(topX, topY);
      ctx.stroke();
      ctx.fillStyle = '#d9f6ff';
      ctx.beginPath();
      ctx.arc(topX, topY - 1.5 * s, 2.2 * s, 0, TAU);
      ctx.fill();
    }

    // bell
    const bell = ctx.createRadialGradient(-6 * s, -8 * s, 2 * s, 0, 0, 21 * s);
    bell.addColorStop(0, '#d6f5ff');
    bell.addColorStop(0.55, '#7fd8ff');
    bell.addColorStop(1, '#38a8e8');
    ctx.fillStyle = bell;
    ctx.beginPath();
    ctx.ellipse(0, 0, 20 * s, 18 * s, 0, 0, TAU);
    ctx.fill();

    // face: eyes follow where she is heading
    const lookX = clamp((player.tx - player.x) * 0.05, -2, 2) * s;
    const lookY = clamp((player.ty - player.y) * 0.05, -1.5, 1.5) * s;
    const blinking = clock % 3.4 < 0.12;
    for (const side of [-1, 1]) {
      const ex = side * 7.5 * s;
      const ey = -1 * s;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(ex, ey, 5 * s, (blinking ? 0.8 : 5.6) * s, 0, 0, TAU);
      ctx.fill();
      if (!blinking) {
        ctx.fillStyle = '#07243d';
        ctx.beginPath();
        ctx.arc(ex + lookX, ey + lookY, 2.5 * s, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(255, 143, 179, 0.55)';
      ctx.beginPath();
      ctx.arc(side * 13 * s, 6 * s, 2.8 * s, 0, TAU);
      ctx.fill();
    }
    ctx.strokeStyle = '#0a2c4a';
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    if (player.invulnerable > 0) ctx.arc(0, 9.5 * s, 2.4 * s, 0, TAU);
    else ctx.arc(0, 6 * s, 3.4 * s, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function draw() {
    ctx.save();
    if (shake > 0) ctx.translate(rand(-5, 5) * shake * 3, rand(-5, 5) * shake * 3);

    drawBackground();
    for (const pearl of pearls) drawPearl(pearl);
    for (const puffer of puffers) drawPuffer(puffer);

    for (const spark of sparks) {
      ctx.globalAlpha = 1 - spark.age / spark.life;
      ctx.fillStyle = spark.color;
      ctx.beginPath();
      ctx.arc(spark.x, spark.y, spark.r, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    drawCoral();
    ctx.restore();
  }

  // ---- loop ----------------------------------------------------------------

  function tick(now) {
    // Clamped, so a tab that was in the background does not come back with
    // one huge step that ends the round.
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    update(dt);
    draw();
    frame = requestAnimationFrame(tick);
  }

  const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
  resizeObserver?.observe(canvas);
  resize();
  player.x = player.tx = width * 0.3;
  player.y = player.ty = height * 0.5;

  canvas.addEventListener('pointermove', onPointer);
  canvas.addEventListener('pointerdown', onPointer);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  lastTime = performance.now();
  frame = requestAnimationFrame(tick);

  return {
    start,
    destroy() {
      cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      canvas.removeEventListener('pointermove', onPointer);
      canvas.removeEventListener('pointerdown', onPointer);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    },
  };
}
