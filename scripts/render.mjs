// Full render, run from the film folder: Playwright frames (2 sub-frames per output frame, blended for a little
// natural motion blur) piped into ffmpeg; workers render contiguous chunks that are joined and muxed with build/final.wav.
//   node render.mjs [workers=2] [from=0] [to=duration] [out=build/film.mp4]
// Long renders: start this as its own process (PowerShell Start-Process / nohup), not as a job inside an agent
// session, or it dies with the session. Watch the GPU/CPU temperature on laptops.
import { spawn } from 'child_process';
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { pathToFileURL } from 'url';
import path from 'path';
import { launch } from './browser.mjs';

const URL = pathToFileURL(path.resolve('index.html')).href;
const [wArg, fromArg, toArg, outArg] = process.argv.slice(2);
const WORKERS = Number(wArg) || 2, FPS = 30, SUB = 2;
mkdirSync('build', { recursive: true });

async function openPage(browser) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  await page.goto(URL);
  await page.evaluate(() => FILM.ready);
  const cdp = await page.context().newCDPSession(page);
  return { page, cdp };
}

async function worker(k, f0, f1) {
  const seg = `build/seg_${k}.mp4`;
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS * SUB), '-c:v', 'png', '-i', '-',
    '-vf', `tmix=frames=${SUB}:weights='1 1',select='eq(mod(n,${SUB}),${SUB - 1})',setpts=N/(${FPS}*TB),scale=out_color_matrix=bt709:out_range=tv,format=yuv420p`,
    '-r', String(FPS), '-c:v', 'libx264', '-preset', 'slow', '-crf', '15', '-tune', 'film',
    '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv', seg], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => ff.on('close', c => (c === 0 ? res() : rej(new Error('ffmpeg ' + c)))));
  let browser = await launch();
  let { page, cdp } = await openPage(browser);
  const t0 = Date.now();
  for (let f = f0; f < f1; f++) {
    for (let s = 0; s < SUB; s++) {
      const t = f / FPS + (s - (SUB - 1) / 2) / (FPS * SUB);
      let buf;
      for (let attempt = 0; ; attempt++) {
        try {
          await page.evaluate(t => FILM.seek(t), t);
          const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true });
          buf = Buffer.from(data, 'base64');
          break;
        } catch (e) {
          if (attempt > 3) throw e;
          console.log(`worker ${k}: retry at t=${t.toFixed(3)} (${e.message.split('\n')[0]})`);
          try { await browser.close(); } catch {}
          browser = await launch();
          ({ page, cdp } = await openPage(browser));
        }
      }
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    }
    if ((f - f0) % 120 === 0) console.log(`worker ${k}: frame ${f}/${f1} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end();
  await done;
  try { await browser.close(); } catch {}
  return seg;
}

const probe = await launch();
const { page } = await openPage(probe);
const DUR = await page.evaluate(() => FILM.duration);
await probe.close();
const from = Number(fromArg) || 0, to = Number(toArg) || DUR;
const F0 = Math.round(from * FPS), F1 = Math.round(to * FPS);
const per = Math.ceil((F1 - F0) / WORKERS);
const started = Date.now();
const segs = await Promise.all([...Array(WORKERS)].map((_, k) => worker(k, F0 + k * per, Math.min(F1, F0 + (k + 1) * per))));
writeFileSync('build/segs.txt', segs.map(s => `file '${path.resolve(s).split(path.sep).join('/')}'`).join('\n'));
const out = outArg || 'build/film.mp4';
const audio = existsSync('build/final.wav');
const args = ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', 'build/segs.txt'];
if (audio) args.push('-ss', String(from), '-t', String(to - from), '-i', 'build/final.wav', '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-af', 'apad');
args.push('-c:v', 'copy', '-t', String(to - from), '-movflags', '+faststart', out);
const mux = spawn('ffmpeg', args, { stdio: 'inherit' });
await new Promise(r => mux.on('close', r));
console.log(`done ${out} in ${((Date.now() - started) / 1000).toFixed(0)}s${audio ? '' : ' (no build/final.wav: silent)'}`);
process.exit(0);
