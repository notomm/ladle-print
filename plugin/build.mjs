// SPDX-FileCopyrightText: 2027 Tommaso Monaco and the Kitchen Suite contributors
// SPDX-License-Identifier: GPL-3.0-or-later
// node build.mjs   (npm install first): src/ → main.js (small, loaded with Ladle) and print.js (the workspace, loaded when you open it)
import { build } from 'esbuild'; import { copyFileSync } from 'node:fs';
const ladle = { name: 'ladle', setup(b) { b.onResolve({ filter: /^(\/js\/|\/kitchen-ui\/|\.\/print\.js$)/ }, (a) => (a.kind === 'entry-point' ? null : { path: a.path, external: true })); } };   // Ladle's own modules
await build({ entryPoints: ['src/main.js', 'src/print.js'], bundle: true, format: 'esm', target: 'chrome130', outdir: '.', legalComments: 'inline', external: ['module', 'fs', 'url', 'path', 'crypto'], plugins: [ladle], logLevel: 'info' });
copyFileSync('node_modules/harfbuzzjs/dist/harfbuzz.wasm', 'harfbuzz.wasm'); copyFileSync('node_modules/harfbuzzjs/dist/harfbuzz-subset.wasm', 'harfbuzz-subset.wasm'); copyFileSync('node_modules/lcms-wasm/dist/lcms.wasm', 'lcms.wasm'); copyFileSync('node_modules/lcms-wasm/LICENSE.md', 'LCMS-LICENSE.txt');
copyFileSync('node_modules/harfbuzzjs/LICENSE', 'HARFBUZZ-LICENSE.txt');
