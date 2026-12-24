// Іграшкові вироби у 3D. Усе зібране з простих деталей, як із пластикового набору.
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { useCalm } from '../../core/hooks.js';

const MINT = '#8fe8c6', VIOLET = '#7446e0', YELLOW = '#ffcf33', WHITE = '#ffffff', PINK = '#ff86b3';
const OPEN = 0.95; // розмір вирізаного шматка, радіани
const A0 = OPEN / 2, A1 = Math.PI * 2 - OPEN / 2;
const R = 1.5;

/** Колір із фото робимо яскравішим, як у пластику. */
export function toyColor(hex) {
  const c = new THREE.Color(hex); const h = {}; c.getHSL(h, THREE.SRGBColorSpace);
  return c.setHSL(h.h, Math.min(0.9, h.s * 1.3 + 0.05), Math.min(0.88, 0.07 + h.l * 0.93), THREE.SRGBColorSpace);
}

function sector(r, depth, bevel = 0.05) {
  const s = new THREE.Shape(); s.moveTo(Math.cos(A0) * 0.04, 0); s.lineTo(r * Math.cos(A0), r * Math.sin(A0)); s.absarc(0, 0, r, A0, A1, false); s.lineTo(Math.cos(A0) * 0.04, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: depth - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3, curveSegments: 56 });
  g.rotateX(-Math.PI / 2); g.translate(0, bevel, 0); return g;
}

class Spring { constructor(x) { this.x = x; this.v = 0; this.to = x; } step(dt, k = 150, d = 14) { const n = Math.min(4, Math.ceil(dt / 0.012)); const h = Math.min(dt, 0.05) / n; for (let i = 0; i < n; i++) { this.v += ((this.to - this.x) * k - this.v * d) * h; this.x += this.v * h; } return Math.abs(this.v) + Math.abs(this.to - this.x) > 0.002; } set(x) { this.x = this.to = x; this.v = 0; } }

const plastic = { roughness: 0.24, metalness: 0, envMapIntensity: 0.36 };
const Plastic = ({ color, ...p }) => <meshStandardMaterial color={color} {...plastic} {...p} />;

function Cake({ colors, spread, small, decor, calm }) {
  const n = colors.length; const h = 0.3;
  const geo = useMemo(() => ({ layer: sector(R, h), cap: sector(R + 0.07, 0.2, 0.08) }), []);
  const parts = useRef([]); const springs = useMemo(() => Array.from({ length: n + 1 }, (_, i) => new Spring(calm ? i * h : 5 + i * 1.1)), []);
  const mats = useRef([]); const goal = useMemo(() => colors.map(toyColor).reverse(), [colors]);
  const wait = useRef(calm ? 9 : 0); const invalidate = useThree((s) => s.invalidate);
  useEffect(() => { if (!calm && wait.current > 1.5) springs.forEach((s, i) => { s.v += 2.2 + i * 0.9; }); invalidate(); }, [colors]);
  useEffect(() => { invalidate(); }, [spread, small, decor]);
  useFrame((_, dt) => {
    wait.current += Math.min(dt, 0.05); let busy = false;
    springs.forEach((s, i) => {
      if (wait.current < i * 0.1) { busy = true; return; }
      s.to = i * h + i * spread * 0.17; if (calm) s.set(s.to); else busy = s.step(dt, 130, 11) || busy;
      if (s.x < i * h - 0.02) { s.x = i * h - 0.02; s.v = Math.abs(s.v) * 0.3; }
      if (parts.current[i]) parts.current[i].position.y = s.x;
    });
    mats.current.forEach((m, i) => { if (!m || !goal[i]) return; if (calm) m.color.copy(goal[i]); else { m.color.lerp(goal[i], 1 - Math.exp(-dt * 7)); if (Math.abs(m.color.r - goal[i].r) + Math.abs(m.color.g - goal[i].g) > 0.01) busy = true; } });
    if (busy) invalidate();
  });
  return (
    <group>
      {colors.map((_, i) => <mesh key={i} geometry={geo.layer} ref={(m) => { parts.current[i] = m; }} position-y={springs[i].x}><meshStandardMaterial ref={(m) => { if (m && !mats.current[i]) m.color.copy(goal[i]); mats.current[i] = m; }} {...plastic} /></mesh>)}
      <group ref={(m) => { parts.current[n] = m; }} position-y={springs[n].x}>
        <mesh geometry={geo.cap}><Plastic color={decor === 'chocolate' ? '#5b2f23' : WHITE} /></mesh>
        <Drips color={decor === 'chocolate' ? '#5b2f23' : WHITE} />
        <group position-y={0.2}><Decor id={decor} /></group>
      </group>
    </group>
  );
}

const around = (count, r, f) => Array.from({ length: count }, (_, i) => { const a = A0 + 0.16 + ((A1 - A0 - 0.32) * i) / (count - 1); return f(Math.cos(a) * r, -Math.sin(a) * r, i, a); });

const Drips = ({ color }) => around(17, R + 0.02, (x, z, i) => { const l = [0.14, 0.34, 0.2, 0.46, 0.24][i % 5]; return <mesh key={i} position={[x, 0.08 - l / 2, z]}><capsuleGeometry args={[0.1, l, 6, 14]} /><Plastic color={color} /></mesh>; });

const Ball = ({ at, r, color }) => <mesh position={at}><sphereGeometry args={[r, 22, 16]} /><Plastic color={color} /></mesh>;
const Flower = ({ at, s = 1, color, turn = 0 }) => <group position={at} scale={s} rotation-y={turn}>{[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[Math.cos(i * 1.257) * 0.17, 0, Math.sin(i * 1.257) * 0.17]} scale={[1, 0.55, 1]}><sphereGeometry args={[0.15, 18, 12]} /><Plastic color={color} /></mesh>)}<Ball at={[0, 0.06, 0]} r={0.1} color={YELLOW} /></group>;

function Decor({ id }) {
  switch (id) {
    case 'minimal': return around(23, R - 0.16, (x, z, i) => <Ball key={i} at={[x, 0.05, z]} r={0.085} color={i % 2 ? WHITE : MINT} />);
    case 'berries': return <>{around(8, R - 0.33, (x, z, i) => <Ball key={i} at={[x, 0.15, z]} r={i % 2 ? 0.16 : 0.22} color={i % 2 ? '#3d2a96' : '#ef3d5f'} />)}{around(6, R - 0.72, (x, z, i) => <mesh key={`l${i}`} position={[x, 0.08, z]} rotation={[0.3, i, 0.4]} scale={[1, 0.3, 0.5]}><sphereGeometry args={[0.18, 14, 10]} /><Plastic color="#2fb583" /></mesh>)}</>;
    case 'chocolate': return <>{around(6, R - 0.5, (x, z, i, a) => <mesh key={i} position={[x, 0.32, z]} rotation={[0.25, a + 0.6, i % 2 ? 0.22 : -0.22]}><boxGeometry args={[0.44, 0.62, 0.09]} /><Plastic color={i % 2 ? '#7a4230' : '#40201a'} /></mesh>)}{around(7, R - 0.18, (x, z, i) => <Ball key={`b${i}`} at={[x, 0.08, z]} r={0.1} color={YELLOW} />)}</>;
    case 'flowers': return around(6, R - 0.42, (x, z, i) => <Flower key={i} at={[x, 0.1, z]} s={i % 2 ? 1 : 1.3} color={[PINK, WHITE, VIOLET][i % 3]} turn={i} />);
    case 'photo_print': return <group position={[-0.3, 0.02, 0]}><mesh position-y={0.03} rotation-y={0.2}><boxGeometry args={[1.5, 0.05, 1.5]} /><Plastic color={WHITE} /></mesh><mesh position-y={0.065} rotation-y={0.2}><boxGeometry args={[1.28, 0.03, 1.28]} /><Plastic color="#66c8ff" /></mesh><mesh position={[0.1, 0.09, 0.32]} rotation-y={0.2} scale={[1, 0.12, 0.7]}><sphereGeometry args={[0.44, 24, 12]} /><Plastic color="#35bf8b" /></mesh><Ball at={[-0.32, 0.09, -0.3]} r={0.15} color={YELLOW} /></group>;
    case 'custom': return <>{around(5, R - 0.45, (x, z, i) => <group key={i} position={[x, 0, z]}><mesh position-y={0.32}><cylinderGeometry args={[0.06, 0.06, 0.64, 14]} /><Plastic color={[VIOLET, MINT, YELLOW, PINK, '#66c8ff'][i]} /></mesh><mesh position-y={0.74} scale={[1, 1.7, 1]}><sphereGeometry args={[0.07, 14, 10]} /><meshStandardMaterial color="#ffb52e" emissive="#ff8a00" emissiveIntensity={0.7} /></mesh></group>)}</>;
    default: return <Ball at={[-0.5, 0.2, 0]} r={0.26} color="#ef3d5f" />;
  }
}

const Stand = ({ r = 2 }) => <group><mesh position-y={-0.09}><cylinderGeometry args={[r, r, 0.16, 72]} /><Plastic color={YELLOW} /></mesh><mesh position-y={-0.19}><cylinderGeometry args={[r * 0.97, r * 0.9, 0.08, 72]} /><Plastic color="#f0b713" /></mesh><mesh position-y={-0.55}><cylinderGeometry args={[r * 0.17, r * 0.24, 0.7, 40]} /><Plastic color={VIOLET} /></mesh><mesh position-y={-0.94}><cylinderGeometry args={[r * 0.5, r * 0.58, 0.14, 56]} /><Plastic color={VIOLET} /></mesh></group>;

function Cupcake({ at, color, s = 1 }) {
  const cup = useMemo(() => { const g = new THREE.CylinderGeometry(0.5, 0.36, 0.56, 48, 1); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)); const k = 1 + (Math.abs(p.getX(i)) + Math.abs(p.getZ(i)) > 0.1 ? 0.045 * Math.sign(Math.sin(a * 16)) : 0); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); return g; }, []);
  return <group position={at} scale={s}><mesh geometry={cup} position-y={0.28}><Plastic color={VIOLET} flatShading /></mesh>{[[0.47, 0.62], [0.36, 0.82], [0.23, 1], [0.12, 1.15]].map(([r, y], i) => <mesh key={i} position-y={y} scale={[1, 0.62, 1]}><sphereGeometry args={[r * 1.12, 28, 18]} /><Plastic color={color} /></mesh>)}<Ball at={[0, 1.32, 0]} r={0.12} color="#ef3d5f" /></group>;
}

function Bento({ at = [0, 0, 0], s = 1 }) {
  return <group position={at} scale={s}>
    <mesh position-y={0.08}><boxGeometry args={[2.3, 0.16, 2.3]} /><Plastic color={MINT} /></mesh>
    {[[0, 1.15, 0], [0, -1.15, 0], [1.15, 0, 1], [-1.15, 0, 1]].map(([x, z, t], i) => <mesh key={i} position={[x, 0.3, z]} rotation-y={t ? Math.PI / 2 : 0}><boxGeometry args={[2.38, 0.6, 0.1]} /><Plastic color={MINT} /></mesh>)}
    <mesh position={[0, 1.42, -1.42]} rotation-x={-0.34}><boxGeometry args={[2.38, 1.8, 0.1]} /><Plastic color={MINT} /></mesh>
    <mesh position-y={0.6}><cylinderGeometry args={[0.85, 0.85, 0.8, 56]} /><Plastic color={PINK} /></mesh><mesh position-y={1.02}><cylinderGeometry args={[0.87, 0.87, 0.1, 56]} /><Plastic color={WHITE} /></mesh>
    {Array.from({ length: 14 }, (_, i) => <Ball key={i} at={[Math.cos(i * 0.449) * 0.72, 1.11, Math.sin(i * 0.449) * 0.72]} r={0.08} color={WHITE} />)}<Heart at={[0, 1.1, 0.02]} s={0.32} flat />
  </group>;
}

function Heart({ at, s = 1, flat, color = '#ef3d5f' }) {
  const g = useMemo(() => { const h = new THREE.Shape(); h.moveTo(0, -0.9); h.bezierCurveTo(-0.5, -0.45, -1.15, 0, -1, 0.55); h.bezierCurveTo(-0.85, 1.05, -0.2, 1.05, 0, 0.55); h.bezierCurveTo(0.2, 1.05, 0.85, 1.05, 1, 0.55); h.bezierCurveTo(1.15, 0, 0.5, -0.45, 0, -0.9); return new THREE.ExtrudeGeometry(h, { depth: 0.25, bevelThickness: 0.24, bevelSize: 0.24, bevelOffset: -0.12, bevelSegments: 8, curveSegments: 22 }); }, []);
  return <mesh geometry={g} position={at} scale={flat ? [s, s, s * 0.4] : s} rotation={flat ? [-Math.PI / 2, 0, 0] : [-0.5, 0.25, 0]}><Plastic color={color} roughness={0.1} /></mesh>;
}

const Mousse = () => <group><Heart at={[-0.72, 0.95, 0.35]} s={0.92} /><group position={[0.95, 0.56, -0.25]} rotation-y={0.5}><mesh><boxGeometry args={[1.05, 1.05, 1.05]} /><Plastic color={VIOLET} roughness={0.1} /></mesh><mesh position-y={0.55}><boxGeometry args={[0.7, 0.08, 0.7]} /><Plastic color={MINT} /></mesh><Ball at={[0, 0.7, 0]} r={0.15} color={YELLOW} /></group></group>;

/** Прапорець із написом клієнта. */
function Flag({ text, y }) {
  const map = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 400; const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, 1024, 400); g.fillStyle = VIOLET; g.textAlign = 'center'; g.textBaseline = 'middle';
    const lines = text.split(/\s+/).reduce((a, w) => { if (a.length && (a.at(-1) + w).length < 16) a[a.length - 1] += ` ${w}`; else a.push(w); return a; }, []).slice(0, 4);
    let size = Math.min(150, 340 / lines.length); g.font = `800 ${size}px "Montserrat Alternates"`; const wide = Math.max(...lines.map((l) => g.measureText(l).width)); if (wide > 940) { size *= 940 / wide; g.font = `800 ${size}px "Montserrat Alternates"`; }
    lines.forEach((l, i) => g.fillText(l, 512, 200 + (i - (lines.length - 1) / 2) * size * 1.06)); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  }, [text]);
  return <group position={[-0.1, y, 0]}>{[-0.75, 0.75].map((x) => <mesh key={x} position={[x, 0.45, 0]}><cylinderGeometry args={[0.035, 0.035, 0.95, 10]} /><Plastic color={YELLOW} /></mesh>)}<mesh position-y={1.12}><boxGeometry args={[2.1, 0.86, 0.09]} /><Plastic color={YELLOW} /></mesh><mesh position={[0, 1.12, 0.05]}><planeGeometry args={[1.98, 0.76]} /><meshBasicMaterial map={map} toneMapped={false} /></mesh></group>;
}

function Shadow() {
  const map = useMemo(() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const r = g.createRadialGradient(64, 64, 6, 64, 64, 64); r.addColorStop(0, 'rgba(20,70,66,.55)'); r.addColorStop(0.55, 'rgba(20,70,66,.28)'); r.addColorStop(1, 'rgba(20,70,66,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); }, []);
  return <mesh rotation-x={-Math.PI / 2} position-y={-1.01}><planeGeometry args={[4.7, 4.7]} /><meshBasicMaterial map={map} transparent depthWrite={false} /></mesh>;
}

function World({ product, colors, spread, decor, text, scale, calm }) {
  const { gl, scene, camera, size, invalidate } = useThree();
  const spin = useRef(null); const turn = useMemo(() => new Spring(calm ? -0.95 : -3), []); const grow = useMemo(() => new Spring(1), []); const last = useRef(0); const slow = useRef(0); const seen = useRef(true);
  // Власних шейдерів тут немає, тож журнал компілятора відеодрайвера лише засмічує консоль.
  useEffect(() => { gl.debug.checkShaderErrors = false; const p = new THREE.PMREMGenerator(gl); const e = p.fromScene(new RoomEnvironment(), 0.04).texture; scene.environment = e; invalidate(); return () => { e.dispose(); p.dispose(); }; }, []);
  useEffect(() => { // камера відходить так, щоб виріб завжди вміщався
    const a = size.width / size.height; const tall = text ? 1.1 : 0; const d = Math.max(7.6 + spread * 1.2 + tall, (8.7 + spread) / Math.min(a, 1.4)); camera.position.set(0, 2.5 + d * 0.16, d); camera.lookAt(0, 0.62 + spread * 0.3 + tall * 0.42, 0); camera.updateProjectionMatrix(); invalidate();
  }, [size, spread, text]);
  useEffect(() => { turn.to = -0.95; if (!calm) grow.v -= 2.2; invalidate(); }, [product, colors]);
  useEffect(() => { grow.to = scale; invalidate(); }, [scale]);
  useEffect(() => {
    const el = gl.domElement.parentElement; let x0 = null;
    const down = (e) => { x0 = e.clientX; el.setPointerCapture?.(e.pointerId); }; const move = (e) => { if (x0 === null) return; turn.to += (e.clientX - x0) * 0.011; x0 = e.clientX; invalidate(); }; const up = () => { x0 = null; };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    const io = new IntersectionObserver(([e]) => { seen.current = e.isIntersecting; if (e.isIntersecting) invalidate(); }); io.observe(el);
    return () => { io.disconnect(); el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
  }, []);
  useFrame((s, dt) => {
    const t = s.clock.elapsedTime; let busy;
    if (calm) { turn.set(turn.to); grow.set(grow.to); } else { busy = turn.step(dt, 40, 10); busy = grow.step(dt, 170, 10) || busy; }
    // Легке похитування, поки відеокарта встигає; на слабкій машині торт стоїть спокійно.
    if (t - last.current > 0.05 && t - last.current < 1) slow.current++; else if (slow.current < 12) slow.current = Math.max(0, slow.current - 0.5); last.current = t;
    const idle = !calm && slow.current < 12;
    spin.current.rotation.y = turn.x + (idle ? Math.sin(t * 0.55) * 0.13 : 0); const g = grow.x; spin.current.scale.set(1 + (1 - g / grow.to) * 0.3, 1, 1 + (1 - g / grow.to) * 0.3).multiplyScalar(g);
    if ((busy || idle) && seen.current) invalidate();
  });
  const top = 5 * 0.3 + 0.2 + spread * 0.85;
  return <>
    <hemisphereLight args={['#ffffff', '#a6e6d2', 0.95]} /><directionalLight position={[-4, 7, 5]} intensity={1.3} /><directionalLight position={[5, 3, -4]} intensity={0.35} color="#cbb8ff" />
    <Shadow />
    <Stand />
    <group ref={spin}>
      {product === 'cake' && <Cake key="cake" colors={colors} spread={spread} decor={decor} calm={calm} />}
      {product === 'bento' && <Bento s={0.95} />}
      {product === 'cupcakes' && <><Cupcake at={[-0.75, 0, 0.45]} color={PINK} /><Cupcake at={[0.72, 0, 0.55]} color={MINT} /><Cupcake at={[0, 0, -0.75]} color={YELLOW} s={1.12} /></>}
      {product === 'mousse' && <Mousse />}
      {product === 'set' && <><Bento at={[-0.55, 0, -0.2]} s={0.68} /><Cupcake at={[0.95, 0, 0.72]} color={YELLOW} s={0.72} /><Cupcake at={[1.15, 0, -0.35]} color={WHITE} s={0.72} /><Cupcake at={[0.1, 0, 1.15]} color={PINK} s={0.72} /></>}
      {text && <group rotation-y={0.95}><Flag text={text} y={product === 'cake' ? top : 1.1} /></group>}
    </group>
  </>;
}

export default function Scene(props) {
  const calm = useCalm();
  return <Canvas flat frameloop="demand" dpr={[1, 1.75]} camera={{ fov: 30, near: 0.1, far: 60 }} gl={{ antialias: true, alpha: true }} style={{ touchAction: 'pan-y' }}><World {...props} calm={calm} /></Canvas>;
}
