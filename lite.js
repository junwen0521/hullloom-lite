// HullLoom Lite v1.0.0 — Free browser edition UI (client-side only, zero external dependencies)
// Copyright (c) 2026 Zhang Jun Wen
(function () {
  'use strict';
  const E = window.HullLoomEngine;
  const PRO_URL = 'https://wuyoung.gumroad.com/';
  const FREE_ARCH = [0, 6, 7, 13];          // Interceptor, Assault Mech, Hover Tank, Stealth Dart
  const FREE_PAL = [0, 1, 2, 5];            // Terran Navy, Crimson Syndicate, Cyber Neon, Stealth Matte
  const FREE_PRESETS = [
    { name: 'Valkyrie Interceptor', p: { archetype: 0, palette: 0, wingStyle: 1, cockpitStyle: 0, weaponStyle: 0, engineStyle: 0, paneling: 1, outline: 0, seed: 104729 } },
    { name: 'Cyber Ronin Mech',     p: { archetype: 6, palette: 2, wingStyle: 4, cockpitStyle: 1, weaponStyle: 2, engineStyle: 0, paneling: 2, outline: 0, seed: 318277 } },
    { name: 'Dune Hover Tank',      p: { archetype: 7, palette: 1, wingStyle: 4, cockpitStyle: 2, weaponStyle: 2, engineStyle: 0, paneling: 3, outline: 0, seed: 753429 } },
    { name: 'Phantom Stealth Dart', p: { archetype: 13, palette: 5, wingStyle: 1, cockpitStyle: 1, weaponStyle: 0, engineStyle: 0, paneling: 1, outline: 0, seed: 642811 } }
  ];
  const LOCK_TEXT = {
    modules: 'Hull module controls (wings, cockpit, weapons, engines, paneling) are part of the HullLoom Full Version.',
    hd: '48×48 and 64×64 HD cell sizes are part of the HullLoom Full Version.',
    shield: 'The energy shield ring is part of the HullLoom Full Version.',
    anim: 'The 4-frame thruster / muzzle flash / shield animation player is part of the HullLoom Full Version.',
    emission: 'The URP 2D emission glow mask preview and PNG export are part of the HullLoom Full Version.',
    strip: 'The 4-frame animated thruster strip PNG export is part of the HullLoom Full Version.',
    roster: 'Fleet roster sheet PNG export (4 / 9 / 16) is part of the HullLoom Full Version.',
    preset: 'Deterministic .hullloom.json preset export is part of the HullLoom Full Version.',
    unity: 'The Unity 2022.3 LTS+ / Unity 6 Editor plugin with 1-Click Ship Prefab is part of the HullLoom Full Version.',
    arch: 'This archetype is part of the HullLoom Full Version (16 archetypes).',
    palette: 'This faction palette is part of the HullLoom Full Version (14 palettes).'
  };

  const $ = (id) => document.getElementById(id);
  const state = { params: null, name: '', zoom: 6, bg: 'space', frame: null };

  function liteParams(src) {
    const p = E.normalizeParams(Object.assign({}, src, { size: 32, shield: 0 }));
    if (FREE_ARCH.indexOf(p.archetype) < 0) p.archetype = FREE_ARCH[0];
    if (FREE_PAL.indexOf(p.palette) < 0) p.palette = FREE_PAL[0];
    return p;
  }
  state.params = liteParams(FREE_PRESETS[0].p);
  state.name = FREE_PRESETS[0].name;

  function hex(n) { return '#' + (n >>> 0).toString(16).padStart(6, '0'); }
  function setStatus(m) { $('status').textContent = m; }

  function regenerate() {
    state.params = liteParams(state.params);
    state.frame = E.generateStrip(state.params).frames[0];
    render();
    syncUi();
  }

  function render() {
    const c = $('preview');
    const z = state.zoom;
    c.width = 32 * z; c.height = 32 * z;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    if (state.bg === 'light') { ctx.fillStyle = '#e2e8f0'; ctx.fillRect(0, 0, c.width, c.height); }
    else if (state.bg === 'checker') {
      const s = 12;
      for (let y = 0; y < c.height; y += s) for (let x = 0; x < c.width; x += s) {
        ctx.fillStyle = (((x / s + y / s) | 0) & 1) ? '#1f2937' : '#334155';
        ctx.fillRect(x, y, s, s);
      }
    } else {
      ctx.fillStyle = '#060a14'; ctx.fillRect(0, 0, c.width, c.height);
      for (let i = 0; i < 40; i++) {
        ctx.fillStyle = i % 5 === 0 ? '#93c5fd' : '#475569';
        ctx.fillRect(((i * 73 + 17) * 29) % c.width, ((i * 41 + 31) * 53) % c.height, 1, 1);
      }
    }
    const oc = document.createElement('canvas');
    oc.width = 32; oc.height = 32;
    const octx = oc.getContext('2d');
    const id = octx.createImageData(32, 32);
    id.data.set(state.frame.base);
    octx.putImageData(id, 0, 0);
    ctx.drawImage(oc, 0, 0, c.width, c.height);
    $('previewWrap').className = 'canvasWrap bg-' + state.bg;
  }

  function syncUi() {
    const p = state.params;
    document.querySelectorAll('#archGrid [data-arch]').forEach((b) => b.classList.toggle('active', Number(b.dataset.arch) === p.archetype && !b.classList.contains('locked')));
    document.querySelectorAll('#paletteButtons [data-pal]').forEach((b) => b.classList.toggle('active', Number(b.dataset.pal) === p.palette && !b.classList.contains('locked')));
    document.querySelectorAll('#outlineSeg [data-outline]').forEach((b) => b.classList.toggle('active', Number(b.dataset.outline) === p.outline));
    document.querySelectorAll('#orientSeg [data-orient]').forEach((b) => b.classList.toggle('active', Number(b.dataset.orient) === p.orientation));
    $('seedInput').value = String(p.seed);
    $('frameInfo').textContent = 'Static base frame · 32×32 · ' + E.ORIENTATIONS[p.orientation];
    $('shipKv').innerHTML = '<div><b>Name:</b> ' + state.name + '</div>' +
      '<div><b>Archetype:</b> ' + E.ARCHETYPES[p.archetype] + '</div>' +
      '<div><b>Palette:</b> ' + E.PALETTES[p.palette][0] + '</div>' +
      '<div><b>Outline:</b> ' + E.OUTLINE_MODES[p.outline] + '</div>' +
      '<div><b>Seed:</b> ' + p.seed + '</div>';
  }

  function miniCanvas(params, scale) {
    const fr = E.generateStrip(liteParams(params)).frames[0];
    const c = document.createElement('canvas');
    c.width = 32 * scale; c.height = 32 * scale;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const oc = document.createElement('canvas'); oc.width = 32; oc.height = 32;
    const octx = oc.getContext('2d');
    const id = octx.createImageData(32, 32); id.data.set(fr.base); octx.putImageData(id, 0, 0);
    ctx.drawImage(oc, 0, 0, c.width, c.height);
    return c;
  }

  function buildLists() {
    const ag = $('archGrid');
    E.ARCHETYPES.forEach((name, i) => {
      const b = document.createElement('button');
      const free = FREE_ARCH.indexOf(i) >= 0;
      b.dataset.arch = String(i);
      if (free) {
        b.appendChild(miniCanvas(Object.assign({}, FREE_PRESETS[0].p, { archetype: i }), 2));
        const s = document.createElement('span'); s.textContent = name; b.appendChild(s);
        b.addEventListener('click', () => { state.params.archetype = i; state.name = name; regenerate(); });
      } else {
        b.className = 'locked'; b.dataset.lock = 'arch';
        b.innerHTML = '<span>' + name + '</span> <span class="lock">🔒 PRO</span>';
      }
      ag.appendChild(b);
    });
    const pb = $('presetButtons');
    FREE_PRESETS.forEach((pr) => {
      const b = document.createElement('button');
      b.textContent = pr.name;
      b.dataset.preset = pr.name;
      b.addEventListener('click', () => {
        state.params = liteParams(Object.assign({}, pr.p, { orientation: state.params.orientation }));
        state.name = pr.name;
        regenerate();
      });
      pb.appendChild(b);
    });
    const pl = $('paletteButtons');
    E.PALETTES.forEach((pal, i) => {
      const b = document.createElement('button');
      b.dataset.pal = String(i);
      const sw = document.createElement('span');
      sw.className = 'sw';
      sw.style.background = hex(pal[2]);
      b.appendChild(sw);
      const t = document.createElement('span');
      if (FREE_PAL.indexOf(i) >= 0) {
        t.textContent = pal[0];
        b.appendChild(t);
        b.addEventListener('click', () => { state.params.palette = i; regenerate(); });
      } else {
        b.className = 'locked'; b.dataset.lock = 'palette';
        t.textContent = pal[0];
        b.appendChild(t);
        const l = document.createElement('span'); l.className = 'lock'; l.textContent = '🔒'; b.appendChild(l);
      }
      pl.appendChild(b);
    });
  }

  function openModal(key) {
    $('modalText').textContent = LOCK_TEXT[key] || 'This feature is part of the HullLoom Full Version.';
    $('modal').hidden = false;
  }
  function closeModal() { $('modal').hidden = true; }

  function wire() {
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-lock]');
      if (b && b.classList.contains('locked')) { e.preventDefault(); openModal(b.dataset.lock); }
    });
    $('modalClose').addEventListener('click', closeModal);
    $('modal').addEventListener('click', (e) => { if (e.target === $('modal')) closeModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
    document.querySelectorAll('#outlineSeg [data-outline]').forEach((b) => b.addEventListener('click', () => { state.params.outline = Number(b.dataset.outline); regenerate(); }));
    document.querySelectorAll('#orientSeg [data-orient]').forEach((b) => b.addEventListener('click', () => { state.params.orientation = Number(b.dataset.orient); regenerate(); }));
    document.querySelectorAll('#zoomSeg [data-zoom]').forEach((b) => b.addEventListener('click', () => {
      state.zoom = Number(b.dataset.zoom);
      document.querySelectorAll('#zoomSeg [data-zoom]').forEach((x) => x.classList.toggle('active', x === b));
      render();
    }));
    document.querySelectorAll('#bgSeg [data-bg]').forEach((b) => b.addEventListener('click', () => {
      state.bg = b.dataset.bg;
      document.querySelectorAll('#bgSeg [data-bg]').forEach((x) => x.classList.toggle('active', x === b));
      render();
    }));
    $('seedInput').addEventListener('change', (e) => {
      const v = parseInt(e.target.value, 10);
      state.params.seed = isNaN(v) ? 104729 : v;
      regenerate();
    });
    $('btnRandom').addEventListener('click', () => {
      state.params.seed = (Math.floor(Math.random() * 2147483646) + 1) | 0;
      regenerate();
      setStatus('New seed ' + state.params.seed);
    });
    $('btnExportPng').addEventListener('click', () => {
      const oc = document.createElement('canvas');
      oc.width = 32; oc.height = 32;
      const octx = oc.getContext('2d');
      const id = octx.createImageData(32, 32);
      id.data.set(state.frame.base);
      octx.putImageData(id, 0, 0);
      oc.toBlob((blob) => {
        if (!blob) return;
        const a = document.createElement('a');
        const url = URL.createObjectURL(blob);
        a.href = url;
        a.download = ('HullLoom_' + E.ARCHETYPES[state.params.archetype] + '_' + state.params.seed + '_32.png').replace(/[^A-Za-z0-9_.]+/g, '_');
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        setStatus('Exported ' + a.download);
      }, 'image/png');
    });
  }

  buildLists();
  wire();
  regenerate();
  window.__hullLoomLite = { state, PRO_URL, FREE_ARCH, FREE_PAL };
})();
