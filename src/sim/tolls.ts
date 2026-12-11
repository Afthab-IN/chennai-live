import * as THREE from 'three';

/**
 * Toll plazas (phase 4c): a canopy set across the road at each cluster of mapped toll booths (data/tolls.json, from
 * scripts/prep_tolls.py). Position, road heading and deck height are mapped; the canopy, pillars, booths and colours are
 * illustrated. Plazas that OSM draws as building outlines already stand as buildings and are not repeated here.
 */
interface Toll { x: number; z: number; y: number; h: number; w: number; n: number; name: string }

function plaza(t: Toll): THREE.Group {
  const g = new THREE.Group();
  const span = Math.max(t.w * 1.6, 16), depth = 6, roofY = 5.6;
  const grey = new THREE.MeshLambertMaterial({ color: 0xcfd2d4 });
  const band = new THREE.MeshLambertMaterial({ color: 0x1f5fa8 });
  const stripe = new THREE.MeshLambertMaterial({ color: 0xf2c230 });
  const kiosk = new THREE.MeshLambertMaterial({ color: 0xe8e4da });
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => {
    const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o;
  };
  // local frame: x along the road, z across it; the canopy spans z
  add(new THREE.BoxGeometry(depth, 0.5, span), grey, 0, roofY, 0);
  add(new THREE.BoxGeometry(depth + 0.2, 0.9, span + 0.2), band, 0, roofY + 0.7, 0);
  add(new THREE.BoxGeometry(depth + 0.25, 0.18, span + 0.25), stripe, 0, roofY + 0.2, 0);
  const lanes = Math.max(2, Math.min(10, Math.round(span / 4)));
  const pillar = new THREE.BoxGeometry(0.7, roofY, 0.7), booth = new THREE.BoxGeometry(2.4, 3.1, 1.1);
  for (let i = 0; i <= lanes; i++) {
    const z = -span / 2 + (span * i) / lanes;
    add(pillar, grey, 0, roofY / 2, z);
    if (i > 0 && i < lanes && i % 2 === 1) {
      // an island kiosk between lanes
      add(booth, kiosk, 0, 1.55, z);
      add(new THREE.BoxGeometry(2.6, 0.2, 1.3), band, 0, 3.2, z);
    }
  }
  g.rotation.y = -t.h;
  g.position.set(t.x, t.y, t.z);
  return g;
}

export class Tolls {
  readonly group = new THREE.Group();
  constructor(base: URL) {
    this.group.name = 'tolls';
    void fetch(new URL('tolls.json', base)).then((r) => (r.ok ? r.json() : [])).then((d: Toll[]) => {
      for (const t of d) this.group.add(plaza(t));
    }).catch(() => {});
  }
}
