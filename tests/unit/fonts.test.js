// Кожен шрифт дизайну має містити всі літери української, англійської й албанської.
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import * as fontkit from 'fontkit';
import { expect, test } from 'vitest';
import { designs } from '../../src/designs/registry.js';

const LETTERS = 'АБВГҐДЕЄЖЗИІЇЙКЛМНОПРСТУФХЦЧШЩЬЮЯабвгґдеєжзиіїйклмнопрстуфхцчшщьюя' +
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyzËÇëç0123456789.,:;!?«»“”’()+@~–/&-';

const inRange = (range, code) => range.split(',').some((r) => {
  const [a, b = a] = r.trim().replace('U+', '').split('-').map((h) => parseInt(h, 16));
  return code >= a && code <= b;
});

for (const design of readdirSync('src/designs', { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)) {
  test(`шрифти «${design}» мають усі літери`, () => {
    const source = readFileSync(`src/designs/${design}/index.jsx`, 'utf8');
    const families = {};
    for (const [, path] of source.matchAll(/import '(@fontsource[^']+\.css)'/g)) {
      const file = join('node_modules', path);
      for (const [, face] of readFileSync(file, 'utf8').matchAll(/@font-face\s*\{([^}]+)\}/g)) {
        const url = face.match(/url\(([^)]+\.woff2)\)/)[1];
        const key = `${face.match(/font-family:\s*'([^']+)'/)[1]} ${face.match(/font-weight:\s*([\d ]+)/)[1]} ${face.match(/font-style:\s*(\w+)/)[1]}`;
        (families[key] ??= []).push({ file: join(dirname(file), url), range: face.match(/unicode-range:\s*([^;]+)/)?.[1] ?? 'U+0-10FFFF' });
      }
    }
    expect(Object.keys(families).length).toBeGreaterThan(1);
    // Список шрифтів під версією має збігатися з тими, що макет справді підключає. Courier New уже є в системі.
    const connected = new Set(Object.keys(families).map((k) => k.replace(/( Variable)? [\d ]+ \w+$/, '')));
    expect(Object.keys(designs.find((d) => d.id === design).fonts).filter((f) => f !== 'Courier New').sort()).toEqual([...connected].sort());
    const cache = {};
    for (const [name, faces] of Object.entries(families)) {
      const missing = [...LETTERS].filter((ch) => !faces.some(({ file, range }) =>
        inRange(range, ch.codePointAt(0)) && (cache[file] ??= fontkit.create(readFileSync(file))).hasGlyphForCodePoint(ch.codePointAt(0))));
      expect(missing.join(''), name).toBe('');
    }
  });
}
