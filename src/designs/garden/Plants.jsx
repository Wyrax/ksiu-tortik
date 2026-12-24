// Рослини «Городу»: квітки з тортами посередині, бадилля, кріт і хробак.
import { memo } from 'react';
import { Photo } from '../../core/Photo.jsx';

/** Смакова група → [пелюстки, друга барва, форма]. */
export const KIND = {
  choco: ['#ffc814', '#ff8a00', 'sun'], berry: ['#ff4a6b', '#c30f3c', 'heart'], fruit: ['#ff8126', '#e23a14', 'round'],
  citrus: ['#fff27a', '#ffb800', 'star'], nuts: ['#ffffff', '#f3d9a0', 'daisy'], coffee: ['#4b7bff', '#1c3fc0', 'fringe'],
};
const PETAL = {
  sun: [17, 'M0-60C-16-76-13-104 0-118 13-104 16-76 0-60Z'], heart: [8, 'M0-50C-34-66-34-108-12-112-4-112 0-106 0-100 0-106 4-112 12-112 34-108 34-66 0-50Z'],
  round: [9, 'M0-46C-30-58-30-112 0-114 30-112 30-58 0-46Z'], star: [6, 'M0-44C-38-66-26-100 0-119 26-100 38-66 0-44Z'],
  daisy: [15, 'M0-50C-15-62-15-112 0-114 15-112 15-62 0-50Z'], fringe: [13, 'M0-52-18-100-9-97-6-113 0-104 6-113 9-97 18-100Z'],
};
export const Petals = memo(function Petals({ tag, turn = 0 }) {
  const [a, b, shape] = KIND[tag]; const [n, d] = PETAL[shape];
  return <svg viewBox="-120 -120 240 240" aria-hidden="true">{[[b, 0.5, 1], [a, 0, 0.93]].map(([c, off, s]) => <g key={off} fill={c} transform={`scale(${s})`}>{Array.from({ length: n }, (_, i) => <path key={i} d={d} transform={`rotate(${((i + off) / n) * 360 + turn})`} />)}</g>)}</svg>;
});
/** Квітка, у якої замість серединки торт у розрізі. */
export const Flower = ({ id, tag, turn, sizes = '300px', eager }) => <span className="gr-flower"><Petals tag={tag} turn={turn} />{id && <Photo id={id} sizes={sizes} eager={eager} />}</span>;

const G = { light: '#8ddb3a', mid: '#46b02f', dark: '#1d7a2c' };
export const Stem = ({ bend = 1 }) => <svg className="gr-stem" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d={`M50 101C${50 - 34 * bend} 68 ${50 + 34 * bend} 34 50 0`} fill="none" stroke={G.mid} strokeWidth="9" strokeLinecap="round" vectorEffect="non-scaling-stroke" /></svg>;
export const Leaf = ({ side = 1, ...rest }) => <svg className="gr-leaf" viewBox="0 0 120 70" aria-hidden="true" {...rest}><g transform={side < 0 ? 'translate(120 0) scale(-1 1)' : undefined}><path d="M0 62C10 14 60-6 118 6 108 50 56 76 0 62Z" fill={G.light} /><path d="M0 62C40 62 92 46 118 6 108 50 56 76 0 62Z" fill={G.mid} /></g></svg>;
/** Бадилля над літерою: три різні види. */
export const Tuft = ({ kind }) => (
  <svg className="gr-tuft" viewBox="-100 -120 200 128" aria-hidden="true">{[
    <g key="c" fill="none" stroke={G.mid} strokeWidth="6" strokeLinecap="round">{[-44, -22, 0, 22, 44].map((a, i) => <g key={a} transform={`rotate(${a})`} stroke={i % 2 ? G.light : G.mid}><path d={`M0 0V${-84 - (i % 3) * 12}`} /><path d="M0-34-17-52M0-34 17-52M0-54-15-70M0-54 15-70M0-72-10-86M0-72 10-86" strokeWidth="5" /></g>)}</g>,
    <g key="r">{[-52, 48, -18, 14].map((a, i) => <path key={a} transform={`rotate(${a})`} d="M-5 0C-34-40-32-94 0-108 32-94 34-40 5 0Z" fill={[G.dark, G.dark, G.mid, G.light][i]} />)}</g>,
    <g key="b">{[-40, 40, 0].map((a, i) => <g key={a} transform={`rotate(${a})`}><path d="M-6 0C-16-30-46-60-22-98-8-112 8-112 22-98 46-60 16-30 6 0Z" fill={[G.dark, G.mid, G.light][i]} /><path d="M0 0V-88M0-40-15-58M0-40 15-58M0-62-11-76M0-62 11-76" fill="none" stroke="#e2336b" strokeWidth="5" strokeLinecap="round" /></g>)}</g>,
  ][kind % 3]}</svg>
);
/** Намальовані плоди для стебел: капкейк, полуниця, вишні. */
export const Fruit = ({ kind }) => <svg className="gr-fruit" viewBox="-80 -80 160 160" aria-hidden="true">{{
  cupcake: <><path d="M-46 14H46L34 72Q0 82-34 72Z" fill="#e5312b" /><path d="M-26 18-20 74M-8 18-6 77M10 18 8 77M28 18 21 74" stroke="#ffb3a6" strokeWidth="5" /><path d="M-54 18C-68-4-44-16-34-14-42-34-20-42-12-38-14-58 2-66 14-70 12-54 18-44 26-40 44-34 38-16 34-12 58-14 66 6 52 18 26 32-26 32-54 18Z" fill="#fff" /><path d="M-40 6Q0 22 42 2M-24-20Q4-8 28-26" fill="none" stroke="#ff9db3" strokeWidth="7" strokeLinecap="round" /><circle cx="10" cy="-66" r="13" fill="#e5312b" /><circle cx="6" cy="-71" r="3.500" fill="#fff" /></>,
  berry: <><path d="M0 74C-62 38-70-20-44-40-18-54 18-54 44-40 70-20 62 38 0 74Z" fill="#e5262c" /><g fill="#ffe08a">{[[-34, -14], [-12, -18], [14, -16], [36, -10], [-26, 10], [0, 6], [26, 12], [-14, 32], [14, 34], [0, 54]].map(([x, y]) => <ellipse key={`${x}${y}`} cx={x} cy={y} rx="3.400" ry="5.500" />)}</g><path d="M0-34C-20-20-44-26-52-44-34-52-20-54-8-50L-6-76H6L8-50C20-54 34-52 52-44 44-26 20-20 0-34Z" fill={G.mid} /></>,
  cake: <><path d="M-60-14V46Q0 74 60 46V-14Z" fill="#ffe9c4" /><path d="M-60 8Q0 36 60 8V22Q0 50-60 22Z" fill="#7a3a1a" /><ellipse cy="-14" rx="60" ry="20" fill="#ff5b7d" /><path d="M-60-14Q-58 14-46 10T-26 16-4 14 18 18 38 8 60-14Q0 14-60-14Z" fill="#ff5b7d" /><g fill="#fff"><circle cx="-26" cy="-18" r="9" /><circle cx="26" cy="-18" r="9" /><circle cy="-10" r="9" /></g><path d="M0-14V-50" stroke="#ffc814" strokeWidth="8" /><path d="M0-78C10-66 8-54 0-52-8-54-10-66 0-78Z" fill="#ff8a00" /></>,
}[kind]}</svg>;

/** Сонце-лимон. */
export const Sun = () => <svg className="gr-sun" viewBox="-100 -100 200 200" aria-hidden="true"><circle r="98" fill="#ffc400" /><circle r="86" fill="#fff6bf" />{Array.from({ length: 9 }, (_, i) => <path key={i} transform={`rotate(${i * 40})`} d="M0-9C-9-30-27-56-24-72-10-82 10-82 24-72 27-56 9-30 0-9Z" fill="#ffe03b" />)}</svg>;
export const Worm = () => <svg className="gr-worm" viewBox="0 0 230 90" aria-hidden="true"><path d="M14 66C40 20 64 20 88 52S136 86 160 50 196 30 206 36" fill="none" stroke="#ff8f8a" strokeWidth="26" strokeLinecap="round" /><path d="M48 24 58 48M96 48 82 66M126 58 128 82M158 38 176 54" stroke="#e0605f" strokeWidth="4" strokeLinecap="round" /><circle cx="204" cy="31" r="3.500" fill="#2b160b" /><circle cx="214" cy="35" r="3.500" fill="#2b160b" /><path d="M200 42Q205 48 211 45" fill="none" stroke="#2b160b" strokeWidth="3" strokeLinecap="round" /></svg>;
/** Кріт-кондитер: вигулькує з купи землі. */
export const Mole = () => (
  <svg className="gr-mole" viewBox="0 0 300 300" aria-hidden="true"><g className="gr-mole-up"><path d="M76 300V170C76 96 116 74 150 74S224 96 224 170V300Z" fill="#6d6a80" /><path d="M108 300V214C108 178 192 178 192 214V300Z" fill="#8e8ba3" /><path d="M96 88C64 82 62 46 90 40 92 12 128 4 146 20 160 0 198 6 204 34 236 36 242 78 206 88L200 106H102Z" fill="#fff" /><path d="M101 94Q150 112 202 94" fill="none" stroke="#dfe6ee" strokeWidth="5" />
    <circle cx="122" cy="132" r="17" fill="#fff" /><circle cx="178" cy="132" r="17" fill="#fff" /><circle cx="126" cy="134" r="8" fill="#1a1020" /><circle cx="174" cy="134" r="8" fill="#1a1020" /><ellipse cx="150" cy="160" rx="21" ry="15" fill="#ff6f8f" /><ellipse cx="143" cy="154" rx="6" ry="4" fill="#ffc2cf" /><path d="M134 184Q150 198 166 184" fill="none" stroke="#1a1020" strokeWidth="5" strokeLinecap="round" />
    <path d="M58 300C34 262 50 222 78 220S116 250 106 300ZM242 300C266 262 250 222 222 220S184 250 194 300Z" fill="#ff9db0" /></g></svg>
);
