import * as THREE from 'three';

/**
 * Fresnel cyan glass shader for Zack D. Films-style X-ray body/skull cutaways.
 */
export function makeXrayMaterial(color = '#4fd1e8', strength = 0.62, opacity = 0.85) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uCol: { value: new THREE.Color(color) },
      uS: { value: strength },
      uOpacity: { value: opacity },
    },
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform vec3 uCol;
      uniform float uS;
      uniform float uOpacity;
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        float fresnel = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.6);
        float glow = (0.03 + fresnel * 1.25) * uS;
        gl_FragColor = vec4(uCol * glow, clamp(glow * uOpacity, 0.0, 1.0));
      }
    `,
  });
}

/**
 * Procedural canvas texture helper for wood, iris, and subtle anatomical grain.
 */
export function makeCanvasTexture(w, h, drawFn, repeat = [1, 1]) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  drawFn(canvas.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.anisotropy = 4;
  return tex;
}

/**
 * Soft circular radial glow sprite so PointsMaterial renders luminous spheres, not squares.
 */
export function makeGlowDotTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
  g.addColorStop(0.32, 'rgba(255, 255, 255, 0.78)');
  g.addColorStop(0.7, 'rgba(255, 255, 255, 0.16)');
  g.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
