/* CDM — Machinery Design : interface (QCM pas à pas, formules, définitions, tables) */
(function () {
  const { T, build, fmt, F } = CDM;
  const $ = s => document.querySelector(s);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const CH = { G: ['Engrenages : généralités', 'Gears – General'], SH: ['Engrenages droits et hélicoïdaux', 'Spur & Helical (Lewis, AGMA)'], BW: ['Coniques et roues à vis', 'Bevel & Worm Gears'], SF: ['Arbres et composants', 'Shafts & Shaft Components'], RB: ['Roulements', 'Rolling-Contact Bearings'], SC: ['Vis, boulons, assemblages', 'Screws & Fasteners'], SY: ['Problèmes de synthèse', 'Design project'] };
  const ORDER = ['G', 'SH', 'BW', 'SF', 'RB', 'SC', 'SY'];
  const KIND = { calc: 'Calcul', notion: 'Notions & pièges', synth: 'Synthèse' };
  const LS = 'cdm-md-v1';
  const def = { r: {}, xp: 0, streak: 0, best: 0, f: { ch: [], k: 'all', st: 'all', ord: 'seq' }, q: null };
  let S; try { S = Object.assign({}, def, JSON.parse(localStorage.getItem(LS) || 'null') || {}); } catch (e) { S = Object.assign({}, def); }
  S.f = Object.assign({}, def.f, S.f || {}); S.r = S.r || {};
  const save = () => { try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) { } if (window.__cdmSave) window.__cdmSave(S); };

  const ALL = []; T.forEach(tp => { for (let v = 1; v <= tp.n; v++) ALL.push({ k: tp.id + '-' + v, tp, v }); });
  T.sort((a, b) => ORDER.indexOf(a.ch) - ORDER.indexOf(b.ch));
  ALL.sort((a, b) => ORDER.indexOf(a.tp.ch) - ORDER.indexOf(b.tp.ch));
  const tplById = {}; T.forEach(tp => tplById[tp.id] = tp);
  const SL = CDM.SL || []; const slideBy = {}; SL.forEach((s, i) => slideBy[s.f] = i);

  const tex = el => { if (window.renderMathInElement) { try { renderMathInElement(el, { delimiters: [{ left: '$', right: '$', display: false }], throwOnError: false }); } catch (e) { } } };
  const kx = (t, display) => { if (window.katex) { try { return katex.renderToString(t, { displayMode: !!display, throwOnError: false }); } catch (e) { } } return esc(t); };

  /* ---------- header ---------- */
  $('#gears').innerHTML = `<g class="ga"><path d="${F.gearPath(70, 78, 52, 18)}"/><circle cx="70" cy="78" r="52"/><circle class="h" cx="70" cy="78" r="10"/></g><g class="gb"><path d="${F.gearPath(162, 78, 37, 13, Math.PI / 13)}"/><circle cx="162" cy="78" r="37"/><circle class="h" cx="162" cy="78" r="8"/></g>`;
  const boost = () => { const g = $('#gears'); g.classList.add('fast'); clearTimeout(boost.t); boost.t = setTimeout(() => g.classList.remove('fast'), 1600); };

  const extraTabs = [];
  const VIEWS = {};
  function tabs() {
    const cur = (location.hash || '#qcm').slice(1);
    const base = [['qcm', 'Exercices QCM', ALL.length], ['formules', 'Formules', CDM.FORM.length], ['definitions', 'Définitions', CDM.DEFS.length], ['tables', 'Tables & abaques', SL.length]].concat(extraTabs);
    $('#tabs').innerHTML = base.map(([id, lab, n]) => `<a href="#${id}" ${cur === id || (cur === 'run' && id === 'qcm') ? 'aria-current="page"' : ''}>${esc(lab)}${n !== undefined && n !== '' ? ` <span class="n">${n}</span>` : ''}</a>`).join('');
  }

  /* ---------- QCM : liste ---------- */
  const statusOf = k => { const r = S.r[k]; if (!r) return ''; return r.c === r.n ? 'ok' : 'part'; };
  function filtered() {
    const f = S.f;
    return ALL.filter(e => (!f.ch.length || f.ch.includes(e.tp.ch)) && (f.k === 'all' || e.tp.kind === f.k) && (f.st === 'all' || (f.st === 'todo' ? !S.r[e.k] : f.st === 'redo' ? statusOf(e.k) === 'part' : true)));
  }
  VIEWS.qcm = () => {
    const f = S.f, list = filtered();
    const chCount = c => ALL.filter(e => e.tp.ch === c).length;
    const doneN = Object.keys(S.r).filter(k => ALL.some(e => e.k === k)).length;
    let h = `<div class="bar"><h2>Exercices QCM</h2><span class="count"><b>${doneN}</b> / ${ALL.length} faits · <b>${S.xp}</b> XP · meilleure série <b>${S.best}</b></span></div>
    <div class="filters">
     <div class="frow"><span>Chapitres</span><div class="chips">${`<button class="chip" data-fch="" aria-pressed="${!f.ch.length}">Tous <small>${ALL.length}</small></button>`}${ORDER.map(c => `<button class="chip" data-fch="${c}" aria-pressed="${f.ch.includes(c)}">${esc(CH[c][0])} <small>${chCount(c)}</small></button>`).join('')}</div></div>
     <div class="frow"><span>Type</span><div class="chips">${[['all', 'Tous'], ['calc', 'Calculs pas à pas'], ['notion', 'Notions & pièges'], ['synth', 'Synthèse']].map(([k, l]) => `<button class="chip c" data-fk="${k}" aria-pressed="${f.k === k}">${l}</button>`).join('')}</div></div>
     <div class="frow"><span>Statut</span><div class="chips">${[['all', 'Tous'], ['todo', 'À faire'], ['redo', 'À revoir (erreurs)']].map(([k, l]) => `<button class="chip c" data-fs="${k}" aria-pressed="${f.st === k}">${l}</button>`).join('')}</div></div>
     <div class="frow"><span>Ordre</span><div class="chips">${[['seq', 'Dans l’ordre'], ['rand', 'Aléatoire']].map(([k, l]) => `<button class="chip c" data-fo="${k}" aria-pressed="${f.ord === k}">${l}</button>`).join('')}</div></div>
    </div>
    <div class="go"><span class="count"><b>${list.length}</b> exercice${list.length > 1 ? 's' : ''} dans la sélection</span><span style="display:flex;gap:8px;flex-wrap:wrap">${S.q && S.q.list && S.q.i < S.q.list.length ? `<button class="btn ghost" data-act="resume">Reprendre la série (${S.q.i + 1}/${S.q.list.length})</button>` : ''}<button class="btn" data-act="start" ${list.length ? '' : 'disabled'}>Démarrer la série ▸</button></span></div>`;
    if (!list.length) h += `<div class="empty">Aucun exercice ne correspond à ces filtres.</div>`;
    const byCh = {}; list.forEach(e => { (byCh[e.tp.ch] = byCh[e.tp.ch] || {}); (byCh[e.tp.ch][e.tp.id] = byCh[e.tp.ch][e.tp.id] || []).push(e); });
    ORDER.filter(c => byCh[c]).forEach(c => {
      const fams = byCh[c]; const n = Object.values(fams).reduce((s, a) => s + a.length, 0);
      h += `<div class="grp"><h3>${esc(CH[c][0])}</h3><span>${esc(CH[c][1])} · ${n} exercices</span></div><div class="fam">`;
      Object.values(fams).forEach(arr => {
        const tp = arr[0].tp; const steps = (() => { try { return build(tp, arr[0].v).steps.length; } catch (e) { return '?'; } })();
        h += `<div class="card"><div class="h"><span class="tag">${tp.id}</span><span class="tag k">${KIND[tp.kind]}</span></div><h4>${esc(tp.title)}</h4><div class="meta">${steps} étapes par exercice · ${tp.n > 1 ? tp.n + ' jeux de données' : 'série de questions'}</div>
        <div class="dots">${arr.map(e => `<button data-run="${e.k}" class="${statusOf(e.k)}" title="${tp.id} · variante ${e.v}">${e.v}</button>`).join('')}</div></div>`;
      });
      h += `</div>`;
    });
    $('#main').innerHTML = h;
  };

  function startQueue(fromKey) {
    let list = filtered().map(e => e.k);
    if (S.f.ord === 'rand') { list = list.slice().sort(() => Math.random() - 0.5); if (fromKey) { list = [fromKey, ...list.filter(k => k !== fromKey)]; } }
    let i = fromKey ? Math.max(0, list.indexOf(fromKey)) : 0;
    if (fromKey && list.indexOf(fromKey) < 0) { list.unshift(fromKey); i = 0; }
    S.q = { list, i }; save(); openRun(list[i]);
  }

  /* ---------- runner ---------- */
  let RUN = null;
  function openRun(key) {
    const [id, vs] = key.split(/-(?=\d+$)/); const tp = tplById[id]; if (!tp) return;
    const X = build(tp, +vs);
    RUN = { key, tp, X, si: 0, pick: null, hint: false, ans: [], phase: 'ask' };
    if (location.hash !== '#run') location.hash = '#run'; else render();
    window.scrollTo({ top: 0 });
  }
  const gearIcon = (cls) => `<svg class="t ${cls}" viewBox="0 0 30 30"><path d="${F.gearPath(15, 15, 10, 10)}"/></svg>`;
  function sheetHTML(X, tp) {
    const tb = (X.tables || []).map(f => slideBy[f]).filter(i => i !== undefined);
    return `<div class="sheet"><div class="lab"><span class="ex">EXERCICE ${tp.id}${tp.n > 1 ? ' · ' + (X.v > tp.n ? 'nouvel énoncé' : 'données ' + X.v) : ''}</span><h3>${esc(tp.title)}</h3></div><div class="body">
      <div>${X.intro}</div>
      ${X.fig ? `<div class="fig">${X.fig}</div>` : ''}
      ${X.data && X.data.length ? `<table class="data"><thead><tr><th>Donnée</th><th style="text-align:right">Valeur</th></tr></thead><tbody>${X.data.map(d => `<tr><td>${d[0]}</td><td>${typeof d[1] === 'number' ? fmt(d[1], 4) : d[1]}</td></tr>`).join('')}</tbody></table>` : ''}
      ${X.ask && X.ask.length && tp.kind !== 'notion' ? `<div class="sec">Résultats demandés</div><ol class="ask">${X.ask.map(a => `<li>${a}</li>`).join('')}</ol>` : ''}
      ${tb.length ? `<div class="sec">Tables et abaques utiles</div><div class="tbl">${tb.map(i => `<button data-lb="${i}" data-set="${tb.join(',')}"><img loading="lazy" src="img/${SL[i].f}.webp" alt=""><span>${esc(SL[i].t)}</span></button>`).join('')}</div>` : ''}
    </div></div>`;
  }
  function choiceText(st, c) { return typeof c.v === 'number' ? `${c.k}${st.u ? ' ' + esc(st.u) : ''}` : c.v; }
  function stepHTML() {
    const { X, si } = RUN; const st = X.steps[si]; const n = X.steps.length; const fbk = RUN.phase === 'fb';
    const a = RUN.ans[si];
    let h = `<div class="stepc"><div class="sn">Étape ${si + 1} / ${n}</div><div class="q">${st.q}</div><div class="opts">`;
    st.c.forEach((c, i) => {
      let cls = ''; if (fbk) { if (c.ok) cls = 'ok'; else if (a && a.pick === i) cls = 'bad'; }
      h += `<button class="opt ${cls}" data-c="${i}" aria-pressed="${RUN.pick === i}" ${fbk ? 'disabled' : ''}><span class="L">${'ABCD'[i]}</span><span class="v">${choiceText(st, c)}${fbk ? `<span class="why">${c.ok ? '✓ ' + (st.okShort || 'Bonne réponse.') : 'Piège : ' + (c.why || 'proposition fausse.')}</span>` : ''}</span></button>`;
    });
    h += `</div>`;
    if (!fbk) h += `<div class="acts"><button class="btn ghost" data-act="hint" ${RUN.hint ? 'disabled' : ''}>Indice</button><button class="btn" data-act="check" ${RUN.pick === null ? 'disabled' : ''}>Valider</button></div>${RUN.hint ? `<div class="hint"><b>Indice.</b> ${st.h || 'Méthode : ' + st.ok}</div>` : ''}`;
    else {
      const ok = a.ok;
      h += `<div class="fb ${ok ? 'ok' : 'bad'}"><h4>${ok ? (a.hint ? 'Juste (avec indice)' : 'Juste !') : 'Pas tout à fait'}</h4><div>${st.ok}</div><div style="margin-top:6px">${st.sol}</div>${!ok && typeof st.a === 'number' ? `<div class="reuse">Valeur correcte à réutiliser : ${fmt(st.a, Math.max(st.s || 3, 4))}${st.u ? ' ' + esc(st.u) : ''}</div>` : (!ok ? `<div class="reuse">Bonne réponse : ${st.a}</div>` : '')}</div>
      <div class="acts"><button class="btn" data-act="next">${si + 1 < n ? 'Étape suivante ▸' : 'Voir le corrigé complet ▸'}</button></div>`;
    }
    return h + `</div>`;
  }
  function doneHTML() {
    const { X, tp } = RUN; const good = RUN.ans.filter(a => a.ok).length, n = X.steps.length;
    const q = S.q; const hasNext = q && q.list && q.i + 1 < q.list.length;
    return `<div class="done"><h3>${good === n ? 'Exercice réussi' : good >= n / 2 ? 'Bien joué, à consolider' : 'À retravailler'} — ${good} / ${n}</h3><div class="count">Série en cours : <b>${S.streak}</b> · XP : <b>${S.xp}</b></div>
      <div class="sec" style="margin-top:12px">Solution complète</div>
      <div class="sol">${X.steps.map((st, i) => `<div class="${RUN.ans[i] && RUN.ans[i].ok ? '' : 'w'}"><small>Étape ${i + 1} · ${st.q}</small>${st.sol}${typeof st.a === 'number' ? ` &nbsp;→ <b>${fmt(st.a, Math.max(st.s || 3, 4))} ${esc(st.u || '')}</b>` : ''}</div>`).join('')}</div>
      <div class="acts">${hasNext ? `<button class="btn" data-act="nextex">Exercice suivant ▸</button>` : `<button class="btn" data-act="list">Retour à la liste</button>`}${tp.kind !== 'notion' ? `<button class="btn cy" data-act="fresh">Nouvel énoncé (autres données)</button>` : ''}<button class="btn ghost" data-act="again">Refaire</button></div></div>`;
  }
  VIEWS.run = () => {
    if (!RUN) { location.hash = '#qcm'; return; }
    const { X, tp } = RUN; const q = S.q;
    const track = X.steps.map((s, i) => { const a = RUN.ans[i]; return gearIcon(a ? (a.ok ? 'ok' : 'bad') : i === RUN.si && RUN.phase !== 'done' ? 'cur' : ''); }).join('');
    const sh = sheetHTML(X, tp);
    $('#main').innerHTML = `<div class="rtop"><button class="btn ghost" data-act="list">← Liste</button><span class="tag">${esc(CH[tp.ch][0])}</span><span class="pos">${q && q.list && q.list[q.i] === RUN.key ? `Exercice <b>${q.i + 1}</b> / ${q.list.length}` : ''}</span><div class="track" aria-label="Progression des étapes">${track}</div></div>
      <div class="run"><section class="deskst stick">${sh}</section><div class="panel"><details class="mobst" ${RUN.si === 0 && RUN.phase === 'ask' ? 'open' : ''}><summary>Énoncé, schéma et données</summary>${sh}</details>${RUN.phase === 'done' ? doneHTML() : stepHTML()}</div></div>`;
  };
  function check() {
    const st = RUN.X.steps[RUN.si]; const c = st.c[RUN.pick]; const ok = !!c.ok;
    RUN.ans[RUN.si] = { pick: RUN.pick, ok, hint: RUN.hint }; RUN.phase = 'fb';
    if (ok) { S.xp += RUN.hint ? 5 : 10; S.streak++; S.best = Math.max(S.best, S.streak); boost(); } else S.streak = 0;
    save(); render();
  }
  function nextStep() {
    if (RUN.si + 1 < RUN.X.steps.length) { RUN.si++; RUN.pick = null; RUN.hint = false; RUN.phase = 'ask'; render(); }
    else {
      RUN.phase = 'done'; const good = RUN.ans.filter(a => a.ok).length;
      S.r[RUN.key] = { c: good, n: RUN.X.steps.length, t: Date.now() }; if (good === RUN.X.steps.length) S.xp += 20;
      save(); render(); if (good === RUN.X.steps.length) burst();
    }
    const p = document.querySelector('.panel'); if (p && window.innerWidth < 860) p.querySelector('.stepc,.done')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
  function burst() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const b = document.createElement('div'); b.className = 'burst'; const cx = innerWidth / 2, cy = innerHeight / 3; let s = '';
    for (let i = 0; i < 26; i++) { const a = Math.random() * 6.28, r = 120 + Math.random() * 260; s += `<svg class="${i % 3 ? '' : 'c'}" viewBox="0 0 30 30" style="left:${cx}px;top:${cy}px;--dx:${Math.cos(a) * r}px;--dy:${Math.sin(a) * r + 160}px;animation-delay:${Math.random() * 0.15}s"><path d="${F.gearPath(15, 15, 10, 9)}"/></svg>`; }
    b.innerHTML = s; document.body.appendChild(b); setTimeout(() => b.remove(), 1800);
  }

  /* ---------- formules ---------- */
  let fq = '', fch = '';
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  VIEWS.formules = () => {
    const list = CDM.FORM.filter(x => (!fch || x.c === fch) && (!fq || norm(x.n + ' ' + x.u + ' ' + x.v + ' ' + x.e + ' ' + x.t + ' ' + (x.p || '')).includes(norm(fq))));
    $('#main').innerHTML = `<div class="bar"><h2>Formulaire</h2><input class="search" id="fsearch" type="search" placeholder="Rechercher : Lewis, Kv, C10, précharge…" value="${esc(fq)}"></div>
     <div class="chips" style="margin-bottom:16px"><button class="chip" data-fc="" aria-pressed="${!fch}">Tous <small>${CDM.FORM.length}</small></button>${ORDER.filter(c => c !== 'SY').map(c => `<button class="chip" data-fc="${c}" aria-pressed="${fch === c}">${esc(CH[c][0])} <small>${CDM.FORM.filter(x => x.c === c).length}</small></button>`).join('')}</div>
     <div class="count" style="margin-bottom:10px"><b>${list.length}</b> formule${list.length > 1 ? 's' : ''}</div>
     <div class="flist">${list.map(x => `<article class="fcard"><div class="fx"><h4>${esc(x.n)} <em>(${esc(x.e)})</em> <span class="tag">${x.c}</span></h4><div class="kx">${kx(x.t, true)}</div></div><div class="fi"><div><b>Usage :</b> ${x.u}</div><div><b>Variables :</b> ${x.v}</div>${x.h && x.h !== '—' ? `<div><b>Hypothèses :</b> ${x.h}</div>` : ''}${x.p ? `<div class="trap"><b>Piège :</b> ${x.p}</div>` : ''}</div></article>`).join('') || '<div class="empty">Aucune formule ne correspond.</div>'}</div>`;
    const s = $('#fsearch'); s.addEventListener('input', () => { fq = s.value; const pos = s.selectionStart; VIEWS.formules(); tex($('#main')); const n = $('#fsearch'); n.focus(); n.setSelectionRange(pos, pos); });
  };

  /* ---------- définitions ---------- */
  let dq = '', dch = '';
  const figOf = g => ({ spur: () => F.spur(18, 36), helix: () => F.helix(25), bevel: () => F.bevel(18, 36), worm: () => F.worm(), planet: () => F.planet(24, 18), bearing: () => F.bearing(), tapered: () => F.tapered('direct'), bolt: () => F.bolt(20, 20), jack: () => F.jack(), key: () => F.key(), fit: () => F.fit(), pattern: () => F.pattern([[0, 0], [2, 0], [0, 2], [2, 2]], { cap: '' }) }[g] || (() => ''))();
  VIEWS.definitions = () => {
    const list = CDM.DEFS.filter(x => (!dch || x.c === dch) && (!dq || norm(x.t + ' ' + x.en + ' ' + x.d + ' ' + x.s).includes(norm(dq))));
    $('#main').innerHTML = `<div class="bar"><h2>Définitions</h2><input class="search" id="dsearch" type="search" placeholder="Rechercher un terme (français ou anglais)…" value="${esc(dq)}"></div>
     <div class="chips" style="margin-bottom:16px"><button class="chip" data-dc="" aria-pressed="${!dch}">Tous <small>${CDM.DEFS.length}</small></button>${ORDER.filter(c => c !== 'SY').map(c => `<button class="chip" data-dc="${c}" aria-pressed="${dch === c}">${esc(CH[c][0])} <small>${CDM.DEFS.filter(x => x.c === c).length}</small></button>`).join('')}</div>
     <div class="dgrid">${list.map(x => `<article class="dcard"><span class="tag" style="justify-self:start">${x.c}</span><h4>${esc(x.t)}</h4><div class="en">${esc(x.en)}</div><div class="sy">Symbole : ${x.s && x.s !== '—' ? '$' + x.s + '$' : '—'} · Unité : ${esc(x.u)}</div><p>${x.d}</p>${x.g ? `<div class="fig">${figOf(x.g)}</div>` : ''}</article>`).join('') || '<div class="empty">Aucun terme ne correspond.</div>'}</div>`;
    const s = $('#dsearch'); s.addEventListener('input', () => { dq = s.value; const pos = s.selectionStart; VIEWS.definitions(); tex($('#main')); const n = $('#dsearch'); n.focus(); n.setSelectionRange(pos, pos); });
  };

  /* ---------- tables & abaques ---------- */
  let tq = '', tch = '';
  VIEWS.tables = () => {
    const idx = SL.map((s, i) => i).filter(i => (!tch || SL[i].c === tch) && (!tq || norm(SL[i].t).includes(norm(tq))));
    $('#main').innerHTML = `<div class="bar"><h2>Tables & abaques du cours</h2><input class="search" id="tsearch" type="search" placeholder="Rechercher : Lewis, Kv, Table 11-2, keys…" value="${esc(tq)}"></div>
     <div class="chips" style="margin-bottom:16px"><button class="chip" data-tc="" aria-pressed="${!tch}">Tous <small>${SL.length}</small></button>${ORDER.filter(c => c !== 'SY').map(c => `<button class="chip" data-tc="${c}" aria-pressed="${tch === c}">${esc(CH[c][0])} <small>${SL.filter(x => x.c === c).length}</small></button>`).join('')}</div>
     <div class="tgrid">${idx.map(i => `<button class="tcard" data-lb="${i}" data-set="${idx.join(',')}"><img loading="lazy" src="img/${SL[i].f}.webp" alt="${esc(SL[i].t)}"><span>${esc(SL[i].t)}</span></button>`).join('') || '<div class="empty">Aucune planche ne correspond.</div>'}</div>`;
    const s = $('#tsearch'); s.addEventListener('input', () => { tq = s.value; const pos = s.selectionStart; VIEWS.tables(); const n = $('#tsearch'); n.focus(); n.setSelectionRange(pos, pos); });
  };
  let LB = null;
  function openLB(set, i) {
    LB = { set, i, z: false }; drawLB();
  }
  function drawLB() {
    let w = $('#lb'); if (!LB) { w && w.remove(); return; }
    if (!w) { w = document.createElement('div'); w.id = 'lb'; w.className = 'lb-wrap'; w.setAttribute('role', 'dialog'); document.body.appendChild(w); }
    const s = SL[LB.set[LB.i]];
    w.innerHTML = `<div class="lt"><b>${esc(s.t)}</b><button data-lbx="z" title="Zoom">${LB.z ? '−' : '+'}</button><button data-lbx="p" aria-label="Précédente">‹</button><span style="color:#fff;font-size:14px">${LB.i + 1}/${LB.set.length}</span><button data-lbx="n" aria-label="Suivante">›</button><button data-lbx="x" aria-label="Fermer">✕</button></div><div class="lb-img ${LB.z ? 'z' : ''}"><img src="img/${s.f}.webp" alt="${esc(s.t)}"></div><div></div>`;
  }

  /* ---------- routeur ---------- */
  function render() {
    const v = (location.hash || '#qcm').slice(1); tabs();
    (VIEWS[v] || VIEWS.qcm)(); tex($('#main'));
    $('#foot').innerHTML = window.__cdmFoot || 'Progression enregistrée sur cet appareil.';
  }
  window.addEventListener('hashchange', () => { render(); window.scrollTo({ top: 0 }); });

  document.addEventListener('click', e => {
    const t = e.target.closest('button,a'); if (!t) return;
    const d = t.dataset;
    if (d.fch !== undefined) { const c = d.fch; if (!c) S.f.ch = []; else S.f.ch = S.f.ch.includes(c) ? S.f.ch.filter(x => x !== c) : [...S.f.ch, c]; save(); render(); return; }
    if (d.fk) { S.f.k = d.fk; save(); render(); return; }
    if (d.fs) { S.f.st = d.fs; save(); render(); return; }
    if (d.fo) { S.f.ord = d.fo; save(); render(); return; }
    if (d.run) { startQueue(d.run); return; }
    if (d.fc !== undefined) { fch = d.fc; render(); return; }
    if (d.dc !== undefined) { dch = d.dc; render(); return; }
    if (d.tc !== undefined) { tch = d.tc; render(); return; }
    if (d.lb !== undefined) { openLB(d.set.split(',').map(Number), d.set.split(',').map(Number).indexOf(+d.lb)); return; }
    if (d.lbx) { if (d.lbx === 'x') LB = null; else if (d.lbx === 'z') LB.z = !LB.z; else LB.i = (LB.i + (d.lbx === 'n' ? 1 : -1) + LB.set.length) % LB.set.length; drawLB(); return; }
    if (d.c !== undefined && RUN && RUN.phase === 'ask') { RUN.pick = +d.c; render(); return; }
    const act = d.act; if (!act) return;
    if (act === 'start') startQueue();
    else if (act === 'resume') { S.q && openRun(S.q.list[S.q.i]); }
    else if (act === 'list') { location.hash = '#qcm'; }
    else if (act === 'hint') { RUN.hint = true; render(); }
    else if (act === 'check') { if (RUN.pick !== null) check(); }
    else if (act === 'next') nextStep();
    else if (act === 'nextex') { S.q.i++; save(); openRun(S.q.list[S.q.i]); }
    else if (act === 'again') openRun(RUN.key);
    else if (act === 'fresh') { const v = 100 + Math.floor(Math.random() * 9000); openRun(RUN.tp.id + '-' + v); }
  });
  document.addEventListener('keydown', e => {
    if (LB) { if (e.key === 'Escape') { LB = null; drawLB(); } else if (e.key === 'ArrowRight') { LB.i = (LB.i + 1) % LB.set.length; drawLB(); } else if (e.key === 'ArrowLeft') { LB.i = (LB.i - 1 + LB.set.length) % LB.set.length; drawLB(); } return; }
    if ((location.hash !== '#run') || !RUN || /input|textarea/i.test(e.target.tagName)) return;
    const k = e.key.toLowerCase();
    if (RUN.phase === 'ask') { const i = '1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : 'abcd'.indexOf(k); if (i >= 0 && i < RUN.X.steps[RUN.si].c.length) { RUN.pick = i; render(); } else if (k === 'enter' && RUN.pick !== null) check(); else if (k === 'h') { RUN.hint = true; render(); } }
    else if (RUN.phase === 'fb' && k === 'enter') nextStep();
  });

  window.CDMAPP = { S, save, render, addTab: (id, lab, view) => { if (!extraTabs.some(x => x[0] === id)) extraTabs.push([id, lab, '']); VIEWS[id] = view; render(); }, removeTab: id => { const i = extraTabs.findIndex(x => x[0] === id); if (i < 0) return; extraTabs.splice(i, 1); delete VIEWS[id]; if (location.hash === '#' + id) location.hash = '#qcm'; else render(); }, esc, ALL };
  render();
})();
