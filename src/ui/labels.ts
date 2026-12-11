import * as THREE from 'three';
import type { Landmark } from '../data/types';
import { hasModel } from '../landmarks/registry';

/** One label from public/data/labels.json: name, Tamil name, position with ground height, kind, priority, zoom limit. */
export interface LabelPoint { n: string; ta: string; x: number; z: number; y: number; k: string; p: number; mx: number }
export interface LabelData { places: LabelPoint[]; stations: LabelPoint[]; water: LabelPoint[] }

interface Label {
  el: HTMLElement; p: THREE.Vector3; pri: number; maxMpp: number; minMpp: number;
  w: number; h: number; on: boolean; cx: number; cz: number;
  /** for a landmark's sub-label: the landmark key, so it can be lifted onto the built model */
  owner?: string;
}

// how high above the ground each landmark label sits (metres)
const LIFT: Record<string, number> = {
  lighthouse: 56, lic_building: 62, chennai_central: 52, chepauk_stadium: 42, nehru_stadium: 40,
  fort_st_george: 26, marina_beach: 4, high_court: 40, ripon_building: 46, napier_bridge: 14,
};

/**
 * Screen labels for places, stations, water and landmarks. Labels are tested against each other
 * in priority order each time the camera moves, so the busiest views stay readable; a grid over
 * the screen keeps that test cheap with a few thousand labels.
 */
export function buildLabels(root: HTMLElement, data: LabelData, landmarks: Landmark[]) {
  const labels: Label[] = [];
  const add = (cls: string, text: string, ta: string, x: number, y: number, z: number, pri: number, maxMpp: number, minMpp = 0) => {
    if (!text) return;
    const el = document.createElement('div');
    el.className = `label ${cls}`;
    const main = document.createElement('span');
    main.textContent = text;
    el.append(main);
    if (ta && ta !== text) {
      const t = document.createElement('span');
      t.className = 'ta';
      t.lang = 'ta';
      t.textContent = ta;
      el.append(t);
    }
    root.append(el);
    labels.push({ el, p: new THREE.Vector3(x, y, z), pri, maxMpp, minMpp, w: 0, h: 0, on: false, cx: x, cz: z });
  };
  for (const l of landmarks) {
    const modelled = l.model && hasModel(l.key);
    add('landmark', l.title, l.name_ta, l.x, l.ground + (LIFT[l.key] ?? 22), l.z, modelled ? 100 : 85, modelled ? 30 : 6);
    // the named monuments inside a site (the Butter Ball, a cave, a statue), shown only up close
    for (const s of l.sub ?? []) {
      add('landmark sub', s.n, '', s.x, s.y + 7, s.z, 66, 1.3);
      labels[labels.length - 1].owner = l.key;
    }
  }
  for (const p of data.places) add(`place ${p.k}`, p.n, p.ta, p.x, p.y + 30, p.z, p.p, p.mx, p.k === 'city' || p.k === 'town' ? 0 : 0.35);
  // a station that is itself a landmark (Egmore, Central) is named once, by the landmark label
  const nearLandmark = (s: LabelPoint) => s.k === 'rail' && landmarks.some((l) => /station|central/i.test(`${l.key} ${l.title}`)
    && Math.hypot(l.x - s.x, l.z - s.z) < 260);
  for (const s of data.stations) if (!nearLandmark(s)) add(`station ${s.k}`, s.n, s.ta, s.x, s.y + 14, s.z, s.p, s.mx);
  for (const w of data.water) add(w.k === 'sea' ? 'water sea' : 'water', w.n, w.ta, w.x, w.y + 2, w.z, w.p, w.mx);
  labels.sort((a, b) => b.pri - a.pri);

  let visible = true, measured = false, frame = 0;
  const v = new THREE.Vector3();
  const lastView = new THREE.Matrix4(), lastProj = new THREE.Matrix4();
  const CELL = 64;
  const grid = new Map<number, number[]>();

  return {
    count: labels.length,
    all: labels,
    setVisible(on: boolean) { visible = on; root.style.display = on ? '' : 'none'; },
    /**
     * Once a landmark's model is built, set each of its sub-labels just above the model's surface
     * at that point (a cave cut into raised rock, a statue on a plinth), from a height probe.
     */
    liftSub(key: string, topAt: (x: number, z: number) => number | null) {
      for (const lb of labels) {
        if (lb.owner !== key) continue;
        const y = topAt(lb.cx, lb.cz);
        if (y !== null) lb.p.y = Math.max(lb.p.y, y + 3);
      }
    },
    update(cam: THREE.Camera, width: number, height: number, mpp: number, force = false) {
      if (!visible) return;
      frame++;
      const moved = !cam.matrixWorldInverse.equals(lastView) || !cam.projectionMatrix.equals(lastProj);
      if (!moved && !force && frame % 30 !== 0) return;
      lastView.copy(cam.matrixWorldInverse);
      lastProj.copy(cam.projectionMatrix);
      if (!measured) {
        for (const l of labels) { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; }
        measured = true;
      }
      grid.clear();
      const rects: number[] = [];
      for (const l of labels) {
        let show = mpp <= l.maxMpp && mpp >= l.minMpp;
        let sx = 0, sy = 0;
        if (show) {
          v.copy(l.p).project(cam);
          sx = (v.x * 0.5 + 0.5) * width;
          sy = (-v.y * 0.5 + 0.5) * height;
          show = v.z < 1 && v.z > -1 && sx > -40 && sx < width + 40 && sy > -20 && sy < height + 20;
        }
        if (show) {
          const x0 = sx - l.w / 2 - 4, x1 = sx + l.w / 2 + 4, y0 = sy - l.h - 2, y1 = sy + 2;
          const gx0 = Math.floor(x0 / CELL), gx1 = Math.floor(x1 / CELL), gy0 = Math.floor(y0 / CELL), gy1 = Math.floor(y1 / CELL);
          outer: for (let gy = gy0; gy <= gy1; gy++) for (let gx = gx0; gx <= gx1; gx++) {
            const cell = grid.get(gy * 4096 + gx);
            if (!cell) continue;
            for (const i of cell) {
              if (x0 < rects[i + 2] && x1 > rects[i] && y0 < rects[i + 3] && y1 > rects[i + 1]) { show = false; break outer; }
            }
          }
          if (show) {
            const i = rects.length;
            rects.push(x0, y0, x1, y1);
            for (let gy = gy0; gy <= gy1; gy++) for (let gx = gx0; gx <= gx1; gx++) {
              const k = gy * 4096 + gx;
              const cell = grid.get(k);
              if (cell) cell.push(i); else grid.set(k, [i]);
            }
          }
        }
        if (show) l.el.style.transform = `translate(${(sx - l.w / 2).toFixed(1)}px, ${(sy - l.h).toFixed(1)}px)`;
        if (show !== l.on) { l.on = show; l.el.classList.toggle('on', show); }
      }
    },
  };
}
