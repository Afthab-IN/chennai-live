import * as THREE from 'three';

const lin = (hex: number) => new THREE.Color(hex);

/**
 * The cut edge of the model: soil walls along the CMA boundary inland, a water column where the
 * sea strip ends. The wall's depth follows the zoom (about 46 pixels on screen), so the region
 * view reads as a diorama while a close view never shows a 500 m cliff.
 */
export function buildOutline(rings: { xz: number[]; y: number[]; sea: number[] }[]) {
  const pos: number[] = [], nor: number[] = [], col: number[] = [], bottom: number[] = [], top: number[] = [], isSea: number[] = [], idx: number[] = [];
  const soilTop = lin(0x8a735a), soilBot = lin(0x4a3b2d), seaTop = lin(0x3b8aa1), seaBot = lin(0x123a4a);
  for (const r of rings) {
    const n = r.xz.length / 2 - 1; // closed ring: last point repeats the first
    if (n < 3) continue;
    let area = 0;
    for (let i = 0; i < n; i++) area += r.xz[2 * i] * r.xz[2 * i + 3] - r.xz[2 * i + 2] * r.xz[2 * i + 1];
    const ccw = area > 0;
    for (let i = 0; i < n; i++) {
      const j = i + 1;
      const ax = r.xz[2 * i], az = r.xz[2 * i + 1], bx = r.xz[2 * j], bz = r.xz[2 * j + 1];
      const dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz);
      if (len < 0.01) continue;
      // outward normal: (dz, -dx) for a counter-clockwise ring in (x, z)
      const nx = (ccw ? dz : -dz) / len, nz = (ccw ? -dx : dx) / len;
      const sea = r.sea[i] && r.sea[j];
      const ct = sea ? seaTop : soilTop, cb = sea ? seaBot : soilBot;
      const ya = sea ? 0 : r.y[i], yb = sea ? 0 : r.y[j];
      const k = pos.length / 3;
      pos.push(ax, ya, az, bx, yb, bz, bx, 0, bz, ax, 0, az);
      for (let q = 0; q < 4; q++) nor.push(nx, 0, nz);
      col.push(ct.r, ct.g, ct.b, ct.r, ct.g, ct.b, cb.r, cb.g, cb.b, cb.r, cb.g, cb.b);
      bottom.push(0, 0, 1, 1);
      top.push(ya, yb, ya, yb); // the surface height above each wall corner, for the soil layers
      isSea.push(sea ? 1 : 0, sea ? 1 : 0, sea ? 1 : 0, sea ? 1 : 0);
      if (ccw) idx.push(k, k + 3, k + 1, k + 1, k + 3, k + 2);
      else idx.push(k, k + 1, k + 3, k + 1, k + 2, k + 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('aBottom', new THREE.Float32BufferAttribute(bottom, 1));
  g.setAttribute('aTop', new THREE.Float32BufferAttribute(top, 1));
  g.setAttribute('aSea', new THREE.Float32BufferAttribute(isSea, 1));
  g.setIndex(idx);
  g.computeBoundingSphere();
  g.boundingSphere!.radius += 5000;
  const uDepth = { value: 30 };
  const uMpp = { value: 1 };
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uDepth = uDepth;
    sh.uniforms.uMpp = uMpp;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aBottom;\nattribute float aTop;\nattribute float aSea;\nuniform float uDepth;\nvarying float vDepth;\nvarying float vSea;\nvarying float vAlong;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
if (aBottom > 0.5) transformed.y = -uDepth;
vDepth = aTop - transformed.y;
vSea = aSea;
vAlong = transformed.x + transformed.z;`);
    // the cut face shows the ground in layers (screen-scaled, so they read at every zoom): dark topsoil, red-brown
    // laterite, tan clay, weathered rock and grey bedrock, with wavy boundaries, thin dark seams and grain
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
uniform float uMpp;
varying float vDepth;
varying float vSea;
varying float vAlong;
float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec3 soilLayers(float px, float along) {
  float p = px + 0.7 * sin(along / (uMpp * 21.0)) + 0.4 * sin(along / (uMpp * 8.0) + 1.7);
  vec3 c0 = vec3(0.20, 0.14, 0.09), c1 = vec3(0.50, 0.30, 0.17), c2 = vec3(0.72, 0.53, 0.33), c3 = vec3(0.64, 0.61, 0.55), c4 = vec3(0.40, 0.39, 0.38);
  float b1 = 4.5, b2 = 12.0, b3 = 21.0, b4 = 30.0;
  vec3 c = c4;
  c = mix(c, c3, 1.0 - step(b4, p));
  c = mix(c, c2, 1.0 - step(b3, p));
  c = mix(c, c1, 1.0 - step(b2, p));
  c = mix(c, c0, 1.0 - step(b1, p));
  float seam = 0.0;
  for (int k = 0; k < 4; k++) {
    float b = k == 0 ? b1 : k == 1 ? b2 : k == 2 ? b3 : b4;
    seam = max(seam, 1.0 - smoothstep(0.0, 0.55, abs(p - b)));
  }
  c *= 1.0 - 0.28 * seam;
  float g = h21(floor(vec2(along / (uMpp * 1.6), p * 2.2)));
  c *= 0.9 + 0.2 * g;
  // pale pebbles in the weathered layer, and strata lines in the bedrock
  if (p > b3 && p < b4) c += 0.07 * step(0.93, h21(floor(vec2(along / (uMpp * 3.1), p * 1.4))));
  if (p > b4) c *= 0.93 + 0.07 * sin(p * 5.0 + 0.8 * sin(along / (uMpp * 14.0)));
  return c;
}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
if (vSea < 0.5) diffuseColor.rgb = soilLayers(max(vDepth, 0.0) / uMpp, vAlong);`);
  };
  mat.customProgramCacheKey = () => 'outline-v2';
  const mesh = new THREE.Mesh(g, mat);
  mesh.name = 'outline';
  mesh.receiveShadow = false;
  mesh.matrixAutoUpdate = false;
  mesh.frustumCulled = false;
  return {
    mesh,
    /** keep the wall about 30 px deep on screen */
    update(metresPerPixel: number) { uDepth.value = Math.max(24, metresPerPixel * 46); uMpp.value = Math.max(0.05, metresPerPixel); },
  };
}
