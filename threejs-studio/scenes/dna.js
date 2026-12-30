// A scene exports `config` and `create()`. `create()` builds the objects and
// returns update(t), where t is the time in seconds. Base all movement on t
// (not on clocks or unseeded Math.random), so every export is identical.
export const config = { width: 1920, height: 1080, fps: 30, duration: 6 };

export function create({ THREE, scene, camera, config }) {
  scene.background = new THREE.Color('#07111f');
  scene.fog = new THREE.Fog('#07111f', 11, 21);
  scene.add(new THREE.HemisphereLight('#bfe3ff', '#1a1030', 1.6));
  const key = new THREE.DirectionalLight('#ffffff', 3);
  key.position.set(4, 6, 8);
  scene.add(key);

  const PAIRS = 64, PER_TURN = 10.5, RISE = 0.34, RADIUS = 1.35;
  const GROOVE = Math.PI * 0.8; // uneven strand offset gives major and minor grooves
  const helix = new THREE.Group();
  scene.add(helix);

  // (sin, y, cos) with y rising is a right-handed helix, like B-DNA.
  const point = (i, offset) => {
    const a = (i / PER_TURN) * Math.PI * 2 + offset;
    return new THREE.Vector3(Math.sin(a) * RADIUS, (i - PAIRS / 2) * RISE, Math.cos(a) * RADIUS);
  };

  [[0, '#38bdf8'], [GROOVE, '#f472b6']].forEach(([offset, color]) => {
    const points = Array.from({ length: PAIRS }, (_, i) => point(i, offset));
    helix.add(new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), PAIRS * 8, 0.15, 14),
      new THREE.MeshStandardMaterial({ color, roughness: 0.35 }),
    ));
  });

  const bases = [['#facc15', '#34d399'], ['#34d399', '#facc15'], ['#fb923c', '#a78bfa'], ['#a78bfa', '#fb923c']];
  const up = new THREE.Vector3(0, 1, 0);
  const rod = new THREE.CylinderGeometry(0.08, 0.08, 1, 12);
  for (let i = 0; i < PAIRS; i++) {
    const ends = [point(i, 0), point(i, GROOVE)];
    const mid = ends[0].clone().lerp(ends[1], 0.5);
    ends.forEach((end, s) => {
      const dir = mid.clone().sub(end);
      const color = bases[(i * 7 + (i >> 2)) % 4][s];
      const mesh = new THREE.Mesh(rod, new THREE.MeshStandardMaterial({ color, roughness: 0.5 }));
      mesh.position.copy(end).addScaledVector(dir, 0.5);
      mesh.scale.y = dir.length();
      mesh.quaternion.setFromUnitVectors(up, dir.normalize());
      helix.add(mesh);
    });
  }

  helix.rotation.order = 'ZYX'; // spin around its own axis, then tilt
  helix.rotation.z = -0.9;

  return (t) => {
    const p = (t / config.duration) * Math.PI * 2; // one full cycle: loops seamlessly
    helix.rotation.y = p;
    camera.position.set(Math.sin(p) * 1.2, Math.cos(p) * 0.5, 12);
    camera.lookAt(0, 0, 0);
  };
}
