// Торт на підставці: намальований на canvas, обертається сам, а мишею чи пальцем його можна крутити.
import { useEffect, useRef } from 'react';
import { useCalm } from '../../core/hooks.js';

const TIERS = [
  { r: 168, h: 92, base: 0, tone: ['#3a0f5c', '#8e3cc4', '#d7a4f5'] },
  { r: 122, h: 84, base: 92, tone: ['#5b1a5e', '#d25c9f', '#ffc3dc'] },
  { r: 78, h: 74, base: 176, tone: ['#3a0f5c', '#8e3cc4', '#d7a4f5'] },
];
const TILT = 0.25;
const mix = (a, b, f) => `rgb(${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * f + parseInt(b.slice(i, i + 2), 16) * (1 - f))).join(' ')})`;

function drawFlower(g, x, y, s, light, hue) {
  g.save(); g.translate(x, y); g.scale(s, s * 0.86);
  const [petal, heart] = hue;
  g.globalAlpha = 1;
  for (let ring = 0; ring < 2; ring++) {
    const n = 6 - ring; const R = 9 - ring * 4.5;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + ring * 0.5;
      g.beginPath(); g.arc(Math.cos(a) * R, Math.sin(a) * R, 8.5 - ring * 2.5, 0, 7);
      g.fillStyle = mix(petal, '#2a0b3c', 0.48 + light * 0.52 - ring * 0.1); g.fill();
    }
  }
  g.beginPath(); g.arc(0, 0, 4, 0, 7); g.fillStyle = heart; g.fill(); g.restore();
}

function draw(g, w, h, turn) {
  g.clearRect(0, 0, w, h);
  const k = Math.min(w / 480, h / 470);
  g.save(); g.translate(w / 2, h - 84 * k); g.scale(k, k);

  // підставка
  const plate = g.createLinearGradient(-210, 0, 210, 0);
  plate.addColorStop(0, '#6b4520'); plate.addColorStop(0.42, '#ffe2a0'); plate.addColorStop(0.6, '#e9b252'); plate.addColorStop(1, '#5a3614');
  g.fillStyle = plate;
  g.beginPath(); g.moveTo(-24, 6); g.quadraticCurveTo(-16, 44, -74, 66); g.quadraticCurveTo(0, 84, 74, 66); g.quadraticCurveTo(16, 44, 24, 6); g.fill();
  g.beginPath(); g.ellipse(0, 6, 212, 212 * TILT, 0, 0, 7); g.fill();
  g.fillStyle = '#f7d48c'; g.beginPath(); g.ellipse(0, 0, 212, 212 * TILT, 0, 0, 7); g.fill();
  g.fillStyle = 'rgb(60 20 60 / .45)'; g.beginPath(); g.ellipse(14, 4, 186, 186 * TILT, 0, 0, 7); g.fill();

  TIERS.forEach((t, ti) => {
    const yb = -t.base; const yt = yb - t.h; const ry = t.r * TILT;
    const side = g.createLinearGradient(-t.r, 0, t.r, 0);
    side.addColorStop(0, t.tone[0]); side.addColorStop(0.38, t.tone[2]); side.addColorStop(0.62, t.tone[1]); side.addColorStop(1, t.tone[0]);
    g.fillStyle = side;
    g.beginPath(); g.moveTo(-t.r, yt); g.lineTo(-t.r, yb); g.ellipse(0, yb, t.r, ry, 0, Math.PI, 0, true); g.lineTo(t.r, yt); g.fill();

    // кремові гірлянди
    const n = [12, 10, 7][ti];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + turn; const b = ((i + 1) / n) * Math.PI * 2 + turn;
      if (Math.sin(a) < -0.05 && Math.sin(b) < -0.05) continue;
      const [x1, x2, m] = [Math.cos(a) * t.r, Math.cos(b) * t.r, (a + b) / 2];
      const [y1, y2] = [yt + Math.sin(a) * ry + 10, yt + Math.sin(b) * ry + 10];
      const light = Math.max(0.15, Math.cos(m - Math.PI * 0.62));
      if (Math.sin(m) > -0.02) {
        g.strokeStyle = `rgb(255 240 250 / ${0.35 + light * 0.6})`; g.lineWidth = 6; g.lineCap = 'round';
        g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(Math.cos(m) * t.r * 1.02, yt + Math.sin(m) * ry + t.h * 0.72, x2, y2); g.stroke();
        g.strokeStyle = `rgb(255 198 107 / ${0.3 + light * 0.6})`; g.lineWidth = 2;
        g.beginPath(); g.moveTo(x1, y1 + 9); g.quadraticCurveTo(Math.cos(m) * t.r * 1.02, yt + Math.sin(m) * ry + t.h * 0.72 + 15, x2, y2 + 9); g.stroke();
      }
    }
    const top = g.createLinearGradient(-t.r, yt - ry, t.r * 0.6, yt + ry);
    top.addColorStop(0, t.tone[2]); top.addColorStop(1, t.tone[1]);
    g.fillStyle = top; g.beginPath(); g.ellipse(0, yt, t.r, ry, 0, 0, 7); g.fill();

    // перлини: унизу й по краю
    for (const [y, count, size] of [[yb, 40 - ti * 9, 6.5], [yt, 34 - ti * 8, 5.5]]) {
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + turn; const s = Math.sin(a);
        if (y === yb && s < 0) continue;
        const light = Math.max(0, Math.cos(a - Math.PI * 0.62));
        g.fillStyle = mix('#fff6ff', '#6d2f8c', 0.4 + light * 0.6);
        g.beginPath(); g.arc(Math.cos(a) * t.r, y + s * ry, size, 0, 7); g.fill();
      }
    }
  });

  // квіти каскадом по спіралі
  const flowers = Array.from({ length: 17 }, (_, i) => {
    const f = i / 16; const y = -8 - f * 236;
    const tier = TIERS.findLast((t) => -y >= t.base) ?? TIERS[0];
    const a = turn + 0.9 + f * 3.1 + Math.sin(i * 2.4) * 0.12;
    return { a, x: Math.cos(a) * (tier.r + 5), y: y + Math.sin(a) * tier.r * TILT, s: 1.05 + Math.sin(i * 5) * 0.3, i };
  });
  for (const f of flowers) {
    if (Math.sin(f.a) < -0.12) continue;
    drawFlower(g, f.x, f.y, f.s * (0.72 + 0.28 * Math.max(0, Math.sin(f.a))), Math.max(0.1, Math.cos(f.a - Math.PI * 0.62)), f.i % 3 ? ['#ffd9ea', '#ffc66b'] : ['#c58bff', '#fff0c8']);
  }
  const yt = -(TIERS[2].base + TIERS[2].h);
  for (let i = 0; i < 5; i++) { const a = turn * 1 + (i / 5) * Math.PI * 2; drawFlower(g, Math.cos(a) * 28, yt - 8 + Math.sin(a) * 8, 1.35, 0.7 + 0.3 * Math.cos(a), i % 2 ? ['#ffd9ea', '#ffc66b'] : ['#c58bff', '#fff0c8']); }
  drawFlower(g, 0, yt - 22, 1.7, 1, ['#fff0f8', '#ffc66b']);
  g.restore();
}

export function StageCake({ className }) {
  const ref = useRef(null);
  const calm = useCalm();
  useEffect(() => {
    const el = ref.current; const g = el.getContext('2d');
    let turn = 0.6, speed = calm ? 0 : 0.0045, drag = null, raf = 0, visible = true, dpr = 1;
    const size = () => { dpr = Math.min(2, devicePixelRatio || 1); el.width = el.clientWidth * dpr; el.height = el.clientHeight * dpr; paint(); };
    const paint = () => { g.setTransform(dpr, 0, 0, dpr, 0, 0); draw(g, el.clientWidth, el.clientHeight, turn); };
    const loop = () => {
      raf = 0;
      if (!drag) { turn += speed; speed += ((calm ? 0 : 0.0045) - speed) * 0.03; }
      paint();
      if (visible && (!calm || Math.abs(speed) > 0.0005 || drag)) raf = requestAnimationFrame(loop);
    };
    const wake = () => { raf ||= requestAnimationFrame(loop); };
    const down = (e) => { drag = { x: e.clientX }; el.setPointerCapture(e.pointerId); wake(); };
    const move = (e) => { if (!drag) return; speed = -(e.clientX - drag.x) * 0.008; turn += speed; drag.x = e.clientX; };
    const up = () => { drag = null; };
    const ro = new ResizeObserver(size); ro.observe(el);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }); io.observe(el);
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
  }, [calm]);
  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
