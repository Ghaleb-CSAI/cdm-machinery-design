/* Chapitre SH — Engrenages droits et hélicoïdaux : Lewis, Hertz, AGMA (SI) */
(function () {
  const { add, fmt: f, tx: t, sin, cos, tan, atan, PI, F } = CDM; const X = String.raw; const sq = Math.sqrt, ln = Math.log;
  const YT = [[12, .245], [13, .261], [14, .277], [15, .290], [16, .296], [17, .303], [18, .309], [19, .314], [20, .322], [21, .328], [22, .331], [24, .337], [26, .346], [28, .353], [30, .359], [34, .371], [38, .384], [43, .397], [50, .409], [60, .422], [75, .435], [100, .447], [150, .460], [300, .472], [400, .480]];
  const Y = N => { for (let i = 0; i < YT.length - 1; i++) { const [a, ya] = YT[i], [b, yb] = YT[i + 1]; if (N === a) return ya; if (N > a && N < b) return ya + (yb - ya) * (N - a) / (b - a); } return N >= 400 ? .48 : .245; };
  CDM.lewisY = Y; CDM.YT = YT;
  const KvSI = (Q, V) => { const B = 0.25 * (12 - Q) ** (2 / 3), A = 50 + 56 * (1 - B); return ((A + sq(200 * V)) / A) ** B; };
  const nList = [17, 18, 19, 20, 21, 22, 24, 26, 28, 30];

  add({ id: 'S01', ch: 'SH', kind: 'calc', n: 8, title: 'Équation de Lewis avec facteur dynamique', gen(R) {
    const N = R.pick(nList), m = R.pick([2, 2.5, 3, 4, 5]), Fw = Math.round(R.pick([3.2, 3.6, 4, 4.5]) * PI * m), H = R.pick([1.5, 2.2, 3, 4, 5.5, 7.5]), n = R.pick([600, 900, 1200, 1450, 1750]);
    const mat = R.pick([['AISI 1020 CD', 390], ['AISI 1035 CD', 460], ['AISI 1040 CD', 490], ['AISI 1050 CD', 580]]);
    const d = m * N, V = PI * d * n / 60000, Kv = (6.1 + V) / 6.1, Wt = 60000 * H / (PI * d * n) * 1000, y = Y(N), sig = Kv * Wt / (Fw * m * y), ns = mat[1] / sig;
    const NG = N * 3, yG = Y(NG);
    return {
      intro: X`Un pignon droit taillé (cut), ${N} dents, module ${m} mm, $\phi = 20^\circ$, largeur $F = ${Fw}$ mm, transmet ${H} kW à ${n} tr/min à une roue de ${NG} dents. Matériau ${mat[0]} ($S_y = ${mat[1]}$ MPa). Méthode de Lewis.`,
      fig: F.spur(N, NG), data: [['$N_P$', N], ['$m$', m + ' mm'], ['$F$', Fw + ' mm'], ['$H$', H + ' kW'], ['$n$', n + ' tr/min'], ['$S_y$', mat[1] + ' MPa']], tables: ['sh-010', 'sh-014'],
      ask: ['Facteur de forme $Y$', '$V$', '$K_v$', '$W_t$', 'Contrainte de flexion', 'Coefficient de sécurité'],
      steps: [
        { q: X`Facteur de forme de Lewis $Y$ du pignon (Tableau 14-2) ?`, a: y, u: '', s: 3, tol: 0.005, w: [[yG, X`C’est le $Y$ de la roue (${NG} dents) : on vérifie ici le pignon.`], [PI * y, X`$\pi Y$ = facteur $y$ de la forme en pas circulaire, pas utilisé dans la forme métrique $\sigma = W_t/(FmY)$.`], [Y(N + 4), 'Ligne voisine du tableau lue par erreur.'], [Y(N - 3), 'Ligne voisine du tableau lue par erreur.']], ok: X`Lecture directe du tableau pour $N = ${N}$ (charge en tête de dent).`, h: 'Tableau « Values of the Lewis Form Factor Y ».', sol: X`$Y(${N}) = ${t(y, 3)}$` },
        { q: 'Vitesse tangentielle $V$ ?', a: V, u: 'm/s', w: [[PI * d * n / 60, 'd en mm non converti.'], [d * n / 60000, 'π oublié.'], [PI * d * n / 60000 * 196.85, 'Converti en ft/min alors que la formule SI demande des m/s.']], ok: X`$V = \pi dn/60\,000$ ($d$ en mm).`, h: '', sol: X`$V = \dfrac{\pi(${d})(${n})}{60\,000} = ${t(V)}$ m/s` },
        { q: X`Facteur dynamique $K_v$ (profil taillé/fraisé) ?`, a: Kv, u: '', s: 4, w: [[(3.56 + sq(V)) / 3.56, 'Formule du profil taillé par génération (hobbed/shaped).'], [(3.05 + V) / 3.05, 'Formule de la fonte, profil moulé.'], [6.1 / (6.1 + V), X`Forme inverse des anciennes éditions ($K_v<1$ en dénominateur) : ici $K_v>1$ multiplie la charge.`]], ok: X`Profil taillé ou fraisé : $K_v = \dfrac{6.1+V}{6.1}$ (14-6b).`, h: 'Bien lire le procédé : cut/milled.', sol: X`$K_v = \dfrac{6.1+${t(V)}}{6.1} = ${t(Kv, 4)}$` },
        { q: X`Charge tangentielle $W_t$ ?`, a: Wt, u: 'N', w: [[Wt / 1000, 'Valeur en kN, la question demande des N.'], [Wt * 2, 'Rayon/diamètre.'], [Wt / cos(20), 'C’est la force totale sur la ligne d’action.']], ok: X`$W_t = 60\,000H/(\pi dn)$ kN $= H/V$.`, h: '', sol: X`$W_t = \dfrac{${H}\,000}{${t(V)}} = ${t(Wt)}$ N` },
        { q: X`Contrainte de flexion $\sigma$ ?`, a: sig, u: 'MPa', w: [[Wt / (Fw * m * y), X`$K_v$ oublié.`], [Kv * Wt / (Fw * PI * m * y), X`$p = \pi m$ utilisé avec $Y$ : la forme métrique est $\sigma = K_vW_t/(FmY)$.`], [Kv * Wt / (Fw * m * yG), X`$Y$ de la roue.`]], ok: X`$\sigma = \dfrac{K_vW_t}{FmY}$ (14-8), N et mm donnent des MPa.`, h: '', sol: X`$\sigma = \dfrac{${t(Kv, 4)}(${t(Wt)})}{${Fw}(${m})(${t(y, 3)})} = ${t(sig)}$ MPa` },
        { q: X`Coefficient de sécurité vis-à-vis de $S_y$ ?`, a: ns, u: '', w: [[sig / mat[1], 'Inversé.'], [mat[1] / (Wt / (Fw * m * y)), 'Sans K_v : sécurité surestimée.'], [mat[1] * 0.577 / sig, 'Ce n’est pas du cisaillement.']], ok: X`$n = S_y/\sigma$ (estimation de Lewis, sans fatigue ni fiabilité).`, h: '', sol: X`$n = ${mat[1]}/${t(sig)} = ${t(ns)}$` }
      ] };
  } });

  add({ id: 'S02', ch: 'SH', kind: 'calc', n: 7, title: 'Lewis : dimensionner la largeur de denture', gen(R) {
    const N = R.pick(nList), m = R.pick([2, 2.5, 3, 4]), H = R.pick([2, 3, 4, 5.5, 7.5, 11]), n = R.pick([900, 1200, 1450, 1750, 2900]), Sy = R.pick([350, 390, 460, 490, 540]), nd = R.pick([2, 2.5, 3]);
    const d = m * N, V = PI * d * n / 60000, Kv = (3.56 + sq(V)) / 3.56, Wt = H * 1000 / V, y = Y(N), sall = Sy / nd, Fw = Kv * Wt / (sall * m * y), p = PI * m;
    const verdict = Fw < 3 * p ? 'F < 3p : choisir un module plus petit' : Fw > 5 * p ? 'F > 5p : choisir un module plus grand' : 'Acceptable : 3p ≤ F ≤ 5p';
    const all = ['Acceptable : 3p ≤ F ≤ 5p', 'F < 3p : choisir un module plus petit', 'F > 5p : choisir un module plus grand', 'F > 5p : choisir un module plus petit'];
    return {
      intro: X`Pignon taillé par génération (hobbed), ${N} dents, module ${m} mm, transmet ${H} kW à ${n} tr/min. Acier $S_y = ${Sy}$ MPa, facteur de conception $n_d = ${nd}$. Déterminer la largeur $F$ par Lewis.`,
      fig: F.spur(N, N * 3), data: [['$N$', N], ['$m$', m + ' mm'], ['$H$', H + ' kW'], ['$n$', n + ' tr/min'], ['$S_y$', Sy + ' MPa'], ['$n_d$', nd]], tables: ['sh-010', 'sh-014'],
      ask: ['Contrainte admissible', '$K_v$', 'Largeur $F$', 'Vérification 3p–5p'],
      steps: [
        { q: 'Contrainte admissible ?', a: sall, u: 'MPa', w: [[Sy * nd, 'On divise par le facteur de conception.'], [0.577 * Sy / nd, 'Pas de cisaillement ici.'], [Sy, 'Facteur de conception oublié.']], ok: X`$\sigma_{all} = S_y/n_d$.`, h: '', sol: X`$\sigma_{all} = ${Sy}/${nd} = ${t(sall)}$ MPa` },
        { q: X`$K_v$ (hobbed) ?`, a: Kv, u: '', s: 4, w: [[(6.1 + V) / 6.1, 'Formule du profil taillé à la fraise (cut).'], [sq((5.56 + sq(V)) / 5.56), 'Formule rectifié/rasé.'], [(3.56 + V) / 3.56, X`Racine de $V$ oubliée.`]], ok: X`$K_v = (3.56+\sqrt V)/3.56$ (14-6c).`, h: X`$V = ${t(V)}$ m/s.`, sol: X`$V = ${t(V)}$ m/s, $K_v = ${t(Kv, 4)}$` },
        { q: 'Largeur de denture $F$ ?', a: Fw, u: 'mm', w: [[Wt / (sall * m * y), 'K_v oublié.'], [Kv * Wt / (Sy * m * y), 'Facteur de conception oublié.'], [Kv * Wt / (sall * PI * m * y), 'p au lieu de m.']], ok: X`$F = \dfrac{K_vW_t}{\sigma_{all}mY}$.`, h: X`$W_t = H/V = ${t(Wt)}$ N, $Y = ${t(y, 3)}$.`, sol: X`$F = \dfrac{${t(Kv, 4)}(${t(Wt)})}{${t(sall)}(${m})(${t(y, 3)})} = ${t(Fw)}$ mm` },
        { q: X`Vérification avec la règle $3p \le F \le 5p$ ($p = ${t(p)}$ mm) ?`, a: verdict, w: all.filter(x => x !== verdict).slice(0, 3).map(x => [x, x.includes('plus petit') && x.includes('> 5p') ? 'Un module plus petit demanderait une largeur encore plus grande.' : 'Comparer F avec 3p = ' + f(3 * p) + ' mm et 5p = ' + f(5 * p) + ' mm.']), ok: X`Règle du cours : $3p \le F \le 5p$. Si $F$ est trop grand, les dents sont trop petites : augmenter $m$. Si trop petit, diminuer $m$.`, h: '', sol: X`$3p = ${t(3 * p)}$, $5p = ${t(5 * p)}$, $F = ${t(Fw)}$ mm → ${verdict}` }
      ] };
  } });

  add({ id: 'S03', ch: 'SH', kind: 'calc', n: 7, title: 'Contrainte de contact de Hertz (forme de Lewis)', gen(R) {
    const Np = R.pick(nList), Ng = R.int(40, 90), m = R.pick([2.5, 3, 4, 5]), phi = 20, Fw = R.pick([30, 35, 40, 50, 60]), Wt = R.pick([1500, 2000, 2500, 3200, 4000, 5000]), Kv = R.r(1.15, 1.6, 0.05), Cp = 191;
    const dp = m * Np, dg = m * Ng, r1 = dp * sin(phi) / 2, r2 = dg * sin(phi) / 2, S = 1 / r1 + 1 / r2, sc = Cp * sq(Kv * Wt / (Fw * cos(phi)) * S);
    return {
      intro: X`Paire d’engrenages droits en acier ($C_p = 191\ \sqrt{\text{MPa}}$) : pignon ${Np} dents, roue ${Ng} dents, module ${m} mm, $\phi = 20^\circ$, $F = ${Fw}$ mm, $W_t = ${Wt}$ N, $K_v = ${t(Kv)}$.`,
      fig: F.spur(Np, Ng), data: [['$m$', m + ' mm'], ['$N_P$ / $N_G$', Np + ' / ' + Ng], ['$F$', Fw + ' mm'], ['$W_t$', Wt + ' N'], ['$K_v$', f(Kv)], ['$C_p$', '191 √MPa']], tables: ['sh-056'],
      ask: ['$r_1$', '$r_2$', '$1/r_1 + 1/r_2$', '$\\sigma_C$'],
      steps: [
        { q: X`Rayon de courbure du pignon au point primitif $r_1$ ?`, a: r1, u: 'mm', w: [[dp / 2, X`Le rayon de courbure de la développante au point primitif vaut $r\sin\phi$, pas $r$.`], [dp * sin(phi), 'Il faut d/2.'], [dp / 2 * cos(phi), 'C’est le rayon de base.']], ok: X`$r_1 = \dfrac{d_P\sin\phi}{2}$ (14-12).`, h: 'Longueur du segment de ligne d’action entre le point de tangence au cercle de base et le point primitif.', sol: X`$r_1 = \dfrac{${dp}\sin20^\circ}{2} = ${t(r1)}$ mm` },
        { q: X`Rayon de courbure de la roue $r_2$ ?`, a: r2, u: 'mm', w: [[dg / 2, 'Rayon primitif au lieu du rayon de courbure.'], [dg * sin(phi), 'Il faut d/2.'], [r1, 'Celui du pignon.']], ok: X`$r_2 = d_G\sin\phi/2$.`, h: '', sol: X`$r_2 = ${t(r2)}$ mm` },
        { q: X`$\dfrac{1}{r_1}+\dfrac{1}{r_2}$ ?`, a: S, u: 'mm⁻¹', s: 3, w: [[1 / r1 - 1 / r2, 'Signe moins : réservé à un engrenage intérieur.'], [1 / (r1 + r2), 'Inverse de la somme ≠ somme des inverses.'], [2 / dp + 2 / dg, 'Rayons primitifs au lieu des rayons de courbure.']], ok: 'Engrenage extérieur : courbures convexes qui s’additionnent.', h: '', sol: X`$\dfrac{1}{${t(r1)}}+\dfrac{1}{${t(r2)}} = ${t(S)}$ mm⁻¹` },
        { q: X`Contrainte de contact $|\sigma_C|$ ?`, a: sc, u: 'MPa', w: [[Cp * sq(Kv * Wt / Fw * S), X`$\cos\phi$ oublié : la force normale vaut $W_t/\cos\phi$.`], [Cp * Kv * Wt / (Fw * cos(phi)) * S, 'Racine carrée oubliée.'], [Cp * sq(Kv * Wt / (Fw * cos(phi)) * (2 / dp + 2 / dg)), 'Rayons primitifs.']], ok: X`$\sigma_C = -C_p\left[\dfrac{K_vW_t}{F\cos\phi}\left(\dfrac{1}{r_1}+\dfrac{1}{r_2}\right)\right]^{1/2}$ (14-14) ; négatif car compression.`, h: '', sol: X`$|\sigma_C| = 191\sqrt{\dfrac{${t(Kv)}(${Wt})}{${Fw}\cos20^\circ}(${t(S)})} = ${t(sc)}$ MPa` }
      ] };
  } });

  add({ id: 'S04', ch: 'SH', kind: 'calc', n: 7, title: 'AGMA : facteur dynamique Kv et vitesse maximale', gen(R) {
    const Q = R.pick([5, 6, 7, 8, 9, 10, 11]), d = R.pick([60, 80, 100, 120, 150, 200]), n = R.pick([900, 1200, 1450, 1750, 2900]);
    const V = PI * d * n / 60000, B = 0.25 * (12 - Q) ** (2 / 3), A = 50 + 56 * (1 - B), Kv = ((A + sq(200 * V)) / A) ** B, Vm = (A + (Q - 3)) ** 2 / 200;
    const ok = V <= Vm ? 'Oui : V ≤ V_max' : 'Non : V > V_max, augmenter la qualité Q_v';
    return {
      intro: X`Engrenage de qualité AGMA $Q_v = ${Q}$, diamètre primitif ${d} mm, ${n} tr/min. Calculer le facteur dynamique AGMA (unités SI).`,
      fig: F.spur(20, 50), data: [['$Q_v$', Q], ['$d$', d + ' mm'], ['$n$', n + ' tr/min']], tables: ['sh-059', 'sh-060'],
      ask: ['$B$', '$A$', '$K_v$', 'Vitesse maximale'],
      steps: [
        { q: X`Exposant $B$ ?`, a: B, u: '', s: 4, w: [[0.25 * (12 - Q) ** 1.5, 'Exposant 3/2 au lieu de 2/3.'], [(12 - Q) ** (2 / 3), 'Facteur 0.25 oublié.'], [0.25 * (12 - Q), 'Exposant oublié.'], [0.25 * Q ** (2 / 3), X`$Q_v$ au lieu de $(12-Q_v)$.`]], ok: X`$B = 0.25(12-Q_v)^{2/3}$ (14-28).`, h: '', sol: X`$B = 0.25(12-${Q})^{2/3} = ${t(B, 4)}$` },
        { q: X`Constante $A$ ?`, a: A, u: '', s: 4, w: [[50 + 56 * B, X`$56(1-B)$, pas $56B$.`], [56 * (1 - B), '50 oublié.'], [50 - 56 * (1 - B), 'Signe.']], ok: X`$A = 50+56(1-B)$.`, h: '', sol: X`$A = 50+56(1-${t(B, 4)}) = ${t(A, 4)}$` },
        { q: X`$K_v$ ?`, a: Kv, u: '', s: 4, w: [[(A + sq(200 * V)) / A, X`Exposant $B$ oublié.`], [((A + sq(200 * V * 196.85)) / A) ** B, 'V en ft/min dans la forme SI (le 200 est déjà la conversion).'], [((A + 200 * V) / A) ** B, X`Racine oubliée : $\sqrt{200V}$.`]], ok: X`$K_v = \left(\dfrac{A+\sqrt{200V}}{A}\right)^B$, $V$ en m/s (14-27).`, h: X`$V = ${t(V)}$ m/s.`, sol: X`$K_v = \left(\dfrac{${t(A, 4)}+\sqrt{200(${t(V)})}}{${t(A, 4)}}\right)^{${t(B, 4)}} = ${t(Kv, 4)}$` },
        { q: X`La vitesse est-elle admissible ($V_{max} = [A+(Q_v-3)]^2/200$) ?`, a: ok, w: [[ok.startsWith('Oui') ? 'Non : V > V_max, augmenter la qualité Q_v' : 'Oui : V ≤ V_max', X`$V_{max} = ${t(Vm)}$ m/s et $V = ${t(V)}$ m/s.`], ['On ne peut pas conclure sans $K_v$', 'La comparaison porte sur les vitesses.'], ['Oui car $K_v < 2$', 'K_v n’est pas un critère de vitesse.']], ok: X`$V_{max} = \dfrac{[A+(Q_v-3)]^2}{200} = ${t(Vm)}$ m/s (14-29).`, h: '', sol: X`$V_{max} = ${t(Vm)}$ m/s ; $V = ${t(V)}$ m/s → ${ok}` }
      ] };
  } });

  const CMA = { 'ouvert (open gearing)': [0.247, 0.0167, -0.765e-4], 'commercial fermé (commercial enclosed)': [0.127, 0.0158, -0.930e-4], 'précision fermé (precision enclosed)': [0.0675, 0.0128, -0.926e-4], 'extra-précision': [0.0036, 0.0102, -0.822e-4] };
  add({ id: 'S05', ch: 'SH', kind: 'calc', n: 8, title: 'AGMA : facteur de répartition de charge KH (Km)', gen(R) {
    const kind = R.pick(Object.keys(CMA)); const [A, Bc, C] = CMA[kind]; const b = R.pick([20, 25, 30, 40, 50, 60, 80, 100]); const d = R.pick([60, 75, 90, 110, 140, 180]);
    const crowned = R.f() < 0.2, Cmc = crowned ? 0.8 : 1; const Cpm = 1, Ce = 1;
    let r = b / (10 * d); const rr = Math.max(r, 0.05);
    const Cpf = b <= 25 ? rr - 0.025 : rr - 0.0375 + 4.92e-4 * b; const Fin = b / 25.4, Cma = A + Bc * Fin + C * Fin * Fin; const KH = 1 + Cmc * (Cpf * Cpm + Cma * Ce);
    const CpfNo = b <= 25 ? r - 0.025 : r - 0.0375 + 4.92e-4 * b; const CmaMM = A + Bc * b + C * b * b;
    return {
      intro: X`Engrenage ${kind}, dents ${crowned ? 'bombées (crowned)' : 'non bombées'}, pignon entre paliers avec $S_1/S < 0.175$, largeur $b = ${b}$ mm, $d_P = ${d}$ mm, aucun réglage à l’assemblage ($C_e = 1$).`,
      fig: F.shaft(300, [{ x: 140, lab: 'pignon' }], {}), data: [['$b$', b + ' mm'], ['$d_P$', d + ' mm'], ['Montage', kind], ['$C_{mc}$', crowned ? '0.8' : '1']], tables: ['sh-066', 'sh-067', 'sh-068', 'sh-072'],
      ask: ['$C_{pf}$', '$C_{ma}$', '$K_H$'],
      steps: [
        { q: X`Facteur de proportion du pignon $C_{pf}$ ?`, a: Cpf, u: '', s: 3, tol: 0.03, w: [[CpfNo, X`$b/(10d) = ${t(r, 3)} < 0.05$ : il faut prendre 0.05.`], [b <= 25 ? rr - 0.0375 + 4.92e-4 * b : rr - 0.025, 'Mauvaise ligne de (14-32) pour cette largeur.'], [rr - 0.0375 + 0.0125 * b, 'Ligne en pouces utilisée avec b en mm.'], [r, 'Seulement b/(10d), sans le reste de la formule.']], ok: X`(14-32) en mm : $b\le25$ : $\frac{b}{10d}-0.025$ ; $25<b\le425$ : $\frac{b}{10d}-0.0375+4.92(10^{-4})b$ ; et $\frac{b}{10d} \ge 0.05$.`, h: 'Vérifier d’abord le rapport b/(10d).', sol: X`$\dfrac{b}{10d} = ${t(r, 3)}${r < 0.05 ? X`\to 0.05` : ''}$ ; $C_{pf} = ${t(Cpf, 3)}$` },
        { q: X`Facteur d’alignement de l’engrènement $C_{ma}$ ?`, a: Cma, u: '', s: 3, tol: 0.03, w: [[CmaMM, X`$F$ en mm dans (14-34) : le Tableau 14-9 est en pouces.`], [A + Bc * b / 10 + C * (b / 10) ** 2, 'F converti en cm au lieu de pouces.'], [A + Bc * Fin * 2 + C * Fin * Fin, 'Coefficient B appliqué deux fois.'], [CMA['ouvert (open gearing)'] === CMA[kind] ? CMA['commercial fermé (commercial enclosed)'][0] + CMA['commercial fermé (commercial enclosed)'][1] * Fin + CMA['commercial fermé (commercial enclosed)'][2] * Fin * Fin : CMA['ouvert (open gearing)'][0] + CMA['ouvert (open gearing)'][1] * Fin + CMA['ouvert (open gearing)'][2] * Fin * Fin, 'Mauvaise ligne du Tableau 14-9.']], ok: X`$C_{ma} = A+BF+CF^2$ avec $F$ en pouces (Tableau 14-9, astérisque).`, h: X`$F = ${t(Fin, 3)}$ in.`, sol: X`$C_{ma} = ${A}+${Bc}(${t(Fin, 3)})+(${C})(${t(Fin, 3)})^2 = ${t(Cma, 3)}$` },
        { q: X`$K_H = C_{mf}$ ?`, a: KH, u: '', s: 4, tol: 0.01, w: [[Cmc * (Cpf * Cpm + Cma * Ce), X`Le « 1 + » a été oublié.`], [1 + (crowned ? 1 : 0.8) * (Cpf + Cma), X`$C_{mc}$ : 1 pour dents non bombées, 0.8 pour bombées.`], [1 + Cmc * (Cpf * 1.1 + Cma), X`$C_{pm} = 1.1$ seulement si $S_1/S \ge 0.175$.`], [1 + Cmc * (Cpf + CmaMM), X`$C_{ma}$ calculé avec $F$ en mm.`], [1 + Cmc * (CpfNo + Cma), X`Plancher $b/(10d)\ge0.05$ non appliqué.`]], ok: X`$K_H = 1+C_{mc}(C_{pf}C_{pm}+C_{ma}C_e)$ (14-30).`, h: '', sol: X`$K_H = 1+${Cmc}(${t(Cpf, 3)}\cdot1+${t(Cma, 3)}\cdot1) = ${t(KH, 4)}$` }
      ] };
  } });

  add({ id: 'S06', ch: 'SH', kind: 'calc', n: 7, title: 'AGMA : facteur de taille Ks et cycles', gen(R) {
    const N = R.pick(nList), m = R.pick([3, 4, 5, 6, 8]), b = Math.round(R.pick([3.5, 4, 4.5]) * PI * m / 5) * 5, Lh = R.pick([5000, 8000, 12000, 20000, 30000]), n = R.pick([600, 900, 1200, 1750]);
    const y = Y(N), Fin = b / 25.4, P = 25.4 / m, Ks0 = 1.192 * (Fin * sq(y) / P) ** 0.0535, Ks = Math.max(1, Ks0), Ksb = Math.max(1, 1.192 * (b * sq(y) / m) ** 0.0535), Nc = 60 * Lh * n, YN = 1.3558 * Nc ** -0.0178;
    return {
      intro: X`Pignon de ${N} dents ($Y = ${t(y, 3)}$), module ${m} mm, largeur $b = ${b}$ mm, ${n} tr/min, durée visée ${Lh} h. On veut $K_s$ (par (a), forme en pouces) et $Y_N$.`,
      fig: F.spur(N, N * 2), data: [['$N$', N], ['$Y$', f(y, 3)], ['$m$', m + ' mm'], ['$b$', b + ' mm'], ['$n$', n + ' tr/min'], ['Durée', Lh + ' h']], tables: ['sh-080'],
      ask: ['$F$ (in) et $P$', '$K_s$', 'Nombre de cycles', '$Y_N$'],
      steps: [
        { q: X`Pas diamétral équivalent $P$ ?`, a: P, u: 'dents/in', s: 4, w: [[m / 25.4, 'Inversé : P = 25.4/m.'], [m, 'Le module n’est pas un pas diamétral.'], [PI / m, 'π/m n’est pas P.']], ok: X`$P = 25.4/m$.`, h: '', sol: X`$P = 25.4/${m} = ${t(P, 4)}$ dents/in ; $F = ${b}/25.4 = ${t(Fin, 3)}$ in` },
        { q: X`Facteur de taille $K_s$ ?`, a: Ks, u: '', s: 3, tol: 0.008, w: [[Ksb, 'b (mm) et m (mm) mis directement dans la formule en pouces.'], [1.192 * (Fin * y / P) ** 0.0535 < 1 ? 1.004 : 1.192 * (Fin * y / P) ** 0.0535, X`Racine de $Y$ oubliée.`], [Ks0 < 1 ? Ks0 : 1 / Ks0, Ks0 < 1 ? X`$K_s < 1$ : on prend $K_s = 1$.` : X`$K_s = 1/k_b$ : inverse mal appliqué.`]], ok: X`$K_s = 1.192\left(\dfrac{F\sqrt Y}{P}\right)^{0.0535}$ avec $F$ en in ; si $K_s<1$, prendre 1.`, h: '', sol: X`$K_s = 1.192\left(\dfrac{${t(Fin, 3)}\sqrt{${t(y, 3)}}}{${t(P, 4)}}\right)^{0.0535} = ${t(Ks0, 4)}${Ks0 < 1 ? X`\to 1` : ''}$` },
        { q: 'Nombre de cycles de charge du pignon ?', a: Nc, u: 'cycles', w: [[Lh * n, 'Heures × tr/min : il manque 60 min/h.'], [Lh * n * 3600, '3600 au lieu de 60.'], [60 * Lh * n / 2, 'Pas de division.']], ok: X`$N = 60\,L_h\,n$ (une charge par tour pour une dent du pignon).`, h: '', sol: X`$N = 60(${Lh})(${n}) = ${t(Nc)}$` },
        { q: X`Facteur de cycles en flexion $Y_N$ (Fig. 14-14, $1.3558N^{-0.0178}$) ?`, a: YN, u: '', s: 4, tol: 0.004, w: [[1.4488 * Nc ** -0.023, X`C’est $Z_N$ (contact), Fig. 14-15.`], [1, X`$Y_N = 1$ seulement à $10^7$ cycles.`], [1.6831 * Nc ** -0.0323, 'Courbe basse de la Fig. 14-14 (utilisée seulement pour des cas spécifiques).']], ok: X`$Y_N = 1.3558N^{-0.0178}$ pour $N>3\times10^6$.`, h: '', sol: X`$Y_N = 1.3558(${t(Nc)})^{-0.0178} = ${t(YN, 4)}$` }
      ] };
  } });

  add({ id: 'S07', ch: 'SH', kind: 'calc', n: 8, title: 'AGMA : contrainte de flexion et coefficient SF', gen(R) {
    const Wt = R.pick([1800, 2400, 3000, 3800, 4500, 6000]), Ko = R.pick([1, 1.25, 1.5]), Kv = R.r(1.1, 1.5, 0.02), Ks = R.r(1, 1.08, 0.01), b = R.pick([30, 40, 50, 60]), m = R.pick([3, 4, 5]), KH = R.r(1.15, 1.35, 0.01), KB = 1, YJ = R.r(0.30, 0.40, 0.01), YJg = YJ + 0.06;
    const HB = R.pick([200, 240, 280, 300, 340]), Nc = R.pick([1e7, 1e8, 1e9]), R0 = R.pick([0.99, 0.999, 0.9]);
    const s = Wt * Ko * Kv * Ks / (b * m) * KH * KB / YJ, St = 0.533 * HB + 88.3, YN = Nc === 1e7 ? 1 : 1.3558 * Nc ** -0.0178, KR = R0 === 0.99 ? 1 : R0 === 0.999 ? 1.25 : 0.85, SF = St * YN / (KR * s);
    return {
      intro: X`Pignon droit (SI) : $W_t = ${Wt}$ N, $K_o = ${Ko}$, $K_v = ${t(Kv)}$, $K_s = ${t(Ks)}$, $b = ${b}$ mm, $m_t = ${m}$ mm, $K_H = ${t(KH)}$, $K_B = 1$, $Y_J = ${t(YJ)}$ (pignon) et ${t(YJg)} (roue). Acier traversant grade 1, ${HB} HB. Durée ${t(Nc)} cycles, fiabilité ${R0}, $Y_\theta = 1$.`,
      fig: F.spur(20, 50), data: [['$W_t$', Wt + ' N'], ['$K_o$', Ko], ['$K_v$', f(Kv)], ['$K_s$', f(Ks)], ['$b$', b + ' mm'], ['$m_t$', m + ' mm'], ['$K_H$', f(KH)], ['$Y_J$', f(YJ)], ['HB', HB], ['R', R0]], tables: ['sh-025', 'sh-034', 'sh-080', 'sh-082'],
      ask: ['$\\sigma$', '$S_t$', '$K_R$', '$S_F$'],
      steps: [
        { q: X`Contrainte de flexion AGMA $\sigma$ du pignon ?`, a: s, u: 'MPa', w: [[s * YJ / YJg, X`$Y_J$ de la roue utilisé pour le pignon.`], [Wt * Kv * Ks / (b * m) * KH / YJ, X`$K_o$ oublié.`], [Wt * Ko * Kv * Ks / (b * m) / (KH * YJ), X`$K_H$ au dénominateur.`], [Wt * Ko * Kv * Ks / (b * PI * m) * KH / YJ, X`$p = \pi m$ au lieu de $m_t$.`]], ok: X`$\sigma = W^tK_oK_vK_s\dfrac{1}{bm_t}\dfrac{K_HK_B}{Y_J}$ (14-15).`, h: '', sol: X`$\sigma = ${Wt}(${Ko})(${t(Kv)})(${t(Ks)})\dfrac{1}{${b}(${m})}\dfrac{${t(KH)}(1)}{${t(YJ)}} = ${t(s)}$ MPa` },
        { q: X`Résistance en flexion AGMA $S_t$ (grade 1) ?`, a: St, u: 'MPa', w: [[0.703 * HB + 113, 'Formule du grade 2.'], [0.533 * HB, X`Constante +88.3 oubliée.`], [2.22 * HB + 200, X`C’est $S_c$ (contact).`]], ok: X`Fig. 14-2 (SI) : $S_t = 0.533H_B+88.3$ MPa.`, h: '', sol: X`$S_t = 0.533(${HB})+88.3 = ${t(St)}$ MPa` },
        { q: X`Facteur de fiabilité $K_R$ pour R = ${R0} ?`, a: KR, u: '', s: 3, tol: 0.01, w: [[R0 === 0.99 ? 1.25 : 1, X`Tableau 14-10 : 0.99 → 1.00 ; 0.999 → 1.25 ; 0.9 → 0.85.`], [1 / KR === KR ? 0.7 : 1 / KR, X`Inverse : $K_R$ divise la résistance.`], [R0 === 0.9 ? 1 : 0.85, 'Ligne voisine du tableau.'], [1.5, 'Valeur pour 0.9999.']], ok: 'Tableau 14-10.', h: '', sol: X`$K_R = ${KR}$` },
        { q: X`Coefficient de sécurité en flexion $S_F$ ?`, a: SF, u: '', s: 3, w: [[St / s, X`$Y_N$ et $K_R$ oubliés.`], [St * YN * KR / s, X`$K_R$ au numérateur.`], [s / (St * YN / KR), 'Inversé.'], [0.7 * St * YN / (KR * s), 'Réduction de 30 % appliquée alors que la flexion n’est pas alternée.']], ok: X`$S_F = \dfrac{S_tY_N/(Y_\theta Y_Z)}{\sigma}$ (14-41).`, h: X`$Y_N = ${t(YN, 4)}$.`, sol: X`$S_F = \dfrac{${t(St)}(${t(YN, 4)})/(1\cdot${KR})}{${t(s)}} = ${t(SF)}$` }
      ] };
  } });

  add({ id: 'S08', ch: 'SH', kind: 'calc', n: 8, title: 'AGMA : contrainte de contact et coefficient SH', gen(R) {
    const Np = R.pick([18, 20, 22, 24, 26]), mG = R.pick([2, 2.5, 3, 3.5, 4]), Ng = Math.round(Np * mG), m = R.pick([3, 4, 5]), phi = 20, b = R.pick([35, 40, 50, 60]);
    const Wt = R.pick([2000, 2500, 3200, 4000, 5000]), Ko = R.pick([1, 1.25]), Kv = R.r(1.1, 1.45, 0.02), Ks = 1, KH = R.r(1.15, 1.3, 0.01), ZE = 191, HB = R.pick([200, 240, 280, 320]), ZN = R.pick([1, 0.9, 0.95]);
    const mg = Ng / Np, dp = m * Np, I = cos(phi) * sin(phi) / 2 * mg / (mg + 1), sc = ZE * sq(Wt * Ko * Kv * Ks * KH / (dp * b * I)), Sc = 2.22 * HB + 200, SH = Sc * ZN / sc;
    return {
      intro: X`Engrenage droit extérieur en acier ($Z_E = 191\ \sqrt{\text{MPa}}$) : pignon ${Np} dents, roue ${Ng} dents, $m = ${m}$ mm, $\phi = 20^\circ$, $b = ${b}$ mm. $W_t = ${Wt}$ N, $K_o = ${Ko}$, $K_v = ${t(Kv)}$, $K_s = 1$, $K_H = ${t(KH)}$, $Z_R = 1$. Pignon grade 1, ${HB} HB, $Z_N = ${ZN}$, $K_R = Y_\theta = 1$, $Z_W = 1$.`,
      fig: F.spur(Np, Ng), data: [['$N_P$ / $N_G$', Np + ' / ' + Ng], ['$m$', m + ' mm'], ['$b$', b + ' mm'], ['$W_t$', Wt + ' N'], ['$K_v$', f(Kv)], ['$K_H$', f(KH)], ['HB', HB], ['$Z_N$', ZN]], tables: ['sh-027', 'sh-045', 'sh-056'],
      ask: ['$Z_I$', '$\\sigma_c$', '$S_c$', '$S_H$'],
      steps: [
        { q: X`Facteur géométrique de contact $Z_I$ (I) ?`, a: I, u: '', s: 3, tol: 0.01, w: [[cos(phi) * sin(phi) / 2 * mg / (mg - 1), X`$m_G/(m_G-1)$ : forme pour engrenage intérieur.`], [cos(phi) * sin(phi) * mg / (mg + 1), X`Le facteur 2 du dénominateur ($2m_N$) a été oublié.`], [cos(phi) * sin(phi) / 2, X`Facteur $m_G/(m_G+1)$ oublié.`]], ok: X`$I = \dfrac{\cos\phi_t\sin\phi_t}{2m_N}\dfrac{m_G}{m_G+1}$, $m_N = 1$ en denture droite (14-23).`, h: X`$m_G = ${t(mg, 4)}$.`, sol: X`$I = \dfrac{\cos20^\circ\sin20^\circ}{2}\cdot\dfrac{${t(mg, 4)}}{${t(mg, 4)}+1} = ${t(I, 4)}$` },
        { q: X`Contrainte de contact $\sigma_c$ ?`, a: sc, u: 'MPa', w: [[ZE * sq(Wt * Ko * Kv * Ks * KH / (m * Ng * b * I)), X`Diamètre de la roue au lieu de $d_{w1}$ (pignon).`], [ZE * Wt * Ko * Kv * Ks * KH / (dp * b * I), 'Racine carrée oubliée.'], [ZE * sq(Wt * Kv * KH / (dp * b * I)), X`$K_o$ oublié.`], [ZE * sq(Wt * Ko * Kv * Ks * KH / (dp * b * cos(phi) * sin(phi) / 2)), X`$Z_I$ sans le facteur $m_G/(m_G+1)$.`]], ok: X`$\sigma_c = Z_E\sqrt{W^tK_oK_vK_s\dfrac{K_H}{d_{w1}b}\dfrac{Z_R}{Z_I}}$ (14-16).`, h: X`$d_{w1} = ${dp}$ mm.`, sol: X`$\sigma_c = 191\sqrt{\dfrac{${Wt}(${Ko})(${t(Kv)})(1)(${t(KH)})}{${dp}(${b})(${t(I, 4)})}} = ${t(sc)}$ MPa` },
        { q: X`Résistance au contact $S_c$ (grade 1) ?`, a: Sc, u: 'MPa', w: [[2.41 * HB + 237, 'Grade 2.'], [0.533 * HB + 88.3, X`C’est $S_t$ (flexion).`], [2.22 * HB, '+200 oublié.']], ok: X`Fig. 14-5 (SI) : $S_c = 2.22H_B+200$ MPa.`, h: '', sol: X`$S_c = 2.22(${HB})+200 = ${t(Sc)}$ MPa` },
        { q: X`Coefficient de sécurité à l’usure $S_H$ ?`, a: SH, u: '', s: 3, w: [[(Sc * ZN / sc) ** 2, X`$S_H^2$ sert à comparer avec $S_F$, mais $S_H$ lui-même est un rapport de contraintes.`], [Sc / sc, X`$Z_N$ oublié.`], [sc / (Sc * ZN), 'Inversé.'], [(0.533 * HB + 88.3) * ZN / sc, X`$S_t$ (flexion) utilisé au lieu de $S_c$.`]], ok: X`$S_H = \dfrac{S_cZ_NZ_W/(Y_\theta Y_Z)}{\sigma_c}$ (14-42).`, h: '', sol: X`$S_H = \dfrac{${t(Sc)}(${ZN})}{${t(sc)}} = ${t(SH)}$` }
      ] };
  } });

  add({ id: 'S09', ch: 'SH', kind: 'calc', n: 7, title: 'Flexion ou usure : quelle menace domine ?', gen(R) {
    const SF = R.r(1.4, 4.5, 0.05), SH = R.r(1.05, 2.0, 0.05), k = R.pick([1.5, 2, 2.5]);
    const crit = SF < SH * SH ? 'Flexion' : 'Usure (contact)';
    return {
      intro: X`Une analyse AGMA donne pour le pignon $S_F = ${t(SF)}$ en flexion et $S_H = ${t(SH)}$ à l’usure. On compare les deux menaces puis on étudie une surcharge de facteur ${k}.`,
      fig: F.spur(20, 48), data: [['$S_F$', f(SF)], ['$S_H$', f(SH)], ['Surcharge', '× ' + k]], tables: ['sh-087', 'sh-088'],
      ask: ['Grandeur comparable à $S_F$', 'Menace principale', '$S_F$ sous surcharge', '$S_H$ sous surcharge'],
      steps: [
        { q: X`Quelle grandeur comparer à $S_F$ ?`, a: SH * SH, u: '', s: 3, w: [[SH, X`$\sigma_c \propto \sqrt{W_t}$ : $S_H$ n’est pas linéaire en charge.`], [sq(SH), 'Racine : inverse du bon sens.'], [2 * SH, 'Doublement arbitraire.']], ok: X`$\sigma \propto W_t$ mais $\sigma_c \propto \sqrt{W_t}$ : on compare $S_F$ à $S_H^2$.`, h: '', sol: X`$S_H^2 = ${t(SH * SH)}$` },
        { q: 'Menace principale ?', a: crit, w: [[crit === 'Flexion' ? 'Usure (contact)' : 'Flexion', X`Comparer $S_F = ${t(SF)}$ et $S_H^2 = ${t(SH * SH)}$.`], ['Les deux sont équivalentes', 'Seulement si S_F = S_H².'], ['On ne peut pas comparer flexion et usure', 'Si : via S_H².']], ok: 'La plus petite des deux valeurs (S_F, S_H²) indique la menace dominante.', h: '', sol: X`$\min(${t(SF)},\ ${t(SH * SH)})$ → ${crit}` },
        { q: X`$S_F$ si la charge est multipliée par ${k} ?`, a: SF / k, u: '', s: 3, w: [[SF / sq(k), 'σ (flexion) est linéaire en charge.'], [SF / k / k, 'Divisé deux fois.'], [SF * k, 'La sécurité diminue.']], ok: X`$\sigma \propto W_t \Rightarrow S_F/k$.`, h: '', sol: X`$${t(SF)}/${k} = ${t(SF / k)}$` },
        { q: X`$S_H$ si la charge est multipliée par ${k} ?`, a: SH / sq(k), u: '', s: 3, w: [[SH / k, X`$\sigma_c \propto \sqrt{W_t}$ : on divise par $\sqrt{k}$.`], [SH / k / k, 'Divisé par k².'], [SH * sq(k), 'La sécurité diminue.']], ok: X`$\sigma_c \propto \sqrt{W_t} \Rightarrow S_H/\sqrt k$.`, h: '', sol: X`$${t(SH)}/\sqrt{${k}} = ${t(SH / sq(k))}$` }
      ] };
  } });

  add({ id: 'S10', ch: 'SH', kind: 'calc', n: 7, title: 'Largeur de denture pour atteindre un SH visé', gen(R) {
    const Np = R.pick([18, 20, 24]), mg = R.pick([2.5, 3, 4]), m = R.pick([3, 4, 5]), dp = m * Np, Wt = R.pick([2500, 3000, 4000, 5000]), Ko = 1.25, Kv = R.r(1.15, 1.4, 0.02), KH = R.r(1.2, 1.3, 0.01), HB = R.pick([250, 280, 300]), SHt = R.pick([1.1, 1.2, 1.3]), ZN = 0.95;
    const I = cos(20) * sin(20) / 2 * mg / (mg + 1), Sc = 2.22 * HB + 200, sall = Sc * ZN / SHt, b = Wt * Ko * Kv * KH / (dp * I) * (191 / sall) ** 2;
    return {
      intro: X`Pignon acier/acier, $d_P = ${dp}$ mm, $m_G = ${mg}$, $\phi = 20^\circ$ ; $W_t = ${Wt}$ N, $K_o = 1.25$, $K_v = ${t(Kv)}$, $K_s = 1$, $K_H = ${t(KH)}$ (supposé constant). ${HB} HB grade 1, $Z_N = 0.95$, $K_R = Y_\theta = Z_W = 1$. On vise $S_H = ${SHt}$.`,
      fig: F.spur(Np, Np * mg), data: [['$d_P$', dp + ' mm'], ['$m_G$', mg], ['$W_t$', Wt + ' N'], ['$K_v$', f(Kv)], ['$K_H$', f(KH)], ['HB', HB], ['$S_H$ visé', SHt]], tables: ['sh-039', 'sh-045'],
      ask: ['$Z_I$', 'Contrainte admissible', 'Largeur $b$'],
      steps: [
        { q: X`$Z_I$ ?`, a: I, u: '', s: 3, tol: 0.01, w: [[cos(20) * sin(20) / 2 * mg / (mg - 1), 'Forme intérieure.'], [cos(20) * sin(20) / 2, 'Facteur de rapport oublié.'], [cos(20) * sin(20) * mg / (mg + 1), 'Facteur 2 oublié.']], ok: X`$Z_I = \dfrac{\cos\phi\sin\phi}{2}\dfrac{m_G}{m_G+1}$.`, h: '', sol: X`$Z_I = ${t(I, 4)}$` },
        { q: X`Contrainte de contact admissible $\sigma_{c,all}$ ?`, a: sall, u: 'MPa', w: [[Sc * ZN, X`$S_H$ oublié.`], [Sc * ZN / (SHt * SHt), X`$S_H$ est un rapport de contraintes, pas de charges : pas de carré ici.`], [Sc / SHt, X`$Z_N$ oublié.`]], ok: X`$\sigma_{c,all} = \dfrac{S_cZ_NZ_W}{S_HY_\theta Y_Z}$ (14-18).`, h: X`$S_c = ${t(Sc)}$ MPa.`, sol: X`$\sigma_{c,all} = \dfrac{${t(Sc)}(0.95)}{${SHt}} = ${t(sall)}$ MPa` },
        { q: X`Largeur nécessaire $b$ ?`, a: b, u: 'mm', w: [[Wt * Ko * Kv * KH / (dp * I) * (191 / sall), X`Le carré a été oublié : $b \propto (Z_E/\sigma)^2$.`], [Wt * Ko * Kv * KH / (dp * I) * (191 / (Sc * ZN)) ** 2, X`$S_H$ oublié.`], [Wt * Kv * KH / (dp * I) * (191 / sall) ** 2, X`$K_o$ oublié.`]], ok: X`On isole $b$ dans (14-16) : $b = \dfrac{W^tK_oK_vK_sK_HZ_R}{d_{w1}Z_I}\left(\dfrac{Z_E}{\sigma_{c,all}}\right)^2$.`, h: 'Élever au carré pour sortir de la racine.', sol: X`$b = \dfrac{${Wt}(1.25)(${t(Kv)})(${t(KH)})}{${dp}(${t(I, 4)})}\left(\dfrac{191}{${t(sall)}}\right)^2 = ${t(b)}$ mm` }
      ] };
  } });

  add({ id: 'S11', ch: 'SH', kind: 'calc', n: 7, title: 'Facteur de rapport de dureté CH (ZW)', gen(R) {
    const HBG = R.pick([180, 200, 220, 240]), ratio = R.pick([1.1, 1.25, 1.3, 1.4, 1.5, 1.6]), HBP = Math.round(HBG * ratio / 5) * 5, mG = R.pick([2.5, 3, 3.5, 4, 5]);
    const r = HBP / HBG, Ap = r < 1.2 ? 0 : r > 1.7 ? 0.00698 : 8.98e-3 * r - 8.29e-3, CH = 1 + Ap * (mG - 1);
    return {
      intro: X`Pignon ${HBP} HB, roue ${HBG} HB (aciers traversants), rapport $m_G = ${mG}$. Calculer le facteur de rapport de dureté.`,
      fig: F.spur(20, 20 * Math.min(mG, 4)), data: [['$H_{BP}$', HBP], ['$H_{BG}$', HBG], ['$m_G$', mG]], tables: ['sh-076'],
      ask: ['$H_{BP}/H_{BG}$', "$A'$", '$C_H$', 'Élément concerné'],
      steps: [
        { q: X`Rapport $H_{BP}/H_{BG}$ ?`, a: r, u: '', s: 3, tol: 0.01, w: [[1 / r, 'Inversé : dureté du pignon sur celle de la roue.'], [HBP - HBG, 'Différence au lieu de rapport.'], [r * mG, 'Multiplié par m_G.']], ok: 'Rapport des duretés Brinell.', h: '', sol: X`$${HBP}/${HBG} = ${t(r, 4)}$` },
        { q: X`Coefficient $A'$ ?`, a: Ap, u: '', s: 3, tol: r < 1.2 ? 0 : 0.03, w: r < 1.2 ? [[8.98e-3 * r - 8.29e-3, X`Rapport < 1.2 : $A' = 0$.`], [0.00698, 'Valeur pour un rapport > 1.7.'], [8.98e-3 * (1 / r), 'Rapport inversé.']] : [[8.98e-3 * r, '−8.29(10⁻³) oublié.'], [0, X`$A' = 0$ seulement si le rapport est < 1.2.`], [0.00698, 'Valeur réservée aux rapports > 1.7.']], ok: X`$A' = 8.98(10^{-3})\dfrac{H_{BP}}{H_{BG}}-8.29(10^{-3})$ pour $1.2\le H_{BP}/H_{BG}\le1.7$ ; 0 en dessous, 0.00698 au-dessus.`, h: '', sol: X`$A' = ${t(Ap, 4)}$` },
        { q: X`$C_H$ ?`, a: CH, u: '', s: 4, tol: CH === 1 ? 0 : 0.002, w: [[1 + Ap * (mG + 1), X`$(m_G-1)$, pas $(m_G+1)$.`], [Ap * (mG - 1), '« 1 + » oublié.'], [CH === 1 ? 1.02 : 1, CH === 1 ? 'A′ nul → C_H = 1.' : X`$C_H = 1$ seulement si $A' = 0$.`]], ok: X`$C_H = 1+A'(m_G-1)$ (14-36).`, h: '', sol: X`$C_H = 1+${t(Ap, 4)}(${mG}-1) = ${t(CH, 4)}$` },
        { q: X`À quelle résistance applique-t-on $C_H$ ?`, a: 'À la résistance au contact de la roue seulement', w: [['À celle du pignon seulement', 'Le pignon dur écrouit la roue : c’est la roue qui gagne.'], ['Aux deux, en flexion', 'C_H est un facteur de contact.'], ['À la contrainte, pas à la résistance', 'C_H multiplie S_c.']], ok: X`$C_H$ (ou $Z_W$) n’est utilisé que pour la roue, en contact ; pour le pignon $C_H = 1$.`, h: '', sol: 'Roue, contact.' }
      ] };
  } });

  add({ id: 'S12', ch: 'SH', kind: 'calc', n: 7, title: 'Cycles pignon/roue, YN, ZN et fiabilité', gen(R) {
    const Lh = R.pick([3000, 6000, 10000, 15000, 25000]), n = R.pick([900, 1200, 1750, 2400]), mG = R.pick([2.5, 3, 4, 5]), Rr = R.pick([0.95, 0.98, 0.995, 0.9995]);
    const NP = 60 * Lh * n, NG = NP / mG, YNG = 1.3558 * NG ** -0.0178, ZNP = 1.4488 * NP ** -0.023, KR = Rr < 0.99 ? 0.658 - 0.0759 * Math.log(1 - Rr) : 0.5 - 0.109 * Math.log(1 - Rr);
    const KRw = Rr < 0.99 ? 0.5 - 0.109 * Math.log(1 - Rr) : 0.658 - 0.0759 * Math.log(1 - Rr);
    return {
      intro: X`Réducteur : pignon à ${n} tr/min, $m_G = ${mG}$, durée ${Lh} h, fiabilité visée ${Rr}.`,
      fig: F.spur(20, 20 * Math.min(mG, 4)), data: [['$n_P$', n + ' tr/min'], ['$m_G$', mG], ['Durée', Lh + ' h'], ['R', Rr]], tables: ['sh-080', 'sh-081', 'sh-082'],
      ask: ['Cycles de la roue', '$Y_N$ roue', '$Z_N$ pignon', '$K_R$'],
      steps: [
        { q: 'Nombre de cycles de la roue $N_G$ ?', a: NG, u: 'cycles', w: [[NP, 'C’est le pignon : la roue tourne m_G fois moins vite.'], [NP * mG, 'Multiplié au lieu de divisé.'], [Lh * n / mG, '60 oublié.']], ok: X`$N_G = N_P/m_G$, $N_P = 60L_hn$.`, h: '', sol: X`$N_P = ${t(NP)}$ ; $N_G = ${t(NG)}$` },
        { q: X`$Y_N$ de la roue ?`, a: YNG, u: '', s: 4, tol: 0.003, w: [[1.3558 * NP ** -0.0178, 'Cycles du pignon.'], [1.4488 * NG ** -0.023, X`Formule de $Z_N$.`], [1, X`$Y_N=1$ à $10^7$ cycles seulement.`]], ok: X`$Y_N = 1.3558N^{-0.0178}$.`, h: '', sol: X`$Y_N = 1.3558(${t(NG)})^{-0.0178} = ${t(YNG, 4)}$` },
        { q: X`$Z_N$ du pignon ?`, a: ZNP, u: '', s: 4, tol: 0.003, w: [[1.4488 * NG ** -0.023, 'Cycles de la roue.'], [1.3558 * NP ** -0.0178, X`Formule de $Y_N$.`], [1.4488 * NP ** 0.023, 'Signe de l’exposant.']], ok: X`$Z_N = 1.4488N^{-0.023}$ (Fig. 14-15).`, h: '', sol: X`$Z_N = 1.4488(${t(NP)})^{-0.023} = ${t(ZNP, 4)}$` },
        { q: X`Facteur de fiabilité $K_R$ (14-38) ?`, a: KR, u: '', s: 3, tol: 0.01, w: [[KRw, 'Mauvaise branche de (14-38) pour cette fiabilité.'], [0.658 - 0.0759 * Math.log(Rr), X`$\ln R$ au lieu de $\ln(1-R)$.`], [1, X`$K_R = 1$ seulement pour R = 0.99.`]], ok: X`$K_R = 0.658-0.0759\ln(1-R)$ si $0.5<R<0.99$ ; $0.50-0.109\ln(1-R)$ si $0.99\le R\le0.9999$.`, h: '', sol: X`$K_R = ${t(KR, 4)}$` }
      ] };
  } });

  add({ id: 'S13', ch: 'SH', kind: 'calc', n: 7, title: 'Facteur d’épaisseur de jante KB', gen(R) {
    const m = R.pick([3, 4, 5, 6, 8]), tR = R.r(0.6, 2.4, 0.1) * 2.25 * m;
    const ht = 2.25 * m, mB = tR / ht, KB = mB < 1.2 ? 1.6 * Math.log(2.242 / mB) : 1;
    return {
      intro: X`Roue à jante mince : module ${m} mm, denture normale, épaisseur de jante sous le pied de dent $t_R = ${t(tR)}$ mm.`,
      fig: F.spur(30, 60), data: [['$m$', m + ' mm'], ['$t_R$', f(tR) + ' mm']], tables: ['sh-085'],
      ask: ['Hauteur de dent $h_t$', '$m_B$', '$K_B$'],
      steps: [
        { q: X`Hauteur totale de dent $h_t$ ?`, a: ht, u: 'mm', w: [[2 * m, X`$a+b = m+1.25m$.`], [1.25 * m, 'Seulement le creux.'], [m, 'Seulement la saillie.']], ok: X`$h_t = a+b = 2.25m$.`, h: '', sol: X`$h_t = 2.25(${m}) = ${t(ht)}$ mm` },
        { q: X`Rapport de soutien $m_B$ ?`, a: mB, u: '', s: 3, w: [[ht / tR, 'Inversé : t_R/h_t.'], [tR / (2 * m), 'h_t faux.'], [tR / m, 'Divisé par m.']], ok: X`$m_B = t_R/h_t$.`, h: '', sol: X`$m_B = ${t(tR)}/${t(ht)} = ${t(mB, 3)}$` },
        { q: X`$K_B$ ?`, a: KB, u: '', s: 3, tol: KB === 1 ? 0 : 0.01, w: mB < 1.2 ? [[1, X`$m_B < 1.2$ : la jante est trop mince, $K_B > 1$.`], [1.6 * Math.log10(2.242 / mB), X`$\log_{10}$ au lieu de $\ln$.`], [1.6 * Math.log(2.242 * mB), 'Argument inversé.']] : [[1.6 * Math.log(2.242 / mB), X`$m_B \ge 1.2$ : $K_B = 1$.`], [mB, 'Pas de sens.'], [0.5, 'Non.']], ok: X`$K_B = 1.6\ln(2.242/m_B)$ si $m_B<1.2$, sinon 1 (14-40).`, h: '', sol: X`$K_B = ${mB < 1.2 ? X`1.6\ln(2.242/${t(mB, 3)}) = ` : ''}${t(KB, 3)}$` }
      ] };
  } });

  add({ id: 'S14', ch: 'SH', kind: 'calc', n: 7, title: 'Hélicoïdal : facteur ZI avec rapport de partage mN', gen(R) {
    const mn = R.pick([2.5, 3, 4, 5]), psi = R.pick([15, 20, 25, 30]), mG = R.pick([2, 3, 4]), Z = R.r(15, 32, 0.5) * mn / 3;
    const phit = atan(tan(20) / cos(psi)), pn = PI * mn, pN = pn * cos(20), mN = pN / (0.95 * Z), I = cos(phit) * sin(phit) / (2 * mN) * mG / (mG + 1);
    return {
      intro: X`Engrenage hélicoïdal : $m_n = ${mn}$ mm, $\phi_n = 20^\circ$, $\psi = ${psi}^\circ$, $m_G = ${mG}$, longueur de la ligne d’action dans le plan apparent $Z = ${t(Z)}$ mm.`,
      fig: F.helix(psi), data: [['$m_n$', mn + ' mm'], ['$\\psi$', psi + '°'], ['$m_G$', mG], ['$Z$', f(Z) + ' mm']], tables: ['sh-053'],
      ask: ['$p_N$', '$m_N$', '$Z_I$'],
      steps: [
        { q: X`Pas de base normal $p_N$ ?`, a: pN, u: 'mm', w: [[pn, X`Pas normal $p_n$, pas de base normal $p_n\cos\phi_n$.`], [pn * cos(psi), X`$\cos\psi$ au lieu de $\cos\phi_n$.`], [PI * mn / cos(psi) * cos(20), 'Pas apparent.'], [pn * sin(20), X`$\sin\phi_n$ au lieu de $\cos\phi_n$.`]], ok: X`$p_N = p_n\cos\phi_n$ (14-24).`, h: '', sol: X`$p_N = \pi(${mn})\cos20^\circ = ${t(pN)}$ mm` },
        { q: X`Rapport de partage de charge $m_N$ ?`, a: mN, u: '', s: 3, w: [[1, X`$m_N = 1$ seulement en denture droite.`], [pN / Z, 'Le facteur 0.95 a été oublié.'], [0.95 * Z / pN, 'Inversé.']], ok: X`$m_N = \dfrac{p_N}{0.95Z}$ (14-21).`, h: '', sol: X`$m_N = \dfrac{${t(pN)}}{0.95(${t(Z)})} = ${t(mN, 3)}$` },
        { q: X`$Z_I$ ?`, a: I, u: '', s: 3, tol: 0.01, w: [[cos(phit) * sin(phit) / 2 * mG / (mG + 1), X`$m_N$ oublié (formule de denture droite).`], [cos(20) * sin(20) / (2 * mN) * mG / (mG + 1), X`$\phi_n$ au lieu de $\phi_t$.`], [cos(phit) * sin(phit) / (2 * mN) * mG / (mG - 1), 'Forme intérieure.']], ok: X`$Z_I = \dfrac{\cos\phi_t\sin\phi_t}{2m_N}\dfrac{m_G}{m_G+1}$ avec $\phi_t = ${t(phit)}^\circ$.`, h: '', sol: X`$Z_I = \dfrac{\cos${t(phit)}^\circ\sin${t(phit)}^\circ}{2(${t(mN, 3)})}\cdot\dfrac{${mG}}{${mG + 1}} = ${t(I, 4)}$` }
      ] };
  } });

  const N = (id, title, steps) => add({ id, ch: 'SH', kind: 'notion', n: 1, title, gen() { return { intro: 'Série de questions courtes : notions, choix de méthode et pièges classiques.', data: [], ask: steps.map((s, i) => 'Question ' + (i + 1)), steps: steps.map(s => ({ q: s[0], a: s[1], w: s[2], ok: s[3], h: '', sol: s[1] })) }; } });
  N('SH-N1', 'Pièges : hypothèses de Lewis', [
    ['L’équation de Lewis suppose que la charge est appliquée…', 'en tête de dent, une seule dent portant toute la charge', [['au point primitif, partagée entre deux dents', 'C’est plutôt l’hypothèse AGMA (HPSTC).'], ['au pied de dent', 'La section critique est au pied, mais la charge est en tête.'], ['uniformément sur le flanc', 'Non.']], 'Hypothèse conservative : pas de partage de charge.'],
    ['Dans Lewis, la compression due à la composante radiale est…', 'négligée', [['ajoutée à la flexion', 'Elle est négligée.'], ['prise en compte par Y', 'Y ne traduit que la forme en flexion.'], ['prépondérante', 'Non.']], 'Y = 2xP/3 ne considère que la flexion.'],
    ['Règle de largeur de denture d’un engrenage droit :', '3p ≤ F ≤ 5p', [['F = m', 'Bien trop étroit.'], ['F ≥ 10p', 'Trop large : mauvaise répartition.'], ['F = d', 'Non.']], 'p = πm.'],
    ['En SI (14-6), le facteur dynamique $K_v$ :', 'est > 1 et multiplie la charge', [['est < 1 et multiplie la contrainte', 'Ancienne forme (éditions antérieures).'], ['ne dépend pas de V', 'Il dépend de V.'], ['vaut 1 pour toutes les vitesses', 'Non.']], 'Ex. taillé : K_v = (6.1+V)/6.1.'],
    ['Si le nombre de dents augmente (module fixe), Y…', 'augmente (dents plus larges au pied)', [['diminue', 'Voir le tableau.'], ['reste constant', 'Non.'], ['devient négatif', 'Non.']], 'De 0.245 (12 dents) à 0.485 (crémaillère).']
  ]);
  N('SH-N2', 'Pièges : les facteurs AGMA', [
    ['Le facteur $K_o$ représente…', 'les surcharges dues à la source et à la machine entraînée', [['les erreurs de taillage', 'C’est K_v.'], ['la taille de la dent', 'C’est K_s.'], ['la jante', 'C’est K_B.']], 'Tableau des facteurs de surcharge (uniforme, chocs légers, moyens…).'],
    ['$S_t$ et $S_c$ AGMA peuvent-ils se comparer à $S_y$ ou $S_{ut}$ ?', 'Non : ils ne s’utilisent qu’avec les contraintes AGMA', [['Oui, ce sont des limites d’élasticité', 'Ce sont des « allowable stress numbers ».'], ['Oui pour S_t seulement', 'Non.'], ['Oui si R = 0.99', 'Non.']], 'Voir la diapositive AGMA Strengths.'],
    ['Unités de $Z_E$ en SI :', '√MPa', [['MPa', 'C’est une racine (Hertz).'], ['N/mm', 'Non.'], ['sans unité', 'Non.']], 'Acier/acier : 191 √MPa (2300 √psi).'],
    ['$Y_J$ (J) contient…', 'la forme de dent et la concentration de contraintes au pied $K_f$', [['seulement la largeur', 'Non.'], ['le facteur dynamique', 'Non.'], ['la fiabilité', 'Non.']], 'J n’est pas le facteur de Lewis.'],
    ['Pour quelle fiabilité $K_R = 1$ ?', '0.99', [['0.90', 'K_R = 0.85.'], ['0.999', 'K_R = 1.25.'], ['0.50', 'K_R = 0.70.']], 'Les résistances AGMA sont données à 10⁷ cycles et R = 0.99.']
  ]);
  N('SH-N3', 'Pièges : coefficients de sécurité', [
    ['Pourquoi comparer $S_F$ à $S_H^2$ ?', 'Parce que σ_c varie comme la racine de la charge', [['Parce que S_H est toujours plus petit', 'Non.'], ['Par convention arbitraire', 'Il y a une raison physique.'], ['Parce que S_F est un carré', 'Non.']], 'Contact hertzien : σ_c ∝ √W_t.'],
    ['Les facteurs de sécurité AGMA $S_F$, $S_H$ s’appliquent…', 'à la résistance (strength), pas à la charge', [['à la charge', 'D’où la non-linéarité pour le contact.'], ['à la vitesse', 'Non.'], ['au module', 'Non.']], 'Diapositive Safety Factors.'],
    ['Pour une roue folle (flexion alternée), on prend…', '70 % de S_t', [['100 % de S_t', 'Non.'], ['143 % de S_t', 'C’est l’inverse.'], ['50 % de S_t', 'Non.']], 'Recommandation AGMA.'],
    ['À $10^7$ cycles, $Y_N$ et $Z_N$ valent…', '1', [['0', 'Non.'], ['1.3558', 'C’est le coefficient de la formule.'], ['dépend du matériau', 'Les courbes passent par 1 à 10⁷.']], 'Point de référence des résistances AGMA.'],
    ['Si $S_F = 2.5$ et $S_H = 1.4$, la menace dominante est…', 'l’usure (S_H² = 1.96 < 2.5)', [['la flexion', 'Comparer 2.5 et 1.96.'], ['aucune', 'Non.'], ['impossible à dire', 'Comparer S_F et S_H².']], 'min(S_F, S_H²).']
  ]);
  N('SH-N4', 'Pièges : pignon contre roue', [
    ['Pourquoi durcit-on souvent le pignon plus que la roue ?', 'Il subit plus de cycles (m_G fois plus)', [['Il est plus grand', 'Il est plus petit.'], ['Il tourne moins vite', 'Il tourne plus vite.'], ['Pour réduire K_v', 'Non.']], 'D’où le facteur C_H appliqué à la roue.'],
    ['Pour vérifier la roue en flexion, on utilise…', 'son propre Y_J et ses propres cycles N_G', [['le Y_J du pignon', 'Chaque roue a sa géométrie.'], ['les cycles du pignon', 'N_G = N_P/m_G.'], ['les mêmes facteurs que le pignon sans changement', 'Y_J, Y_N et S_t changent.']], 'La contrainte de contact est la même pour les deux, pas la flexion.'],
    ['La contrainte de contact σ_c est…', 'la même sur le pignon et sur la roue', [['plus grande sur la roue', 'Même force, mêmes courbures en contact.'], ['nulle sur la roue', 'Non.'], ['différente car Y_J diffère', 'Y_J n’intervient pas au contact.']], 'Seules les résistances (Z_N, C_H) diffèrent.'],
    ['Dans le calcul de σ_c (14-16), quel diamètre utilise-t-on ?', 'Le diamètre primitif du pignon d_w1', [['Celui de la roue', 'Non.'], ['La moyenne des deux', 'Non.'], ['Le diamètre de tête', 'Non.']], 'Le rapport m_G est déjà dans Z_I.'],
    ['Pour un engrenage intérieur, $Z_I$ utilise…', 'm_G/(m_G − 1)', [['m_G/(m_G + 1)', 'Extérieur.'], ['1', 'Non.'], ['(m_G − 1)/m_G', 'Non.']], '(14-23).']
  ]);
})();
