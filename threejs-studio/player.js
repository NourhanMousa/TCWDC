// Loads one scene and draws it at any time `t`. The preview and the MP4 export
// both use this file, so the video matches what you see in the browser.
import * as THREE from 'three';

const params = new URLSearchParams(location.search);

async function load() {
  const { config, create } = await import(`/scenes/${params.get('scene') || 'dna'}.js`);
  const cfg = { width: 1920, height: 1080, fps: 30, duration: 5, ...config };
  for (const key of ['width', 'height', 'fps', 'duration']) {
    if (params.has(key)) cfg[key] = Number(params.get(key));
  }

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(1);
  renderer.setSize(cfg.width, cfg.height);
  document.getElementById('stage').append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, cfg.width / cfg.height, 0.1, 1000);
  const update = await create({ THREE, scene, camera, renderer, config: cfg });

  const draw = (t) => {
    // A scene may draw itself (e.g. post-processing) by returning true.
    if (update(t) !== true) renderer.render(scene, camera);
  };
  return { cfg, draw, canvas: renderer.domElement };
}

function preview({ cfg, draw }) {
  const [play, seek, label] = ['play', 'seek', 'time'].map((id) => document.getElementById(id));
  let playing = true, t = 0, last = performance.now();
  play.onclick = () => { playing = !playing; play.textContent = playing ? 'Pause' : 'Play'; };
  seek.oninput = () => { t = Number(seek.value) * cfg.duration; };
  requestAnimationFrame(function tick(now) {
    if (playing) t = (t + (now - last) / 1000) % cfg.duration;
    last = now;
    seek.value = t / cfg.duration;
    label.textContent = `${t.toFixed(2)} / ${cfg.duration}s`;
    draw(t);
    requestAnimationFrame(tick);
  });
}

window.studio = load().then((s) => {
  if (!params.has('export')) preview(s);
  return {
    cfg: s.cfg,
    // Draw and read back in one task, before the browser clears the canvas.
    frame: (i) => { s.draw(i / s.cfg.fps); return s.canvas.toDataURL('image/png').split(',')[1]; },
  };
});
