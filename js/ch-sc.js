/* Chapitre SC — Vis de transmission, boulons et assemblages démontables */
(function () {
  const { add, fmt: f, tx: t, sin, cos, tan, atan, PI, F } = CDM; const X = String.raw; const sq = Math.sqrt, ln = Math.log;
  const TH = [[8, 1.25, 36.6], [10, 1.5, 58.0], [12, 1.75, 84.3], [14, 2, 115], [16, 2, 157], [20, 2.5, 245], [24, 3, 353]];
  const CL = { '5.8': [380, 520, 420, 0], '8.8': [600, 830, 660, 129], '9.8': [650, 900, 720, 140], '10.9': [830, 1040, 940, 162], '12.9': [970, 1220, 1100, 190] };
  const MAT = { acier: [207000, 0.78715, 0.62873], aluminium: [71000, 0.79670, 0.63816], fonte: [100000, 0.77871, 0.61616] };
  const powerScrew = R => { const d = R.pick([20, 24, 28, 32, 36, 40]), p = R.pick([3, 4, 5, 6]), ns = R.pick([1, 1, 2]), Fk = R.pick([5, 8, 10, 12, 15, 20]), fr = R.pick([0.08, 0.1, 0.12, 0.15]), fc = R.pick([0.08, 0.1, 0.12]), dc = d + R.pick([10, 15, 20]); return { d, p, ns, Fk, fr, fc, dc }; };

  add({ id: 'C01', ch: 'SC', kind: 'calc', n: 7, title: 'Vis de manœuvre à filet carré : couple de montée et rendement', gen(R) {
    const { d, p, ns, Fk, fr, fc, dc } = powerScrew(R), dm = d - p / 2, l = ns * p, Fn = Fk * 1000;
    const TR = Fn * dm / 2 * (l + PI * fr * dm) / (PI * dm - fr * l) / 1000, Tc = Fn * fc * dc / 2 / 1000, Tt = TR + Tc, e = Fn * l / (2 * PI * Tt * 1000);
    return {
      intro: X`Vis de levage à filet carré : diamètre nominal ${d} mm, pas ${p} mm, ${ns === 1 ? 'un filet' : 'deux filets (double entrée)'}. Charge ${Fk} kN, frottement du filet $f = ${fr}$, collier de diamètre moyen $d_c = ${dc}$ mm avec $f_c = ${fc}$.`,
      fig: F.jack(), data: [['$d$', d + ' mm'], ['$p$', p + ' mm'], ['Filets', ns], ['$F$', Fk + ' kN'], ['$f$', fr], ['$d_c$, $f_c$', dc + ' mm, ' + fc]], tables: ['sc-034', 'sc-036', 'sc-038'],
      ask: ['$d_m$', 'Pas d’hélice $l$', '$T_R$ (filet)', '$T_c$', 'Rendement global'],
      steps: [
        { q: X`Diamètre moyen $d_m$ ?`, a: dm, u: 'mm', w: [[d - p, X`C’est le diamètre de pied $d_r = d-p$.`], [d, 'Diamètre nominal.'], [d - p / 4, 'Non.']], ok: X`Filet carré : $d_m = d-p/2$, $d_r = d-p$.`, h: '', sol: X`$d_m = ${d}-${p}/2 = ${t(dm)}$ mm` },
        { q: X`Pas d’hélice (lead) $l$ ?`, a: l, u: 'mm', s: 3, tol: 0, w: ns === 2 ? [[p, X`Double entrée : $l = 2p$.`], [p / 2, 'Non.'], [3 * p, 'Non.']] : [[2 * p, 'Un seul filet : l = p.'], [p / 2, 'Non.'], [PI * dm, 'Circonférence.']], ok: X`$l = n\,p$ (n = nombre d’entrées).`, h: '', sol: X`$l = ${ns}(${p}) = ${l}$ mm` },
        { q: X`Couple de montée dû au filet $T_R$ ?`, a: TR, u: 'N·m', w: [[Fn * dm / 2 * (p + PI * fr * dm) / (PI * dm - fr * p) / 1000 === TR ? TR * 1.3 : Fn * dm / 2 * (p + PI * fr * dm) / (PI * dm - fr * p) / 1000, 'Pas p au lieu du pas d’hélice l.'], [Fn * d / 2 * (l + PI * fr * d) / (PI * d - fr * l) / 1000, X`Diamètre nominal au lieu de $d_m$.`], [Fn * dm / 2 * (l - PI * fr * dm) / (PI * dm + fr * l) / 1000, 'Formule de descente (signes inversés).']], ok: X`$T_R = \dfrac{Fd_m}{2}\left(\dfrac{l+\pi fd_m}{\pi d_m-fl}\right)$ (8-1).`, h: '', sol: X`$T_R = \dfrac{${Fn}(${t(dm)})}{2}\cdot\dfrac{${l}+\pi(${fr})(${t(dm)})}{\pi(${t(dm)})-${fr}(${l})} = ${t(TR)}$ N·m` },
        { q: X`Couple de frottement du collier $T_c$ ?`, a: Tc, u: 'N·m', w: [[Fn * fc * dc / 1000, 'Diamètre au lieu du rayon.'], [Fn * fr * dc / 2 / 1000, 'f du filet au lieu de f_c.'], [Fn * fc * dm / 2 / 1000, X`$d_m$ au lieu de $d_c$.`]], ok: X`$T_c = \dfrac{Ff_cd_c}{2}$ (8-6).`, h: '', sol: X`$T_c = \dfrac{${Fn}(${fc})(${dc})}{2} = ${t(Tc)}$ N·m` },
        { q: 'Rendement global (filet + collier) ?', a: e * 100, u: '%', w: [[Fn * l / (2 * PI * TR * 1000) * 100, 'Collier oublié.'], [Fn * p / (2 * PI * Tt * 1000) * 100 === e * 100 ? e * 130 : Fn * p / (2 * PI * Tt * 1000) * 100, 'Pas au lieu du pas d’hélice.'], [Fn * l / (PI * Tt * 1000) * 100, '2π → π.']], ok: X`$e = \dfrac{T_0}{T} = \dfrac{Fl}{2\pi T}$ (8-4).`, h: '', sol: X`$e = \dfrac{${Fn}(${l})}{2\pi(${t(Tt)}\,000)} = ${t(e * 100)}\ \%$` }
      ] };
  } });

  add({ id: 'C02', ch: 'SC', kind: 'calc', n: 7, title: 'Filet trapézoïdal ACME : effet de l’angle de filet', gen(R) {
    const { d, p, ns, Fk, fr } = powerScrew(R), dm = d - p / 2, l = ns * p, Fn = Fk * 1000, a = 14.5, se = 1 / cos(a);
    const TA = Fn * dm / 2 * (l + PI * fr * dm * se) / (PI * dm - fr * l * se) / 1000, TS = Fn * dm / 2 * (l + PI * fr * dm) / (PI * dm - fr * l) / 1000;
    return {
      intro: X`Même vis que précédemment mais à filet Acme (angle de filet $2\alpha = 29^\circ$) : $d = ${d}$ mm, $p = ${p}$ mm, ${ns} entrée(s), charge ${Fk} kN, $f = ${fr}$. Collier négligé.`,
      fig: F.jack(), data: [['$d$', d + ' mm'], ['$p$', p + ' mm'], ['Entrées', ns], ['$F$', Fk + ' kN'], ['$f$', fr], ['$2\\alpha$', '29°']], tables: ['sc-037', 'sc-026'],
      ask: ['$\\alpha$', '$\\sec\\alpha$', '$T_R$ Acme', 'Écart avec le filet carré'],
      steps: [
        { q: X`Angle $\alpha$ à utiliser dans $\sec\alpha$ ?`, a: a, u: '°', s: 3, tol: 0, w: [[29, X`29° est l’angle total : $\alpha$ en est la moitié.`], [30, 'C’est le demi-angle d’un filet métrique ISO (60°).'], [0, 'Filet carré.']], ok: X`$2\alpha = 29^\circ$ ⇒ $\alpha = 14.5^\circ$.`, h: '', sol: X`$\alpha = 14.5^\circ$, $\sec\alpha = ${t(se, 4)}$` },
        { q: X`Couple de montée Acme $T_R$ ?`, a: TA, u: 'N·m', w: [[TS, X`$\sec\alpha$ oublié (formule du filet carré).`], [Fn * dm / 2 * (l + PI * fr * dm / se) / (PI * dm - fr * l / se) / 1000, X`$\cos\alpha$ au lieu de $\sec\alpha$.`], [Fn * dm / 2 * (l + PI * fr * dm / cos(29)) / (PI * dm - fr * l / cos(29)) / 1000, X`$\sec 29^\circ$ au lieu de $\sec 14.5^\circ$.`]], ok: X`$T_R = \dfrac{Fd_m}{2}\left(\dfrac{l+\pi fd_m\sec\alpha}{\pi d_m-fl\sec\alpha}\right)$ (8-5).`, h: '', sol: X`$T_R = ${t(TA)}$ N·m` },
        { q: 'Augmentation du couple par rapport au filet carré ?', a: (TA / TS - 1) * 100, u: '%', w: [[(se - 1) * 100, X`On n’augmente pas simplement de $\sec\alpha$ : seul le terme de frottement est affecté.`], [-(TA / TS - 1) * 100, 'Signe : le coin augmente le frottement.'], [(TA - TS) / TA * 100, 'Rapporté au mauvais terme.']], ok: 'L’effet de coin augmente la force normale donc le frottement.', h: '', sol: X`$\dfrac{${t(TA)}}{${t(TS)}}-1 = ${t((TA / TS - 1) * 100)}\ \%$` }
      ] };
  } });

  add({ id: 'C03', ch: 'SC', kind: 'calc', n: 7, title: 'Couple de descente et irréversibilité d’une vis', gen(R) {
    const { d, p, ns, Fk, fr } = powerScrew(R), dm = d - p / 2, l = ns * p, Fn = Fk * 1000;
    const lam = atan(l / (PI * dm)), TL = Fn * dm / 2 * (PI * fr * dm - l) / (PI * dm + fr * l) / 1000, lock = PI * fr * dm > l;
    const v = lock ? 'Oui : irréversible (T_L > 0)' : 'Non : la charge descend seule (T_L < 0)';
    return {
      intro: X`Vis à filet carré $d = ${d}$ mm, $p = ${p}$ mm, ${ns} entrée(s), charge ${Fk} kN, $f = ${fr}$ (collier sur butée à billes, négligé).`,
      fig: F.jack(), data: [['$d$', d + ' mm'], ['$p$', p + ' mm'], ['Entrées', ns], ['$F$', Fk + ' kN'], ['$f$', fr]], tables: ['sc-035'],
      ask: ['$\\tan\\lambda$', 'Irréversible ?', '$T_L$'],
      steps: [
        { q: X`$\tan\lambda = l/(\pi d_m)$ ?`, a: l / (PI * dm), u: '', s: 3, w: [[p / (PI * dm) === l / (PI * dm) ? l / (PI * d) : p / (PI * dm), ns > 1 ? 'Pas au lieu du pas d’hélice.' : 'Diamètre nominal au lieu du diamètre moyen.'], [l / dm, 'π oublié.'], [PI * dm / l, 'Inversé.']], ok: X`$\tan\lambda = \dfrac{l}{\pi d_m}$.`, h: '', sol: X`$\tan\lambda = \dfrac{${l}}{\pi(${t(dm)})} = ${t(l / (PI * dm), 3)}$` },
        { q: 'La vis est-elle irréversible (self-locking) ?', a: v, w: [[lock ? 'Non : la charge descend seule (T_L < 0)' : 'Oui : irréversible (T_L > 0)', X`Comparer $f = ${fr}$ à $\tan\lambda = ${t(l / (PI * dm), 3)}$.`], ['Toujours, les vis sont irréversibles', 'Dépend de f et λ.'], ['Seulement avec un collier', 'Le collier ajoute un frottement mais la condition du cours porte sur le filet.']], ok: X`Irréversible si $\pi fd_m > l$, soit $f > \tan\lambda$.`, h: '', sol: X`$f = ${fr}$ ${lock ? '>' : '<'} $\tan\lambda$ → ${v}` },
        { q: X`Couple de descente $T_L$ ?`, a: TL, u: 'N·m', w: [[Fn * dm / 2 * (l + PI * fr * dm) / (PI * dm - fr * l) / 1000, 'Couple de montée.'], [Fn * d / 2 * (PI * fr * d - l) / (PI * d + fr * l) / 1000, X`Diamètre nominal au lieu de $d_m$.`], [-TL, 'Signe inversé.'], [Fn * dm * (PI * fr * dm - l) / (PI * dm + fr * l) / 1000, X`Bras de levier $d_m$ au lieu de $d_m/2$.`]], ok: X`$T_L = \dfrac{Fd_m}{2}\left(\dfrac{\pi fd_m-l}{\pi d_m+fl}\right)$ (8-2).`, h: '', sol: X`$T_L = ${t(TL)}$ N·m` }
      ] };
  } });

  add({ id: 'C04', ch: 'SC', kind: 'calc', n: 7, title: 'Contraintes dans une vis de manœuvre', gen(R) {
    const d = R.pick([24, 28, 32, 36]), p = R.pick([4, 5, 6]), Fk = R.pick([10, 15, 20, 25]), T = R.pick([40, 60, 80, 100]), nt = R.pick([1, 2, 3]);
    const dr = d - p, dm = d - p / 2, Fn = Fk * 1000, tau = 16 * T * 1000 / (PI * dr ** 3), sig = 4 * Fn / (PI * dr * dr), sB = 2 * Fn / (PI * dm * nt * p), sb = 6 * Fn / (PI * dr * nt * p);
    return {
      intro: X`Vis à filet carré $d = ${d}$ mm, $p = ${p}$ mm, charge axiale ${Fk} kN, couple ${T} N·m ; nombre de filets en prise considéré $n_t = ${nt}$.`,
      fig: F.jack(), data: [['$d$', d + ' mm'], ['$p$', p + ' mm'], ['$F$', Fk + ' kN'], ['$T$', T + ' N·m'], ['$n_t$', nt]], tables: ['sc-039', 'sc-040', 'sc-041', 'sc-043'],
      ask: ['$\\tau$ corps', '$\\sigma$ axiale', 'Pression de contact', 'Flexion du filet'],
      steps: [
        { q: X`Cisaillement de torsion dans le corps $\tau$ ?`, a: tau, u: 'MPa', w: [[16 * T * 1000 / (PI * d ** 3), X`Diamètre nominal au lieu de $d_r$.`], [32 * T * 1000 / (PI * dr ** 3), '32 (flexion) au lieu de 16.'], [16 * T / (PI * dr ** 3), 'N·m non convertis.']], ok: X`$\tau = \dfrac{16T}{\pi d_r^3}$, $d_r = d-p$.`, h: '', sol: X`$\tau = \dfrac{16(${T}\,000)}{\pi(${dr})^3} = ${t(tau)}$ MPa` },
        { q: X`Contrainte axiale nominale $|\sigma|$ ?`, a: sig, u: 'MPa', w: [[4 * Fn / (PI * d * d), X`Aire avec $d$ au lieu de $d_r$.`], [Fn / (PI * dr * dr), 'Facteur 4 oublié.'], [4 * Fn / (PI * dm * dm), X`$d_m$ au lieu de $d_r$.`]], ok: X`$\sigma = -\dfrac{4F}{\pi d_r^2}$ (compression).`, h: '', sol: X`$|\sigma| = ${t(sig)}$ MPa` },
        { q: X`Pression de contact (bearing) $|\sigma_B|$ ?`, a: sB, u: 'MPa', w: [[2 * Fn / (PI * dm * p), X`$n_t$ oublié.`], [Fn / (PI * dm * nt * p), X`Hauteur de contact $p/2$ : facteur 2.`], [2 * Fn / (PI * dr * nt * p), X`$d_r$ au lieu de $d_m$.`]], ok: X`$\sigma_B = -\dfrac{2F}{\pi d_mn_tp}$ (8-10).`, h: '', sol: X`$|\sigma_B| = \dfrac{2(${Fn})}{\pi(${t(dm)})(${nt})(${p})} = ${t(sB)}$ MPa` },
        { q: X`Contrainte de flexion au pied du filet $\sigma_b$ ?`, a: sb, u: 'MPa', w: [[6 * Fn / (PI * dm * nt * p), X`$d_m$ au lieu de $d_r$.`], [24 * Fn / (PI * dr * nt * p), 'Facteur 24/… mal simplifié.'], [6 * Fn / (PI * dr * p), X`$n_t$ oublié.`]], ok: X`$\sigma_b = \dfrac{6F}{\pi d_rn_tp}$ (8-11).`, h: '', sol: X`$\sigma_b = \dfrac{6(${Fn})}{\pi(${dr})(${nt})(${p})} = ${t(sb)}$ MPa` }
      ] };
  } });

  const boltGeo = R => { const th = R.pick(TH.slice(1, 6)), d = th[0], p = th[1], At = th[2]; const l = Math.round(d * R.pick([2.2, 2.6, 3, 3.5]) / 2) * 2; const L = Math.ceil((l + 0.9 * d + 2 * p) / 5) * 5; const LT = L <= 125 ? 2 * d + 6 : L <= 200 ? 2 * d + 12 : 2 * d + 25; const ld = Math.max(0, L - LT), lt = l - ld; return { d, p, At, l, L, LT, ld, lt }; };

  add({ id: 'C05', ch: 'SC', kind: 'calc', n: 7, title: 'Raideur d’un boulon partiellement fileté', gen(R) {
    const g = boltGeo(R), E = 207000, Ad = PI * g.d * g.d / 4, kb = Ad * g.At * E / (Ad * g.lt + g.At * g.ld);
    return {
      intro: X`Boulon M${g.d}×${g.p} (acier, $E = 207$ GPa, $A_t = ${g.At}$ mm²), longueur ${g.L} mm, serrant une épaisseur totale $l = ${g.l}$ mm (rondelles comprises).`,
      fig: F.bolt(g.l / 2, g.l / 2), data: [['$d$', g.d + ' mm'], ['$A_t$', g.At + ' mm²'], ['$L$', g.L + ' mm'], ['$l$', g.l + ' mm']], tables: ['sc-059', 'sc-060', 'sc-061', 'sc-062'],
      ask: ['$L_T$', '$l_d$', '$l_t$', '$k_b$'],
      steps: [
        { q: X`Longueur filetée $L_T$ ?`, a: g.LT, u: 'mm', s: 3, tol: 0, w: [[2 * g.d + 12, X`$2d+12$ seulement pour $125 < L \le 200$ mm.`], [2 * g.d, '+6 oublié.'], [g.L, 'Boulon supposé entièrement fileté.']], ok: X`Métrique : $L_T = 2d+6$ ($L\le125$), $2d+12$ ($125<L\le200$), $2d+25$ ($L>200$).`, h: '', sol: X`$L_T = 2(${g.d})+6 = ${g.LT}$ mm` },
        { q: X`Longueur lisse dans la zone serrée $l_d$ ?`, a: g.ld, u: 'mm', s: 3, tol: 0, w: [[g.l - g.LT, X`$l - L_T$ : il faut partir de la longueur du boulon, $l_d = L-L_T$.`], [g.LT, 'C’est la longueur filetée.'], [g.l, 'Toute la zone serrée n’est pas lisse.']], ok: X`$l_d = L-L_T$.`, h: '', sol: X`$l_d = ${g.L}-${g.LT} = ${g.ld}$ mm` },
        { q: X`Longueur filetée dans la zone serrée $l_t$ ?`, a: g.lt, u: 'mm', s: 3, tol: 0, w: [[g.LT, X`$L_T$ entier : une partie du filetage est hors de la zone serrée.`], [g.L - g.l, 'Longueur qui dépasse.'], [g.l - g.LT > 0 ? g.l - g.LT : g.lt + 5, 'Mauvaise différence.']], ok: X`$l_t = l-l_d$.`, h: '', sol: X`$l_t = ${g.l}-${g.ld} = ${g.lt}$ mm` },
        { q: X`Raideur du boulon $k_b$ ?`, a: kb / 1000, u: 'MN/m', w: [[Ad * E / g.l / 1000, X`Boulon traité comme lisse sur toute la longueur ($A_dE/l$).`], [g.At * E / g.l / 1000, X`Boulon traité comme entièrement fileté.`], [(Ad * g.ld + g.At * g.lt) * E / (g.l * g.l) / 1000, 'Ressorts mis en parallèle au lieu de série.']], ok: X`Deux ressorts en série : $k_b = \dfrac{A_dA_tE}{A_dl_t+A_tl_d}$ (8-17).`, h: X`$A_d = \pi d^2/4 = ${t(Ad)}$ mm².`, sol: X`$k_b = \dfrac{${t(Ad)}(${g.At})(207\,000)}{${t(Ad)}(${g.lt})+${g.At}(${g.ld})} = ${t(kb)}$ N/mm $= ${t(kb / 1000)}$ MN/m` }
      ] };
  } });

  add({ id: 'C06', ch: 'SC', kind: 'calc', n: 7, title: 'Raideur des pièces serrées et constante C', gen(R) {
    const g = boltGeo(R), m = R.pick(Object.keys(MAT)), [E, A, B] = MAT[m], Eb = 207000, Ad = PI * g.d * g.d / 4, kb = Ad * g.At * Eb / (Ad * g.lt + g.At * g.ld);
    const km = 0.5774 * PI * E * g.d / (2 * ln(5 * (0.5774 * g.l + 0.5 * g.d) / (0.5774 * g.l + 2.5 * g.d))), kmFE = E * g.d * A * Math.exp(B * g.d / g.l), C = kb / (kb + km);
    return {
      intro: X`Assemblage de deux plaques en ${m} ($E = ${E / 1000}$ GPa) d’épaisseur totale $l = ${g.l}$ mm, serrées par un boulon M${g.d} dont la raideur vaut $k_b = ${t(kb / 1000)}$ MN/m. Rondelles de diamètre $1.5d$, cône à 30°.`,
      fig: F.bolt(g.l / 2, g.l / 2), data: [['Matériau', m], ['$E$', E / 1000 + ' GPa'], ['$d$', g.d + ' mm'], ['$l$', g.l + ' mm'], ['$k_b$', f(kb / 1000) + ' MN/m']], tables: ['sc-067', 'sc-068', 'sc-070'],
      ask: ['$k_m$ (troncs de cône)', '$k_m$ (éléments finis)', 'Constante $C$'],
      steps: [
        { q: X`$k_m$ par la formule des troncs de cône (8-23) ?`, a: km / 1000, u: 'MN/m', w: [[0.5774 * PI * E * g.d / (2 * Math.log10(5 * (0.5774 * g.l + 0.5 * g.d) / (0.5774 * g.l + 2.5 * g.d))) / 1000, X`$\log_{10}$ au lieu de $\ln$.`], [0.5774 * PI * E * g.d / (ln(5 * (0.5774 * g.l + 0.5 * g.d) / (0.5774 * g.l + 2.5 * g.d))) / 1000, X`Facteur 2 du dénominateur oublié (deux troncs en série).`], [0.5774 * PI * 207000 * g.d / (2 * ln(5 * (0.5774 * g.l + 0.5 * g.d) / (0.5774 * g.l + 2.5 * g.d))) / 1000 === km / 1000 ? km / 1000 * 1.6 : 0.5774 * PI * 207000 * g.d / (2 * ln(5 * (0.5774 * g.l + 0.5 * g.d) / (0.5774 * g.l + 2.5 * g.d))) / 1000, 'E de l’acier au lieu de celui des pièces.']], ok: X`$k_m = \dfrac{0.5774\pi Ed}{2\ln\left(5\dfrac{0.5774l+0.5d}{0.5774l+2.5d}\right)}$.`, h: '', sol: X`$k_m = ${t(km / 1000)}$ MN/m` },
        { q: X`$k_m$ par l’ajustement éléments finis $EdAe^{Bd/l}$ ?`, a: kmFE / 1000, u: 'MN/m', w: [[E * g.d * A * Math.exp(B * g.l / g.d) / 1000, X`Exposant inversé : $Bd/l$.`], [E * g.d * A / 1000, 'Exponentielle oubliée.'], [E * g.d * 0.78715 * Math.exp(0.62873 * g.d / g.l) / 1000 === kmFE / 1000 ? kmFE / 1000 * 0.8 : E * g.d * 0.78715 * Math.exp(0.62873 * g.d / g.l) / 1000, 'Constantes A, B de l’acier.'], [E * g.d * A * Math.exp(B * g.d / g.L) / 1000, 'Longueur du boulon L au lieu de la longueur serrée l.']], ok: X`(8-24), Tableau 8-8 : ${m} $A = ${A}$, $B = ${B}$.`, h: '', sol: X`$k_m = ${E}(${g.d})(${A})e^{${B}(${g.d})/${g.l}} = ${t(kmFE / 1000)}$ MN/m` },
        { q: X`Constante de l’assemblage $C$ (avec $k_m$ des troncs) ?`, a: C, u: '', s: 3, w: [[km / (kb + km), X`C’est $1-C$ (part des pièces).`], [kb / km, 'Rapport simple.'], [kb / (kb + kmFE) === C ? C * 1.3 : kb / (kb + kmFE), X`Avec $k_m$ éléments finis (non demandé ici).`], [kb / (kb + 2 * km), X`Raideur d’un seul tronc ($2k_m$) utilisée pour l’ensemble.`]], ok: X`$C = \dfrac{k_b}{k_b+k_m}$ : part de la charge extérieure reprise par le boulon.`, h: '', sol: X`$C = \dfrac{${t(kb / 1000)}}{${t(kb / 1000)}+${t(km / 1000)}} = ${t(C, 3)}$` }
      ] };
  } });

  add({ id: 'C07', ch: 'SC', kind: 'calc', n: 7, title: 'Précharge et répartition de la charge extérieure', gen(R) {
    const th = R.pick(TH.slice(1, 6)), cls = R.pick(['8.8', '9.8', '10.9']), [Sp] = CL[cls], C = R.r(0.15, 0.35, 0.01), N = R.pick([4, 6, 8]), Ptot = R.pick([40, 60, 80, 100, 120]), reuse = R.f() < 0.7;
    const At = th[2], Fp = At * Sp / 1000, Fi = (reuse ? 0.75 : 0.9) * Fp, P = Ptot / N, Fb = Fi + C * P, Fm = (1 - C) * P - Fi;
    return {
      intro: X`Couvercle fixé par ${N} boulons M${th[0]} classe ${cls} ($S_p = ${Sp}$ MPa, $A_t = ${At}$ mm²), ${reuse ? 'démontables (réutilisés)' : 'assemblage permanent'}. Charge extérieure totale ${Ptot} kN, $C = ${t(C)}$.`,
      fig: F.bolt(20, 20), data: [['Boulons', N + ' × M' + th[0]], ['Classe', cls], ['$S_p$', Sp + ' MPa'], ['$A_t$', At + ' mm²'], ['$P_{tot}$', Ptot + ' kN'], ['$C$', f(C)]], tables: ['sc-074', 'sc-078', 'sc-080', 'sc-088'],
      ask: ['$F_p$', '$F_i$', '$F_b$', '$F_m$'],
      steps: [
        { q: X`Charge d’épreuve $F_p$ ?`, a: Fp, u: 'kN', w: [[PI * th[0] ** 2 / 4 * Sp / 1000, X`Aire nominale au lieu de $A_t$.`], [At * CL[cls][2] / 1000, X`$S_y$ au lieu de $S_p$.`], [At * CL[cls][1] / 1000, X`$S_{ut}$ au lieu de $S_p$.`]], ok: X`$F_p = A_tS_p$.`, h: '', sol: X`$F_p = ${At}(${Sp}) = ${t(Fp)}$ kN` },
        { q: X`Précharge recommandée $F_i$ ?`, a: Fi, u: 'kN', w: [[(reuse ? 0.9 : 0.75) * Fp, reuse ? '0.90 F_p est pour un assemblage permanent.' : '0.75 F_p est pour des boulons réutilisés.'], [Fp, 'Précharge égale à la charge d’épreuve : aucune marge.'], [0.75 * At * CL[cls][1] / 1000, X`$S_{ut}$ au lieu de $S_p$.`]], ok: X`$F_i = 0.75F_p$ (réutilisés) ou $0.90F_p$ (permanents) (8-31).`, h: '', sol: X`$F_i = ${reuse ? 0.75 : 0.9}(${t(Fp)}) = ${t(Fi)}$ kN` },
        { q: X`Effort dans un boulon $F_b$ ?`, a: Fb, u: 'kN', w: [[Fi + C * Ptot, 'Charge totale au lieu de la charge par boulon.'], [Fi + P, 'Le boulon ne reprend que C·P.'], [Fi + (1 - C) * P, X`$1-C$ est la part des pièces.`]], ok: X`$F_b = F_i+CP$, $P = P_{tot}/N$.`, h: '', sol: X`$F_b = ${t(Fi)}+${t(C)}(${t(P)}) = ${t(Fb)}$ kN` },
        { q: X`Effort de compression restant dans les pièces $F_m$ ?`, a: Fm, u: 'kN', w: [[-Fm, 'Signe : F_m < 0 signifie compression.'], [C * P - Fi, X`$C$ au lieu de $1-C$.`], [P - Fi, 'Facteur (1 − C) oublié.']], ok: X`$F_m = (1-C)P-F_i$ ; il doit rester négatif (pas de décollement).`, h: '', sol: X`$F_m = (1-${t(C)})(${t(P)})-${t(Fi)} = ${t(Fm)}$ kN` }
      ] };
  } });

  add({ id: 'C08', ch: 'SC', kind: 'calc', n: 7, title: 'Coefficients de sécurité statiques d’un boulon', gen(R) {
    const th = R.pick(TH.slice(1, 6)), cls = R.pick(['8.8', '9.8', '10.9', '12.9']), [Sp] = CL[cls], At = th[2], C = R.r(0.15, 0.3, 0.01), P = R.r(4, 18, 0.5);
    const Fi = 0.75 * At * Sp / 1000, sb = (C * P + Fi) * 1000 / At, np = Sp * At / ((C * P + Fi) * 1000), nL = (Sp * At / 1000 - Fi) / (C * P), n0 = Fi / (P * (1 - C));
    return {
      intro: X`Boulon M${th[0]} classe ${cls} ($S_p = ${Sp}$ MPa, $A_t = ${At}$ mm²), précharge $0.75F_p$, charge extérieure par boulon $P = ${t(P)}$ kN, $C = ${t(C)}$.`,
      fig: F.bolt(20, 25), data: [['M', th[0]], ['Classe', cls], ['$A_t$', At + ' mm²'], ['$P$', f(P) + ' kN'], ['$C$', f(C)]], tables: ['sc-087', 'sc-088'],
      ask: ['$n_p$', '$n_L$', '$n_0$'],
      steps: [
        { q: X`Coefficient vis-à-vis de la limite d’épreuve $n_p$ ?`, a: np, u: '', s: 3, w: [[Sp * At / (P * 1000), 'Précharge oubliée.'], [Sp * At / ((P + Fi) * 1000), 'C oublié.'], [Sp * At / (Fi * 1000), 'Charge extérieure oubliée.']], ok: X`$n_p = \dfrac{S_pA_t}{CP+F_i}$ (8-28).`, h: '', sol: X`$n_p = \dfrac{${Sp}(${At})}{(${t(C)}\cdot${t(P)}+${t(Fi)})\,1000} = ${t(np)}$` },
        { q: X`Facteur de charge $n_L$ ?`, a: nL, u: '', s: 3, w: [[Sp * At / 1000 / (C * P), 'Précharge oubliée au numérateur.'], [(Sp * At / 1000 - Fi) / P, 'C oublié.'], [np, X`C’est $n_p$, pas $n_L$.`]], ok: X`$n_L = \dfrac{S_pA_t-F_i}{CP}$ (8-29) : facteur appliqué à P seulement.`, h: '', sol: X`$n_L = \dfrac{${t(Sp * At / 1000)}-${t(Fi)}}{${t(C)}(${t(P)})} = ${t(nL)}$` },
        { q: X`Coefficient contre le décollement $n_0$ ?`, a: n0, u: '', s: 3, w: [[Fi / P, X`$(1-C)$ oublié.`], [Fi / (P * C), X`$C$ au lieu de $1-C$.`], [P * (1 - C) / Fi, 'Inversé.']], ok: X`$n_0 = \dfrac{F_i}{P(1-C)}$ (8-30).`, h: '', sol: X`$n_0 = \dfrac{${t(Fi)}}{${t(P)}(1-${t(C)})} = ${t(n0)}$` }
      ] };
  } });

  add({ id: 'C09', ch: 'SC', kind: 'calc', n: 7, title: 'Couple de serrage et précharge', gen(R) {
    const th = R.pick(TH.slice(0, 6)), cls = R.pick(['8.8', '10.9', '12.9']), [Sp] = CL[cls], cond = R.pick([['non revêtu, finition noire', 0.30], ['zingué', 0.20], ['lubrifié', 0.18], ['cadmié', 0.16], ['cas courant (« autres cas »)', 0.20]]);
    const Fi = 0.75 * th[2] * Sp / 1000, T = cond[1] * Fi * th[0];
    return {
      intro: X`Boulon M${th[0]} classe ${cls} ($A_t = ${th[2]}$ mm², $S_p = ${Sp}$ MPa), état de surface : ${cond[0]}. On veut une précharge de $0.75F_p$.`,
      fig: F.bolt(15, 15), data: [['M', th[0]], ['$A_t$', th[2] + ' mm²'], ['$S_p$', Sp + ' MPa'], ['Surface', cond[0]]], tables: ['sc-083', 'sc-084'],
      ask: ['$F_i$', '$K$', 'Couple $T$'],
      steps: [
        { q: X`Précharge $F_i$ ?`, a: Fi, u: 'kN', w: [[0.9 * th[2] * Sp / 1000, '0.90 (assemblage permanent).'], [th[2] * Sp / 1000, 'F_p sans réduction.'], [0.75 * PI * th[0] ** 2 / 4 * Sp / 1000, 'Aire nominale.'], [0.75 * th[2] * CL[cls][2] / 1000, X`$S_y$ au lieu de $S_p$.`]], ok: X`$F_i = 0.75A_tS_p$.`, h: '', sol: X`$F_i = 0.75(${th[2]})(${Sp}) = ${t(Fi)}$ kN` },
        { q: X`Coefficient de couple $K$ (Tableau 8-15) ?`, a: cond[1], u: '', s: 3, tol: 0, w: [0.30, 0.20, 0.18, 0.16, 0.12].filter(x => x !== cond[1]).slice(0, 3).map(x => [x, 'Autre ligne du Tableau 8-15.']), ok: 'Tableau 8-15 ; K = 0.2 par défaut.', h: '', sol: X`$K = ${cond[1]}$` },
        { q: X`Couple de serrage $T$ ?`, a: T, u: 'N·m', w: [[cond[1] * Fi * th[0] * 1000, 'kN·mm = N·m : pas de ×1000.'], [cond[1] * Fi * th[0] / 1000, 'Division en trop.'], [0.2 * Fi * th[0] === T ? T * 1.5 : 0.2 * Fi * th[0], 'K = 0.2 utilisé au lieu de la valeur du tableau.']], ok: X`$T = KF_id$ (8-27).`, h: '', sol: X`$T = ${cond[1]}(${t(Fi)})(${th[0]}) = ${t(T)}$ N·m` }
      ] };
  } });

  add({ id: 'C10', ch: 'SC', kind: 'calc', n: 7, title: 'Nombre de boulons pour reprendre une charge axiale', gen(R) {
    const th = R.pick(TH.slice(1, 6)), cls = R.pick(['8.8', '9.8', '10.9']), [Sp] = CL[cls], At = th[2], C = R.r(0.2, 0.3, 0.01), nL = R.pick([2, 2.5, 3]), Ptot = R.pick([60, 90, 120, 150, 200]);
    const Fp = At * Sp / 1000, Fi = 0.75 * Fp, Nr = C * nL * Ptot / (Fp - Fi), Nn = Math.ceil(Nr - 1e-9), n0 = Fi / (Ptot / Nn * (1 - C));
    return {
      intro: X`Une charge de séparation totale de ${Ptot} kN doit être reprise par des boulons M${th[0]} classe ${cls} réutilisables ($A_t = ${At}$ mm², $S_p = ${Sp}$ MPa). $C = ${t(C)}$, facteur de charge visé $n_L = ${nL}$.`,
      fig: F.bolt(20, 30), data: [['M', th[0]], ['Classe', cls], ['$A_t$', At + ' mm²'], ['$P_{tot}$', Ptot + ' kN'], ['$C$', f(C)], ['$n_L$', nL]], tables: ['sc-087', 'sc-088'],
      ask: ['$F_i$', 'Nombre exact', 'Nombre retenu', '$n_0$'],
      steps: [
        { q: X`Précharge $F_i$ ?`, a: Fi, u: 'kN', w: [[Fp, 'F_p.'], [0.9 * Fp, 'Permanent.'], [0.75 * At * CL[cls][1] / 1000, 'S_ut.']], ok: X`$F_i = 0.75A_tS_p$.`, h: '', sol: X`$F_i = ${t(Fi)}$ kN` },
        { q: X`Nombre de boulons théorique $N$ ?`, a: Nr, u: '', s: 3, w: [[C * nL * Ptot / Fp, 'Précharge oubliée.'], [nL * Ptot / (Fp - Fi), 'C oublié.'], [C * Ptot / (Fp - Fi), X`$n_L$ oublié.`]], ok: X`$n_L = \dfrac{S_pA_t-F_i}{CP_{tot}/N}$ ⇒ $N = \dfrac{Cn_LP_{tot}}{S_pA_t-F_i}$.`, h: '', sol: X`$N = \dfrac{${t(C)}(${nL})(${Ptot})}{${t(Fp)}-${t(Fi)}} = ${t(Nr, 3)}$` },
        { q: 'Nombre de boulons à prévoir ?', a: Nn, u: 'boulons', s: 3, tol: 0, w: [[Math.max(1, Math.floor(Nr)), 'Arrondi vers le bas : n_L non atteint.'], [Nn + 2, 'Surdimensionné (pas le minimum).'], [Math.round(Nr) === Nn ? Nn + 1 : Math.round(Nr), 'Arrondi au plus proche.']], ok: 'Entier supérieur (souvent pair pour la symétrie).', h: '', sol: X`$N = ${Nn}$` },
        { q: X`Sécurité au décollement $n_0$ avec ce nombre ?`, a: n0, u: '', s: 3, w: [[Fi / (Ptot / Nn), X`$(1-C)$ oublié.`], [Fi / (Ptot * (1 - C)), 'Charge totale au lieu de par boulon.'], [Fi / (Ptot / Nn * C), X`$C$ au lieu de $1-C$.`]], ok: X`$n_0 = \dfrac{F_i}{P(1-C)}$.`, h: '', sol: X`$n_0 = \dfrac{${t(Fi)}}{(${Ptot}/${Nn})(1-${t(C)})} = ${t(n0)}$` }
      ] };
  } });

  add({ id: 'C11', ch: 'SC', kind: 'calc', n: 7, title: 'Fatigue d’un boulon précontraint (Goodman)', gen(R) {
    const th = R.pick(TH.slice(4, 7)), cls = R.pick(['8.8', '10.9', '12.9']), [Sp, Sut, , Se] = CL[cls], At = th[2], C = R.r(0.15, 0.3, 0.01), P = R.r(5, 25, 0.5);
    const Fi = 0.75 * At * Sp / 1000, sa = C * P * 1000 / (2 * At), si = Fi * 1000 / At, sm = sa + si, nf = Se * (Sut - si) / (Sut * sa + Se * (sm - si));
    return {
      intro: X`Boulon M${th[0]} classe ${cls} ($A_t = ${At}$ mm², $S_p = ${Sp}$, $S_{ut} = ${Sut}$ MPa, filets roulés), précharge $0.75F_p$, $C = ${t(C)}$. La charge extérieure par boulon varie de 0 à ${t(P)} kN.`,
      fig: F.bolt(20, 20), data: [['M', th[0]], ['Classe', cls], ['$A_t$', At + ' mm²'], ['$S_{ut}$', Sut + ' MPa'], ['$C$', f(C)], ['$P$', '0 → ' + f(P) + ' kN']], tables: ['sc-092', 'sc-094', 'sc-097'],
      ask: ['$S_e$', '$\\sigma_a$', '$\\sigma_i$', '$n_f$'],
      steps: [
        { q: X`Limite d’endurance totalement corrigée $S_e$ (Tableau 8-17) ?`, a: Se, u: 'MPa', s: 3, tol: 0, w: [[0.5 * Sut, X`$0.5S_{ut}$ : formule des éprouvettes, le tableau 8-17 intègre déjà filetage et taille.`], [Se / 3, X`$K_f$ appliqué en plus : le tableau inclut déjà la concentration.`], ...[129, 140, 162, 190].filter(x => x !== Se).slice(0, 1).map(x => [x, 'Autre classe du Tableau 8-17.'])], ok: 'Tableau 8-17 : 8.8 → 129 ; 9.8 → 140 ; 10.9 → 162 ; 12.9 → 190 MPa.', h: '', sol: X`$S_e = ${Se}$ MPa` },
        { q: X`Contrainte alternée $\sigma_a$ ?`, a: sa, u: 'MPa', w: [[C * P * 1000 / At, 'Facteur 1/2 oublié (amplitude).'], [P * 1000 / (2 * At), 'C oublié.'], [(C * P * 1000 + Fi * 1000) / (2 * At), 'Précharge incluse dans l’amplitude.']], ok: X`$\sigma_a = \dfrac{C(P_{max}-P_{min})}{2A_t}$.`, h: '', sol: X`$\sigma_a = \dfrac{${t(C)}(${t(P)}\,000)}{2(${At})} = ${t(sa)}$ MPa` },
        { q: X`Contrainte de précharge $\sigma_i$ ?`, a: si, u: 'MPa', w: [[Sp, 'Précharge à 100 % de S_p.'], [0.9 * Sp, '0.9.'], [si + sa, X`C’est $\sigma_m$.`], [Fi * 1000 / (PI * th[0] ** 2 / 4), 'Aire nominale au lieu de A_t.']], ok: X`$\sigma_i = F_i/A_t = 0.75S_p$.`, h: '', sol: X`$\sigma_i = ${t(si)}$ MPa ; $\sigma_m = \sigma_a+\sigma_i = ${t(sm)}$ MPa` },
        { q: X`Coefficient de sécurité en fatigue $n_f$ (Goodman, précharge constante) ?`, a: nf, u: '', s: 3, w: [[Se / sa, 'Contrainte moyenne ignorée.'], [1 / (sa / Se + sm / Sut), X`Goodman classique sans tenir compte de la droite de charge partant de $\sigma_i$.`], [Se * (Sut - si) / (Sut * sa), X`Terme $S_e(\sigma_m-\sigma_i)$ oublié.`]], ok: X`$n_f = \dfrac{S_e(S_{ut}-\sigma_i)}{S_{ut}\sigma_a+S_e(\sigma_m-\sigma_i)}$ (8-38).`, h: '', sol: X`$n_f = \dfrac{${Se}(${Sut}-${t(si)})}{${Sut}(${t(sa)})+${Se}(${t(sm)}-${t(si)})} = ${t(nf)}$` }
      ] };
  } });

  add({ id: 'C12', ch: 'SC', kind: 'calc', n: 7, title: 'Assemblage chargé en cisaillement : modes de ruine', gen(R) {
    const n = R.pick([2, 3, 4]), d = R.pick([10, 12, 16, 20]), tpl = R.pick([8, 10, 12, 15]), w = R.pick([50, 60, 75, 90]), Fk = R.pick([20, 30, 40, 50, 60]), Sp = 600, Sy = R.pick([250, 290, 350]);
    const Fn = Fk * 1000, tau = Fn / (n * PI * d * d / 4), sbr = Fn / (n * tpl * d), sten = Fn / ((w - d) * tpl), nsh = 0.577 * Sp / tau;
    return {
      intro: X`Deux plaques de ${tpl} mm (largeur ${w} mm, $S_y = ${Sy}$ MPa) se recouvrent et sont reliées par ${n} boulons de ${d} mm (classe 8.8, $S_p = 600$ MPa) alignés dans le sens de l’effort de ${Fk} kN (cisaillement simple, filets hors du plan de cisaillement).`,
      fig: F.pattern(Array.from({ length: n }, (_, i) => [i * 2 + 1, 1]), { cap: 'boulons en ligne dans le sens de la charge' }), data: [['$n$', n], ['$d$', d + ' mm'], ['$t$', tpl + ' mm'], ['$w$', w + ' mm'], ['$F$', Fk + ' kN'], ['$S_y$ plaques', Sy + ' MPa']], tables: ['sc-106', 'sc-107', 'sc-108', 'sc-109'],
      ask: ['Cisaillement des boulons', 'Matage', 'Traction section nette', 'Sécurité des boulons'],
      steps: [
        { q: X`Contrainte de cisaillement dans les boulons $\tau$ ?`, a: tau, u: 'MPa', w: [[Fn / (PI * d * d / 4), 'Un seul boulon porte tout.'], [Fn / (n * PI * d * d), 'Aire sans /4.'], [Fn / (2 * n * PI * d * d / 4), 'Double cisaillement supposé.']], ok: X`$\tau = \dfrac{F}{n\,\pi d^2/4}$.`, h: '', sol: X`$\tau = ${t(tau)}$ MPa` },
        { q: X`Contrainte de matage sur les plaques $\sigma_b$ ?`, a: sbr, u: 'MPa', w: [[Fn / (n * tpl * d * PI / 2), 'Surface demi-cylindrique : on utilise la surface projetée t·d.'], [Fn / (tpl * d), 'Un seul boulon.'], [Fn / (n * 2 * tpl * d), 'Deux épaisseurs comptées.']], ok: X`$\sigma = \dfrac{F}{n\,t\,d}$ (surface projetée).`, h: '', sol: X`$\sigma_b = ${t(sbr)}$ MPa` },
        { q: X`Traction dans la section nette de la plaque ?`, a: sten, u: 'MPa', w: [[Fn / (w * tpl), 'Trou non déduit.'], [Fn / ((w - n * d) * tpl), 'Les trous sont alignés dans le sens de l’effort : une section n’en coupe qu’un.'], [Fn / ((w - d) * tpl * n), 'Divisé par n.']], ok: X`$\sigma = \dfrac{F}{(w-d)t}$ (plus petite section nette).`, h: '', sol: X`$\sigma = \dfrac{${Fn}}{(${w}-${d})(${tpl})} = ${t(sten)}$ MPa` },
        { q: X`Coefficient de sécurité des boulons au cisaillement ($S_{sy} = 0.577S_p$) ?`, a: nsh, u: '', s: 3, w: [[Sp / tau, X`$S_p$ au lieu de $0.577S_p$.`], [0.5 * Sp / tau, 'Tresca.'], [0.577 * Sy / tau, 'Résistance des plaques.']], ok: X`$n = \dfrac{0.577S_p}{\tau}$.`, h: '', sol: X`$n = \dfrac{0.577(600)}{${t(tau)}} = ${t(nsh)}$` }
      ] };
  } });

  add({ id: 'C13', ch: 'SC', kind: 'calc', n: 8, title: 'Groupe de boulons chargé excentriquement', gen(R) {
    const a = R.pick([80, 100, 120]), b = R.pick([60, 80, 100]), e = R.pick([150, 200, 250, 300]), V = R.pick([6, 8, 10, 12, 16]);
    const r = sq((a / 2) ** 2 + (b / 2) ** 2), M = V * e, F1 = V / 4, F2 = M * r / (4 * r * r), Sr = 4 * r * r;
    const Fx = M * (b / 2) / Sr, Fy = M * (a / 2) / Sr + F1, Fmax = sq(Fx * Fx + Fy * Fy);
    return {
      intro: X`Console fixée par 4 boulons aux sommets d’un rectangle ${a} mm (horizontal) × ${b} mm (vertical). Une charge verticale $V = ${V}$ kN agit à $e = ${e}$ mm à droite du centre du groupe.`,
      fig: F.pattern([[0, 0], [a / 40, 0], [0, b / 40], [a / 40, b / 40]], { cap: 'charge excentrée e' }), data: [['$a$ × $b$', a + ' × ' + b + ' mm'], ['$V$', V + ' kN'], ['$e$', e + ' mm']], tables: ['sc-111', 'sc-113'],
      ask: ["$F'$", '$M$', "$F''$", 'Effort maxi'],
      steps: [
        { q: X`Effort primaire par boulon $F'$ ?`, a: F1, u: 'kN', w: [[V, 'Charge totale.'], [V / 2, 'Deux boulons seulement.'], [M / 4 / 1000, 'Moment divisé par 4.']], ok: X`$F' = V/n$.`, h: '', sol: X`$F' = ${V}/4 = ${t(F1)}$ kN` },
        { q: X`Distance d’un boulon au centre $r$ ?`, a: r, u: 'mm', w: [[a / 2, 'Seulement la composante horizontale.'], [(a + b) / 2, 'Somme au lieu de Pythagore.'], [sq(a * a + b * b), 'Diagonale entière (il faut la demi-diagonale).']], ok: X`$r = \sqrt{(a/2)^2+(b/2)^2}$.`, h: '', sol: X`$r = ${t(r)}$ mm` },
        { q: X`Effort secondaire $F''$ par boulon ?`, a: F2, u: 'kN', w: [[M / r, X`$\sum r^2$ remplacé par $r^2$ (un seul boulon).`], [M / (4 * r * r), X`$r$ oublié au numérateur.`], [M / (2 * r), 'Deux boulons seulement repris.']], ok: X`$F''_n = \dfrac{Mr_n}{\sum r_i^2}$, $M = Ve$.`, h: X`$M = ${V}\times${e} = ${t(M)}$ kN·mm.`, sol: X`$F'' = \dfrac{${t(M)}(${t(r)})}{4(${t(r)})^2} = ${t(F2)}$ kN` },
        { q: 'Effort résultant sur le boulon le plus chargé ?', a: Fmax, u: 'kN', w: [[F1 + F2, 'Somme scalaire : les efforts ne sont pas colinéaires.'], [sq(F1 * F1 + F2 * F2), 'Composantes supposées perpendiculaires.'], [F2, 'Effort primaire oublié.']], ok: 'Somme vectorielle ; le plus chargé est du côté de la charge, où F′ et la composante verticale de F″ s’ajoutent.', h: '', sol: X`$F_{max} = \sqrt{${t(Fx)}^2+${t(Fy)}^2} = ${t(Fmax)}$ kN` }
      ] };
  } });

  add({ id: 'C14', ch: 'SC', kind: 'calc', n: 7, title: 'Géométrie du filet métrique ISO et section résistante', gen(R) {
    const th = R.pick(TH), d = th[0], p = th[1], dp = d - 0.649519 * p, dr = d - 1.226869 * p, At = PI / 4 * ((dp + dr) / 2) ** 2;
    return {
      intro: X`Vis M${d} × ${p} (gros pas ISO). Retrouver les diamètres et la section résistante $A_t$.`,
      fig: F.jack(), data: [['$d$', d + ' mm'], ['$p$', p + ' mm']], tables: ['sc-005', 'sc-022', 'sc-024'],
      ask: ['$d_p$', '$d_r$', '$A_t$'],
      steps: [
        { q: X`Diamètre sur flancs (pitch) $d_p$ ?`, a: dp, u: 'mm', w: [[d - p / 2, 'Formule du filet carré.'], [d - 0.649519 * p / 2, 'Coefficient divisé par deux.'], [d - 1.226869 * p, 'C’est le diamètre de fond.'], [d - p, 'Approximation grossière.']], ok: X`$d_p = d-0.649519p$.`, h: '', sol: X`$d_p = ${d}-0.649519(${p}) = ${t(dp, 4)}$ mm` },
        { q: X`Diamètre de fond (minor) $d_r$ ?`, a: dr, u: 'mm', w: [[d - p, 'Filet carré.'], [dp, 'Diamètre sur flancs.'], [d - 2 * p, 'Non.']], ok: X`$d_r = d-1.226869p$.`, h: '', sol: X`$d_r = ${t(dr, 4)}$ mm` },
        { q: X`Section résistante $A_t$ ?`, a: At, u: 'mm²', w: [[PI * d * d / 4, 'Aire nominale (trop grande).'], [PI * dr * dr / 4, X`Aire de fond $A_r$ (trop petite).`], [PI * ((dp + dr) / 2) ** 2, 'Facteur 1/4 oublié.']], ok: X`$A_t = \dfrac{\pi}{4}\left(\dfrac{d_p+d_r}{2}\right)^2$ (Tableau 8-1).`, h: '', sol: X`$A_t = ${t(At)}$ mm² (tableau : ${th[2]} mm²)` }
      ] };
  } });

  const N = (id, title, steps) => add({ id, ch: 'SC', kind: 'notion', n: 1, title, gen() { return { intro: 'Série de questions courtes : notions, choix de méthode et pièges classiques.', data: [], ask: steps.map((s, i) => 'Question ' + (i + 1)), steps: steps.map(s => ({ q: s[0], a: s[1], w: s[2], ok: s[3], h: '', sol: s[1] })) }; } });
  N('SC-N1', 'Pièges : filetages et vis de manœuvre', [
    ['Différence entre pas et pas d’hélice (lead) :', 'le lead est l’avance par tour = n × pas', [['Ils sont toujours égaux', 'Seulement pour une vis à un filet.'], ['Le lead est la moitié du pas', 'Non.'], ['Le pas dépend du diamètre', 'Non.']], 'Double entrée : avance deux fois plus vite.'],
    ['Désignation « M12 × 1.75 » :', 'diamètre nominal 12 mm, pas 1.75 mm', [['12 filets par pouce', 'Désignation UN.'], ['pas 12 mm', 'Inversé.'], ['diamètre de fond 12 mm', 'Diamètre nominal (major).']], 'Profil ISO 68, 60°.'],
    ['Pour transmettre de la puissance (vis de presse, cric), on préfère…', 'filets carrés ou Acme', [['filets métriques ISO à 60°', 'Grand effet de coin : mauvais rendement.'], ['filets UNF', 'Fixation.'], ['n’importe lequel', 'Non.']], 'Diapositive Square and Acme threads.'],
    ['Une vis irréversible (self-locking) a nécessairement un rendement…', 'inférieur à 50 % (sans collier)', [['supérieur à 90 %', 'Non.'], ['égal à 100 %', 'Non.'], ['indépendant de f', 'Non.']], 'Conséquence de πfd_m > l.'],
    ['Les vis à billes (ball screws) sont…', 'à très haut rendement et généralement non irréversibles', [['toujours irréversibles', 'Frottement très faible.'], ['à filet carré', 'Non.'], ['réservées aux faibles charges', 'Non.']], 'Diapositive Ball screws.']
  ]);
  N('SC-N2', 'Pièges : assemblages boulonnés en traction', [
    ['La longueur de serrage $l$ comprend…', 'toutes les pièces comprimées, rondelles comprises', [['seulement la première plaque', 'Non.'], ['la longueur totale du boulon', 'Non.'], ['l’écrou', 'Non.']], 'Grip length.'],
    ['Une petite constante $C$ (boulon souple, pièces raides) est…', 'favorable : le boulon reprend peu de la charge extérieure', [['défavorable', 'C’est l’objectif de conception.'], ['sans importance', 'Elle gouverne la fatigue.'], ['impossible', 'C ≈ 0.15–0.3 courant.']], 'A good design target is to keep C small.'],
    ['Charge d’épreuve (proof load) :', 'charge maximale sans déformation permanente', [['charge de rupture', 'C’est A_t S_ut.'], ['précharge', 'F_i = 0.75 F_p.'], ['limite d’endurance', 'Non.']], 'F_p = A_t S_p.'],
    ['Avec les endurances du Tableau 8-17, faut-il encore appliquer $K_f$ ?', 'Non : elles sont totalement corrigées', [['Oui, toujours', 'Double comptage.'], ['Seulement pour la classe 8.8', 'Non.'], ['Oui pour les filets roulés', 'Non.']], 'Fully corrected endurance strengths.'],
    ['Le décollement se produit quand…', 'F_m = 0, soit P = F_i/(1 − C)', [['F_b = F_p', 'C’est la limite d’épreuve.'], ['P = F_i', 'Le facteur (1 − C) manque.'], ['C = 0.5', 'Non.']], 'n₀ = F_i/[P(1 − C)].']
  ]);
  N('SC-N3', 'Pièges : assemblages en cisaillement', [
    ['Pour éviter l’arrachement de bord (tear-out), on place les boulons à au moins…', '1.5 d du bord', [['0.5 d', 'Trop près.'], ['5 d', 'Excessif.'], ['d/2 du centre', 'Non.']], 'Diapositive Shear-out.'],
    ['Pour le matage, l’aire utilisée est…', 'la surface projetée t × d', [['la demi-surface cylindrique', 'Non.'], ['π d²/4', 'C’est le cisaillement.'], ['w × t', 'Traction.']], 'Bearing stress.'],
    ['Dans un groupe excentré, l’effort secondaire d’un boulon est proportionnel…', 'à sa distance au centre du groupe', [['à l’inverse de sa distance', 'Non.'], ['au nombre de boulons', 'Non.'], ['à rien : identique pour tous', 'Seulement si tous à même distance.']], "F''_n = M r_n/Σr²."],
    ['Les efforts primaire et secondaire se combinent…', 'vectoriellement', [['algébriquement', 'Directions différentes.'], ['par la plus grande', 'Non.'], ['quadratiquement toujours', 'Seulement s’ils sont perpendiculaires.']], 'Somme vectorielle.'],
    ['Si le filetage se trouve dans le plan de cisaillement, on utilise…', 'l’aire du fond de filet (minor diameter)', [['l’aire nominale', 'Non.'], ['A_t', 'Moins conservatif.'], ['l’aire de la tête', 'Non.']], 'Diapositive Failure by shear of bolt.']
  ]);
})();
