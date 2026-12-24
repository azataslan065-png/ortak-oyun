import { build } from 'esbuild'; import fs from 'fs';
const r = await build({ entryPoints: ['src/oyun.js'], bundle: true, minify: true, format: 'iife', target: 'es2021', write: false, legalComments: 'none' });
fs.mkdirSync('test', { recursive: true });
fs.writeFileSync('test/index.html', fs.readFileSync('src/sayfa.html', 'utf8').replace('/*KOD*/', () => r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')));
console.log('test/index.html', fs.statSync('test/index.html').size);
