// Глазур: дзеркальна на головному екрані (WebGL2) і патьоки між розділами (SVG).
import { useEffect, useMemo, useRef } from 'react';
import { seeded } from '../../core/Art.jsx';
import { useCalm } from '../../core/hooks.js';

const N = 13;
const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
const FRAG = `#version 300 es
precision highp float;
uniform vec2 res; uniform float t, base, unit; uniform vec4 mouse; uniform vec3 drip[${N}];
out vec4 color;
float hash(vec2 p){ uvec2 k = uvec2(ivec2(p) + 4096); uint h = k.x * 374761393u + k.y * 668265263u; h = (h ^ (h >> 13)) * 1274126177u; return float((h ^ (h >> 16)) & 65535u) / 65535.; }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*f*(f*(f*6.-15.)+10.); return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float s = 0., a = .55; for (int i = 0; i < 3; i++) { s += a * noise(p); p = p * 2.03 + 17.; a *= .45; } return s; }
float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h*h*k*.25; }
float field(vec2 p){
  float d = p.y - base - 6. * unit * sin(p.x / (90. * unit));
  for (int i = 0; i < ${N}; i++) {
    vec3 k = drip[i]; vec2 q = p - vec2(k.x, base - 40. * unit); q.y -= clamp(q.y, 0., k.z + 40. * unit);
    float w = k.y * (1. + .16 * smoothstep(k.z * .35, k.z, p.y - base));
    d = smin(d, length(q) - w, 46. * unit);
  }
  return d;
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y);
  float d = field(p), aa = 1.2;
  if (d > aa) { color = vec4(0.); return; }
  // Розтягуємо малюнок там, де стікає, і закручуємо біля курсора.
  vec2 u = p / (430. * unit); u.y *= mix(1., .3, smoothstep(base - 200. * unit, base + 60. * unit, p.y));
  vec2 m = (p - mouse.xy) / (260. * unit); float pull = exp(-dot(m, m)); float an = pull * mouse.z * 2.6;
  u += pull * vec2(-m.y, m.x) * an * .35;
  vec2 q = vec2(fbm(u * 1.2 + t * .035), fbm(u * 1.2 + vec2(5.2, 1.3) - t * .028));
  float r = fbm(u * 1.1 + 2.7 * q + vec2(1.7, 9.2) + t * .02);
  float band = r * 5.2 + q.x * 1.6;
  vec3 deep = vec3(.235, .075, .60), violet = vec3(.40, .16, .87), lav = vec3(.80, .70, 1.), mint = vec3(.56, .96, .80), cream = vec3(1., .975, .94);
  vec3 c = mix(deep, violet, smoothstep(.25, .62, r));
  float f = fract(band); float edge = fwidth(band) * 1.2 + .012;
  float calmZone = smoothstep(.16, .42, abs(p.y / base - .5));
  c = mix(c, lav, (smoothstep(.60, .60 + edge, f) - smoothstep(.70, .70 + edge, f)) * (.35 + .65 * calmZone));
  c = mix(c, mint, (smoothstep(.705, .705 + edge, f) - smoothstep(.745, .745 + edge, f)) * smoothstep(.42, .5, q.y) * (.3 + .7 * calmZone));
  c = mix(c, cream, (smoothstep(.86, .86 + edge, f) - smoothstep(.885, .885 + edge, f)) * (.3 + .7 * calmZone));
  // Опуклий край і відблиски студійного світла.
  float e = clamp(-d / (30. * unit), 0., 1.); float dome = sqrt(1. - (1. - e) * (1. - e));
  vec2 g = vec2(field(p + vec2(1.5, 0.)) - d, field(p + vec2(0., 1.5)) - d) / 1.5;
  vec3 n = normalize(vec3(g * (1. - dome) * 1.6 + (q - .5) * .25, .55 + dome * .5));
  float key = pow(max(dot(n, normalize(vec3(-.55, -.62, .62))), 0.), 26.);
  float rim = pow(max(dot(n, normalize(vec3(.75, .5, .45))), 0.), 9.);
  c *= .72 + .28 * dome; c += key * vec3(1., .98, 1.) * .95 + rim * lav * .28;
  float wx = p.x / unit + (q.x - .5) * 240., wy = p.y / unit + (r - .5) * 150.;
  float box = smoothstep(26., 30., wy) - smoothstep(50., 56., wy); box *= .5 + .5 * smoothstep(-.2, .2, sin(wx / 190.));
  c += box * .3;
  float al = clamp((aa - d) / (2. * aa), 0., 1.);
  color = vec4(c * al, al);
}`;

/** Дзеркальна глазур. Малює лише поки видима, сама знижує роздільність на слабких машинах. */
export function MirrorGlaze({ base = 0.66 }) {
  const ref = useRef(null);
  const calm = useCalm();
  useEffect(() => {
    const el = ref.current;
    const gl = el.getContext('webgl2', { premultipliedAlpha: true, antialias: false });
    if (!gl) return;
    const prog = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return; } gl.attachShader(prog, s); }
    gl.linkProgram(prog); gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const loc = Object.fromEntries(['res', 't', 'base', 'unit', 'mouse', 'drip'].map((n) => [n, gl.getUniformLocation(prog, n)]));
    const rnd = seeded(11);
    const drips = Array.from({ length: N }, (_, i) => ({ x: (i + 0.5 + (rnd() - 0.5) * 0.55) / N, w: 0.55 + rnd() * 0.6, l: 0.12 + rnd() ** 1.6 * 0.88, s: 0, v: 0, d: rnd() }));
    let scale = Math.min(1.5, devicePixelRatio || 1), W = 0, H = 0, raf = 0, on = true, slow = 0, last = 0;
    const m = { x: -999, y: -999, tx: -999, ty: -999, s: 0 }; const t0 = performance.now();
    const size = () => { W = el.clientWidth; H = el.clientHeight; el.width = Math.max(2, Math.round(W * scale)); el.height = Math.max(2, Math.round(H * scale)); gl.viewport(0, 0, el.width, el.height); };
    const draw = (now) => {
      const age = calm ? 60 : (now - t0) / 1000; const u = Math.max(0.55, Math.min(1.15, W / 1300)); const b = H * base; const room = H - b - 50 * u;
      m.x += (m.tx - m.x) * 0.12; m.y += (m.ty - m.y) * 0.12; m.s *= 0.985;
      const data = new Float32Array(N * 3);
      drips.forEach((k, i) => {
        const x = k.x * W; const near = Math.exp(-(((x - m.x) / (95 * u)) ** 2)); const want = near * Math.max(0, Math.min(150, m.y - b + 40));
        k.v = (k.v + (want - k.s) * 0.045) * 0.86; k.s += k.v;
        const grow = 1 - Math.exp(-Math.max(0, age - k.d * 0.8) * 0.75);
        data.set([x * scale, 25 * k.w * u * scale, Math.max(0, Math.min(room, room * k.l * grow + k.s + Math.sin(age * 0.7 + i) * 3)) * scale], i * 3);
      });
      gl.uniform2f(loc.res, el.width, el.height); gl.uniform1f(loc.t, age); gl.uniform1f(loc.base, b * scale); gl.uniform1f(loc.unit, u * scale); gl.uniform4f(loc.mouse, m.x * scale, m.y * scale, m.s, 0); gl.uniform3fv(loc.drip, data);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (now) => {
      raf = 0; if (!on) return;
      // Кадри повільніші за 34 мс поспіль означають, що відеокарта не встигає.
      if (last && now - last > 34 && now - last < 1500) slow++; else slow = Math.max(0, slow - 1);
      last = now;
      if (slow > 5 && scale > 0.35) { scale = Math.max(0.35, scale * 0.7); slow = 0; size(); }
      draw(now); if (!calm) raf = requestAnimationFrame(loop);
    };
    // Поки шейдер не готовий або відеокарта його втратила, видно просту фіолетову глазур.
    const lost = () => { on = false; el.parentNode.classList.remove('is-live'); };
    el.addEventListener('webglcontextlost', lost); el.parentNode.classList.add('is-live');
    const start = () => { last = 0; raf ||= requestAnimationFrame(loop); };
    const move = (e) => { const r = el.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top; if (m.tx > -900) m.s = Math.min(1, m.s + Math.hypot(x - m.tx, y - m.ty) / 900); else { m.x = x; m.y = y; } m.tx = x; m.ty = y; };
    const ro = new ResizeObserver(() => { size(); start(); });
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) start(); });
    ro.observe(el); io.observe(el); if (!calm) addEventListener('pointermove', move, { passive: true });
    return () => { on = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener('pointermove', move); el.removeEventListener('webglcontextlost', lost); };
  }, [calm, base]);
  return <div className="gz-mirror" aria-hidden="true"><canvas ref={ref} /></div>;
}

function outline(list, W, b) {
  let s = `M0,-3 L0,${b}`, end = 0, shine = '';
  for (const { x, w, l } of list) {
    const r = Math.min(26, w * 0.9), a = x - w, z = x + w, bot = b + l;
    if (a - r < end) continue;
    const mid = Math.max(b + r + 2, bot - w * 1.5), k = w * 0.14;
    s += ` L${a - r},${b} Q${a},${b} ${a},${b + r} L${a},${mid} C${a - k},${bot - w * 0.9} ${a - k},${bot} ${x},${bot + w * 0.25} C${z + k},${bot} ${z + k},${bot - w * 0.9} ${z},${mid} L${z},${b + r} Q${z},${b} ${z + r},${b}`;
    shine += `M${a + w * 0.45},${b + r * 0.6} L${a + w * 0.4},${Math.max(b + r * 0.7, bot - w * 1.25)} M${a + w * 0.38},${bot - w * 0.62} L${a + w * 0.42},${bot - w * 0.5}`;
    end = z + r;
  }
  return [`${s} L${W},${b} L${W},-3 Z`, shine];
}

/** Патьоки попереднього розділу на наступному: ростуть, поки гортаєш, і тягнуться до курсора. */
export function Drips({ color, seed = 1, long = 190 }) {
  const box = useRef(null); const body = useRef(null); const gloss = useRef(null);
  const calm = useCalm();
  const plan = useMemo(() => { const r = seeded(seed); return Array.from({ length: 26 }, () => ({ gap: 34 + r() * 74, w: 13 + r() * 19, l: 0.1 + r() ** 1.5 * 0.9, s: 0, v: 0 })); }, [seed]);
  useEffect(() => {
    const el = box.current; let raf = 0, on = false; const m = { x: -999, y: -999 }; let grown = calm ? 1 : 0;
    const draw = () => {
      raf = 0; const r = el.getBoundingClientRect(); const W = r.width; const list = []; let x = -10; const k = W < 700 ? 0.72 : 1;
      const want = calm ? 1 : Math.min(1, Math.max(0.12, (innerHeight - r.top) / (innerHeight * 0.75))); grown += (want - grown) * 0.09;
      let busy = Math.abs(want - grown) > 0.002;
      for (let i = 0; x < W + 40; i++) {
        const p = plan[i % plan.length]; x += (p.gap + p.w) * k;
        const near = Math.exp(-(((x - (m.x - r.left)) / 80) ** 2)); const pull = on && !calm ? near * Math.max(0, Math.min(120, m.y - r.top)) : 0;
        if (i < plan.length) { p.v = (p.v + (pull - p.s) * 0.06) * 0.84; p.s += p.v; if (Math.abs(p.v) > 0.05) busy = true; }
        list.push({ x, w: p.w * k, l: Math.max(p.w * k * 2.5, long * k * p.l * grown) + p.s }); x += p.w * k;
      }
      const [a, b] = outline(list, W, 12); body.current.setAttribute('d', a); gloss.current.setAttribute('d', b);
      if (busy && on) raf = requestAnimationFrame(draw);
    };
    const ask = () => { if (on) raf ||= requestAnimationFrame(draw); };
    const move = (e) => { m.x = e.clientX; m.y = e.clientY; ask(); };
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; ask(); }, { rootMargin: '120px 0px' });
    const ro = new ResizeObserver(() => { raf ||= requestAnimationFrame(draw); });
    io.observe(el); ro.observe(el); addEventListener('scroll', ask, { passive: true }); if (!calm) addEventListener('pointermove', move, { passive: true });
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); removeEventListener('scroll', ask); removeEventListener('pointermove', move); };
  }, [plan, calm, long]);
  return <svg ref={box} className="gz-drips" style={{ height: long + 170 }} aria-hidden="true"><path ref={body} fill={color} /><path ref={gloss} className="gz-gloss" /></svg>;
}
