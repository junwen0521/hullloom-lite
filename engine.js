// HullLoom v1.0.0 — Deterministic 2D Pixel Art Spaceship & Vehicle Engine
// Copyright (c) 2026 Zhang Jun Wen
// 100% deterministic 32-bit integer math — bit-identical with HullLoomGenerator.cs
(function (root) {
  'use strict';

  const VERSION = '1.0.0';

  const ARCHETYPES = [
    'Interceptor', 'Heavy Bomber', 'Battlecruiser', 'Frigate',
    'Dreadnought', 'Recon Drone', 'Assault Mech', 'Hover Tank',
    'Cyber Racer', 'Dropship', 'Mining Barge', 'Bio-Alien Vessel',
    'Pirate Raider', 'Stealth Dart', 'Fleet Carrier', 'Escape Pod'
  ];

  const WING_STYLES = ['Standard', 'Swept Delta', 'Forward Canard', 'Twin Boom', 'Compact Stub'];
  const COCKPIT_STYLES = ['Bubble Canopy', 'Angular Visor', 'Command Bridge', 'Sensor Core'];
  const WEAPON_STYLES = ['Light Blasters', 'Wing Cannons', 'Heavy Railguns', 'Missile Pods'];
  const ENGINE_STYLES = ['Twin Thrusters', 'Single Main', 'Quad Afterburner', 'Ion Ring'];
  const PANEL_STYLES = ['Clean', 'Panel Lines', 'Riveted Armor', 'Battle-Worn'];
  const OUTLINE_MODES = ['Black', 'Darkened Tint', 'None'];
  const ORIENTATIONS = ['Up', 'Right'];
  const FRAME_NAMES = ['idle', 'boost', 'fire', 'shimmer'];
  const VALID_SIZES = [32, 48, 64];

  // Each palette: [name, hullHi, hullMid, hullLo, trimHi, trimLo, frameHi, frameLo,
  //                glassHi, glassMid, accent, emitCore, emitMid, emitOut, shieldCol, outlineTint]
  // Colors as 0xRRGGBB integers.
  const PALETTES = [
    ['Terran Navy',       0xb9d0e8, 0x6f8fb0, 0x3f5670, 0xf0f4f8, 0x9fb0c2, 0x526070, 0x2a333d, 0xd8f8ff, 0x4db8e8, 0x3b82f6, 0xe8ffff, 0x52e0ff, 0x1678d8, 0x60d8ff, 0x18222e],
    ['Crimson Syndicate', 0xe85a5a, 0xa82832, 0x5e141c, 0xf2c879, 0xa67432, 0x4a434a, 0x241f24, 0xfff0b8, 0xf59e0b, 0xff4040, 0xfff8d0, 0xffa828, 0xd93818, 0xff7848, 0x260c10],
    ['Cyber Neon',        0x5260a8, 0x2d356b, 0x191d42, 0xff5ce6, 0x9e2294, 0x3d4466, 0x1b1f33, 0xc8ffff, 0x22e8ff, 0xff3ec8, 0xe8ffff, 0x28f0ff, 0x9828ff, 0x48f0ff, 0x101228],
    ['Emerald Bio',       0x8cd968, 0x48963c, 0x245424, 0xe8e2b8, 0x999268, 0x465e44, 0x203022, 0xf2ff99, 0xa6e828, 0x78f048, 0xf8ffd0, 0xa8ff38, 0x2ec428, 0x80ff68, 0x122614],
    ['Royal Gold',        0xf8f6f0, 0xd0ccbe, 0x888478, 0xffe066, 0xb8861e, 0x5c6070, 0x2d303d, 0xcceeff, 0x38a8f0, 0xf0b828, 0xe8faff, 0x48c8ff, 0x1e64e8, 0x70d0ff, 0x24201a],
    ['Stealth Matte',     0x646c78, 0x3c424c, 0x22262e, 0x8892a0, 0x4c525e, 0x30343c, 0x181a20, 0xff9898, 0xe02838, 0xd82838, 0xffe0e0, 0xff3848, 0xa81020, 0xff5060, 0x101216],
    ['Desert Nomad',      0xf0cf90, 0xc49450, 0x7d5628, 0xd96838, 0x8c3a1c, 0x635444, 0x362c22, 0xfff0c0, 0x48b8a8, 0xe87a28, 0xfff6d0, 0xffb830, 0xd85814, 0xffc860, 0x281c10],
    ['Industrial Yellow', 0xffe052, 0xd8a21c, 0x8a5e0c, 0x9aa4b0, 0x58606b, 0x4d5259, 0x26292e, 0xd8f4ff, 0x3898c8, 0xff6818, 0xfff4c8, 0xff9820, 0xd84010, 0xffb040, 0x241d0c],
    ['Arctic Recon',      0xf4f9ff, 0xc4d8eb, 0x7a96b2, 0x72c8f0, 0x367da8, 0x56687a, 0x2c3844, 0xffffff, 0x3098ff, 0x38b6ff, 0xf0ffff, 0x68d8ff, 0x1c78e0, 0x80e4ff, 0x1a2836],
    ['Void Purple',       0xa678e8, 0x6a3cb0, 0x3a1c6b, 0xe0e4f0, 0x8c92a8, 0x483d5e, 0x241d33, 0xffd0ff, 0xd848f0, 0xc050ff, 0xffe8ff, 0xd860ff, 0x781ce0, 0xd080ff, 0x1c1030],
    ['Rebel Rust',        0xd87a4a, 0x9c4824, 0x5c2612, 0xe0cba0, 0x968058, 0x594d46, 0x2e2724, 0xc8fff0, 0x28c4a8, 0x30d8b8, 0xe0fff8, 0x38f0d0, 0x149488, 0x58f0d8, 0x24140c],
    ['Plasma Teal',       0x6ee0d8, 0x2ca09c, 0x165e60, 0xd8fff8, 0x76b8b2, 0x3b585c, 0x1c2e32, 0xfff8c0, 0xf0c830, 0x48ffe8, 0xf0ffff, 0x50fff0, 0x10a8b8, 0x68fff4, 0x0e2428],
    ['Chrome Prototype',  0xf0f4f8, 0xb0bcc8, 0x687482, 0x58a8ff, 0x2662b8, 0x58626e, 0x2c323a, 0xe8f8ff, 0x3090ff, 0x40a0ff, 0xf4fcff, 0x78d0ff, 0x2068e8, 0x80d8ff, 0x1c222a],
    ['Monochrome Blueprint', 0xd8ecff, 0x5288c4, 0x1e4478, 0xffffff, 0x88bce8, 0x2a5a96, 0x122c52, 0xffffff, 0xa8d8ff, 0xffffff, 0xffffff, 0xa8e0ff, 0x3888e8, 0xb8e8ff, 0x0c1e38]
  ];

  // 24 Curated Presets covering all 16 archetypes & all 14 palettes
  // { name, archetype, palette, wingStyle, cockpitStyle, weaponStyle, engineStyle, paneling, outline, size, orientation, shield, seed }
  const PRESETS = [
    { name: 'Valkyrie Interceptor',   archetype: 0,  palette: 0,  wingStyle: 1, cockpitStyle: 0, weaponStyle: 0, engineStyle: 0, paneling: 1, outline: 0, size: 32, orientation: 0, shield: 0, seed: 104729 },
    { name: 'Crimson Dreadnought',    archetype: 4,  palette: 1,  wingStyle: 0, cockpitStyle: 2, weaponStyle: 2, engineStyle: 2, paneling: 2, outline: 0, size: 64, orientation: 0, shield: 1, seed: 209311 },
    { name: 'Cyber Ronin Mech',       archetype: 6,  palette: 2,  wingStyle: 4, cockpitStyle: 1, weaponStyle: 2, engineStyle: 0, paneling: 2, outline: 0, size: 48, orientation: 0, shield: 0, seed: 318277 },
    { name: 'Emerald Hive Bio-Ship',  archetype: 11, palette: 3,  wingStyle: 2, cockpitStyle: 3, weaponStyle: 1, engineStyle: 3, paneling: 1, outline: 1, size: 48, orientation: 0, shield: 1, seed: 427193 },
    { name: 'Solaris Royal Cruiser',  archetype: 2,  palette: 4,  wingStyle: 0, cockpitStyle: 2, weaponStyle: 2, engineStyle: 2, paneling: 2, outline: 1, size: 64, orientation: 0, shield: 1, seed: 531907 },
    { name: 'Phantom Stealth Dart',   archetype: 13, palette: 5,  wingStyle: 1, cockpitStyle: 1, weaponStyle: 0, engineStyle: 0, paneling: 1, outline: 0, size: 32, orientation: 0, shield: 0, seed: 642811 },
    { name: 'Dune Hover Tank',        archetype: 7,  palette: 6,  wingStyle: 4, cockpitStyle: 2, weaponStyle: 2, engineStyle: 0, paneling: 3, outline: 0, size: 48, orientation: 0, shield: 0, seed: 753429 },
    { name: 'Titan Mining Barge',     archetype: 10, palette: 7,  wingStyle: 3, cockpitStyle: 2, weaponStyle: 3, engineStyle: 2, paneling: 3, outline: 0, size: 48, orientation: 0, shield: 0, seed: 864119 },
    { name: 'Glacier Recon Drone',    archetype: 5,  palette: 8,  wingStyle: 4, cockpitStyle: 3, weaponStyle: 0, engineStyle: 3, paneling: 1, outline: 1, size: 32, orientation: 0, shield: 1, seed: 975231 },
    { name: 'Void Fleet Carrier',     archetype: 14, palette: 9,  wingStyle: 0, cockpitStyle: 2, weaponStyle: 3, engineStyle: 2, paneling: 2, outline: 0, size: 64, orientation: 0, shield: 1, seed: 108637 },
    { name: 'Rustfang Pirate Raider', archetype: 12, palette: 10, wingStyle: 2, cockpitStyle: 1, weaponStyle: 1, engineStyle: 0, paneling: 3, outline: 0, size: 48, orientation: 0, shield: 0, seed: 119741 },
    { name: 'Aqua Cyber Racer',       archetype: 8,  palette: 11, wingStyle: 2, cockpitStyle: 0, weaponStyle: 0, engineStyle: 0, paneling: 0, outline: 1, size: 32, orientation: 1, shield: 0, seed: 128453 },
    { name: 'Chrome Heavy Bomber',    archetype: 1,  palette: 12, wingStyle: 3, cockpitStyle: 0, weaponStyle: 3, engineStyle: 2, paneling: 2, outline: 0, size: 48, orientation: 0, shield: 0, seed: 139567 },
    { name: 'Blueprint Frigate',      archetype: 3,  palette: 13, wingStyle: 0, cockpitStyle: 2, weaponStyle: 1, engineStyle: 0, paneling: 1, outline: 1, size: 48, orientation: 1, shield: 0, seed: 147683 },
    { name: 'Vanguard Dropship',      archetype: 9,  palette: 0,  wingStyle: 3, cockpitStyle: 2, weaponStyle: 1, engineStyle: 2, paneling: 2, outline: 0, size: 48, orientation: 0, shield: 0, seed: 158791 },
    { name: 'Aegis Escape Pod',       archetype: 15, palette: 7,  wingStyle: 4, cockpitStyle: 0, weaponStyle: 0, engineStyle: 3, paneling: 1, outline: 0, size: 32, orientation: 0, shield: 1, seed: 169813 },
    { name: 'Nebula Strike Fighter',  archetype: 0,  palette: 2,  wingStyle: 2, cockpitStyle: 1, weaponStyle: 1, engineStyle: 0, paneling: 1, outline: 0, size: 48, orientation: 1, shield: 1, seed: 174923 },
    { name: 'Bloodhawk Gunship',      archetype: 1,  palette: 1,  wingStyle: 0, cockpitStyle: 1, weaponStyle: 3, engineStyle: 2, paneling: 3, outline: 0, size: 48, orientation: 1, shield: 0, seed: 185039 },
    { name: 'Jade Assault Mech',      archetype: 6,  palette: 3,  wingStyle: 0, cockpitStyle: 3, weaponStyle: 1, engineStyle: 0, paneling: 2, outline: 1, size: 64, orientation: 0, shield: 1, seed: 196147 },
    { name: 'Aurelia Patrol Frigate', archetype: 3,  palette: 4,  wingStyle: 1, cockpitStyle: 0, weaponStyle: 1, engineStyle: 0, paneling: 1, outline: 1, size: 32, orientation: 0, shield: 0, seed: 207259 },
    { name: 'Obsidian Battlecruiser', archetype: 2,  palette: 5,  wingStyle: 1, cockpitStyle: 1, weaponStyle: 2, engineStyle: 2, paneling: 2, outline: 0, size: 64, orientation: 1, shield: 0, seed: 218363 },
    { name: 'Sandstorm Raider',       archetype: 12, palette: 6,  wingStyle: 3, cockpitStyle: 1, weaponStyle: 2, engineStyle: 0, paneling: 3, outline: 0, size: 32, orientation: 0, shield: 0, seed: 229471 },
    { name: 'Frostbite Hover Tank',   archetype: 7,  palette: 8,  wingStyle: 0, cockpitStyle: 2, weaponStyle: 3, engineStyle: 2, paneling: 2, outline: 0, size: 48, orientation: 1, shield: 1, seed: 234589 },
    { name: 'Eclipse Stealth Wing',   archetype: 13, palette: 9,  wingStyle: 1, cockpitStyle: 3, weaponStyle: 0, engineStyle: 1, paneling: 1, outline: 1, size: 48, orientation: 0, shield: 1, seed: 245699 }
  ];

  // Deterministic 32-bit unsigned PRNG (Mulberry32)
  function createRng(seed) {
    let a = (seed >>> 0) || 1;
    return {
      nextU32() {
        a = (a + 0x6D2B79F5) >>> 0;
        let t = Math.imul(a ^ (a >>> 15), (1 | a) >>> 0) >>> 0;
        t = (t + Math.imul(t ^ (t >>> 7), (61 | t) >>> 0)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0);
      },
      range(min, max) {
        if (max <= min) return min;
        return min + (this.nextU32() % (max - min + 1));
      },
      chance(pct) {
        return (this.nextU32() % 100) < pct;
      }
    };
  }

  function hash2D(x, y, seed) {
    let h = ((seed >>> 0) ^ Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263)) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
    return (h ^ (h >>> 16)) >>> 0;
  }

  function clampInt(v, lo, hi) {
    v = v | 0;
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function normalizeParams(raw) {
    const p = raw || {};
    let sz = p.size | 0;
    if (sz !== 32 && sz !== 48 && sz !== 64) sz = 32;
    return {
      archetype: clampInt(p.archetype | 0, 0, ARCHETYPES.length - 1),
      palette: clampInt(p.palette | 0, 0, PALETTES.length - 1),
      wingStyle: clampInt(p.wingStyle | 0, 0, WING_STYLES.length - 1),
      cockpitStyle: clampInt(p.cockpitStyle | 0, 0, COCKPIT_STYLES.length - 1),
      weaponStyle: clampInt(p.weaponStyle | 0, 0, WEAPON_STYLES.length - 1),
      engineStyle: clampInt(p.engineStyle | 0, 0, ENGINE_STYLES.length - 1),
      paneling: clampInt(p.paneling | 0, 0, PANEL_STYLES.length - 1),
      outline: clampInt(p.outline | 0, 0, OUTLINE_MODES.length - 1),
      size: sz,
      orientation: clampInt(p.orientation | 0, 0, 1),
      shield: p.shield ? 1 : 0,
      seed: ((p.seed === undefined ? 104729 : (p.seed | 0)) & 0x7fffffff)
    };
  }

  function rgbParts(hex) {
    return [(hex >>> 16) & 255, (hex >>> 8) & 255, hex & 255];
  }

  function blendColor(c1, c2, t255) {
    const r1 = (c1 >>> 16) & 255, g1 = (c1 >>> 8) & 255, b1 = c1 & 255;
    const r2 = (c2 >>> 16) & 255, g2 = (c2 >>> 8) & 255, b2 = c2 & 255;
    const inv = 255 - t255;
    const r = ((r1 * inv + r2 * t255 + 127) / 255) | 0;
    const g = ((g1 * inv + g2 * t255 + 127) / 255) | 0;
    const b = ((b1 * inv + b2 * t255 + 127) / 255) | 0;
    return (r << 16) | (g << 8) | b;
  }

  function darkenColor(hex, pct) {
    const r = ((((hex >>> 16) & 255) * pct) / 100) | 0;
    const g = ((((hex >>> 8) & 255) * pct) / 100) | 0;
    const b = (((hex & 255) * pct) / 100) | 0;
    return (r << 16) | (g << 8) | b;
  }

  function lightenColor(hex, amt) {
    const r = clampInt(((hex >>> 16) & 255) + amt, 0, 255);
    const g = clampInt(((hex >>> 8) & 255) + amt, 0, 255);
    const b = clampInt((hex & 255) + amt, 0, 255);
    return (r << 16) | (g << 8) | b;
  }

  // Canonical coordinate scaler from 64-unit space [0..63] to [0..size-1]
  function sc(u, size) {
    return ((u * size) / 64) | 0;
  }

  function scLen(u, size) {
    const v = ((u * size + 32) / 64) | 0;
    return v < 1 ? 1 : v;
  }

  // Material IDs:
  // 0=Empty, 1=Hull, 2=Trim, 3=Frame, 4=Glass, 5=Weapon, 6=Accent,
  // 7=NozzleCore, 8=EnergyCore
  function createGrid(size) {
    const n = size * size;
    return {
      size,
      mat: new Uint8Array(n),
      h: new Uint8Array(n), // height 0..255 for bevel lighting
      weapons: [],          // [{x, y}] muzzle anchor points in Up space (left half; mirrored automatically if x != cx)
      nozzles: []           // [{x, y, w}] engine nozzle anchors in Up space
    };
  }

  function setPix(g, x, y, mat, height) {
    if (x < 0 || y < 0 || x >= g.size || y >= g.size) return;
    const idx = y * g.size + x;
    g.mat[idx] = mat;
    if (height > g.h[idx] || mat === 4 || mat === 5 || mat === 7 || mat === 8) {
      g.h[idx] = height;
    }
  }

  function setSym(g, x, y, mat, height) {
    setPix(g, x, y, mat, height);
    const mx = g.size - 1 - x;
    setPix(g, mx, y, mat, height);
  }

  function fillRectSym(g, x0, y0, x1, y1, mat, height) {
    if (x0 > x1) { const t = x0; x0 = x1; x1 = t; }
    if (y0 > y1) { const t = y0; y0 = y1; y1 = t; }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        setSym(g, x, y, mat, height);
      }
    }
  }

  function fillEllipseSym(g, cx, cy, rx, ry, mat, height) {
    if (rx < 1) rx = 1;
    if (ry < 1) ry = 1;
    const rx2 = rx * rx;
    const ry2 = ry * ry;
    const lim = rx2 * ry2;
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = dx * dx * ry2 + dy * dy * rx2;
        if (d <= lim) {
          const edgeBoost = ((lim - d) * 40 / lim) | 0;
          setSym(g, cx + dx, cy + dy, mat, clampInt(height + edgeBoost, 10, 250));
        }
      }
    }
  }

  function fillTrapezoidSym(g, yTop, yBot, wTop, wBot, mat, height, cxHalf) {
    if (yBot < yTop) return;
    const dy = yBot - yTop;
    for (let y = yTop; y <= yBot; y++) {
      const w = dy === 0 ? wTop : (wTop + ((((wBot - wTop) * (y - yTop)) / dy) | 0));
      const xStart = cxHalf - w;
      for (let x = xStart; x <= cxHalf; x++) {
        const distFromEdge = x - xStart;
        const bevel = clampInt(height + (distFromEdge * 6), 10, 240);
        setSym(g, x, y, mat, bevel);
      }
    }
  }

  // Polygon wing fill on left side (mirrored via setSym): top edge (x0,y0)->(x1,y1), bottom edge (x0,y2)->(x1,y3)
  function fillWingQuadSym(g, xInner, xOuter, yInTop, yInBot, yOutTop, yOutBot, mat, height) {
    if (xOuter > xInner) { const t = xOuter; xOuter = xInner; xInner = t; }
    const dx = xInner - xOuter;
    for (let x = xOuter; x <= xInner; x++) {
      const t = dx === 0 ? 0 : (xInner - x);
      const yt = dx === 0 ? yInTop : (yInTop + ((((yOutTop - yInTop) * t) / dx) | 0));
      const yb = dx === 0 ? yInBot : (yInBot + ((((yOutBot - yInBot) * t) / dx) | 0));
      const top = yt < yb ? yt : yb;
      const bot = yt < yb ? yb : yt;
      for (let y = top; y <= bot; y++) {
        const span = bot - top + 1;
        const midDist = Math.abs((y - top) * 2 - span);
        const bevel = clampInt(height + 24 - (((midDist * 20) / (span + 1)) | 0), 10, 240);
        setSym(g, x, y, mat, bevel);
      }
    }
  }

  function buildBaseHull(p) {
    const size = p.size;
    const g = createGrid(size);
    const rng = createRng((p.seed ^ Math.imul(p.archetype + 1, 2654435761) ^ Math.imul(p.wingStyle + 7, 1597334677)) >>> 0);
    const cx = (size >> 1) - 1; // left center column; mirrored with size-1-cx = size>>1
    const s = (u) => sc(u, size);
    const sl = (u) => scLen(u, size);

    // Seed-driven micro-variation (+/- 1..2 units in 64-space)
    const vLen = rng.range(-2, 2);
    const vWid = rng.range(-2, 2);
    const vWing = rng.range(-2, 3);
    const stripeType = rng.range(0, 2);

    // Hull bounding metrics in 64-space (set per archetype)
    let noseY = 8, tailY = 50, bodyW = 7, midY = 28, cockY = 22, wingY0 = 24, wingY1 = 42, wingSpan = 20;

    switch (p.archetype) {
      case 0: // Interceptor: sleek needle nose + aggressive swept wings
        noseY = 6 + vLen; tailY = 48; bodyW = 5 + (vWid > 0 ? 1 : 0); midY = 26; cockY = 20;
        wingY0 = 24; wingY1 = 44; wingSpan = 22 + vWing;
        fillTrapezoidSym(g, s(noseY), s(20), sl(1), sl(bodyW), 1, 130, cx);
        fillTrapezoidSym(g, s(20), s(tailY), sl(bodyW), sl(bodyW + 2), 1, 150, cx);
        fillRectSym(g, cx - sl(2), s(noseY + 3), cx, s(tailY - 2), 2, 175);
        break;

      case 1: // Heavy Bomber: wide twin-boom ordnance carrier
        noseY = 10 + vLen; tailY = 48; bodyW = 9 + (vWid > 0 ? 1 : 0); midY = 28; cockY = 20;
        wingY0 = 22; wingY1 = 44; wingSpan = 24 + vWing;
        fillTrapezoidSym(g, s(noseY), s(18), sl(4), sl(bodyW), 1, 140, cx);
        fillRectSym(g, cx - sl(bodyW), s(18), cx, s(tailY), 1, 150);
        // Twin ordnance bays
        fillRectSym(g, cx - sl(bodyW + 5), s(18), cx - sl(bodyW + 1), s(44), 3, 120);
        fillRectSym(g, cx - sl(bodyW + 4), s(20), cx - sl(bodyW + 2), s(42), 2, 145);
        break;

      case 2: // Battlecruiser: elongated capital warship with broadside sponsons
        noseY = 5; tailY = 52; bodyW = 8; midY = 30; cockY = 34;
        wingY0 = 26; wingY1 = 46; wingSpan = 19 + vWing;
        fillTrapezoidSym(g, s(noseY), s(16), sl(2), sl(7), 1, 140, cx);
        fillTrapezoidSym(g, s(16), s(38), sl(7), sl(10), 1, 160, cx);
        fillTrapezoidSym(g, s(38), s(tailY), sl(10), sl(8), 1, 150, cx);
        // Broadside armor sponsons
        fillRectSym(g, cx - sl(13), s(24), cx - sl(8), s(40), 2, 165);
        fillRectSym(g, cx - sl(4), s(10), cx, s(48), 2, 180);
        break;

      case 3: // Frigate: balanced escort hull with forward twin pincers
        noseY = 8; tailY = 49; bodyW = 7; midY = 28; cockY = 24;
        wingY0 = 26; wingY1 = 43; wingSpan = 19 + vWing;
        // Forward pincer prongs
        fillRectSym(g, cx - sl(7), s(noseY), cx - sl(4), s(22), 2, 155);
        fillTrapezoidSym(g, s(16), s(32), sl(6), sl(9), 1, 145, cx);
        fillTrapezoidSym(g, s(32), s(tailY), sl(9), sl(6), 1, 150, cx);
        break;

      case 4: // Dreadnought: massive heavy fortress hull
        noseY = 6; tailY = 52; bodyW = 13; midY = 30; cockY = 36;
        wingY0 = 22; wingY1 = 48; wingSpan = 24;
        fillTrapezoidSym(g, s(noseY), s(18), sl(6), sl(13), 1, 155, cx);
        fillRectSym(g, cx - sl(14), s(18), cx, s(46), 1, 165);
        fillTrapezoidSym(g, s(46), s(tailY), sl(14), sl(10), 3, 130, cx);
        // Heavy deck armor plates
        fillRectSym(g, cx - sl(11), s(20), cx - sl(6), s(42), 2, 185);
        fillRectSym(g, cx - sl(4), s(12), cx, s(44), 2, 195);
        break;

      case 5: // Recon Drone: compact circular/hexagonal scout with central eye
        noseY = 14; tailY = 46; bodyW = 12; midY = 30; cockY = 30;
        wingY0 = 26; wingY1 = 36; wingSpan = 20 + vWing;
        fillEllipseSym(g, cx, s(30), sl(13 + (vWid > 0 ? 1 : 0)), sl(13), 1, 145);
        fillEllipseSym(g, cx, s(30), sl(9), sl(9), 2, 175);
        // Twin sensor antennae
        fillRectSym(g, cx - sl(7), s(10), cx - sl(6), s(18), 3, 120);
        break;

      case 6: // Assault Mech: top-down mecha shoulders, head, twin arm cannons, backpack
        noseY = 14; tailY = 46; bodyW = 9; midY = 28; cockY = 22;
        wingY0 = 22; wingY1 = 38; wingSpan = 22;
        // Torso & armored chest
        fillRectSym(g, cx - sl(9), s(20), cx, s(38), 1, 155);
        // Heavy shoulder pauldrons
        fillRectSym(g, cx - sl(19), s(18), cx - sl(10), s(34), 2, 175);
        fillRectSym(g, cx - sl(17), s(20), cx - sl(12), s(32), 1, 190);
        // Forearm weapon pods extending forward
        fillRectSym(g, cx - sl(18), s(10), cx - sl(14), s(22), 5, 160);
        // Head crest
        fillEllipseSym(g, cx, s(23), sl(5), sl(5), 2, 200);
        // Rear thruster backpack
        fillRectSym(g, cx - sl(8), s(38), cx - sl(2), s(47), 3, 130);
        g.weapons.push({ x: cx - sl(16), y: s(9) });
        break;

      case 7: // Hover Tank: armored chassis, hover pods, rotating turret
        noseY = 12; tailY = 48; bodyW = 12; midY = 30; cockY = 30;
        wingY0 = 18; wingY1 = 44; wingSpan = 18;
        // Armored hover treads/skirts
        fillRectSym(g, cx - sl(16), s(14), cx - sl(10), s(46), 3, 130);
        fillRectSym(g, cx - sl(15), s(16), cx - sl(11), s(44), 2, 155);
        // Main hull chassis
        fillTrapezoidSym(g, s(12), s(20), sl(8), sl(11), 1, 150, cx);
        fillRectSym(g, cx - sl(11), s(20), cx, s(46), 1, 160);
        // Central turret & long main cannon barrel
        fillEllipseSym(g, cx, s(31), sl(7), sl(7), 2, 190);
        fillRectSym(g, cx - sl(2), s(6), cx, s(28), 5, 185);
        g.weapons.push({ x: cx, y: s(5) });
        break;

      case 8: // Cyber Racer: ultra-narrow needle nose, forward canards, twin diffusers
        noseY = 5; tailY = 50; bodyW = 4; midY = 30; cockY = 26;
        wingY0 = 32; wingY1 = 48; wingSpan = 21 + vWing;
        fillTrapezoidSym(g, s(noseY), s(26), sl(1), sl(5), 1, 150, cx);
        fillTrapezoidSym(g, s(26), s(tailY), sl(5), sl(6), 1, 165, cx);
        // Forward racing canards
        fillWingQuadSym(g, cx - sl(3), cx - sl(13), s(12), s(18), s(16), s(20), 2, 160);
        fillRectSym(g, cx - sl(1), s(8), cx, s(48), 6, 185);
        break;

      case 9: // Dropship: bulky troop bay + quad VTOL nacelles
        noseY = 10; tailY = 48; bodyW = 10; midY = 28; cockY = 18;
        wingY0 = 22; wingY1 = 40; wingSpan = 23;
        fillTrapezoidSym(g, s(noseY), s(18), sl(5), sl(10), 1, 150, cx);
        fillRectSym(g, cx - sl(10), s(18), cx, s(46), 1, 160);
        // Quad VTOL side nacelles
        fillRectSym(g, cx - sl(22), s(18), cx - sl(16), s(28), 3, 145);
        fillRectSym(g, cx - sl(22), s(34), cx - sl(16), s(44), 3, 145);
        fillRectSym(g, cx - sl(16), s(22), cx - sl(10), s(26), 2, 150);
        fillRectSym(g, cx - sl(16), s(36), cx - sl(10), s(40), 2, 150);
        break;

      case 10: // Mining Barge: industrial dual-prong ore claws + cargo pods
        noseY = 8; tailY = 50; bodyW = 10; midY = 32; cockY = 34;
        wingY0 = 26; wingY1 = 44; wingSpan = 20;
        // Heavy mining claws
        fillRectSym(g, cx - sl(12), s(8), cx - sl(8), s(24), 5, 150);
        fillRectSym(g, cx - sl(10), s(8), cx - sl(6), s(12), 2, 170);
        // Cargo containers
        fillRectSym(g, cx - sl(15), s(24), cx - sl(10), s(44), 6, 155);
        fillRectSym(g, cx - sl(10), s(20), cx, s(48), 1, 155);
        fillRectSym(g, cx - sl(5), s(22), cx, s(44), 3, 130);
        break;

      case 11: // Bio-Alien Vessel: organic crescent carapace + mandibles
        noseY = 10; tailY = 46; bodyW = 11; midY = 28; cockY = 26;
        wingY0 = 20; wingY1 = 44; wingSpan = 24;
        fillEllipseSym(g, cx, s(28), sl(11), sl(15), 1, 155);
        // Curved organic mandibles
        fillWingQuadSym(g, cx - sl(6), cx - sl(14), s(14), s(22), s(8), s(18), 2, 175);
        // Crescent bio-wings
        fillWingQuadSym(g, cx - sl(9), cx - sl(23), s(22), s(36), s(32), s(46), 1, 145);
        // Glowing bio-nodes along carapace
        setSym(g, cx - sl(7), s(28), 8, 220);
        setSym(g, cx - sl(14), s(34), 8, 220);
        break;

      case 12: // Pirate Raider: jagged forward ram-wings + twin oversized engines
        noseY = 7; tailY = 48; bodyW = 6; midY = 28; cockY = 24;
        wingY0 = 20; wingY1 = 42; wingSpan = 23 + vWing;
        fillTrapezoidSym(g, s(noseY), s(26), sl(2), sl(7), 1, 145, cx);
        fillTrapezoidSym(g, s(26), s(tailY), sl(7), sl(5), 1, 150, cx);
        // Forward serrated ram blades
        fillWingQuadSym(g, cx - sl(6), cx - sl(18), s(20), s(34), s(10), s(26), 2, 165);
        // Oversized rear thruster pods
        fillRectSym(g, cx - sl(14), s(34), cx - sl(9), s(49), 3, 140);
        break;

      case 13: // Stealth Dart: sharp angular delta flying-wing
        noseY = 7; tailY = 45; bodyW = 6; midY = 30; cockY = 24;
        wingY0 = 16; wingY1 = 44; wingSpan = 25;
        fillTrapezoidSym(g, s(noseY), s(42), sl(1), sl(24), 1, 145, cx);
        // Cutout rear stealth notch
        for (let y = s(38); y <= s(46); y++) {
          const notchW = sl(6) + ((((y - s(38)) * sl(8)) / (sl(8) + 1)) | 0);
          for (let x = cx - notchW; x <= cx; x++) {
            if (y > s(40) && x < cx - sl(3)) {
              setSym(g, x, y, 0, 0);
            }
          }
        }
        fillTrapezoidSym(g, s(12), s(38), sl(1), sl(6), 2, 175, cx);
        break;

      case 14: // Fleet Carrier: flat-top flight deck with runway markings
        noseY = 6; tailY = 52; bodyW = 13; midY = 30; cockY = 28;
        wingY0 = 24; wingY1 = 46; wingSpan = 20;
        fillRectSym(g, cx - sl(13), s(10), cx, s(50), 1, 155);
        fillTrapezoidSym(g, s(6), s(12), sl(9), sl(13), 2, 165, cx);
        // Flight deck runway strip down center
        fillRectSym(g, cx - sl(5), s(10), cx, s(48), 3, 130);
        for (let ry = 14; ry <= 44; ry += 6) {
          fillRectSym(g, cx - sl(1), s(ry), cx, s(ry + 2), 6, 190);
        }
        break;

      case 15: // Escape Pod: compact capsule with retro-thruster ring
        noseY = 14; tailY = 46; bodyW = 9; midY = 30; cockY = 24;
        wingY0 = 32; wingY1 = 42; wingSpan = 14;
        fillEllipseSym(g, cx, s(30), sl(10), sl(14), 1, 165);
        fillRectSym(g, cx - sl(11), s(32), cx - sl(8), s(42), 2, 155);
        fillRectSym(g, cx - sl(5), s(42), cx, s(46), 3, 130);
        break;
    }

    // Modular Wing / Fin Geometry (skips full override on Hover Tank/Escape Pod/Stealth Dart/Mech, adds tailored fins)
    const span = clampInt(wingSpan, 12, 27);
    const xIn = cx - sl(bodyW > 3 ? bodyW - 2 : 2);
    const xOut = cx - sl(span);
    if (p.archetype !== 13 && p.archetype !== 15 && p.archetype !== 6 && p.archetype !== 7) {
      switch (p.wingStyle) {
        case 0: // Standard swept wings
          fillWingQuadSym(g, xIn, xOut, s(wingY0), s(wingY1), s(wingY0 + 8), s(wingY1 + 2), 1, 135);
          fillWingQuadSym(g, xIn, xOut + sl(2), s(wingY0 + 2), s(wingY0 + 6), s(wingY0 + 9), s(wingY0 + 11), 2, 160);
          break;
        case 1: // Swept Delta
          fillWingQuadSym(g, xIn, xOut - sl(1), s(wingY0 - 2), s(wingY1 + 2), s(wingY1 - 4), s(wingY1 + 4), 1, 140);
          fillRectSym(g, xOut - sl(1), s(wingY1 - 6), xOut + sl(1), s(wingY1 + 4), 6, 175);
          break;
        case 2: // Forward Canard / Forward-Swept
          fillWingQuadSym(g, xIn, xOut, s(wingY0 + 4), s(wingY1), s(wingY0 - 6), s(wingY0 + 6), 1, 140);
          fillWingQuadSym(g, xIn, xOut + sl(2), s(wingY0 + 6), s(wingY0 + 10), s(wingY0 - 3), s(wingY0 + 2), 2, 165);
          break;
        case 3: // Twin Boom pods
          fillWingQuadSym(g, xIn, xOut + sl(3), s(wingY0 + 2), s(wingY1 - 2), s(wingY0 + 4), s(wingY1 - 4), 1, 135);
          fillRectSym(g, xOut, s(wingY0 - 4), xOut + sl(4), s(wingY1 + 4), 2, 160);
          break;
        case 4: // Compact Stub winglets
          fillWingQuadSym(g, xIn, cx - sl(clampInt(bodyW + 7, 10, 18)), s(wingY0 + 2), s(wingY1 - 2), s(wingY0 + 6), s(wingY1), 2, 150);
          break;
      }
      // Wingtip nav lights (emissive!)
      const tipX = p.wingStyle === 4 ? (cx - sl(clampInt(bodyW + 7, 10, 18))) : xOut;
      const tipY = p.wingStyle === 2 ? s(wingY0 - 4) : s(wingY1 - 2);
      if (tipX >= 2 && tipY >= 2 && tipY < size - 2) {
        setSym(g, tipX, tipY, 8, 220);
      }
    } else if (p.wingStyle !== 4) {
      // Subtle winglet fins for Mech/Tank/Pod/Stealth
      const finOut = cx - sl(clampInt(bodyW + 5 + (p.wingStyle === 1 ? 3 : 0), 12, 26));
      fillWingQuadSym(g, cx - sl(bodyW - 1), finOut, s(wingY0), s(wingY1), s(wingY0 + 4), s(wingY1 + 2), 2, 145);
    }

    // Faction Accent Stripes
    if (stripeType === 0) {
      fillRectSym(g, cx - sl(3), s(noseY + 6), cx - sl(2), s(tailY - 6), 6, 175);
    } else if (stripeType === 1) {
      fillRectSym(g, cx - sl(bodyW), s(midY), cx - sl(bodyW - 2), s(midY + 4), 6, 175);
    } else {
      fillRectSym(g, cx - sl(2), s(noseY + 4), cx, s(noseY + 8), 6, 185);
    }

    // Modular Cockpit / Bridge Canopy
    const cy = s(cockY);
    switch (p.cockpitStyle) {
      case 0: // Bubble Canopy
        fillEllipseSym(g, cx, cy, sl(3), sl(5), 4, 220);
        break;
      case 1: // Angular Visor
        fillTrapezoidSym(g, cy - sl(4), cy + sl(2), sl(1), sl(4), 4, 220, cx);
        fillRectSym(g, cx - sl(4), cy + sl(2), cx, cy + sl(3), 3, 160);
        break;
      case 2: // Command Bridge
        fillRectSym(g, cx - sl(5), cy - sl(2), cx, cy + sl(3), 3, 175);
        fillRectSym(g, cx - sl(4), cy - sl(1), cx, cy + sl(1), 4, 225);
        break;
      case 3: // Glowing Sensor Core
        fillEllipseSym(g, cx, cy, sl(4), sl(4), 3, 170);
        fillEllipseSym(g, cx, cy, sl(2), sl(2), 8, 240);
        break;
    }

    // Modular Weapon Pods / Turrets
    const wBaseX = cx - sl(clampInt(bodyW + 3, 6, 20));
    const wBaseY = s(clampInt(wingY0 + 2, 12, 34));
    switch (p.weaponStyle) {
      case 0: // Light Blasters
        fillRectSym(g, wBaseX, wBaseY - sl(5), wBaseX + sl(1), wBaseY + sl(2), 5, 170);
        g.weapons.push({ x: wBaseX, y: wBaseY - sl(6) });
        break;
      case 1: // Wing Cannons
        fillRectSym(g, wBaseX - sl(3), wBaseY - sl(6), wBaseX - sl(1), wBaseY + sl(3), 5, 175);
        setSym(g, wBaseX - sl(2), wBaseY - sl(3), 8, 220);
        g.weapons.push({ x: wBaseX - sl(2), y: wBaseY - sl(7) });
        break;
      case 2: // Heavy Railguns
        fillRectSym(g, wBaseX - sl(2), wBaseY - sl(9), wBaseX + sl(1), wBaseY + sl(4), 5, 185);
        fillRectSym(g, wBaseX - sl(1), wBaseY - sl(7), wBaseX, wBaseY - sl(1), 8, 230);
        g.weapons.push({ x: wBaseX - sl(1), y: wBaseY - sl(10) });
        break;
      case 3: // Missile Pods
        fillRectSym(g, wBaseX - sl(4), wBaseY - sl(3), wBaseX, wBaseY + sl(5), 3, 160);
        setSym(g, wBaseX - sl(3), wBaseY - sl(2), 6, 200);
        setSym(g, wBaseX - sl(1), wBaseY - sl(2), 6, 200);
        g.weapons.push({ x: wBaseX - sl(2), y: wBaseY - sl(5) });
        break;
    }

    // Modular Engine Nozzles
    const ny = s(tailY);
    const addNozzle = (nx, nw) => {
      fillRectSym(g, nx - nw, ny - sl(2), nx + nw, ny + sl(1), 3, 120);
      fillRectSym(g, nx - (nw > 1 ? nw - 1 : 0), ny, nx + (nw > 1 ? nw - 1 : 0), ny + sl(1), 7, 230);
      g.nozzles.push({ x: nx, y: ny + sl(1), w: nw });
    };

    switch (p.engineStyle) {
      case 0: // Twin Thrusters
        addNozzle(cx - sl(4), sl(2));
        break;
      case 1: // Single Main
        fillRectSym(g, cx - sl(3), ny - sl(2), cx, ny + sl(1), 3, 125);
        fillRectSym(g, cx - sl(2), ny, cx, ny + sl(1), 7, 235);
        g.nozzles.push({ x: cx, y: ny + sl(1), w: sl(2), center: true });
        break;
      case 2: // Quad Afterburner
        addNozzle(cx - sl(3), sl(1));
        addNozzle(cx - sl(9), sl(2));
        break;
      case 3: // Ion Ring
        fillRectSym(g, cx - sl(6), ny - sl(1), cx, ny + sl(1), 3, 130);
        fillRectSym(g, cx - sl(5), ny, cx, ny + sl(1), 7, 235);
        g.nozzles.push({ x: cx - sl(3), y: ny + sl(1), w: sl(2) });
        break;
    }

    return g;
  }

  function renderFrame(p, baseGrid, frameIdx) {
    const size = p.size;
    const n = size * size;
    const pal = PALETTES[p.palette];
    // Palette indices:
    // 1:hullHi, 2:hullMid, 3:hullLo, 4:trimHi, 5:trimLo, 6:frameHi, 7:frameLo,
    // 8:glassHi, 9:glassMid, 10:accent, 11:emitCore, 12:emitMid, 13:emitOut, 14:shieldCol, 15:outlineTint
    const hullHi = pal[1], hullMid = pal[2], hullLo = pal[3];
    const trimHi = pal[4], trimLo = pal[5];
    const frameHi = pal[6], frameLo = pal[7];
    const glassHi = pal[8], glassMid = pal[9];
    const accent = pal[10];
    const emitCore = pal[11], emitMid = pal[12], emitOut = pal[13];
    const shieldCol = pal[14], outlineTint = pal[15];

    const baseRgba = new Uint8Array(n * 4);
    const emitRgba = new Uint8Array(n * 4);

    const putBase = (x, y, hex, a) => {
      if (x < 0 || y < 0 || x >= size || y >= size) return;
      const i = (y * size + x) * 4;
      if (a >= 255 || baseRgba[i + 3] === 0) {
        baseRgba[i] = (hex >>> 16) & 255;
        baseRgba[i + 1] = (hex >>> 8) & 255;
        baseRgba[i + 2] = hex & 255;
        baseRgba[i + 3] = a;
      } else {
        const inv = 255 - a;
        baseRgba[i] = ((baseRgba[i] * inv + ((hex >>> 16) & 255) * a + 127) / 255) | 0;
        baseRgba[i + 1] = ((baseRgba[i + 1] * inv + ((hex >>> 8) & 255) * a + 127) / 255) | 0;
        baseRgba[i + 2] = ((baseRgba[i + 2] * inv + (hex & 255) * a + 127) / 255) | 0;
        baseRgba[i + 3] = clampInt(baseRgba[i + 3] + a, 0, 255);
      }
    };

    const putEmit = (x, y, hex, a) => {
      if (x < 0 || y < 0 || x >= size || y >= size) return;
      const i = (y * size + x) * 4;
      if (a >= 255 || emitRgba[i + 3] === 0) {
        emitRgba[i] = (hex >>> 16) & 255;
        emitRgba[i + 1] = (hex >>> 8) & 255;
        emitRgba[i + 2] = hex & 255;
        emitRgba[i + 3] = a;
      } else {
        const inv = 255 - a;
        emitRgba[i] = ((emitRgba[i] * inv + ((hex >>> 16) & 255) * a + 127) / 255) | 0;
        emitRgba[i + 1] = ((emitRgba[i + 1] * inv + ((hex >>> 8) & 255) * a + 127) / 255) | 0;
        emitRgba[i + 2] = ((emitRgba[i + 2] * inv + (hex & 255) * a + 127) / 255) | 0;
        emitRgba[i + 3] = clampInt(emitRgba[i + 3] + a, 0, 255);
      }
    };

    // 1. Shade solid hull pixels with directional bevel lighting + paneling/weathering
    const panelStep = size === 32 ? 5 : (size === 48 ? 7 : 9);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const idx = y * size + x;
        const m = baseGrid.mat[idx];
        if (m === 0) continue;

        const hC = baseGrid.h[idx];
        const hL = x > 0 ? baseGrid.h[idx - 1] : 0;
        const hU = y > 0 ? baseGrid.h[idx - size] : 0;
        const hR = x + 1 < size ? baseGrid.h[idx + 1] : 0;
        const hD = y + 1 < size ? baseGrid.h[idx + size] : 0;
        // Directional top-left light delta
        let shade = (hC - hL) + (hC - hU) - ((hC - hR) >> 1) - ((hC - hD) >> 1);
        // Subtle hull crown highlight
        if (hC >= 180) shade += 22;
        if (hC <= 125) shade -= 20;

        // Armor Paneling & Weathering
        let seam = false;
        let scratch = false;
        if (p.paneling >= 1 && (m === 1 || m === 2)) {
          if ((y % panelStep === 0 && x > 2 && x < size - 3) || (p.paneling >= 2 && (x % (panelStep + 1) === 0) && (y % 2 === 0))) {
            seam = true;
          }
        }
        if (p.paneling >= 2 && (m === 1 || m === 2)) {
          if ((x % panelStep === 2) && (y % panelStep === 2)) {
            shade -= 35; // rivet dimple
          }
        }
        if (p.paneling === 3 && (m === 1 || m === 2)) {
          const hv = hash2D(x, y, p.seed ^ 0x51a7);
          if ((hv & 31) === 0) scratch = true;
          else if ((hv & 31) === 1) shade -= 30;
        }

        let col = hullMid;
        if (m === 1) {
          col = shade > 18 ? hullHi : (shade < -18 ? hullLo : hullMid);
          if (seam) col = darkenColor(col, 72);
          if (scratch) col = lightenColor(col, 32);
        } else if (m === 2) {
          col = shade >= 0 ? trimHi : trimLo;
          if (seam) col = darkenColor(col, 78);
          if (scratch) col = lightenColor(col, 24);
        } else if (m === 3) {
          col = shade >= 10 ? frameHi : frameLo;
        } else if (m === 4) {
          // Cockpit glass: diagonal specular highlight + inner glow
          const diag = ((x + y) & 3) === 0 && shade >= -10;
          col = diag ? glassHi : glassMid;
          if (frameIdx === 3) col = blendColor(col, emitCore, 70);
          putEmit(x, y, diag ? emitCore : glassMid, diag ? 230 : 165);
        } else if (m === 5) {
          col = shade >= 0 ? blendColor(frameHi, trimHi, 110) : frameLo;
        } else if (m === 6) {
          col = shade < -18 ? darkenColor(accent, 75) : accent;
        } else if (m === 7) {
          col = (frameIdx === 1 || frameIdx === 3) ? emitCore : emitMid;
          putEmit(x, y, col, 255);
        } else if (m === 8) {
          col = (frameIdx === 3) ? emitCore : emitMid;
          putEmit(x, y, col, 255);
        }

        putBase(x, y, col, 255);
      }
    }

    // 2. Clean pixel-art Outline around solid hull (NOT around translucent FX)
    if (p.outline !== 2) {
      const outCol = p.outline === 0 ? 0x090b10 : outlineTint;
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const idx = y * size + x;
          if (baseGrid.mat[idx] !== 0) continue;
          const adj =
            (x > 0 && baseGrid.mat[idx - 1] !== 0) ||
            (x + 1 < size && baseGrid.mat[idx + 1] !== 0) ||
            (y > 0 && baseGrid.mat[idx - size] !== 0) ||
            (y + 1 < size && baseGrid.mat[idx + size] !== 0);
          if (adj) {
            putBase(x, y, outCol, 255);
          }
        }
      }
    }

    // 3. Animated Thruster Exhaust Plumes (4 deterministic frames)
    const plumeLenBase = scLen(frameIdx === 1 ? 11 : (frameIdx === 3 ? 8 : (frameIdx === 2 ? 6 : 7)), size);
    const drawPlume = (nx, ny, nw) => {
      for (let dy = 1; dy <= plumeLenBase; dy++) {
        const py = ny + dy;
        if (py >= size) break;
        const shrink = ((dy * (nw + 1)) / (plumeLenBase + 1)) | 0;
        const halfW = nw - shrink + (frameIdx === 1 && dy <= 2 ? 1 : 0);
        const flicker = ((hash2D(nx, dy, p.seed + frameIdx * 97) & 3) === 0 && dy > plumeLenBase - 2) ? 1 : 0;
        const hw = halfW - flicker;
        if (hw < 0) continue;
        for (let dx = -hw; dx <= hw; dx++) {
          const px = nx + dx;
          const isCore = (Math.abs(dx) <= (hw >> 1)) && (dy <= ((plumeLenBase * 2) / 3 | 0));
          const isMid = dy <= ((plumeLenBase * 4) / 5 | 0);
          const col = isCore ? emitCore : (isMid ? emitMid : emitOut);
          const alpha = isCore ? 255 : (isMid ? 235 : 185);
          putBase(px, py, col, alpha);
          putEmit(px, py, col, alpha);
        }
      }
    };

    for (let i = 0; i < baseGrid.nozzles.length; i++) {
      const nz = baseGrid.nozzles[i];
      drawPlume(nz.x, nz.y, nz.w);
      const mx = size - 1 - nz.x;
      if (mx !== nz.x) drawPlume(mx, nz.y, nz.w);
    }

    // 4. Frame 2: Weapon Muzzle Flash bursts
    if (frameIdx === 2) {
      const fRad = scLen(3, size);
      const drawFlash = (wx, wy) => {
        for (let dy = -fRad; dy <= fRad; dy++) {
          for (let dx = -fRad; dx <= fRad; dx++) {
            const man = Math.abs(dx) + Math.abs(dy);
            if (man <= fRad || (dx === 0 && dy >= -fRad - 2 && dy <= 0)) {
              const col = man <= 1 ? emitCore : (man <= fRad - 1 ? emitMid : emitOut);
              const a = man <= 1 ? 255 : 210;
              putBase(wx + dx, wy + dy, col, a);
              putEmit(wx + dx, wy + dy, col, a);
            }
          }
        }
      };
      for (let i = 0; i < baseGrid.weapons.length; i++) {
        const wp = baseGrid.weapons[i];
        drawFlash(wp.x, wp.y);
        const mx = size - 1 - wp.x;
        if (mx !== wp.x) drawFlash(mx, wp.y);
      }
    }

    // 5. Optional Shield Ring (and Frame 3 Shimmer Pulse)
    if (p.shield) {
      const cxF = size >> 1;
      const cyF = size >> 1;
      const rad = (size >> 1) - 1;
      const rIn = (rad - 1) * (rad - 1);
      const rOut = rad * rad;
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const dx = x - cxF;
          const dy = y - cyF;
          const d2 = dx * dx + dy * dy;
          if (d2 >= rIn && d2 <= rOut) {
            const wave = ((x + y + frameIdx * 3) & 7);
            const bright = (frameIdx === 3 && wave <= 3) || (frameIdx !== 3 && wave === 0);
            const col = bright ? emitCore : shieldCol;
            const a = frameIdx === 3 ? (bright ? 225 : 145) : (bright ? 175 : 95);
            putBase(x, y, col, a);
            putEmit(x, y, col, a);
          }
        }
      }
    } else if (frameIdx === 3) {
      // Subtle reactor energy pulse halo around emissive nodes on Frame 3 so Frame 3 always animates
      for (let y = 1; y < size - 1; y++) {
        for (let x = 1; x < size - 1; x++) {
          const m = baseGrid.mat[y * size + x];
          if (m === 8) {
            putBase(x - 1, y, emitMid, 120); putEmit(x - 1, y, emitMid, 140);
            putBase(x + 1, y, emitMid, 120); putEmit(x + 1, y, emitMid, 140);
            putBase(x, y - 1, emitMid, 120); putEmit(x, y - 1, emitMid, 140);
            putBase(x, y + 1, emitMid, 120); putEmit(x, y + 1, emitMid, 140);
          }
        }
      }
    }

    // 6. Orientation rotation: Right (1) rotates 90 deg clockwise: (x, y) -> (size - 1 - y, x)
    if (p.orientation === 1) {
      const rotBase = new Uint8Array(n * 4);
      const rotEmit = new Uint8Array(n * 4);
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const nx = size - 1 - y;
          const ny = x;
          const si = (y * size + x) * 4;
          const di = (ny * size + nx) * 4;
          rotBase[di] = baseRgba[si]; rotBase[di + 1] = baseRgba[si + 1];
          rotBase[di + 2] = baseRgba[si + 2]; rotBase[di + 3] = baseRgba[si + 3];
          rotEmit[di] = emitRgba[si]; rotEmit[di + 1] = emitRgba[si + 1];
          rotEmit[di + 2] = emitRgba[si + 2]; rotEmit[di + 3] = emitRgba[si + 3];
        }
      }
      return { width: size, height: size, base: rotBase, emission: rotEmit };
    }

    return { width: size, height: size, base: baseRgba, emission: emitRgba };
  }

  function generateStrip(rawParams) {
    const p = normalizeParams(rawParams);
    const baseGrid = buildBaseHull(p);
    const size = p.size;
    const stripW = size * 4;
    const stripH = size;
    const baseStrip = new Uint8Array(stripW * stripH * 4);
    const emitStrip = new Uint8Array(stripW * stripH * 4);
    const frames = [];

    for (let f = 0; f < 4; f++) {
      const fr = renderFrame(p, baseGrid, f);
      frames.push(fr);
      const ox = f * size;
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const si = (y * size + x) * 4;
          const di = (y * stripW + (ox + x)) * 4;
          baseStrip[di] = fr.base[si]; baseStrip[di + 1] = fr.base[si + 1];
          baseStrip[di + 2] = fr.base[si + 2]; baseStrip[di + 3] = fr.base[si + 3];
          emitStrip[di] = fr.emission[si]; emitStrip[di + 1] = fr.emission[si + 1];
          emitStrip[di + 2] = fr.emission[si + 2]; emitStrip[di + 3] = fr.emission[si + 3];
        }
      }
    }

    return {
      params: p,
      width: stripW,
      height: stripH,
      cellSize: size,
      base: baseStrip,
      emission: emitStrip,
      frames
    };
  }

  function generateRoster(rawParams, count) {
    const p = normalizeParams(rawParams);
    const cols = count === 16 ? 4 : (count === 9 ? 3 : 2);
    const total = cols * cols;
    const size = p.size;
    const atlasW = cols * size;
    const atlasH = cols * size;
    const baseAtlas = new Uint8Array(atlasW * atlasH * 4);
    const emitAtlas = new Uint8Array(atlasW * atlasH * 4);

    for (let i = 0; i < total; i++) {
      const subSeed = ((p.seed + Math.imul(i, 7919) + Math.imul(i + 1, 104729)) & 0x7fffffff);
      const vp = i === 0 ? p : normalizeParams({
        archetype: (p.archetype + (i % 4 === 0 ? 0 : i)) % ARCHETYPES.length,
        palette: p.palette,
        wingStyle: (p.wingStyle + i) % WING_STYLES.length,
        cockpitStyle: (p.cockpitStyle + (i >> 1)) % COCKPIT_STYLES.length,
        weaponStyle: (p.weaponStyle + i) % WEAPON_STYLES.length,
        engineStyle: (p.engineStyle + (i >> 2)) % ENGINE_STYLES.length,
        paneling: p.paneling,
        outline: p.outline,
        size: p.size,
        orientation: p.orientation,
        shield: p.shield,
        seed: subSeed
      });
      const g = buildBaseHull(vp);
      const fr = renderFrame(vp, g, 0);
      const cx = (i % cols) * size;
      const cy = ((i / cols) | 0) * size;
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const si = (y * size + x) * 4;
          const di = ((cy + y) * atlasW + (cx + x)) * 4;
          baseAtlas[di] = fr.base[si]; baseAtlas[di + 1] = fr.base[si + 1];
          baseAtlas[di + 2] = fr.base[si + 2]; baseAtlas[di + 3] = fr.base[si + 3];
          emitAtlas[di] = fr.emission[si]; emitAtlas[di + 1] = fr.emission[si + 1];
          emitAtlas[di + 2] = fr.emission[si + 2]; emitAtlas[di + 3] = fr.emission[si + 3];
        }
      }
    }

    return { width: atlasW, height: atlasH, cols, count: total, cellSize: size, base: baseAtlas, emission: emitAtlas };
  }

  function buildAtlasJson(rawParams, baseName) {
    const p = normalizeParams(rawParams);
    const sz = p.size;
    const prefix = baseName || 'hullloom_ship';
    const frames = {};
    for (let f = 0; f < 4; f++) {
      const name = prefix + '_' + FRAME_NAMES[f];
      frames[name] = {
        frame: { x: f * sz, y: 0, w: sz, h: sz },
        pivot: { x: 0.5, y: 0.5 }
      };
    }
    return {
      meta: {
        app: 'HullLoom',
        version: VERSION,
        size: { w: sz * 4, h: sz },
        cellSize: sz,
        frameCount: 4,
        orientation: ORIENTATIONS[p.orientation]
      },
      frames
    };
  }

  function buildPresetJson(rawParams, name) {
    const p = normalizeParams(rawParams);
    return {
      format: 'hullloom-preset',
      version: VERSION,
      name: name || ARCHETYPES[p.archetype],
      params: p
    };
  }

  const API = {
    VERSION,
    ARCHETYPES,
    WING_STYLES,
    COCKPIT_STYLES,
    WEAPON_STYLES,
    ENGINE_STYLES,
    PANEL_STYLES,
    OUTLINE_MODES,
    ORIENTATIONS,
    FRAME_NAMES,
    VALID_SIZES,
    PALETTES,
    PRESETS,
    normalizeParams,
    generateStrip,
    generateRoster,
    buildAtlasJson,
    buildPresetJson
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = API;
  } else {
    root.HullLoomEngine = API;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
