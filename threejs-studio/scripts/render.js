// Usage: npm run render -- <scene> [--out file.mp4] [--width N] [--height N]
//        [--fps N] [--duration S] [--crf N] [--audio file]
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { launch } from './browser.js';
import { root, serve } from './server.js';

const str = { type: 'string' };
const { values: opt, positionals } = parseArgs({
  allowPositionals: true,
  options: { out: str, width: str, height: str, fps: str, duration: str, crf: { ...str, default: '16' }, audio: str },
});
const name = positionals[0] || 'dna';
const out = resolve(opt.out || join(root, 'out', `${name}.mp4`));

const query = new URLSearchParams({ scene: name, export: '1' });
for (const key of ['width', 'height', 'fps', 'duration']) {
  if (opt[key] === undefined) continue;
  if (!(Number(opt[key]) > 0)) throw new Error(`--${key} must be a positive number`);
  query.set(key, opt[key]);
}

const { server, url } = await serve();
let browser, ffmpeg;
try {
  browser = await launch();
  const page = await browser.newPage();
  page.on('console', (m) => { if (m.type() === 'error') console.error(`[scene] ${m.text()}`); });
  await page.goto(`${url}/?${query}`);
  const cfg = await page.evaluate(async () => (await window.studio).cfg);
  if (cfg.width % 2 || cfg.height % 2) throw new Error('Width and height must be even numbers for MP4');

  const total = Math.round(cfg.duration * cfg.fps);
  console.log(`${name}: ${cfg.width}x${cfg.height}, ${cfg.fps} fps, ${cfg.duration}s, ${total} frames`);

  mkdirSync(dirname(out), { recursive: true });
  ffmpeg = spawn('ffmpeg', [
    '-y', '-hide_banner', '-loglevel', 'error',
    '-f', 'image2pipe', '-c:v', 'png', '-framerate', String(cfg.fps), '-i', '-',
    ...(opt.audio ? ['-i', resolve(opt.audio), '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '256k', '-af', 'apad'] : []),
    '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', opt.crf,
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-t', String(total / cfg.fps), '-movflags', '+faststart', out,
  ], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((ok, fail) => {
    ffmpeg.on('error', (e) => fail(e.code === 'ENOENT' ? new Error('FFmpeg not found. See README.md to install it') : e));
    ffmpeg.on('close', (code) => (code ? fail(new Error(`FFmpeg stopped with code ${code}`)) : ok()));
  });
  done.catch(() => {}); // reported by the awaits below
  ffmpeg.stdin.on('error', () => {}); // FFmpeg's exit code carries the real reason

  for (let i = 0; i < total; i++) {
    const png = Buffer.from(await page.evaluate(async (n) => (await window.studio).frame(n), i), 'base64');
    if (!ffmpeg.stdin.write(png)) await Promise.race([once(ffmpeg.stdin, 'drain'), done]);
    if ((i + 1) % cfg.fps === 0 || i + 1 === total) console.log(`  frame ${i + 1}/${total}`);
  }
  ffmpeg.stdin.end();
  await done;
  console.log(`Saved ${out}`);
} catch (e) {
  ffmpeg?.kill();
  console.error(`Render failed: ${e.message}`);
  process.exitCode = 1;
} finally {
  await browser?.close();
  server.close();
}
