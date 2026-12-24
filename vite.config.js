import { readFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// package.json тримає 0.1.0 (вимога npm), на сайті показуємо v.0.1
const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

export default defineConfig({
  // Відносні шляхи працюють і на wyrax.github.io/ksiu-tortik/, і на власному домені.
  base: './',
  plugins: [react()],
  define: { __VERSION__: JSON.stringify('v.' + version.split('.').slice(0, 2).join('.')) },
  test: { include: ['tests/unit/**/*.test.js'] },
});
