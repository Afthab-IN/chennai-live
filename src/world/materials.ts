import * as THREE from 'three';

/** Uniforms shared by every custom shader (time, night, sources view). */
export const shared = {
  uTime: { value: 0 },
  uNight: { value: 0 },
  uSources: { value: 0 },
  /** share of windows lit (0 by day, about 0.45 in the evening) */
  uLit: { value: 0 },
  /** 1 on phones: simpler facades (no balcony bands, mullions, sunshades or corrugation), same colours */
  uLite: { value: 0 },
};

const GLSL_HASH = /* glsl */ `
float mhash(float n) { return fract(sin(n * 12.9898 + 4.1414) * 43758.5453); }
float mhash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
`;

const FACADE = /* glsl */ `
${GLSL_HASH}
vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
bool isCls(float c, float k) { return abs(c - k) < 0.5; }
// Chennai pastels: the colours of houses and small flats on the street (stylised, not surveyed)
vec3 pastel(float h) {
  if (h < 0.13) return vec3(0.96, 0.79, 0.81);   // pink
  if (h < 0.26) return vec3(0.97, 0.88, 0.58);   // yellow
  if (h < 0.38) return vec3(0.76, 0.90, 0.80);   // mint
  if (h < 0.50) return vec3(0.74, 0.85, 0.95);   // sky blue
  if (h < 0.60) return vec3(0.83, 0.78, 0.93);   // lilac
  if (h < 0.72) return vec3(0.96, 0.92, 0.82);   // cream
  if (h < 0.82) return vec3(0.97, 0.82, 0.68);   // peach
  if (h < 0.90) return vec3(0.60, 0.82, 0.80);   // turquoise
  return vec3(0.93, 0.92, 0.88);                  // whitewash
}
// cls codes: 0 generic, 1 house, 2 flats, 3 shops, 4 shed, 5 civic, 6 temple, 8 historic, 11 hut,
// 12 office, 13 mall, 14 school, 15 hospital, 16 hotel
vec3 facadeColor(float cls, float seed) {
  float h = mhash(seed + 0.37);
  vec3 c;
  if (h < 0.30) c = vec3(0.93, 0.92, 0.88);
  else if (h < 0.45) c = vec3(0.94, 0.88, 0.74);
  else if (h < 0.56) c = vec3(0.96, 0.87, 0.61);
  else if (h < 0.65) c = vec3(0.79, 0.88, 0.80);
  else if (h < 0.74) c = vec3(0.77, 0.85, 0.91);
  else if (h < 0.82) c = vec3(0.94, 0.80, 0.77);
  else if (h < 0.91) c = vec3(0.87, 0.81, 0.71);
  else c = vec3(0.81, 0.80, 0.78);
  if (isCls(cls, 1.0)) c = pastel(h);
  if (isCls(cls, 2.0)) {
    if (h < 0.30) c = vec3(0.93, 0.92, 0.88);
    else if (h < 0.50) c = vec3(0.95, 0.91, 0.80);
    else if (h < 0.70) c = vec3(0.86, 0.89, 0.92);
    else if (h < 0.85) c = vec3(0.96, 0.86, 0.78);
    else c = vec3(0.82, 0.90, 0.86);
  }
  if (isCls(cls, 3.0) && h > 0.45) c = vec3(0.62, 0.69, 0.75);
  if (isCls(cls, 4.0)) {   // corrugated metal sheeting
    if (h < 0.45) c = vec3(0.66, 0.70, 0.72);
    else if (h < 0.70) c = vec3(0.62, 0.72, 0.67);
    else if (h < 0.88) c = vec3(0.72, 0.53, 0.44);
    else c = vec3(0.78, 0.78, 0.74);
  }
  if (isCls(cls, 8.0)) c = h > 0.5 ? vec3(0.93, 0.89, 0.81) : vec3(0.78, 0.43, 0.34);
  if (isCls(cls, 11.0)) c = vec3(0.71, 0.67, 0.61);
  if (isCls(cls, 12.0)) c = vec3(0.40, 0.43, 0.46);
  if (isCls(cls, 13.0)) {
    if (h < 0.35) c = vec3(0.90, 0.88, 0.84);
    else if (h < 0.65) c = vec3(0.80, 0.80, 0.80);
    else if (h < 0.85) c = vec3(0.93, 0.90, 0.82);
    else c = vec3(0.74, 0.78, 0.84);
  }
  if (isCls(cls, 14.0)) c = h < 0.55 ? vec3(0.96, 0.92, 0.76) : (h < 0.85 ? vec3(0.97, 0.87, 0.55) : vec3(0.93, 0.90, 0.84));
  if (isCls(cls, 15.0)) c = vec3(0.93, 0.94, 0.94);
  if (isCls(cls, 16.0)) c = h < 0.5 ? vec3(0.95, 0.91, 0.82) : vec3(0.94, 0.93, 0.91);
  return lin(c);
}
vec3 roofColor(float cls, float seed, vec2 p) {
  float h = mhash(seed + 2.9);
  vec3 c = vec3(0.80, 0.79, 0.76) * (0.92 + 0.12 * h);
  if ((isCls(cls, 1.0) && h > 0.94) || (isCls(cls, 8.0) && h > 0.72)) c = vec3(0.71, 0.38, 0.28);   // a few tiled roofs
  if (isCls(cls, 4.0) || isCls(cls, 7.0)) c = vec3(0.66, 0.69, 0.71);
  if (isCls(cls, 11.0)) c = vec3(0.60, 0.64, 0.66);
  if (isCls(cls, 12.0)) c = vec3(0.58, 0.60, 0.62);
  if (isCls(cls, 15.0)) c = vec3(0.86, 0.87, 0.87);
  float grain = mhash2(floor(p * 1.5)) * 0.06;
  return lin(c) * (0.97 + grain);
}
vec3 sourceColor(float hs, float fs) {
  if (abs(fs - 4.0) < 0.5) return lin(vec3(0.12, 0.75, 0.72));  // traced from the 2.5D height raster (footprint and height)
  if (hs < 0.5) return lin(vec3(0.66, 0.63, 0.59));   // estimated
  if (hs < 1.5) return lin(vec3(0.70, 0.16, 0.16));   // OSM height tag
  if (hs < 2.5) return lin(vec3(0.86, 0.42, 0.22));   // OSM levels
  if (hs < 3.5) return lin(vec3(0.24, 0.46, 0.74));   // Google 2.5D
  return lin(vec3(0.50, 0.33, 0.66));                 // Overture
}
`;

/**
 * The facade colours and windows, shared by footprint buildings and instanced boxes. Each building type
 * picks its own palette and window style (stylised: the type comes from OSM tags where mapped, otherwise
 * from size and land use). uLite (phones) drops balcony bands, mullions, sunshades and corrugation but keeps colours.
 */
const FACADE_FRAGMENT = /* glsl */ `
{
  float cls = vInfo.x, seed = vInfo.y, roof = vInfo.w;
  float hs = mod(vInfo.z, 16.0);
  float fw = max(fwidth(vFac.x), fwidth(vFac.y));
  float full = 1.0 - uLite;
  vec3 col;
  if (roof > 0.5) {
    col = roofColor(cls, seed, vFac);
  } else {
    float u = vFac.x, v = vFac.y;
    if (fw > 1.3 && uNight < 0.01 && uSources < 0.5) {
      // far away in daylight a window is smaller than a pixel: the building's own colour, no window work (about a
      // third of the cost of the full facade, which matters with 500,000 boxes on screen)
      col = facadeColor(cls, seed);
      if (isCls(cls, 12.0)) col = lin(mix(vec3(0.36, 0.47, 0.56), vec3(0.27, 0.53, 0.57), mhash(seed + 3.3))) * 0.95;
      col *= mix(1.0, 0.84, step(4.5, vH));
    } else {
    bool isHouse = isCls(cls, 1.0), isFlats = isCls(cls, 2.0), isShed = isCls(cls, 4.0), isOffice = isCls(cls, 12.0),
         isMall = isCls(cls, 13.0), isSchool = isCls(cls, 14.0), isHosp = isCls(cls, 15.0), isHotel = isCls(cls, 16.0);
    float floorH = isSchool ? 3.4 : (isOffice ? 3.9 : 3.1);
    float spacing = mix(2.3, 3.6, mhash(seed + 9.1));
    spacing = isOffice ? 1.5 : (isHosp ? 3.0 : (isHotel ? 3.2 : (isSchool ? 3.4 : spacing)));
    vec2 cell = vec2(u / spacing, v / floorH);
    vec2 f = fract(cell);
    float tall = isHouse ? step(3.0, vH) : step(4.5, vH);
    float top = step(vH - 0.7, v);
    float ground = 1.0 - step(0.5, v);
    // windows start above the ground floor (shops and doors below), except on houses, schools and hospitals
    float upper = (isHouse || isSchool || isHosp) ? 1.0 : step(1.0, cell.y);
    float win = step(0.24, f.x) * step(f.x, 0.76) * step(0.34, f.y) * step(f.y, 0.80);
    float pier = 0.0;
    if (isHosp) win = step(0.16, f.x) * step(f.x, 0.84) * step(0.30, f.y) * step(f.y, 0.82);
    if (isSchool) {   // long window bands with a pier every few bays
      pier = step(fract(u / (spacing * 3.0)), 0.07);
      win = step(0.30, f.y) * step(f.y, 0.78) * (1.0 - pier);
    }
    win *= (1.0 - top) * tall * upper;
    float shop = (isCls(cls, 3.0) || isCls(cls, 0.0)) ? (1.0 - step(1.0, cell.y)) * step(0.55, v) * step(v, 2.6) * step(0.1, f.x) * step(f.x, 0.9) : 0.0;
    float detail = 1.0 - smoothstep(0.22, 0.75, fw);
    col = facadeColor(cls, seed);
    col *= mix(1.0, 0.80, ground);
    col *= mix(1.0, 1.05, top);
    vec3 glass = lin(vec3(0.33, 0.39, 0.44)) * (0.75 + 0.5 * mhash2(floor(cell)));
    // the concrete sunshade (chajja) over each window throws a thin shadow band
    float chajja = step(0.81, f.y) * step(f.y, 0.87) * step(0.18, f.x) * step(f.x, 0.82) * (1.0 - top) * tall * upper;
    if (isSchool) chajja = step(0.80, f.y) * step(f.y, 0.87) * (1.0 - pier) * (1.0 - top);
    col *= mix(1.0, 0.7, chajja * full * detail);
    // a parapet cap line under the roof edge
    float capLine = (isHouse || isFlats || isHosp || isHotel || isSchool) ? step(vH - 1.0, v) * (1.0 - step(vH - 0.8, v)) * step(5.0, vH) : 0.0;
    col *= 1.0 - 0.16 * capLine * full * detail;
    float glowAmt = 0.0;
    vec3 glowCol = vec3(1.0, 0.68, 0.34);
    float litMul = 1.0, cool = 0.0;
    if (isFlats || isHotel) {
      // lift and stair tower: a plain vertical strip with slit windows, repeating along the wall
      float period = (isHotel ? 20.0 : 12.0) + 8.0 * mhash(seed + 4.2);
      float pu = mod(u + mhash(seed + 6.1) * period, period);
      float strip = step(pu, 2.4) * (1.0 - top);
      float slit = strip * step(1.0, pu) * step(pu, 1.4) * step(0.15, f.y) * step(f.y, 0.75) * step(1.0, cell.y);
      win = max(win * (1.0 - strip), slit);
      col = mix(col, isHotel ? mix(col, glass, 0.7) : col * 0.80, strip * detail);
      if (isFlats) {
        // a balcony slab and railing band on every floor
        float slab = step(f.y, 0.10) * step(1.0, cell.y) * (1.0 - strip);
        float rail = step(0.10, f.y) * step(f.y, 0.34) * step(0.10, f.x) * step(f.x, 0.90) * step(1.0, cell.y) * (1.0 - strip);
        col *= mix(1.0, 0.78, slab * full * detail);
        col = mix(col, lin(vec3(0.56, 0.59, 0.61)), rail * 0.5 * full * detail);
      } else {
        col *= mix(1.0, 0.88, step(vH - 1.8, v) * step(v, vH - 0.9) * step(12.0, vH) * full);   // crown band
      }
    }
    if (isHosp) {
      col *= mix(1.0, 0.93, step(f.y, 0.06) * step(1.0, cell.y) * full * detail);
      cool = 1.0;
    }
    col = mix(col, glass, clamp(win + shop * 0.9, 0.0, 1.0) * 0.9 * detail);
    col = mix(col, col * 0.84, (1.0 - detail) * tall);
    if (isOffice) {
      // glass curtain wall: blue-grey to teal panes, mullions and floor spandrels, a darker podium under tall towers
      float podium = step(v, 7.8) * step(14.0, vH);
      float pane = step(0.08, f.y) * step(f.y, 0.92);
      pane *= mix(1.0, step(0.05, f.x) * step(f.x, 0.95), full);   // lite: floor bands only, no mullions
      vec3 gl = lin(mix(vec3(0.36, 0.47, 0.56), vec3(0.27, 0.53, 0.57), mhash(seed + 3.3)));
      gl *= 0.82 + 0.30 * mhash2(floor(cell));
      gl = mix(gl, lin(vec3(0.62, 0.74, 0.84)), 0.22 * smoothstep(0.0, 1.0, v / max(vH, 8.0)));
      vec3 frame = lin(vec3(0.30, 0.33, 0.36));
      col = mix(frame, gl, pane * detail + (1.0 - detail) * 0.9);
      if (podium > 0.5) {
        float band = step(0.30, f.y) * step(f.y, 0.75);
        col = mix(lin(vec3(0.40, 0.41, 0.43)), gl * 0.8, band * pane * 0.8 * detail + (1.0 - detail) * 0.25);
      }
      col = mix(col, lin(vec3(0.62, 0.63, 0.64)), top);
      win = pane * (1.0 - top) * (1.0 - 0.5 * podium);
      shop = 0.0;
      cool = 1.0; litMul = 1.5;
    } else if (isMall) {
      // wide blank walls, a signage band near the top, a dark glazed entrance zone at street level
      float sp = mhash(seed + 8.8);
      vec3 sc = sp < 0.2 ? vec3(0.80, 0.18, 0.16) : (sp < 0.4 ? vec3(0.16, 0.35, 0.70) : (sp < 0.6 ? vec3(0.92, 0.52, 0.14) : (sp < 0.8 ? vec3(0.12, 0.55, 0.55) : vec3(0.55, 0.20, 0.55))));
      float bh = min(3.2, vH * 0.28);
      float band = step(vH - bh - 0.8, v) * step(v, vH - 0.8) * step(5.0, vH);
      float letters = mix(1.0, 0.72 + 0.28 * step(0.28, fract(u / 1.6 + mhash(seed))), full * detail);
      float ep = fract(u / 12.0);
      float ent = step(v, 3.6) * step(0.12, ep) * step(ep, 0.72) * step(1.0, u);
      col = mix(col, lin(sc) * letters, band);
      col = mix(col, lin(vec3(0.20, 0.24, 0.28)) * (0.8 + 0.4 * mhash2(floor(vec2(u / 2.0, 0.0)))), ent * 0.85 * detail);
      win = 0.0; shop = 0.0;
      glowAmt = 1.0;
      glowCol = mix(sc, vec3(1.0, 0.7, 0.4), ent) * (band * 1.0 + ent * 0.8);
    } else if (isShed) {
      // corrugated sheeting, few windows: a row of high slits, and roller doors at the foot
      float rib = mix(1.0, 0.93 + 0.07 * sin(u * 9.0), detail * full);
      col = facadeColor(cls, seed) * rib * mix(1.0, 0.86, ground);
      float f3 = fract(u / 3.0);
      float slit = step(5.2, vH) * step(vH - 2.6, v) * step(v, vH - 1.7) * step(0.12, f3) * step(f3, 0.88) * step(0.3, mhash(floor(u / 3.0) + seed));
      float period = 20.0 + 12.0 * mhash(seed + 2.2);
      float pd = mod(u + mhash(seed + 1.1) * period, period);
      float door = step(pd, 4.6) * step(v, 3.8) * step(4.0, vH);
      col = mix(col, lin(vec3(0.22, 0.24, 0.26)), door * 0.9 * detail);
      col = mix(col, glass, slit * 0.9 * detail);
      win = slit; shop = 0.0;
      litMul = 0.25;
    }
    if (isSchool) litMul = 0.2;
    // night: a share of windows lit, warm in homes and cooler in offices; shops glow at street level
    if (uNight > 0.01) {
      float office = (isCls(cls, 3.0) || isCls(cls, 5.0)) ? 1.0 : cool;
      float pick = mhash2(floor(cell) + vec2(seed * 7.13, seed * 3.7));
      float share = uLit * (0.7 + 0.6 * mhash(seed + 5.5)) * (1.0 + 0.4 * office) * litMul;
      float isLit = step(pick, share) * win;
      vec3 warm = vec3(1.0, 0.68, 0.34), coolC = vec3(0.78, 0.86, 1.0);
      vec3 lampC = mix(warm, coolC, office * step(0.35, mhash(seed + floor(cell.y) * 1.7)));
      // far away the windows are sub-pixel: light whole bays of random floors instead, so the
      // city reads as speckled lit floors rather than a flat glow
      float far = 1.0 - detail;
      vec2 bay = floor(vec2(u / (spacing * 3.0), v / floorH));
      float bayLit = step(mhash2(bay + vec2(seed * 1.31, seed * 0.77)), share * 0.8) * step(1.0, bay.y) * (1.0 - top);
      totalEmissiveRadiance += uNight * (lampC * (1.5 * isLit * detail + 0.42 * bayLit * far * tall * (isOffice ? 1.0 : 1.0))
                               + warm * shop * 1.1 * step(0.3, uLit) * detail + glowAmt * glowCol * 0.9 * step(0.3, uLit));
    }
    }
  }
  // the footprint source rides in the high bits of the packed source (hs | fs << 4)
  if (uSources > 0.5) col = sourceColor(hs, floor((vInfo.z + 0.5) / 16.0)) * (roof > 0.5 ? 1.0 : 0.82);
  diffuseColor.rgb = col;
}`;

const FACADE_HEAD = /* glsl */ `
uniform float uNight;
uniform float uSources;
uniform float uLit;
uniform float uLite;
varying vec2 vFac;
varying vec4 vInfo;
varying float vH;
${FACADE}`;

export function buildingMaterial(): THREE.MeshLambertMaterial {
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, shared);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
attribute vec2 aFac;
attribute vec4 aInfo;
attribute float aH;
varying vec2 vFac;
varying vec4 vInfo;
varying float vH;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vFac = aFac; vInfo = aInfo; vH = aH;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
${FACADE_HEAD}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
${FACADE_FRAGMENT}`);
  };
  m.customProgramCacheKey = () => 'building-v5';
  return m;
}

/**
 * Ground decals (cover, roads, markings): drawn in a fixed order after the terrain. They test depth,
 * so hills hide what lies behind them, but never write it; a polygon offset per layer keeps each
 * layer in front of the one below without z-fighting.
 */
export function decalMaterial(layer = 1): THREE.MeshLambertMaterial {
  return new THREE.MeshLambertMaterial({
    vertexColors: true, depthTest: true, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -1 - layer, polygonOffsetUnits: -4 * layer,
  });
}

/** Roads and rail drawn far away: a strip widened in the vertex shader to stay at least ~1.4 px wide. */
export const ribbonUniforms = {
  /** metres per pixel for the orthographic camera (0 in perspective) */
  uPx: { value: 1 },
  /** metres per pixel per metre of distance for the perspective camera (0 in orthographic) */
  uPxPerM: { value: 0 },
};
export function ribbonMaterial(layer = 2): THREE.MeshLambertMaterial {
  const m = decalMaterial(layer);
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, ribbonUniforms, { uNight: shared.uNight });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
attribute vec2 aSide;
attribute float aHW;
attribute vec2 aPx;
uniform float uPx;
uniform float uPxPerM;
varying float vGlow;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
{
  vec4 wp = modelMatrix * vec4(position, 1.0);
  float mpp = uPx + uPxPerM * distance(cameraPosition, wp.xyz);
  transformed.xz += aSide * max(aHW, aPx.x * mpp);
  vGlow = aPx.y;
}`);
    // at night the main roads glow with their street lights, so the network reads from far away
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uNight;\nvarying float vGlow;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uNight * vGlow * vec3(1.0, 0.55, 0.2) * 0.62;');
  };
  m.customProgramCacheKey = () => 'ribbon-v2';
  return m;
}

/**
 * Buildings drawn as boxes (levels 1 to 3): a unit box per instance, scaled, turned and lifted by
 * its instance matrix, with the same facade shader as the footprint buildings.
 * aFace: 0 = wall facing +-x, 1 = wall facing +-z, 2 = roof. aBox: class, seed, sources, height.
 */
export function boxMaterial(): THREE.MeshLambertMaterial {
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, shared);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
attribute float aFace;
attribute vec4 aBox;
varying vec2 vFac;
varying vec4 vInfo;
varying float vH;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
{
  float L = length(instanceMatrix[0].xyz), Hs = length(instanceMatrix[1].xyz), W = length(instanceMatrix[2].xyz);
  float h = aBox.w;
  vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
  if (aFace > 1.5) vFac = wp.xz;
  else vFac = vec2(aFace < 0.5 ? (position.z + 0.5) * W : (position.x + 0.5) * L, h - Hs * (1.0 - position.y));
  vInfo = vec4(aBox.x, aBox.y, aBox.z, aFace > 1.5 ? 1.0 : 0.0);
  vH = h;
}`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
${FACADE_HEAD}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
${FACADE_FRAGMENT}`);
  };
  m.customProgramCacheKey = () => 'box-v2';
  return m;
}

/** A unit box without a floor: x and z from -0.5 to 0.5, y from 0 to 1, with a face id per vertex. */
export function unitBox(): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], face: number[] = [], idx: number[] = [];
  const quad = (a: number[], b: number[], c: number[], d: number[], n: number[], f: number) => {
    const i = pos.length / 3;
    for (const v of [a, b, c, d]) { pos.push(...v); nor.push(...n); face.push(f); }
    idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
  };
  const h = 0.5;
  quad([h, 0, h], [h, 0, -h], [h, 1, -h], [h, 1, h], [1, 0, 0], 0);
  quad([-h, 0, -h], [-h, 0, h], [-h, 1, h], [-h, 1, -h], [-1, 0, 0], 0);
  quad([-h, 0, h], [h, 0, h], [h, 1, h], [-h, 1, h], [0, 0, 1], 1);
  quad([h, 0, -h], [-h, 0, -h], [-h, 1, -h], [h, 1, -h], [0, 0, -1], 1);
  quad([-h, 1, h], [h, 1, h], [h, 1, -h], [-h, 1, -h], [0, 1, 0], 2);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('aFace', new THREE.Float32BufferAttribute(face, 1));
  g.setIndex(idx);
  return g;
}

export function terrainMaterial(): THREE.MeshLambertMaterial {
  return new THREE.MeshLambertMaterial({ vertexColors: true });
}

export function plinthMaterial(): THREE.MeshLambertMaterial {
  return new THREE.MeshLambertMaterial({ vertexColors: true });
}

/** Light and camera uniforms shared by every tile's sea. */
export const seaShared = {
  uSunDir: { value: new THREE.Vector3(0.4, 0.8, 0.3).normalize() },
  uSunColor: { value: new THREE.Color(1, 0.95, 0.88) },
  uAmbient: { value: new THREE.Color(0.55, 0.62, 0.7) },
  uViewDir: { value: new THREE.Vector3(0, 1, 0) },
  uCamPos: { value: new THREE.Vector3() },
  uPersp: { value: 0 },
};

/** The sea: gentle swell from the south-east, foam rolling onto the beach, sun glint. */
export function seaMaterial(coast: THREE.DataTexture, coastBox: THREE.Vector4, coastScale: number) {
  return new THREE.ShaderMaterial({
    uniforms: {
      ...shared,
      ...seaShared,
      uCoast: { value: coast },
      uCoastBox: { value: coastBox },
      uCoastScale: { value: coastScale },
    },
    vertexShader: /* glsl */ `
uniform float uTime;
uniform sampler2D uCoast;
uniform vec4 uCoastBox;
uniform float uCoastScale;
varying vec3 vW;
varying float vDist;
float coastDist(vec2 p) {
  vec2 uv = (p - uCoastBox.xy) / uCoastBox.zw;
  return (texture2D(uCoast, uv).r * 255.0 - 128.0) * uCoastScale;
}
void main() {
  vec3 p = position;
  float d = coastDist(p.xz);
  vDist = d;
  float amp = smoothstep(4.0, 90.0, d);
  // three long swells from the south-east, travelling towards the beach (west)
  p.y += amp * (0.22 * sin(dot(p.xz, vec2(-0.045, 0.012)) + uTime * 0.8)
              + 0.12 * sin(dot(p.xz, vec2(-0.07, -0.03)) + uTime * 1.1)
              + 0.06 * sin(dot(p.xz, vec2(-0.12, 0.08)) + uTime * 1.7));
  vec4 w = modelMatrix * vec4(p, 1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`,
    fragmentShader: /* glsl */ `
uniform float uTime;
uniform float uNight;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uAmbient;
uniform vec3 uViewDir;
uniform vec3 uCamPos;
uniform float uPersp;
varying vec3 vW;
varying float vDist;
float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
void main() {
  float d = vDist;
  if (d < -1.0) discard;
  vec2 p = vW.xz;
  // ripples for the normal
  float t = uTime;
  vec2 g = vec2(0.0);
  g += vec2(-0.045, 0.012) * 0.22 * cos(dot(p, vec2(-0.045, 0.012)) + t * 0.8);
  g += vec2(-0.07, -0.03) * 0.12 * cos(dot(p, vec2(-0.07, -0.03)) + t * 1.1);
  g += vec2(0.31, 0.17) * 0.02 * cos(dot(p, vec2(0.31, 0.17)) - t * 2.3);
  g += vec2(-0.21, 0.37) * 0.015 * cos(dot(p, vec2(-0.21, 0.37)) + t * 2.9);
  vec3 n = normalize(vec3(-g.x, 1.0, -g.y));
  float depth = clamp(d / 260.0, 0.0, 1.0);
  vec3 shallow = vec3(0.16, 0.52, 0.55), mid = vec3(0.07, 0.33, 0.45), deep = vec3(0.04, 0.20, 0.33);
  vec3 col = mix(shallow, mid, smoothstep(0.0, 0.35, depth));
  col = mix(col, deep, smoothstep(0.35, 1.0, depth));
  float diff = max(dot(n, uSunDir), 0.0);
  col *= uAmbient * 0.75 + uSunColor * diff * 0.55;
  // foam: breaking lines rolling in, then the swash at the waterline
  float wob = n2(p * 0.05 + vec2(0.0, t * 0.05)) * 2.0;
  float phase = d * 0.16 + t * 0.85 + wob;
  float crest = smoothstep(0.90, 1.0, sin(phase));
  float zone = 1.0 - smoothstep(8.0, 70.0, d);
  float swash = 1.0 - smoothstep(0.0, 7.0 + 2.0 * sin(t * 0.7 + p.y * 0.02), d);
  float foam = clamp(crest * zone * (0.55 + 0.45 * n2(p * 0.3)) + swash * 0.85, 0.0, 1.0);
  col = mix(col, vec3(0.92, 0.94, 0.93) * (uAmbient * 0.6 + uSunColor * 0.5), foam);
  // sun glint
  // orthographic rays are all parallel; the orbit camera needs the per-pixel view vector
  vec3 v = uPersp > 0.5 ? normalize(uCamPos - vW) : uViewDir;
  vec3 h = normalize(v + uSunDir);
  float spec = pow(max(dot(n, h), 0.0), 120.0) * (1.0 - foam);
  col += uSunColor * spec * 1.4 * (1.0 - uNight * 0.85);
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  });
}
