import type { View } from '../scene/camera';
import type { Landmark } from '../data/types';
import type { LabelData } from './labels';

/**
 * Place search (phase 5): every hand-modelled landmark and its named parts, every place, rail station and water body
 * from labels.json, in English and Tamil. Typing shows up to eight matches (landmarks first, names that start with the
 * text before names that merely contain it); Enter or a click flies there and opens a small card with the name, the
 * kind and where the data comes from. The / key focuses the box.
 */
interface Entry { n: string; ta: string; x: number; y: number; z: number; span: number; kind: string; source: string; rank: number; key: string; kt: string }

const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim();
const PLACE_SPAN: Record<string, number> = { city: 9000, town: 5000, suburb: 2600, quarter: 1800, neighbourhood: 1800, village: 2000, hamlet: 1400, locality: 1500 };

export function createSearch(root: HTMLElement, landmarks: Landmark[], fly: (v: View) => void) {
  const entries: Entry[] = [];
  const add = (e: Omit<Entry, 'key' | 'kt'>) => entries.push({ ...e, key: fold(e.n), kt: e.ta ? fold(e.ta) : '' });
  for (const l of landmarks) {
    const name = l.name || l.title;
    add({ n: l.title || name, ta: l.name_ta || '', x: l.x, y: l.ground ?? 5, z: l.z, span: l.span ?? Math.min(2400, Math.max(260, (l.length ?? 120) * 2.4)),
      kind: l.model ? 'Hand-modelled landmark' : 'Landmark', source: l.model ? 'Hand-modelled from OpenStreetMap outlines, imagery and published facts' : 'OpenStreetMap', rank: 0 });
    if (l.name && l.title && fold(l.name) !== fold(l.title)) add({ n: l.name, ta: '', x: l.x, y: l.ground ?? 5, z: l.z, span: 600, kind: 'Landmark (official name)', source: 'OpenStreetMap', rank: 1 });
    for (const s of l.sub ?? []) add({ n: s.n, ta: '', x: s.x, y: s.y, z: s.z, span: 220, kind: `Part of ${l.title}`, source: 'OpenStreetMap, placed on the model', rank: 3 });
  }
  const searchBox = document.createElement('div');
  searchBox.className = 'search';
  searchBox.hidden = true;
  searchBox.innerHTML = `<input type="search" placeholder="Search a place, in English or Tamil" aria-label="Search places" autocomplete="off" spellcheck="false"><ul role="listbox"></ul>`;
  const input = searchBox.querySelector('input')!;
  const list = searchBox.querySelector('ul')!;
  const card = document.createElement('div');
  card.className = 'panel card';
  card.hidden = true;
  document.body.append(searchBox, card);

  let shown: Entry[] = [], sel = 0;
  const render = () => {
    list.innerHTML = shown.map((e, i) => `<li role="option" aria-selected="${i === sel}" data-i="${i}"><b>${e.n}</b>${e.ta ? `<span class="ta">${e.ta}</span>` : ''}<small>${e.kind}</small></li>`).join('');
  };
  const run = () => {
    const q = fold(input.value), qt = input.value.trim();
    if (q.length < 2 && qt.length < 1) { shown = []; render(); return; }
    const scored: [number, Entry][] = [];
    for (const e of entries) {
      let s = -1;
      if (e.key === q) s = 0;
      else if (e.key.startsWith(q)) s = 1;
      else if (e.key.includes(' ' + q)) s = 2;
      else if (e.key.includes(q)) s = 3;
      else if (e.ta && (e.ta === qt || e.ta.startsWith(qt))) s = 1;
      else if (e.ta && e.ta.includes(qt)) s = 3;
      if (s >= 0) scored.push([s * 4 + e.rank, e]);
    }
    scored.sort((a, b) => a[0] - b[0] || a[1].n.length - b[1].n.length);
    const seen = new Set<string>();
    shown = [];
    for (const [, e] of scored) {
      const k = e.key + '|' + Math.round(e.x / 300) + '|' + Math.round(e.z / 300);
      if (seen.has(k)) continue;
      seen.add(k);
      shown.push(e);
      if (shown.length === 8) break;
    }
    sel = 0;
    render();
  };
  const go = (e: Entry) => {
    fly({ x: e.x, y: e.y, z: e.z, span: e.span });
    searchBox.hidden = true;
    input.blur();
    card.innerHTML = `<button class="close" aria-label="Close">×</button><div class="eyebrow">${e.kind}</div><h3>${e.n}</h3>${e.ta ? `<p class="ta">${e.ta}</p>` : ''}<p>${e.source}</p>`;
    card.hidden = false;
    card.querySelector('.close')!.addEventListener('click', () => { card.hidden = true; });
  };
  input.addEventListener('input', run);
  input.addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowDown') { sel = Math.min(shown.length - 1, sel + 1); render(); ev.preventDefault(); }
    else if (ev.key === 'ArrowUp') { sel = Math.max(0, sel - 1); render(); ev.preventDefault(); }
    else if (ev.key === 'Enter' && shown[sel]) go(shown[sel]);
    else if (ev.key === 'Escape') { searchBox.hidden = true; input.blur(); }
    ev.stopPropagation();
  });
  list.addEventListener('click', (ev) => {
    const li = (ev.target as HTMLElement).closest('li');
    if (li) go(shown[Number(li.dataset.i)]);
  });
  const open = () => { searchBox.hidden = false; input.value = ''; shown = []; render(); input.focus(); };
  const btn = document.createElement('button');
  btn.textContent = 'Search';
  btn.className = 'search-toggle';
  btn.addEventListener('click', () => (searchBox.hidden ? open() : (searchBox.hidden = true)));
  root.prepend(btn);
  window.addEventListener('keydown', (ev) => {
    if (ev.key === '/' && document.activeElement !== input && !(document.activeElement instanceof HTMLInputElement)) { ev.preventDefault(); open(); }
  });
  return {
    /** the places, stations and water bodies from labels.json */
    setLabels(d: LabelData) {
      for (const [list_, kind, src] of [[d.places, 'Place', 'OpenStreetMap place name'], [d.stations, 'Railway or Metro station', 'OpenStreetMap'], [d.water, 'Water', 'OpenStreetMap']] as const) {
        for (const p of list_) {
          const k = p.k ?? '';
          add({ n: p.n, ta: p.ta ?? '', x: p.x, y: p.y ?? 5, z: p.z, span: list_ === d.places ? (PLACE_SPAN[k] ?? 1600) : list_ === d.stations ? 700 : 2400,
            kind: list_ === d.places ? `${kind}${k ? ` (${k})` : ''}` : kind, source: src, rank: list_ === d.places ? 1 : 2 });
        }
      }
    },
  };
}
