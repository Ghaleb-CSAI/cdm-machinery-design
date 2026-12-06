/* CDM — Machinery Design · moteur d'exercices (données générées, choix, figures) */
var CDM = (function () {
  const D2R = Math.PI / 180;
  const sin = a => Math.sin(a * D2R), cos = a => Math.cos(a * D2R), tan = a => Math.tan(a * D2R);
  const atan = x => Math.atan(x) / D2R, asin = x => Math.asin(x) / D2R, acos = x => Math.acos(x) / D2R;
  const PI = Math.PI;

  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) {
    let a = seed >>> 0;
    const f = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const R = {
      f, int: (lo, hi) => lo + Math.floor(f() * (hi - lo + 1)),
      pick: arr => arr[Math.floor(f() * arr.length)],
      r: (lo, hi, st) => { const n = Math.round((hi - lo) / st); return +(lo + st * Math.floor(f() * (n + 1))).toFixed(6); },
      shuffle: arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
      bool: () => f() < 0.5
    };
    return R;
  }

  // nombres : 3 chiffres significatifs, point décimal, espace fine pour les milliers
  function fmt(v, sig) {
    if (typeof v === 'string') return v;
    if (v === undefined || v === null || !isFinite(v)) return '—';
    sig = sig || 3;
    if (v === 0) return '0';
    const a = Math.abs(v);
    let d = a >= 1000 ? 0 : Math.max(0, sig - 1 - Math.floor(Math.log10(a)));
    d = Math.min(d, 7);
    let s = v.toFixed(d);
    if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
    if (s === '-0') s = '0';
    const p = s.split('.');
    const neg = p[0][0] === '-'; let i = neg ? p[0].slice(1) : p[0];
    i = i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return (neg ? '−' : '') + i + (p[1] ? '.' + p[1] : '');
  }
  // version TeX
  function tx(v, sig) { return fmt(v, sig).replace(/ /g, '\\,').replace('−', '-'); }

  const T = [];          // modèles d'exercices
  function add(def) { T.push(def); }

  // construction des 4 choix (1 juste + 3 pièges distincts après arrondi)
  function choices(st, R) {
    const sig = st.s || 3;
    const isNum = typeof st.a === 'number';
    const key = v => typeof v === 'number' ? fmt(v, sig) : String(v);
    const out = [{ v: st.a, k: key(st.a), ok: true }];
    const seen = new Set([out[0].k]);
    let fallback = 0;
    const tryAdd = (v, why) => {
      if (out.length >= 4) return;
      if (v === undefined || v === null) return;
      if (typeof v === 'number' && !isFinite(v)) return;
      const k = key(v); if (seen.has(k)) return;
      if (isNum && typeof v === 'number') {
        const tol = st.tol === undefined ? 0.02 : st.tol;
        if (Math.abs(v - st.a) <= tol * Math.max(Math.abs(st.a), 1e-12)) return;
        if (out.some(o => typeof o.v === 'number' && Math.abs(o.v - v) <= tol * Math.max(Math.abs(v), 1e-12))) return;
        if (st.pos && v <= 0) return;
      }
      seen.add(k); out.push({ v, k, why });
    };
    (st.w || []).forEach(x => tryAdd(x[0], x[1]));
    if (out.length < 4 && isNum) {
      const fb = [[1.5, 'Valeur 1.5 fois trop grande : un facteur a été ajouté ou une conversion faite deux fois.'], [0.5, 'Valeur moitié : un facteur 2 a été perdu (rayon/diamètre, ou ½ oublié).'], [2, 'Valeur double : un facteur 2 en trop (diamètre au lieu du rayon, ou somme au lieu de la moyenne).'], [0.75, 'Un coefficient a été oublié ou appliqué à l’envers.'], [1.3, 'Un facteur de correction a été appliqué deux fois.'], [10, 'Erreur d’un facteur 10 : unités mal converties.'], [0.1, 'Erreur d’un facteur 10 : unités mal converties.']];
      for (const [k, why] of fb) { if (out.length >= 4) break; fallback++; tryAdd(st.a * k, why); }
    }
    return { list: R.shuffle(out), fallback };
  }

  // instanciation d'un exercice (modèle + variante)
  function build(tpl, v) {
    const R = rng(hash(tpl.id) + v * 7919);
    const X = tpl.gen(R, v);
    const RC = rng(hash(tpl.id + '#c') + v * 104729);
    X.steps.forEach(st => { const c = choices(st, RC); st.c = c.list; st.fb = c.fallback; st.c.forEach(o => { if (o.why === 'Non.') o.why = (CDM.WHY && CDM.WHY[String(o.v)]) || (typeof o.v === 'number' ? 'Valeur sans justification : reprendre la relation du cours.' : 'Proposition contraire au cours : voir l’explication.'); }); });
    X.id = tpl.id; X.v = v; X.tpl = tpl;
    return X;
  }

  /* ---------- figures SVG (schémas) ---------- */
  const F = {};
  const sv = (w, h, body, cls) => `<svg class="fig-svg ${cls || ''}" viewBox="0 0 ${w} ${h}" role="img" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  F.sv = sv;
  function gearPath(cx, cy, r, N, rot) {
    const n = Math.max(8, Math.min(N, 60)); const P = 2 * PI / n; const m = 2 * r / n;
    const ra = r + 0.9 * m, rf = r - 1.1 * m; let d = ''; rot = rot || 0;
    for (let i = 0; i < n; i++) {
      const a = i * P + rot;
      const pts = [[rf, a - 0.30 * P], [ra, a - 0.15 * P], [ra, a + 0.15 * P], [rf, a + 0.30 * P], [rf, a + 0.70 * P]];
      pts.forEach((p, j) => { const x = cx + p[0] * Math.cos(p[1]), y = cy + p[0] * Math.sin(p[1]); d += (i === 0 && j === 0 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1); });
    }
    return d + 'Z';
  }
  F.gearPath = gearPath;
  F.gear = (cx, cy, r, N, cls, lab, rot) => `<g class="${cls || 'gr'}"><path d="${gearPath(cx, cy, r, N, rot)}"/><circle cx="${cx}" cy="${cy}" r="${r}" class="pc"/><circle cx="${cx}" cy="${cy}" r="${Math.max(4, r * 0.18)}" class="hub"/>${lab ? `<text x="${cx}" y="${cy - r * 0.32}" class="lb" text-anchor="middle">${lab}</text>` : ''}</g>`;

  F.spur = (Np, Ng, o) => {
    o = o || {};
    const W = 520, H = 300, cy = 150; const k = Math.min(232 / (Np + Ng), 118 / Math.max(Np, Ng));
    const rp = Math.max(22, k * Np), rg = Math.max(22, k * Ng);
    const tot = 2 * rp + 2 * rg; const x0 = (W - tot) / 2; const cxp = x0 + rp, cxg = cxp + rp + rg;
    const phi = o.phi || 20; const px = cxp + rp, L = Math.min(100, rg + 10);
    const lx1 = px - L * cos(phi), ly1 = cy - L * sin(phi), lx2 = px + L * cos(phi), ly2 = cy + L * sin(phi);
    return sv(W, H, `${F.gear(cxp, cy, rp, Np, 'gr p')}${F.gear(cxg, cy, rg, Ng, 'gr g', '', PI / Ng)}
      <line x1="${cxp}" y1="${cy}" x2="${cxg}" y2="${cy}" class="ax"/>
      <line x1="${lx1}" y1="${ly1}" x2="${lx2}" y2="${ly2}" class="acc2"/>
      <circle cx="${px}" cy="${cy}" r="3.5" class="dot"/><text x="${px + 6}" y="${cy - 8}" class="lb">P</text>
      <text x="${cxp}" y="${cy + rp + 24}" class="lb" text-anchor="middle">${o.lp || 'Pignon'} (N = ${Np})</text>
      <text x="${cxg}" y="${Math.min(cy + rg + 24, 292)}" class="lb" text-anchor="middle">${o.lg || 'Roue'} (N = ${Math.round(Ng)})</text>
      <text x="${lx2 + 6}" y="${ly2 + 4}" class="lb s">ligne d’action (φ)</text>
      <text x="${(cxp + cxg) / 2}" y="${cy - 8}" class="lb s" text-anchor="middle">C</text>`);
  };

  // train composé, vue de côté (style Shigley) : étages [N_menant, N_mené] ; le mené et le menant suivant sont sur le même arbre
  F.train = (st, o) => {
    o = o || {}; const W = 560; let tot = 0; st.forEach(s => tot += s[0] + s[1]);
    const k = Math.min(1.25, 230 / tot); let y = 30 + st[0][0] * k, x = 110, out = '', idx = 2; const shafts = [];
    const bar = (x, y, N, cls, lab) => { const r = N * k; return `<rect x="${x - 13}" y="${y - r}" width="26" height="${2 * r}" rx="3" class="${cls}"/><text x="${x + 18}" y="${y - r + 13}" class="lb">${lab}</text>`; };
    shafts.push({ y, x1: x - 40, x2: x });
    st.forEach((s, i) => {
      const y2 = y + (s[0] + s[1]) * k;
      out += bar(x, y, s[0], i === 0 ? 'boltb' : 'body', 'N' + idx);
      out += bar(x, y2, s[1], i === st.length - 1 ? 'plate b' : 'body', 'N' + (idx + 1));
      shafts[shafts.length - 1].x2 = x; shafts.push({ y: y2, x1: x, x2: x + (i < st.length - 1 ? 130 : 80) });
      idx += 2; y = y2; x += 130;
    });
    const H = y + st[st.length - 1][1] * k + 16; let sh = shafts.map(z => `<line x1="${z.x1 - 20}" y1="${z.y}" x2="${z.x2 + 20}" y2="${z.y}" class="ax"/>`).join('');
    sh += `<text x="20" y="${shafts[0].y - 8}" class="lb s">entrée</text><text x="${shafts[shafts.length - 1].x2 - 10}" y="${shafts[shafts.length - 1].y - 8}" class="lb s">sortie</text>`;
    return sv(Math.max(W, x + 60), H, sh + out);
  };
  // train simple (vue de face) : roues successives tangentes
  F.chain = (Ns) => {
    const W = 560, H = 260; const tot = Ns.reduce((a, b) => a + b, 0); const k = Math.min(4, 480 / tot, 236 / Math.max(...Ns)); let x = (W - tot * k) / 2, out = '';
    Ns.forEach((N, i) => { const r = N * k / 2 * 2 / 2 * 1; const R = Math.max(14, N * k / 2); x += R; out += F.gear(x, 130, R, N, i === 0 ? 'gr p' : i === Ns.length - 1 ? 'gr g' : 'gr', 'N' + (i + 2)); x += R; });
    return sv(W, H, out);
  };

  F.planet = (Ns, Np) => {
    const W = 360, H = 300, cx = 180, cy = 150; const k = 120 / (Ns / 2 + Np + 4); const rs = Ns / 2 * k, rp = Np / 2 * k, rr = rs + 2 * rp;
    return sv(W, H, `<circle cx="${cx}" cy="${cy}" r="${rr + 10}" class="ring"/><circle cx="${cx}" cy="${cy}" r="${rr}" class="pc"/>
      ${F.gear(cx, cy, rs, Ns, 'gr p', 'Soleil')}${F.gear(cx + rs + rp, cy, rp, Np, 'gr', 'Satellite')}
      <line x1="${cx}" y1="${cy}" x2="${cx + rs + rp}" y2="${cy}" class="arm"/><text x="${cx + rs + 4}" y="${cy + 22}" class="lb s">bras</text>
      <text x="${cx}" y="${cy - rr - 16}" class="lb" text-anchor="middle">Couronne</text>`);
  };

  F.helix = (psi) => {
    const W = 520, H = 210; let l = ''; const t = tan(psi);
    for (let i = -6; i < 16; i++) { const x0 = 40 + i * 34; l += `<line x1="${x0}" y1="170" x2="${x0 + 130 * t}" y2="40" class="tooth"/>`; }
    return sv(W, H, `<defs><clipPath id="hc"><rect x="40" y="40" width="440" height="130"/></clipPath></defs><rect x="40" y="40" width="440" height="130" class="body"/><g clip-path="url(#hc)">${l}</g>
      <line x1="40" y1="195" x2="480" y2="195" class="ax"/><text x="486" y="199" class="lb s">axe</text>
      <path d="M 120 170 L 120 110" class="dim"/><path d="M120 120 A 50 50 0 0 1 ${120 + 50 * sin(psi)} ${170 - 50 * cos(psi)}" class="acc2" fill="none"/><text x="${126 + 12}" y="128" class="lb">ψ = ${psi}°</text>
      <text x="52" y="32" class="lb s">p_t (plan de rotation) · p_n (normal aux dents) · p_x (axial)</text>`);
  };

  F.bevel = (Np, Ng) => {
    const W = 420, H = 300; const g = atan(Np / Ng); const A = 250, ox = 50, oy = 270;
    const px = ox + A * cos(g), py = oy - A * sin(g);
    return sv(W, H, `<polygon points="${ox},${oy} ${px},${oy} ${px},${py}" class="cone p"/><polygon points="${ox},${oy} ${ox},${py} ${px},${py}" class="cone g"/>
      <line x1="${ox}" y1="${oy}" x2="${ox + 330}" y2="${oy}" class="ax"/><line x1="${ox}" y1="${oy}" x2="${ox}" y2="10" class="ax"/>
      <line x1="${ox}" y1="${oy}" x2="${px}" y2="${py}" class="acc2"/><circle cx="${px}" cy="${py}" r="3.5" class="dot"/>
      <path d="M ${ox + 70} ${oy} A 70 70 0 0 0 ${ox + 70 * cos(g)} ${oy - 70 * sin(g)}" class="acc2"/><text x="${ox + 76}" y="${oy - 10}" class="lb">γ</text>
      <path d="M ${ox} ${oy - 55} A 55 55 0 0 1 ${ox + 55 * cos(g)} ${oy - 55 * sin(g)}" class="dim"/><text x="${ox + 10}" y="${oy - 60}" class="lb">Γ</text>
      <text x="${(ox + px) / 2}" y="${(oy + py) / 2 - 8}" class="lb s" transform="rotate(${-g} ${(ox + px) / 2} ${(oy + py) / 2 - 8})">A₀ (génératrice)</text>
      <text x="${px - 4}" y="${oy + 18}" class="lb s" text-anchor="end">axe du pignon</text><text x="${ox + 6}" y="20" class="lb s">axe de la roue</text>
      <text x="${px + 6}" y="${(oy + py) / 2}" class="lb s">r_P</text><text x="${(ox + px) / 2}" y="${py - 6}" class="lb s">r_G</text>`);
  };

  F.worm = (o) => {
    o = o || {}; const W = 520, H = 260; let h = '';
    for (let i = 0; i < 9; i++) h += `<path d="M ${70 + i * 40} 150 q 20 -60 40 -100" class="tooth"/>`;
    return sv(W, H, `<rect x="60" y="50" width="380" height="100" rx="14" class="body"/>${h}
      <line x1="30" y1="100" x2="490" y2="100" class="ax"/><text x="452" y="92" class="lb s">axe de la vis</text>
      <circle cx="250" cy="250" r="95" class="pc"/><text x="300" y="235" class="lb s">roue (N_G dents)</text>
      <text x="70" y="40" class="lb">vis : N_W filets, p_x, d · λ = angle d’hélice (lead angle)</text>`);
  };

  // arbre sur deux appuis avec charges ponctuelles ; loads: [{x, lab, dir:'down'|'up'|'in'}], L total
  F.shaft = (L, loads, o) => {
    o = o || {}; const W = 560, H = 210, x0 = 50, x1 = 510; const sx = x => x0 + (x1 - x0) * x / L;
    const sup = (o.sup || [0, L]);
    let s = `<rect x="${x0 - 10}" y="95" width="${x1 - x0 + 20}" height="20" rx="4" class="body"/>`;
    sup.forEach((x, i) => { const X = sx(x); s += `<polygon points="${X},117 ${X - 14},145 ${X + 14},145" class="supp"/><text x="${X}" y="162" class="lb" text-anchor="middle">${'AB'[i]}</text>`; });
    loads.forEach(ld => {
      const X = sx(ld.x); const up = ld.dir === 'up';
      s += up ? `<line x1="${X}" y1="170" x2="${X}" y2="120" class="force"/><polygon points="${X},117 ${X - 6},130 ${X + 6},130" class="fh"/>` : `<line x1="${X}" y1="35" x2="${X}" y2="90" class="force"/><polygon points="${X},93 ${X - 6},80 ${X + 6},80" class="fh"/>`;
      s += `<text x="${X + 8}" y="${up ? 185 : 40}" class="lb">${ld.lab}</text>`;
    });
    // cotes
    const marks = [...new Set([...sup, ...loads.map(l => l.x)])].sort((a, b) => a - b);
    for (let i = 0; i < marks.length - 1; i++) { const a = sx(marks[i]), b = sx(marks[i + 1]); s += `<line x1="${a}" y1="196" x2="${b}" y2="196" class="dim"/><text x="${(a + b) / 2}" y="192" class="lb s" text-anchor="middle">${fmt(marks[i + 1] - marks[i])} ${o.u || 'mm'}</text>`; }
    return sv(W, H, s);
  };

  F.tapered = (dirn, o) => {
    o = o || {}; const W = 560, H = 230; // dirn 'direct' (dos à dos) ou 'indirect'
    const brg = (x, flip, lab) => { const k = flip ? -1 : 1; return `<g><rect x="${x - 26}" y="58" width="52" height="34" class="body"/><rect x="${x - 26}" y="138" width="52" height="34" class="body"/>
      <polygon points="${x - 16 * k},64 ${x + 16 * k},70 ${x + 16 * k},84 ${x - 16 * k},90" class="roll"/><polygon points="${x - 16 * k},166 ${x + 16 * k},160 ${x + 16 * k},146 ${x - 16 * k},140" class="roll"/>
      <text x="${x}" y="45" class="lb" text-anchor="middle">${lab}</text></g>`; };
    const flipA = dirn === 'direct', flipB = dirn !== 'direct';
    return sv(W, H, `<rect x="40" y="100" width="480" height="30" rx="5" class="shaftb"/>${brg(130, flipA, 'A')}${brg(430, flipB, 'B')}
      <line x1="${o.faeLeft ? 300 : 230}" y1="205" x2="${o.faeLeft ? 230 : 300}" y2="205" class="force"/><polygon points="${o.faeLeft ? '226,205 238,199 238,211' : '304,205 292,199 292,211'}" class="fh"/><text x="265" y="198" class="lb" text-anchor="middle">F_ae</text>
      <text x="280" y="225" class="lb s" text-anchor="middle">${dirn === 'direct' ? 'montage direct (en O / dos à dos)' : 'montage indirect (en X / face à face)'}</text>`);
  };

  F.bolt = (t1, t2, o) => {
    o = o || {}; const W = 420, H = 300; const s = 160 / (t1 + t2); const h1 = t1 * s, h2 = t2 * s; const y0 = 70;
    return sv(W, H, `<rect x="60" y="${y0}" width="300" height="${h1}" class="plate"/><rect x="60" y="${y0 + h1}" width="300" height="${h2}" class="plate b"/>
      <rect x="190" y="${y0 - 26}" width="40" height="${h1 + h2 + 52}" class="boltb"/><rect x="170" y="${y0 - 34}" width="80" height="24" class="head"/><rect x="170" y="${y0 + h1 + h2 + 8}" width="80" height="24" class="head"/>
      <polygon points="180,${y0} 240,${y0} ${240 + (h1 + h2) / 2 * 0.577},${y0 + (h1 + h2) / 2} ${180 - (h1 + h2) / 2 * 0.577},${y0 + (h1 + h2) / 2}" class="frust"/>
      <polygon points="180,${y0 + h1 + h2} 240,${y0 + h1 + h2} ${240 + (h1 + h2) / 2 * 0.577},${y0 + (h1 + h2) / 2} ${180 - (h1 + h2) / 2 * 0.577},${y0 + (h1 + h2) / 2}" class="frust"/>
      <text x="370" y="${y0 + h1 / 2 + 4}" class="lb">${o.l1 || 't₁'}</text><text x="370" y="${y0 + h1 + h2 / 2 + 4}" class="lb">${o.l2 || 't₂'}</text>
      <line x1="40" y1="${y0}" x2="40" y2="${y0 + h1 + h2}" class="dim"/><text x="14" y="${y0 + (h1 + h2) / 2}" class="lb">l</text>
      <line x1="210" y1="${y0 - 40}" x2="210" y2="${y0 - 62}" class="force"/><polygon points="210,${y0 - 66} 204,${y0 - 54} 216,${y0 - 54}" class="fh"/><text x="218" y="${y0 - 50}" class="lb">P</text>
      <line x1="210" y1="${y0 + h1 + h2 + 36}" x2="210" y2="${y0 + h1 + h2 + 58}" class="force"/><polygon points="210,${y0 + h1 + h2 + 62} 204,${y0 + h1 + h2 + 50} 216,${y0 + h1 + h2 + 50}" class="fh"/><text x="218" y="${y0 + h1 + h2 + 58}" class="lb">P</text>
      <text x="250" y="${y0 + h1 + h2 + 50}" class="lb s">cônes de pression (α = 30°)</text>`);
  };

  F.jack = (o) => {
    const W = 360, H = 300; let th = '';
    for (let i = 0; i < 9; i++) th += `<line x1="150" y1="${60 + i * 22}" x2="210" y2="${71 + i * 22}" class="tooth"/>`;
    return sv(W, H, `<rect x="150" y="50" width="60" height="210" class="body"/>${th}<rect x="110" y="150" width="140" height="40" class="nut"/>
      <rect x="125" y="30" width="110" height="18" class="head"/><text x="245" y="44" class="lb s">collier (d_c, f_c)</text>
      <line x1="180" y1="6" x2="180" y2="26" class="force"/><polygon points="180,30 174,18 186,18" class="fh"/><text x="190" y="18" class="lb">F</text>
      <text x="256" y="176" class="lb s">écrou</text><text x="40" y="120" class="lb s">vis : d, p, l = n·p</text>
      <path d="M 120 278 A 60 14 0 1 0 240 278" class="acc2" fill="none"/><text x="250" y="285" class="lb s">T</text>`);
  };

  F.pattern = (pts, o) => {
    o = o || {}; const W = 560, H = 260; const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); const k = Math.min(240 / Math.max(x1 - x0, 1e-9), 140 / Math.max(y1 - y0, 1e-9), 60);
    const X = x => 70 + (x - x0) * k, Y = y => 200 - (y - y0) * k; const cx = (X(x0) + X(x1)) / 2, cy = (Y(y0) + Y(y1)) / 2;
    let s = `<rect x="${X(x0) - 40}" y="${Y(y1) - 40}" width="${(x1 - x0) * k + 80}" height="${(y1 - y0) * k + 80}" rx="8" class="plate"/>`;
    pts.forEach((p, i) => { s += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="10" class="hole"/><text x="${X(p[0]) + 13}" y="${Y(p[1]) - 12}" class="lb s">${'ABCDEF'[i]}</text>`; });
    const lx = Math.min(W - 40, X(x1) + 170);
    s += `<circle cx="${cx}" cy="${cy}" r="3.5" class="dot"/><line x1="${cx}" y1="${cy}" x2="${lx}" y2="${cy}" class="dim"/><text x="${(cx + lx) / 2}" y="${cy + 16}" class="lb s" text-anchor="middle">e</text>
      <line x1="${lx}" y1="${cy - 70}" x2="${lx}" y2="${cy - 6}" class="force"/><polygon points="${lx},${cy - 2} ${lx - 6},${cy - 14} ${lx + 6},${cy - 14}" class="fh"/><text x="${lx + 8}" y="${cy - 50}" class="lb">V</text>
      <text x="${cx}" y="${H - 6}" class="lb s" text-anchor="middle">${o.cap || ''}</text>`;
    return sv(W, H, s);
  };

  F.key = () => sv(420, 220, `<circle cx="140" cy="115" r="80" class="body"/><rect x="122" y="27" width="36" height="34" class="key"/><circle cx="140" cy="115" r="96" class="pc"/>
    <text x="236" y="40" class="lb s">clavette carrée t × t</text><line x1="140" y1="115" x2="220" y2="115" class="dim"/><text x="176" y="110" class="lb s">r = d/2</text>
    <rect x="270" y="80" width="120" height="30" class="key"/><line x1="270" y1="125" x2="390" y2="125" class="dim"/><text x="330" y="142" class="lb s" text-anchor="middle">l</text><text x="270" y="70" class="lb s">cisaillement : aire t·l</text><text x="270" y="170" class="lb s">matage : aire (t/2)·l</text>`);

  F.fit = () => sv(420, 220, `<rect x="60" y="40" width="300" height="140" rx="8" class="plate"/><rect x="40" y="80" width="340" height="60" class="shaftb"/>
    <line x1="400" y1="80" x2="400" y2="140" class="dim"/><text x="404" y="114" class="lb s">d</text><line x1="20" y1="40" x2="20" y2="180" class="dim"/><text x="4" y="114" class="lb s">d_o</text>
    <text x="210" y="30" class="lb s" text-anchor="middle">moyeu (longueur l)</text><text x="210" y="114" class="lb s" text-anchor="middle">arbre plein</text>`);

  F.bearing = (o) => sv(380, 232, `<circle cx="150" cy="115" r="90" class="body"/><circle cx="150" cy="115" r="58" class="pc"/><circle cx="150" cy="115" r="40" class="plate"/>
    ${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<circle cx="${150 + 74 * Math.cos(a * D2R)}" cy="${115 + 74 * Math.sin(a * D2R)}" r="11" class="roll"/>`).join('')}
    <line x1="150" y1="12" x2="150" y2="44" class="force"/><polygon points="150,48 144,36 156,36" class="fh"/><text x="162" y="22" class="lb">F_r</text>
    <line x1="270" y1="115" x2="330" y2="115" class="force"/><polygon points="334,115 322,109 322,121" class="fh"/><text x="300" y="104" class="lb">F_a</text>
    <text x="190" y="224" class="lb s" text-anchor="middle">${o && o.cap ? o.cap : 'bague intérieure tournante : V = 1'}</text>`);

  F.drive = (o) => {
    o = o || {}; const b = (x, w, t, c) => `<rect x="${x}" y="80" width="${w}" height="56" rx="8" class="${c || 'blk'}"/><text x="${x + w / 2}" y="113" class="lb s" text-anchor="middle">${t}</text>`;
    return sv(600, 200, `${b(10, 90, 'Moteur')}<line x1="100" y1="108" x2="130" y2="108" class="ax"/>${b(130, 70, 'Accoupl.')}<line x1="200" y1="108" x2="230" y2="108" class="ax"/>${b(230, 120, o.box || 'Réducteur', 'blk a')}<line x1="350" y1="108" x2="380" y2="108" class="ax"/>${b(380, 90, o.mid || 'Chaîne')}<line x1="470" y1="108" x2="500" y2="108" class="ax"/>${b(500, 90, o.end || 'Convoyeur', 'blk b')}
      <text x="55" y="160" class="lb s" text-anchor="middle">I</text><text x="215" y="160" class="lb s" text-anchor="middle">II</text><text x="365" y="160" class="lb s" text-anchor="middle">III</text><text x="485" y="160" class="lb s" text-anchor="middle">IV</text>
      <text x="300" y="40" class="lb s" text-anchor="middle">${o.cap || 'chaîne cinématique'}</text>`);
  };

  return { T, add, build, fmt, tx, rng, hash, F, sin, cos, tan, atan, asin, acos, PI, D2R };
})();
if (typeof module !== 'undefined') module.exports = CDM;
