import * as THREE from 'three';
import { setupStudioRenderer, createPostPipeline } from './realism.js';

export const ease = (t) => {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
};
export const lerp = (a, b, t) => a + (b - a) * t;
export const lerpVec = (a, b, t) =>
  new THREE.Vector3(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t));

async function fetchJsonOptional(url) {
  try {
    const res = await fetch(url);
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

/**
 * Load lines.json & words.json for a project under /projects/<slug>/data/.
 */
export async function loadProjectTiming(slug = window.ACTIVE_PROJECT) {
  const [linesData, wordsData] = await Promise.all([
    fetchJsonOptional(`/projects/${slug}/data/lines.json`),
    fetchJsonOptional(`/projects/${slug}/data/words.json`),
  ]);
  return {
    lines: linesData?.lines || [],
    duration: linesData?.duration || null,
    words: wordsData || [],
  };
}

/**
 * Initialize renderer, camera, post-processing, captions, pills, and expose window.renderFrame.
 * Eliminates all repetitive boilerplate from per-project scene.js files.
 */
export function createStudio({
  width = 1080,
  height = 1920,
  fps = 30,
  durationSeconds = 30,
  fov = 40,
  exposure = 1.05,
  bloom = { bloomStrength: 0.2, bloomRadius: 0.44, bloomThreshold: 0.78 },
  words = [],
  highlightWords = [],
  wordsPerCaption = 3,
  scenes = {},
  shots = [],
}) {
  const stageEl = document.getElementById('stage');
  const captionEl = document.getElementById('caption');
  const pillEl = document.getElementById('pill');
  const fadeBlackEl = document.getElementById('fade-black');

  const renderer = setupStudioRenderer(stageEl, { exposure });
  const camera = new THREE.PerspectiveCamera(fov, window.innerWidth / window.innerHeight, 0.05, 60);
  const firstScene = Object.values(scenes)[0] || new THREE.Scene();
  const { composer, renderPass, bloomPass } = createPostPipeline(renderer, firstScene, camera, bloom);

  const hiSet = new Set(highlightWords.map((w) => w.toLowerCase()));
  const chunks = [];
  for (let i = 0; i < words.length; i += wordsPerCaption) {
    const slice = words.slice(i, i + wordsPerCaption);
    chunks.push({
      start: slice[0].s,
      end: i + wordsPerCaption < words.length ? words[i + wordsPerCaption].s - 0.02 : slice[slice.length - 1].e + 0.35,
      words: slice,
    });
  }

  function updateCaptions(t) {
    const chunk = chunks.find((c) => t >= c.start && t <= c.end);
    if (!chunk) {
      captionEl.innerHTML = '';
      return;
    }
    const active = chunk.words.find((w) => t >= w.s && t <= w.e + 0.15) || chunk.words[0];
    captionEl.innerHTML = chunk.words
      .map((w) => {
        const isHi = w === active || hiSet.has(w.w.toLowerCase());
        return `<span class="${isHi ? 'hi' : ''}">${w.w}</span>`;
      })
      .join(' ');
    const lf = Math.max(0, (t - chunk.start) * 30);
    captionEl.style.transform = `scale(${(lf < 3 ? 1.12 - (0.12 * lf) / 3 : 1.0).toFixed(3)})`;
  }

  let lastSize = '';
  const api = {
    renderer,
    camera,
    composer,
    bloomPass,
    setFade(opacity) {
      fadeBlackEl.style.opacity = Number(opacity).toFixed(3);
    },
  };

  window.VIDEO_CONFIG = { width, height, fps, durationSeconds };
  window.renderFrame = function renderFrame(frameIndex, activeFps = fps) {
    const t = frameIndex / activeFps;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const key = `${w}x${h}`;
    if (key !== lastSize) {
      renderer.setSize(w, h, false);
      composer.setSize(w, h);
      bloomPass.resolution.set(w, h);
      lastSize = key;
    }

    fadeBlackEl.style.opacity = '0';
    const shot = shots.find((s) => t >= s.start && t < s.end) || shots[shots.length - 1];
    if (shot) {
      const lt = Math.max(0, t - shot.start);
      const dur = Math.max(0.1, shot.end - shot.start);
      shot.draw(lt, dur, t, api);

      if (shot.pill) {
        pillEl.textContent = shot.pill.text;
        pillEl.className = shot.pill.warn ? 'warn' : '';
        pillEl.style.opacity = Math.min(1, lt / 0.08).toFixed(2);
      } else {
        pillEl.style.opacity = '0';
      }
      renderPass.scene = scenes[shot.world] || firstScene;
    }

    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    updateCaptions(t);
    renderPass.camera = camera;
    composer.render();
  };

  window.renderFrame(0, fps);
  return api;
}
