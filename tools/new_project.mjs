#!/usr/bin/env node
/**
 * Scaffold a new isolated video project under projects/<slug>/ without touching root source.
 * Usage: node tools/new_project.mjs <slug> [--style zack-d-decoded] [--aspect 9:16|16:9]
 */
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const slug = args.find((a) => !a.startsWith('-'));
if (!slug || !/^[a-zA-Z0-9_-]+$/.test(slug)) {
  console.error('Usage: npm run new -- <project-slug> [--style zack-d-decoded] [--aspect 9:16|16:9]');
  process.exit(1);
}

const getFlag = (k, def) => {
  const i = args.indexOf(k);
  return i >= 0 && args[i + 1] ? args[i + 1] : def;
};
const style = getFlag('--style', 'zack-d-decoded');
const aspect = getFlag('--aspect', '9:16');
const [width, height] = aspect === '16:9' ? [1920, 1080] : [1080, 1920];

const ROOT = process.cwd();
const projDir = path.join(ROOT, 'projects', slug);
if (fs.existsSync(projDir)) {
  console.error(`Project already exists: ${projDir}`);
  process.exit(1);
}

for (const sub of ['data', 'assets', 'refs', 'renders']) {
  fs.mkdirSync(path.join(projDir, sub), { recursive: true });
}

const scriptJson = {
  title: slug,
  style,
  voice: 'am_michael',
  speed: 1.05,
  lead: 0.35,
  outro: 0.75,
  gap: 0.28,
  sources: [],
  lines: [
    { text: 'Here is a thirty second starter,', caps: 'Here is a *starter,' },
    { text: 'built cleanly inside projects.', caps: 'built inside *projects.', gap: 0.5 },
  ],
};
fs.writeFileSync(path.join(projDir, 'script.json'), JSON.stringify(scriptJson, null, 2) + '\n');

const sceneJs = `import * as THREE from 'three';
import { createStudio, loadProjectTiming, ease, lerpVec } from '@core/studio.js';
import { applyEnvironment, loadPBRMaterial, groundObject } from '@core/realism.js';

const timing = await loadProjectTiming();
const durationSeconds = timing.duration || 6.0;

// Build isolated scene worlds for "${slug}" (style: ${style})
const mainScene = new THREE.Scene();
mainScene.background = new THREE.Color('#131b2c');
mainScene.fog = new THREE.Fog('#131b2c', 4, 12);

mainScene.add(new THREE.HemisphereLight('#a8c4eb', '#232838', 1.1));
const key = new THREE.DirectionalLight('#ffd9ae', 2.0);
key.position.set(2.5, 4.0, 3.0);
key.castShadow = true;
mainScene.add(key);

const tableMat = loadPBRMaterial({
  map: '/shared_assets/textures/wood_table_001/diffuse.jpg',
  normalMap: '/shared_assets/textures/wood_table_001/nor_gl.jpg',
  roughnessMap: '/shared_assets/textures/wood_table_001/rough.jpg',
  roughness: 0.72,
  repeat: [2, 2],
});
const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), tableMat);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
mainScene.add(floor);

const hero = new THREE.Mesh(
  new THREE.IcosahedronGeometry(0.45, 2),
  new THREE.MeshPhysicalMaterial({ color: '#4fd1e8', roughness: 0.25, clearcoat: 0.7 })
);
hero.castShadow = true;
groundObject(hero, 0);
mainScene.add(hero);

const studio = createStudio({
  width: ${width},
  height: ${height},
  fps: 30,
  durationSeconds,
  words: timing.words,
  highlightWords: ['starter,', 'projects.'],
  scenes: { main: mainScene },
  shots: [
    {
      id: 'S00',
      start: 0,
      end: durationSeconds + 0.5,
      world: 'main',
      pill: { text: '${style.toUpperCase()}', warn: false },
      draw(lt, dur, t, st) {
        const p = ease(lt / dur);
        hero.rotation.y = t * 0.9;
        st.camera.position.copy(lerpVec([0.9, 0.9, 2.4], [0.2, 0.75, 1.7], p));
        st.camera.lookAt(0, 0.45, 0);
      },
    },
  ],
});

await applyEnvironment(studio.renderer, mainScene, {
  hdrPath: '/shared_assets/hdri/lythwood_room_1k.hdr',
  intensity: 0.35,
});
`;
fs.writeFileSync(path.join(projDir, 'scene.js'), sceneJs);
console.log(`Created isolated project: projects/${slug}/ (style=${style}, ${width}x${height})`);
