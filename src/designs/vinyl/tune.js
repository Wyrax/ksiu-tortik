// Мелодія для кожного смаку: складається з його назви, грає лише після натискання.
const hash = (s) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
const MOOD = {
  choco: { bpm: 92, root: 98, scale: [0, 3, 5, 7, 10], lead: 'triangle' }, berry: { bpm: 118, root: 131, scale: [0, 2, 4, 7, 9], lead: 'square' }, fruit: { bpm: 108, root: 147, scale: [0, 2, 4, 7, 9], lead: 'triangle' },
  citrus: { bpm: 126, root: 165, scale: [0, 2, 4, 7, 9], lead: 'sawtooth' }, nuts: { bpm: 100, root: 110, scale: [0, 2, 5, 7, 9], lead: 'triangle' }, coffee: { bpm: 84, root: 104, scale: [0, 3, 5, 7, 10], lead: 'sine' },
};
export function playTune(id, tag) {
  const Audio = window.AudioContext ?? window.webkitAudioContext; if (!Audio) return () => {};
  const ctx = new Audio(); const m = MOOD[tag] ?? MOOD.fruit; const out = ctx.createGain(); out.gain.value = 0.0001; out.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + 0.25); const soft = ctx.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 2100; soft.connect(out); out.connect(ctx.destination);
  let h = hash(id); const pick = (n) => { h = (Math.imul(h, 1103515245) + 12345) >>> 0; return (h >>> 12) % n; };
  const phrase = Array.from({ length: 16 }, (_, i) => (i % 4 === 0 || pick(5) > 1 ? pick(7) : null)); const answer = phrase.map((n, i) => (i > 9 && n !== null ? pick(7) : n)); const bass = [0, 0, 3, 2].map((n) => (n ? pick(4) : 0));
  const hz = (n, oct) => m.root * 2 ** oct * 2 ** ((m.scale[n % 5] + 12 * Math.floor(n / 5)) / 12);
  const note = (f, at, len, type, vol) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, at + len); o.connect(g).connect(soft); o.start(at); o.stop(at + len + 0.02); };
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < 0.0009 ? 0.9 : 0.02);
  const dust = ctx.createBufferSource(); dust.buffer = noise; dust.loop = true; const dg = ctx.createGain(); dg.gain.value = 0.35; dust.connect(dg).connect(out); dust.start();
  const hat = (at) => { const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter(); s.buffer = noise; f.type = 'highpass'; f.frequency.value = 5000; g.gain.setValueAtTime(3, at); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.05); s.connect(f).connect(g).connect(out); s.start(at, 0.2, 0.06); };
  const beat = 60 / m.bpm / 2; let step = 0; let next = ctx.currentTime + 0.45;
  const tick = () => { while (next < ctx.currentTime + 0.6) { const bar = (step >> 4) % 4, i = step % 16; const n = (bar % 2 ? answer : phrase)[i]; const swing = i % 2 ? beat * 0.16 : 0; if (n !== null) note(hz(n, 1), next + swing, beat * 1.7, m.lead, m.lead === 'triangle' || m.lead === 'sine' ? 0.5 : 0.16); if (i % 4 === 0 || i === 6) note(hz(bass[bar], -0), next, beat * 2.4, 'triangle', 0.75); if (i % 2) hat(next + swing); next += beat; step++; } };
  tick(); const timer = setInterval(tick, 150);
  return () => { clearInterval(timer); try { out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.06); setTimeout(() => ctx.close(), 320); } catch { /* уже закрито */ } };
}
