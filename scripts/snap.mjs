// Render single frames (no motion blur) for checking: run from the film folder.
//   node snap.mjs <outdir> <scale> t1 t2 ...        e.g. node snap.mjs build/k 0.3 1.5 4.2
//   node snap.mjs <outdir> <scale> range:<from>:<to>:<step>   every frame at 15 fps: range:0:28.6:0.0667
import { mkdirSync } from 'fs';
import { pathToFileURL } from 'url';
import path from 'path';
import { launch } from './browser.mjs';

const [out, scaleArg, ...specs] = process.argv.slice(2);
const scale = Number(scaleArg) || 0.5;
mkdirSync(out, { recursive: true });
const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: scale });
const errors = [];
page.on('pageerror', e => errors.push(String(e)));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto(pathToFileURL(path.resolve('index.html')).href);
await page.evaluate(() => FILM.ready);
const times = [];
for (const s of specs) {
  if (s.startsWith('range:')) { const [, a, b, st] = s.split(':').map(Number); for (let t = a; t < b - 1e-9; t += st) times.push(+t.toFixed(4)); }
  else times.push(Number(s));
}
for (const t of times) {
  await page.evaluate(t => FILM.seek(t), t);
  await page.screenshot({ path: path.join(out, `t${t.toFixed(3).padStart(7, '0')}.png`) });
}
if (errors.length) console.log('ERRORS:\n' + errors.join('\n'));
console.log(`snapped ${times.length}`);
await browser.close();
process.exit(0);
