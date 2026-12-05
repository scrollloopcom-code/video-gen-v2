import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

/**
 * Configure a WebGLRenderer with filmic tone mapping and soft shadows.
 */
export function setupStudioRenderer(container, { exposure = 1.08 } = {}) {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(1);
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  container.prepend(renderer.domElement);
  return renderer;
}

/**
 * Apply realistic HDRI environment reflections from a local .hdr file or RoomEnvironment fallback.
 */
export async function applyEnvironment(renderer, scene, { hdrPath = null, intensity = 0.45 } = {}) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  if (hdrPath) {
    try {
      const hdr = await new RGBELoader().loadAsync(hdrPath);
      const envRT = pmrem.fromEquirectangular(hdr);
      scene.environment = envRT.texture;
      scene.environmentIntensity = intensity;
      hdr.dispose();
      pmrem.dispose();
      return envRT;
    } catch (err) {
      console.warn(`HDR load failed (${hdrPath}), falling back to RoomEnvironment:`, err?.message || err);
    }
  }

  const roomEnv = new RoomEnvironment();
  const envRT = pmrem.fromScene(roomEnv, 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = intensity;
  roomEnv.dispose();
  pmrem.dispose();
  return envRT;
}

/**
 * Load a PBR texture set (diffuse, normal, roughness) from local assets/ directory.
 */
export function loadPBRMaterial(
  { map = null, normalMap = null, roughnessMap = null, color = '#ffffff', roughness = 0.7, metalness = 0.05, repeat = [1, 1] } = {}
) {
  const loader = new THREE.TextureLoader();
  const prep = (url, isColor = false) => {
    if (!url) return null;
    const tex = loader.load(url);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  };
  return new THREE.MeshStandardMaterial({
    color,
    map: prep(map, true),
    normalMap: prep(normalMap, false),
    roughnessMap: prep(roughnessMap, false),
    roughness,
    metalness,
  });
}

/**
 * Load a .glb/.gltf model with shadow casting enabled and optional uniform target height.
 */
export async function loadGLBModel(url, { targetHeight = null, groundY = null } = {}) {
  const loader = new GLTFLoader();
  const gltf = await loader.loadAsync(url);
  const root = gltf.scene;
  root.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
  if (targetHeight !== null) {
    const box = new THREE.Box3().setFromObject(root);
    const size = new THREE.Vector3();
    box.getSize(size);
    if (size.y > 0) root.scale.multiplyScalar(targetHeight / size.y);
  }
  if (groundY !== null) {
    groundObject(root, groundY);
  }
  return { root, animations: gltf.animations || [] };
}

/**
 * Snap an object's bounding-box bottom cleanly onto targetY so props never float or sink.
 */
export function groundObject(object, targetY = 0) {
  object.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(object);
  if (Number.isFinite(box.min.y)) {
    object.position.y += targetY - box.min.y;
    object.updateMatrixWorld(true);
  }
  return object;
}

/**
 * Build EffectComposer with RenderPass + UnrealBloomPass + OutputPass.
 */
export function createPostPipeline(
  renderer,
  initialScene,
  camera,
  { bloomStrength = 0.18, bloomRadius = 0.42, bloomThreshold = 0.78 } = {}
) {
  const composer = new EffectComposer(renderer);
  const renderPass = new RenderPass(initialScene, camera);
  composer.addPass(renderPass);
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    bloomStrength,
    bloomRadius,
    bloomThreshold
  );
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());
  return { composer, renderPass, bloomPass };
}
