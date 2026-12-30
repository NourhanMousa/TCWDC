import { spawnSync } from 'node:child_process';
import { launch } from './browser.js';

let ok = true;
const report = (name, pass, detail) => { ok &&= pass; console.log(`${pass ? 'OK  ' : 'FAIL'}  ${name}: ${detail}`); };

report('Node.js', Number(process.versions.node.split('.')[0]) >= 20, process.version);

const ff = spawnSync('ffmpeg', ['-hide_banner', '-encoders'], { encoding: 'utf8' });
if (ff.error) report('FFmpeg', false, 'not found. Install it (see README.md), then open a new terminal');
else report('FFmpeg', /libx264/.test(ff.stdout), /libx264/.test(ff.stdout) ? 'found, with H.264' : 'found, but without libx264 (H.264)');

try {
  const browser = await launch();
  const page = await browser.newPage();
  const gpu = await page.evaluate(() => {
    const gl = document.createElement('canvas').getContext('webgl2');
    return gl && gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER);
  });
  report('Chromium + WebGL', Boolean(gpu), gpu || 'WebGL 2 is not available');
  await browser.close();
} catch (e) {
  report('Chromium + WebGL', false, `${e.message.split('\n')[0]}. Try: npx playwright install chromium`);
}
process.exitCode = ok ? 0 : 1;
