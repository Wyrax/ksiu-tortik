// Золоті блискітки: сиплються з губ на логотипі й тягнуться за курсором.
import { useEffect, useRef } from 'react';
import { useCalm } from '../../core/hooks.js';

const TONES = ['#ffd95a', '#e8b21e', '#fff3c4', '#b87f0c', '#ffffff'];

export function Glitter() {
  const ref = useRef(null);
  const calm = useCalm();
  useEffect(() => {
    if (calm) return;
    const el = ref.current; const g = el.getContext('2d'); const k = Math.min(2, devicePixelRatio || 1);
    let W = 0, H = 0, raf = 0, on = false, last = 0, px = null; const dots = [];
    const add = (x, y, vx, vy, big) => { if (dots.length < 420) dots.push({ x, y, vx, vy, r: (0.7 + Math.random() ** 3 * 3.4) * big, a: Math.random() * 6.28, s: 3 + Math.random() * 7, life: 1.4 + Math.random() * 2.2, age: 0, c: TONES[(Math.random() * TONES.length) | 0] }); };
    const size = () => { W = el.clientWidth; H = el.clientHeight; el.width = W * k; el.height = H * k; g.setTransform(k, 0, 0, k, 0, 0); };
    const tick = (t) => {
      raf = on ? requestAnimationFrame(tick) : 0; const dt = Math.min(0.05, (t - last) / 1000); last = t; g.clearRect(0, 0, W, H);
      const logo = el.parentNode.querySelector('.gd-logo').getBoundingClientRect(); const box = el.getBoundingClientRect();
      if (Math.random() < 0.4) add(logo.left - box.left + logo.width * (0.5 + Math.random() * 0.42), logo.top - box.top + logo.height * (0.5 + Math.random() * 0.36), (Math.random() - 0.4) * 26, -8 + Math.random() * 14, 0.8);
      for (let i = dots.length - 1; i >= 0; i--) {
        const d = dots[i]; d.age += dt; if (d.age > d.life || d.y > H + 5) { dots.splice(i, 1); continue; }
        d.vy += 34 * dt; d.vx *= 0.99; d.x += d.vx * dt; d.y += d.vy * dt; d.a += d.s * dt;
        const f = Math.abs(Math.cos(d.a)); g.globalAlpha = Math.min(1, (d.life - d.age) * 1.6); g.fillStyle = f > 0.93 ? '#ffffff' : d.c; g.beginPath(); g.ellipse(d.x, d.y, d.r, d.r * (0.2 + f * 0.8), d.a * 0.3, 0, 6.3); g.fill();
      }
      g.globalAlpha = 1;
    };
    const move = (e) => { if (!on) return; const b = el.getBoundingClientRect(); const x = e.clientX - b.left, y = e.clientY - b.top; if (y > H) return; if (px) { const n = Math.min(7, Math.hypot(x - px[0], y - px[1]) / 7); for (let i = 0; i < n; i++) add(x + (Math.random() - 0.5) * 16, y + (Math.random() - 0.5) * 16, (x - px[0]) * 1.4 + (Math.random() - 0.5) * 46, (y - px[1]) * 1.2 - 20 * Math.random(), 1); } px = [x, y]; };
    const ro = new ResizeObserver(size); ro.observe(el);
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }); io.observe(el);
    addEventListener('pointermove', move, { passive: true });
    return () => { on = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener('pointermove', move); };
  }, [calm]);
  return <canvas ref={ref} className="gd-glitter" aria-hidden="true" />;
}
