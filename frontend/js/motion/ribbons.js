// Flowing light ribbons on a <canvas>: a bundle of thin glowing strands that
// pinch together and fan out. They draw themselves in once (700ms), then hold
// still and only move in answer to a mouse: the pointer nudges them, easing
// toward the new shape and stopping when it lands. Scroll depth is a CSS
// transform on the canvas (css/pages/home-brand.css), so scrolling never redraws.
// Nothing runs while the canvas is off screen or the tab is hidden, and it is
// a single still frame when the visitor prefers reduced motion.
import { prefersReducedMotion } from './motion.js';

const TAU = Math.PI * 2;
const COLORS = ['44, 146, 229', '87, 170, 240', '140, 203, 255', '237, 31, 142', '235, 245, 255'];
const CORE = { offset: 0, speed: 0.25, phase: 1.3, wave: 0.6 };
const GLOW = [
  [90, 'rgba(44, 146, 229, 0.05)'],
  [44, 'rgba(87, 170, 240, 0.07)'],
  [18, 'rgba(237, 31, 142, 0.07)'],
  [6, 'rgba(200, 228, 255, 0.16)'],
];

// Each shape is a quadratic curve in canvas fractions (it starts and ends off
// screen so strands never show cut ends) plus how wide the bundle fans out.
const SHAPES = {
  hero: { from: [1.15, -0.15], via: [-0.12, 0.6], to: [1.15, 1.12], spread: [0.014, 0.3], strands: 52, sparks: 42 },
  band: { from: [-0.15, 0.95], via: [0.5, -0.25], to: [1.15, 0.85], spread: [0.02, 0.22], strands: 34, sparks: 20 },
};

function seeded(seed) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

function makeScene(shape) {
  const random = seeded(7);
  const strands = Array.from({ length: shape.strands }, (_, index) => {
    const offset = (index / (shape.strands - 1)) * 2 - 1;
    const centre = 1 - Math.abs(offset);
    const pick = random();
    const color = pick < 0.08 ? COLORS[4] : pick < 0.3 ? COLORS[3] : COLORS[Math.floor(random() * 3)];
    return {
      offset,
      color,
      phase: random() * TAU,
      speed: 0.18 + random() * 0.3,
      wave: 0.5 + random() * 0.9,
      alpha: 0.1 + centre * 0.34 + random() * 0.14,
      width: random() < 0.12 ? 1.8 : 0.9,
    };
  });
  const sparks = Array.from({ length: shape.sparks }, () => ({
    x: random(), y: random(), r: 0.4 + random() * 1.2, phase: random() * TAU, drift: (random() - 0.5) * 0.012,
  }));
  return { strands, sparks };
}

function point(shape, s) {
  const [x0, y0] = shape.from;
  const [x1, y1] = shape.via;
  const [x2, y2] = shape.to;
  const a = (1 - s) ** 2;
  const b = 2 * (1 - s) * s;
  const c = s ** 2;
  // Tangent of the curve, used to push strands out sideways.
  const dx = 2 * (1 - s) * (x1 - x0) + 2 * s * (x2 - x1);
  const dy = 2 * (1 - s) * (y1 - y0) + 2 * s * (y2 - y1);
  return { x: a * x0 + b * x1 + c * x2, y: a * y0 + b * y1 + c * y2, dx, dy };
}

export function startRibbons(canvas, { variant = 'hero' } = {}) {
  const context = canvas?.getContext?.('2d');
  if (!context) return () => {};
  const shape = SHAPES[variant] || SHAPES.hero;
  const { strands, sparks } = makeScene(shape);
  const still = prefersReducedMotion();
  const steps = 72;
  let width = 0;
  let height = 0;
  let onScreen = true;
  let frame = 0;

  const INTRO_MS = 700;
  const REST = 4;
  const ease = (x) => 1 - (1 - x) ** 5; // the site's cubic-bezier(0.22, 1, 0.36, 1)
  let introStart = -1;
  let reveal = still ? 1 : 0;
  const phase = REST;
  let pointerShift = 0;
  let targetShift = 0;

  function draw(t) {
    context.clearRect(0, 0, width, height);
    context.globalCompositeOperation = 'lighter';
    const unit = Math.min(width, height * 1.6);

    // Soft glow where the bundle pinches together.
    const pinch = point(shape, 0.5);
    const glow = context.createRadialGradient(pinch.x * width, pinch.y * height, 0, pinch.x * width, pinch.y * height, unit * 0.42);
    glow.addColorStop(0, 'rgba(87, 170, 240, 0.22)');
    glow.addColorStop(0.45, 'rgba(237, 31, 142, 0.07)');
    glow.addColorStop(1, 'rgba(4, 24, 56, 0)');
    context.globalAlpha = reveal;
    context.fillStyle = glow;
    context.fillRect(0, 0, width, height);
    const shown = Math.max(1, Math.round(steps * reveal));

    const trace = (strand) => {
      context.beginPath();
      for (let step = 0; step <= shown; step += 1) {
        const s = step / steps;
        const base = point(shape, s);
        const length = Math.hypot(base.dx * width, base.dy * height) || 1;
        const normalX = (-base.dy * height) / length;
        const normalY = (base.dx * width) / length;
        const fan = shape.spread[0] + shape.spread[1] * (2 * s - 1) ** 2;
        const ripple = Math.sin(s * 7 + t * strand.speed + strand.phase) * 0.018 * strand.wave * (0.25 + (2 * s - 1) ** 2);
        const side = (strand.offset * fan + ripple) * unit;
        const x = base.x * width + normalX * side;
        const y = base.y * height + normalY * side;
        if (step === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
    };

    // Luminous core: wide faint strokes stacked under the bundle.
    for (const [lineWidth, color] of GLOW) {
      trace(CORE);
      context.strokeStyle = color;
      context.lineWidth = lineWidth * (unit / 900);
      context.stroke();
    }

    for (const strand of strands) {
      trace(strand);
      context.strokeStyle = `rgba(${strand.color}, ${strand.alpha})`;
      context.lineWidth = strand.width;
      context.stroke();
    }

    for (const spark of sparks) {
      const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.8 + spark.phase));
      const x = ((spark.x + spark.drift * t) % 1 + 1) % 1;
      context.fillStyle = `rgba(200, 228, 255, ${0.5 * twinkle})`;
      context.beginPath();
      context.arc(x * width, spark.y * height, spark.r, 0, TAU);
      context.fill();
    }
    context.globalAlpha = 1;
    context.globalCompositeOperation = 'source-over';
  }

  // Runs only while something is still moving: the intro, or the strands
  // catching up with a pointer move. Then it stops.
  function tick(now) {
    frame = 0;
    if (introStart < 0) introStart = now;
    reveal = ease(Math.min(1, (now - introStart) / INTRO_MS));
    pointerShift += (targetShift - pointerShift) * 0.08;
    draw(phase + pointerShift);
    const moving = reveal < 1 || Math.abs(targetShift - pointerShift) > 0.0005;
    if (moving) frame = requestAnimationFrame(tick);
  }

  function play() {
    if (!width || !height) return;
    if (still) { draw(REST); return; }
    if (!onScreen || document.hidden || frame) return;
    frame = requestAnimationFrame(tick);
  }

  function onPointer(event) {
    if (event.pointerType !== 'mouse') return;
    targetShift = (event.clientX / window.innerWidth - 0.5) * 0.9 + (event.clientY / window.innerHeight - 0.5) * 0.4;
    play();
  }

  function resize() {
    cancelAnimationFrame(frame);
    frame = 0;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.75);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (still || reveal === 1) draw(still ? REST : phase + pointerShift);
    play();
  }

  const sizeWatcher = new ResizeObserver(resize);
  sizeWatcher.observe(canvas);
  const screenWatcher = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; play(); });
  screenWatcher.observe(canvas);
  document.addEventListener('visibilitychange', play);
  if (!still) {
    window.addEventListener('pointermove', onPointer, { passive: true });
  }

  return () => {
    cancelAnimationFrame(frame);
    sizeWatcher.disconnect();
    screenWatcher.disconnect();
    document.removeEventListener('visibilitychange', play);
    window.removeEventListener('pointermove', onPointer);
  };
}
