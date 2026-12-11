/**
 * Keeps the view clear: every panel starts folded to a small pill and opens on a click (the layer buttons, the
 * places, the time and season controls, the credits and the title's details). The H key hides everything.
 */

/** Fold a panel: its children hide behind a small button that shows `label` and opens them. */
function fold(panel: HTMLElement, label: () => string, open = false) {
  const kids = [...panel.children] as HTMLElement[];
  const btn = document.createElement('button');
  btn.className = 'fold';
  btn.type = 'button';
  const body = document.createElement('div');
  body.className = 'fold-body';
  for (const k of kids) body.append(k);
  panel.append(btn, body);
  const set = (on: boolean) => {
    panel.classList.toggle('folded', !on);
    btn.setAttribute('aria-expanded', String(on));
    btn.textContent = on ? `${label()}  ×` : label();
  };
  btn.addEventListener('click', () => set(panel.classList.contains('folded')));
  set(open);
  // only write when the text really changed: the panel's observer would otherwise see its own write and loop
  const refresh = () => {
    const t = panel.classList.contains('folded') ? label() : `${label()}  ×`;
    if (btn.textContent !== t) btn.textContent = t;
  };
  return { set, refresh };
}

export function declutter() {
  const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s);
  // places: one "Places" button
  const places = $('.places');
  if (places) {
    const hint = $('#hint');
    fold(places, () => 'Places');
    // the drag hint shows once, for a few seconds
    if (hint) {
      const hide = () => hint.remove();
      window.addEventListener('pointerdown', hide, { once: true });
      setTimeout(hide, 12000);
    }
  }
  // time and season: a pill that shows the current time
  const light = $('#light');
  if (light) {
    const f = fold(light, () => `${light.querySelector('#time-label')?.textContent ?? 'Time and season'}  ·  Time and season`);
    const lbl = light.querySelector('#time-label');
    if (lbl) new MutationObserver(() => f.refresh()).observe(lbl, { subtree: true, childList: true, characterData: true });
    light.addEventListener('input', () => f.refresh());
  }
  // credits
  const credit = $('#credit');
  if (credit) fold(credit, () => 'Data and credits');
  // title: the name only, details on a click
  const title = $('.title');
  if (title) {
    title.classList.add('compact');
    title.setAttribute('role', 'button');
    title.tabIndex = 0;
    const toggle = () => title.classList.toggle('compact');
    title.addEventListener('click', toggle);
    title.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
  }
  // layers: one "Layers" button beside the view buttons
  const layers = $('#layers');
  const views = $('#views nav');
  if (layers && views) {
    const b = document.createElement('button');
    b.textContent = 'Layers';
    b.setAttribute('aria-pressed', 'false');
    b.className = 'layers-toggle';
    b.addEventListener('click', () => {
      const on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', String(on));
      layers.classList.toggle('shown', on);
    });
    views.append(b);
  }
}
