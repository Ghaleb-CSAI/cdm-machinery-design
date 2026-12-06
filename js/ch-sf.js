/* Chapitre SF — Arbres et composants (fatigue, déformations, vitesse critique, clavettes, ajustements) */
(function () {
  const { add, fmt: f, tx: t, sin, cos, tan, atan, PI, F } = CDM; const X = String.raw; const sq = Math.sqrt, cb = Math.cbrt;
  const KE = { 0.5: 1, 0.9: 0.897, 0.95: 0.868, 0.99: 0.814, 0.999: 0.753 };
  const SURF = [['usinée ou étirée à froid (machined/CD)', 4.51, -0.265], ['rectifiée (ground)', 1.58, -0.085], ['laminée à chaud (hot-rolled)', 57.7, -0.718]];
  const kbf = d => d <= 51 ? 1.24 * d ** -0.107 : 1.51 * d ** -0.157;

  add({ id: 'A01', ch: 'SF', kind: 'calc', n: 7, title: 'Limite d’endurance corrigée (facteurs de Marin)', gen(R, v) {
    const Sut = v === 3 ? 1500 : R.pick([440, 520, 590, 630, 690, 750, 860]), s = R.pick(SURF), d = R.pick([20, 25, 32, 40, 45, 55, 70]), Rr = R.pick([0.9, 0.95, 0.99, 0.999]);
    const Sp = Sut <= 1400 ? 0.5 * Sut : 700, ka = s[1] * Sut ** s[2], kb = kbf(d), ke = KE[Rr], Se = ka * kb * ke * Sp;
    return {
      intro: X`Arbre en acier ($S_{ut} = ${Sut}$ MPa), surface ${s[0]} ($a = ${s[1]}$, $b = ${s[2]}$, $S_{ut}$ en MPa), diamètre ${d} mm, flexion rotative, température ambiante, fiabilité ${Rr}.`,
      fig: F.shaft(400, [{ x: 200, lab: 'F' }]), data: [['$S_{ut}$', Sut + ' MPa'], ['Surface', s[0]], ['$d$', d + ' mm'], ['R', Rr]],
      ask: ["$S'_e$", '$k_a$', '$k_b$', '$k_e$', '$S_e$'],
      steps: [
        { q: X`Limite d’endurance de l’éprouvette $S'_e$ ?`, a: Sp, u: 'MPa', w: Sut > 1400 ? [[0.5 * Sut, X`Pour $S_{ut} > 1400$ MPa, $S'_e$ plafonne à 700 MPa.`], [0.5 * 700, 'Divisé deux fois.'], [Sut, 'Non.']] : [[0.5 * 1400 === Sp ? 600 : 700, X`700 MPa seulement si $S_{ut} > 1400$ MPa.`], [0.9 * Sut, X`$0.9S_{ut}$ est la résistance à $10^3$ cycles (f·Sut).`], [Sut, 'Non.']], ok: X`$S'_e = 0.5S_{ut}$ si $S_{ut}\le1400$ MPa, sinon 700 MPa.`, h: '', sol: X`$S'_e = ${t(Sp)}$ MPa` },
        { q: X`Facteur de surface $k_a$ ?`, a: ka, u: '', s: 3, w: [[s[1] * (Sut / 6.895) ** s[2], X`$S_{ut}$ converti en kpsi alors que $a$ est donné pour des MPa.`], [s[1] * Sut ** -s[2] > 5 ? s[1] * Sut ** (s[2] / 2) : s[1] * Sut ** -s[2], 'Exposant mal appliqué.'], [1, 'Surface supposée polie.']], ok: X`$k_a = aS_{ut}^b$ (Tableau 6-2).`, h: '', sol: X`$k_a = ${s[1]}(${Sut})^{${s[2]}} = ${t(ka, 3)}$` },
        { q: X`Facteur de taille $k_b$ ?`, a: kb, u: '', s: 3, tol: 0.008, w: [[0.879 * d ** -0.107, 'Formule en pouces utilisée avec d en mm.'], [d <= 51 ? 1.51 * d ** -0.157 : 1.24 * d ** -0.107, 'Mauvaise plage de diamètre.'], [1, X`$k_b = 1$ seulement en charge axiale.`]], ok: X`$k_b = 1.24d^{-0.107}$ (2.79 ≤ d ≤ 51 mm), $1.51d^{-0.157}$ (51 < d ≤ 254 mm).`, h: '', sol: X`$k_b = ${d <= 51 ? '1.24' : '1.51'}(${d})^{${d <= 51 ? '-0.107' : '-0.157'}} = ${t(kb, 3)}$` },
        { q: X`Facteur de fiabilité $k_e$ (R = ${Rr}) ?`, a: ke, u: '', s: 3, tol: 0.005, w: Object.values(KE).filter(x => x !== ke).slice(0, 3).map(x => [x, 'Ligne voisine du Tableau 6-5.']), ok: 'Tableau 6-5 : 0.90 → 0.897 ; 0.95 → 0.868 ; 0.99 → 0.814 ; 0.999 → 0.753.', h: '', sol: X`$k_e = ${ke}$` },
        { q: X`Limite d’endurance corrigée $S_e$ ?`, a: Se, u: 'MPa', w: [[ka * kb * Sp, X`$k_e$ oublié.`], [ka * kb * ke * 0.5 * Sut === Se ? ka * kb * ke * 0.45 * Sut : ka * kb * ke * 0.5 * Sut, X`Plafond de $S'_e$ ignoré.`], [ka * kb * ke * 0.59 * Sp, X`$k_c = 0.59$ est pour la torsion pure ; ici flexion : $k_c = 1$.`]], ok: X`$S_e = k_ak_bk_ck_dk_ek_fS'_e$ avec $k_c = k_d = k_f = 1$.`, h: '', sol: X`$S_e = ${t(ka, 3)}(${t(kb, 3)})(${ke})(${t(Sp)}) = ${t(Se)}$ MPa` }
      ] };
  } });

  add({ id: 'A02', ch: 'SF', kind: 'calc', n: 7, title: 'Concentration de contraintes en fatigue Kf et Kfs', gen(R) {
    const Kt = R.r(1.5, 2.7, 0.05), Kts = R.r(1.3, 2.2, 0.05), q = R.r(0.7, 0.95, 0.01), qs = R.r(0.75, 0.98, 0.01), Ma = R.pick([120, 180, 250, 320]), d = R.pick([30, 35, 40, 45]);
    const Kf = 1 + q * (Kt - 1), Kfs = 1 + qs * (Kts - 1), sa = Kf * 32 * Ma * 1000 / (PI * d ** 3);
    return {
      intro: X`Épaulement d’arbre : $K_t = ${t(Kt)}$, $K_{ts} = ${t(Kts)}$, sensibilités à l’entaille $q = ${q}$ (flexion) et $q_s = ${qs}$ (torsion). Diamètre ${d} mm, moment alterné $M_a = ${Ma}$ N·m.`,
      fig: F.shaft(300, [{ x: 150, lab: 'épaulement' }]), data: [['$K_t$', f(Kt)], ['$K_{ts}$', f(Kts)], ['$q$', q], ['$q_s$', qs], ['$d$', d + ' mm'], ['$M_a$', Ma + ' N·m']], tables: ['sf-048', 'sf-049', 'sf-053'],
      ask: ['$K_f$', '$K_{fs}$', '$\\sigma_a$'],
      steps: [
        { q: X`$K_f$ ?`, a: Kf, u: '', s: 3, tol: 0.01, w: [[Kt, X`$K_t$ statique utilisé directement (q = 1) : conservatif mais faux ici.`], [q * Kt, X`« 1 + » oublié : $K_f = 1+q(K_t-1)$.`], [1 + (Kt - 1) / q, 'Division par q.']], ok: X`$K_f = 1+q(K_t-1)$.`, h: '', sol: X`$K_f = 1+${q}(${t(Kt)}-1) = ${t(Kf, 3)}$` },
        { q: X`$K_{fs}$ ?`, a: Kfs, u: '', s: 3, tol: 0.01, w: [[1 + q * (Kts - 1), X`$q$ de flexion utilisé en torsion.`], [Kts, X`$K_{ts}$ directement.`], [1 + qs * (Kt - 1), X`$K_t$ au lieu de $K_{ts}$.`]], ok: X`$K_{fs} = 1+q_s(K_{ts}-1)$.`, h: '', sol: X`$K_{fs} = ${t(Kfs, 3)}$` },
        { q: X`Contrainte de flexion alternée $\sigma_a$ ?`, a: sa, u: 'MPa', w: [[32 * Ma * 1000 / (PI * d ** 3), X`$K_f$ oublié.`], [Kf * 16 * Ma * 1000 / (PI * d ** 3), X`16 est pour la torsion ; flexion : $32M/(\pi d^3)$.`], [Kf * 32 * Ma / (PI * d ** 3), 'N·m non convertis en N·mm.']], ok: X`$\sigma_a = K_f\dfrac{32M_a}{\pi d^3}$ (7-1).`, h: '', sol: X`$\sigma_a = ${t(Kf, 3)}\dfrac{32(${Ma}\,000)}{\pi(${d})^3} = ${t(sa)}$ MPa` }
      ] };
  } });

  add({ id: 'A03', ch: 'SF', kind: 'calc', n: 8, title: 'DE-Goodman : diamètre minimal d’un arbre', gen(R) {
    const Ma = R.pick([80, 120, 150, 200, 260, 340]), Tm = R.pick([90, 130, 180, 240, 300]), Kf = R.r(1.5, 2.1, 0.05), Kfs = R.r(1.3, 1.8, 0.05), Se = R.pick([180, 210, 240, 270]), Sut = R.pick([560, 630, 690, 760]), n = R.pick([1.5, 2, 2.5]);
    const A = 2 * Kf * Ma * 1000, B = sq(3) * Kfs * Tm * 1000, d = cb(16 * n / PI * (A / Se + B / Sut));
    return {
      intro: X`Section critique d’un arbre en rotation : moment fléchissant constant (donc alterné) $M_a = ${Ma}$ N·m, couple constant $T_m = ${Tm}$ N·m ($M_m = T_a = 0$). $K_f = ${t(Kf)}$, $K_{fs} = ${t(Kfs)}$, $S_e = ${Se}$ MPa, $S_{ut} = ${Sut}$ MPa, $n = ${n}$.`,
      fig: F.shaft(400, [{ x: 160, lab: 'roue' }]), data: [['$M_a$', Ma + ' N·m'], ['$T_m$', Tm + ' N·m'], ['$K_f$', f(Kf)], ['$K_{fs}$', f(Kfs)], ['$S_e$', Se + ' MPa'], ['$S_{ut}$', Sut + ' MPa'], ['$n$', n]], tables: ['sf-039', 'sf-036'],
      ask: ['Terme $A$', 'Terme $B$', 'Diamètre $d$'],
      steps: [
        { q: X`$A = \sqrt{4(K_fM_a)^2+3(K_{fs}T_a)^2}$ en N·mm ?`, a: A, u: 'N·mm', w: [[Kf * Ma * 1000, X`$\sqrt{4}=2$ oublié.`], [2 * Kf * Ma, 'N·m non convertis.'], [sq(4 * (Kf * Ma * 1000) ** 2 + 3 * (Kfs * Tm * 1000) ** 2), X`$T_m$ mis à la place de $T_a$ (= 0).`]], ok: X`Avec $T_a = 0$ : $A = 2K_fM_a$.`, h: 'Seules les composantes alternées dans A.', sol: X`$A = 2(${t(Kf)})(${Ma}\,000) = ${t(A)}$ N·mm` },
        { q: X`$B = \sqrt{4(K_fM_m)^2+3(K_{fs}T_m)^2}$ ?`, a: B, u: 'N·mm', w: [[Kfs * Tm * 1000, X`$\sqrt3$ oublié.`], [3 * Kfs * Tm * 1000, X`3 au lieu de $\sqrt3$.`], [2 * Kfs * Tm * 1000, X`Coefficient 4 de la flexion appliqué à la torsion.`]], ok: X`Avec $M_m = 0$ : $B = \sqrt3K_{fs}T_m$.`, h: '', sol: X`$B = \sqrt3(${t(Kfs)})(${Tm}\,000) = ${t(B)}$ N·mm` },
        { q: X`Diamètre minimal $d$ (DE-Goodman) ?`, a: d, u: 'mm', w: [[cb(32 * n / PI * (A / Se + B / Sut)), '32 au lieu de 16 dans (7-8).'], [cb(16 / PI * (A / Se + B / Sut)), 'Coefficient de sécurité n oublié.'], [(16 * n / PI * (A / Se + B / Sut)) ** 0.5, 'Racine carrée au lieu de racine cubique.'], [cb(16 * n / PI * (A + B) / Se), X`Tout divisé par $S_e$ : le terme moyen se divise par $S_{ut}$.`]], ok: X`$d = \left[\dfrac{16n}{\pi}\left(\dfrac{A}{S_e}+\dfrac{B}{S_{ut}}\right)\right]^{1/3}$ (7-8).`, h: '', sol: X`$d = \left[\dfrac{16(${n})}{\pi}\left(\dfrac{${t(A)}}{${Se}}+\dfrac{${t(B)}}{${Sut}}\right)\right]^{1/3} = ${t(d)}$ mm` }
      ] };
  } });

  add({ id: 'A04', ch: 'SF', kind: 'calc', n: 7, title: 'DE-Goodman : coefficient de sécurité pour un diamètre donné', gen(R) {
    const d = R.pick([30, 32, 35, 38, 40, 45, 50]), Ma = R.pick([100, 150, 200, 250, 300]), Tm = R.pick([100, 150, 200, 260]), Kf = R.r(1.4, 2.0, 0.05), Kfs = R.r(1.3, 1.7, 0.05), Se = R.pick([190, 220, 250]), Sut = R.pick([590, 690, 780]);
    const sa = 32 * Kf * Ma * 1000 / (PI * d ** 3), tm = 16 * Kfs * Tm * 1000 / (PI * d ** 3), sap = sa, smp = sq(3) * tm, n = 1 / (sap / Se + smp / Sut);
    return {
      intro: X`Arbre de ${d} mm : $M_a = ${Ma}$ N·m, $T_m = ${Tm}$ N·m, $K_f = ${t(Kf)}$, $K_{fs} = ${t(Kfs)}$, $S_e = ${Se}$ MPa, $S_{ut} = ${Sut}$ MPa.`,
      fig: F.shaft(400, [{ x: 250, lab: 'poulie' }]), data: [['$d$', d + ' mm'], ['$M_a$', Ma + ' N·m'], ['$T_m$', Tm + ' N·m'], ['$K_f$ / $K_{fs}$', f(Kf) + ' / ' + f(Kfs)], ['$S_e$', Se + ' MPa'], ['$S_{ut}$', Sut + ' MPa']],
      ask: ["$\\sigma'_a$", "$\\sigma'_m$", '$n$'],
      steps: [
        { q: X`Contrainte équivalente alternée $\sigma'_a$ ?`, a: sap, u: 'MPa', w: [[sa / Kf, X`$K_f$ oublié.`], [16 * Kf * Ma * 1000 / (PI * d ** 3), 'Facteur 16 (torsion) au lieu de 32.'], [sq(sa * sa + 3 * tm * tm), 'Le couple moyen ne participe pas à la composante alternée.']], ok: X`$\sigma'_a = \sqrt{\sigma_a^2+3\tau_a^2} = \sigma_a$ ici.`, h: '', sol: X`$\sigma'_a = \dfrac{32(${t(Kf)})(${Ma}\,000)}{\pi(${d})^3} = ${t(sap)}$ MPa` },
        { q: X`Contrainte équivalente moyenne $\sigma'_m$ ?`, a: smp, u: 'MPa', w: [[tm, X`$\sqrt3$ oublié.`], [3 * tm, X`$3\tau$ au lieu de $\sqrt{3}\tau$.`], [2 * tm, X`Tresca ($2\tau$) au lieu de von Mises.`]], ok: X`$\sigma'_m = \sqrt3\,\tau_m$, $\tau_m = K_{fs}\dfrac{16T_m}{\pi d^3}$.`, h: '', sol: X`$\tau_m = ${t(tm)}$ MPa ; $\sigma'_m = ${t(smp)}$ MPa` },
        { q: X`Coefficient de sécurité en fatigue $n$ ?`, a: n, u: '', s: 3, w: [[Se / sap, 'Seule la composante alternée.'], [1 / (sap / Sut + smp / Se), X`$S_e$ et $S_{ut}$ échangés.`], [sap / Se + smp / Sut, X`On a calculé $1/n$.`]], ok: X`Goodman : $\dfrac1n = \dfrac{\sigma'_a}{S_e}+\dfrac{\sigma'_m}{S_{ut}}$.`, h: '', sol: X`$\dfrac1n = \dfrac{${t(sap)}}{${Se}}+\dfrac{${t(smp)}}{${Sut}} \Rightarrow n = ${t(n)}$` }
      ] };
  } });

  add({ id: 'A05', ch: 'SF', kind: 'calc', n: 7, title: 'Vérification au premier cycle (plastification)', gen(R) {
    const d = R.pick([30, 35, 40, 45]), Ma = R.pick([150, 220, 300]), Mm = R.pick([0, 0, 50]), Tm = R.pick([150, 250, 350]), Ta = R.pick([0, 0, 40]), Kf = R.r(1.5, 2, 0.05), Kfs = R.r(1.3, 1.6, 0.05), Sy = R.pick([390, 460, 530, 620]);
    const s = 32 * Kf * (Mm + Ma) * 1000 / (PI * d ** 3), tau = 16 * Kfs * (Tm + Ta) * 1000 / (PI * d ** 3), smax = sq(s * s + 3 * tau * tau), ny = Sy / smax;
    return {
      intro: X`Arbre de ${d} mm : $M_m = ${Mm}$, $M_a = ${Ma}$, $T_m = ${Tm}$, $T_a = ${Ta}$ N·m ; $K_f = ${t(Kf)}$, $K_{fs} = ${t(Kfs)}$, $S_y = ${Sy}$ MPa. Vérifier la plastification au premier cycle.`,
      fig: F.shaft(400, [{ x: 200, lab: 'roue' }]), data: [['$d$', d + ' mm'], ['$M_m$ / $M_a$', Mm + ' / ' + Ma + ' N·m'], ['$T_m$ / $T_a$', Tm + ' / ' + Ta + ' N·m'], ['$S_y$', Sy + ' MPa']], tables: ['sf-044'],
      ask: ['$\\sigma$ max', '$\\tau$ max', "$\\sigma'_{max}$", '$n_y$'],
      steps: [
        { q: X`Contrainte de flexion maximale (avec $K_f$) ?`, a: s, u: 'MPa', w: [[32 * Kf * Ma * 1000 / (PI * d ** 3) === s ? s * 1.3 : 32 * Kf * Ma * 1000 / (PI * d ** 3), X`Seule $M_a$ : au premier cycle on prend $M_m+M_a$.`], [s / Kf, X`$K_f$ oublié.`], [s / 2, '16 au lieu de 32.']], ok: X`$\sigma_{max} = K_f\dfrac{32(M_m+M_a)}{\pi d^3}$.`, h: '', sol: X`$\sigma = ${t(s)}$ MPa` },
        { q: X`Contrainte de torsion maximale ?`, a: tau, u: 'MPa', w: [[tau / Kfs, X`$K_{fs}$ oublié.`], [2 * tau, '32 au lieu de 16.'], [tau * Tm / (Tm + Ta) === tau ? tau * 0.8 : tau * Tm / (Tm + Ta), X`$T_a$ oublié.`]], ok: X`$\tau_{max} = K_{fs}\dfrac{16(T_m+T_a)}{\pi d^3}$.`, h: '', sol: X`$\tau = ${t(tau)}$ MPa` },
        { q: X`Contrainte de von Mises maximale $\sigma'_{max}$ ?`, a: smax, u: 'MPa', w: [[s + tau, 'Somme scalaire.'], [sq(s * s + tau * tau), X`Facteur 3 oublié.`], [sq(s * s + 4 * tau * tau), X`Tresca (4τ²) au lieu de von Mises.`]], ok: X`$\sigma'_{max} = \sqrt{\sigma^2+3\tau^2}$ (7-15).`, h: '', sol: X`$\sigma'_{max} = \sqrt{${t(s)}^2+3(${t(tau)})^2} = ${t(smax)}$ MPa` },
        { q: X`$n_y$ ?`, a: ny, u: '', s: 3, w: [[Sy / (s + tau), 'Somme scalaire.'], [0.577 * Sy / smax, X`$S_{sy}$ utilisé avec une contrainte de von Mises.`], [smax / Sy, 'Inversé.']], ok: X`$n_y = S_y/\sigma'_{max}$.`, h: '', sol: X`$n_y = ${Sy}/${t(smax)} = ${t(ny)}$` }
      ] };
  } });

  add({ id: 'A06', ch: 'SF', kind: 'calc', n: 8, title: 'Réactions et moment résultant (deux plans)', gen(R) {
    const L = R.pick([200, 240, 300, 360, 400]), a = Math.round(L * R.pick([0.25, 0.3, 0.35, 0.4, 0.65, 0.7]) / 5) * 5, Wt = R.pick([2.4, 3, 3.6, 4.5, 5.2]), phi = 20, Wr = Wt * tan(phi);
    const RAy = Wr * (L - a) / L, RAz = Wt * (L - a) / L, RA = sq(RAy ** 2 + RAz ** 2), My = RAy * a, Mz = RAz * a, M = sq(My * My + Mz * Mz);
    return {
      intro: X`Arbre sur deux roulements A et B (entraxe ${L} mm). Une roue droite à ${a} mm de A reçoit $W_t = ${t(Wt)}$ kN (plan horizontal) et $W_r = W_t\tan20^\circ$ (plan vertical). Charges en kN, cotes en mm.`,
      fig: F.shaft(L, [{ x: a, lab: 'Wt, Wr' }]), data: [['$L$', L + ' mm'], ['$a$', a + ' mm'], ['$W_t$', f(Wt) + ' kN'], ['$W_r$', f(Wr) + ' kN']], tables: ['sf-036'],
      ask: ['$R_{Ay}$', '$R_{Az}$', '$R_A$ résultante', 'Moment résultant à la roue'],
      steps: [
        { q: X`Réaction verticale en A, $R_{Ay}$ ?`, a: RAy, u: 'kN', w: [[Wr * a / L, X`C’est $R_{By}$ : le bras de levier de A est $L-a$.`], [Wr / 2, 'Charge supposée au milieu.'], [Wt * (L - a) / L, X`$W_t$ est dans l’autre plan.`]], ok: X`$\sum M_B = 0$ : $R_{Ay}L = W_r(L-a)$.`, h: '', sol: X`$R_{Ay} = ${t(Wr)}\dfrac{${L - a}}{${L}} = ${t(RAy)}$ kN` },
        { q: X`Réaction horizontale en A, $R_{Az}$ ?`, a: RAz, u: 'kN', w: [[Wt * a / L, 'Réaction en B.'], [Wt / 2, 'Charge au milieu.'], [Wr * (L - a) / L, 'Plan vertical.']], ok: X`Même méthode dans le plan horizontal avec $W_t$.`, h: '', sol: X`$R_{Az} = ${t(Wt)}\dfrac{${L - a}}{${L}} = ${t(RAz)}$ kN` },
        { q: X`Charge radiale totale sur le roulement A ?`, a: RA, u: 'kN', w: [[RAy + RAz, 'Somme algébrique de composantes perpendiculaires.'], [Math.abs(RAz - RAy), 'Différence.'], [sq(Wt * Wt + Wr * Wr) / 2, 'Supposé au milieu.']], ok: X`$R_A = \sqrt{R_{Ay}^2+R_{Az}^2}$.`, h: '', sol: X`$R_A = \sqrt{${t(RAy)}^2+${t(RAz)}^2} = ${t(RA)}$ kN` },
        { q: X`Moment fléchissant résultant au droit de la roue ?`, a: M, u: 'N·m', w: [[My + Mz, 'Somme algébrique des moments de deux plans perpendiculaires.'], [sq(Wt * Wt + Wr * Wr) * L / 4, X`$WL/4$ : formule d’une charge centrée.`], [M / 1000, 'kN·mm = N·m (facteur 1).']], ok: X`$M = \sqrt{M_{xy}^2+M_{xz}^2}$, avec $M = R_A\cdot a$ dans chaque plan.`, h: 'kN × mm = N·m.', sol: X`$M = \sqrt{(${t(RAy)}\cdot${a})^2+(${t(RAz)}\cdot${a})^2} = ${t(M)}$ N·m` }
      ] };
  } });

  add({ id: 'A07', ch: 'SF', kind: 'calc', n: 7, title: 'Redimensionner un arbre pour la flèche ou la pente', gen(R) {
    const d0 = R.pick([30, 35, 40, 45, 50]), y0 = R.r(0.12, 0.35, 0.01), yall = R.pick([0.1, 0.125, 0.15]), nd = R.pick([1.2, 1.5, 2]), th0 = R.r(0.0008, 0.002, 0.0001), thall = 0.001;
    const dy = d0 * Math.abs(nd * y0 / yall) ** 0.25, dth = d0 * Math.abs(nd * th0 / thall) ** 0.25, dn = Math.max(dy, dth);
    return {
      intro: X`Une étude de flèche d’un arbre de diamètre uniforme ${d0} mm donne au droit d’un engrenage $y = ${t(y0)}$ mm (admissible ${yall} mm) et au roulement une pente $\theta = ${t(th0, 2)}$ rad (admissible 0.001 rad). Facteur de conception $n_d = ${nd}$.`,
      fig: F.shaft(300, [{ x: 120, lab: 'engrenage' }]), data: [['$d$', d0 + ' mm'], ['$y$', f(y0) + ' mm'], ['$y_{all}$', yall + ' mm'], ['$\\theta$', f(th0, 2) + ' rad'], ['$\\theta_{all}$', '0.001 rad'], ['$n_d$', nd]], tables: ['sf-055', 'sf-057'],
      ask: ['$d$ pour la flèche', '$d$ pour la pente', '$d$ retenu'],
      steps: [
        { q: X`Diamètre requis par la flèche ?`, a: dy, u: 'mm', w: [[d0 * (nd * y0 / yall) ** (1 / 3), X`Exposant 1/3 : $y \propto 1/I \propto 1/d^4$ ⇒ exposant 1/4.`], [d0 * (y0 / yall) ** 0.25, X`$n_d$ oublié.`], [d0 * nd * y0 / yall, 'Proportionnalité linéaire supposée.']], ok: X`$d_{new} = d_{old}\left|\dfrac{n_dy_{old}}{y_{all}}\right|^{1/4}$ (7-17).`, h: '', sol: X`$d = ${d0}\left(\dfrac{${nd}(${t(y0)})}{${yall}}\right)^{1/4} = ${t(dy)}$ mm` },
        { q: X`Diamètre requis par la pente ?`, a: dth, u: 'mm', w: [[d0 * (nd * th0 / thall) ** (1 / 3), 'Exposant 1/3.'], [d0 * (th0 / thall) ** 0.25, X`$n_d$ oublié.`], [d0 * (nd * th0 / thall) ** 0.5, 'Exposant 1/2.']], ok: X`$d_{new} = d_{old}\left|\dfrac{n_d(dy/dx)_{old}}{(\text{slope})_{all}}\right|^{1/4}$ (7-18).`, h: '', sol: X`$d = ${d0}\left(\dfrac{${nd}(${t(th0, 2)})}{0.001}\right)^{1/4} = ${t(dth)}$ mm` },
        { q: 'Diamètre à retenir ?', a: dn, u: 'mm', w: [[Math.min(dy, dth), 'On retient la contrainte la plus sévère (le plus grand diamètre).'], [(dy + dth) / 2, 'Moyenne : une des conditions serait violée.'], [d0, 'Inchangé : au moins une condition n’est pas respectée.']], ok: 'Multiplier tous les diamètres par le plus grand rapport : la contrainte la plus serrée devient juste satisfaite.', h: '', sol: X`$d = \max(${t(dy)},\ ${t(dth)}) = ${t(dn)}$ mm` }
      ] };
  } });

  add({ id: 'A08', ch: 'SF', kind: 'calc', n: 7, title: 'Vitesse critique d’un arbre uniforme', gen(R) {
    const d = R.pick([20, 25, 30, 35, 40, 50]), l = R.pick([0.6, 0.8, 1.0, 1.2, 1.5]), E = 207e9, rho = 7850;
    const dm = d / 1000, I = PI * dm ** 4 / 64, A = PI * dm * dm / 4, mp = rho * A, w = (PI / l) ** 2 * sq(E * I / mp), n = w * 60 / (2 * PI);
    return {
      intro: X`Arbre en acier plein ($E = 207$ GPa, $\rho = 7850$ kg/m³), diamètre ${d} mm, longueur ${l} m entre appuis simples, sans masses rapportées.`,
      fig: F.shaft(l * 1000, [], { u: 'mm' }), data: [['$d$', d + ' mm'], ['$l$', l + ' m'], ['$E$', '207 GPa'], ['$\\rho$', '7850 kg/m³']], tables: ['sf-061'],
      ask: ['$I$', 'Masse linéique', '$\\omega_1$', '$n_c$'],
      steps: [
        { q: X`Moment quadratique $I$ ?`, a: I * 1e12, u: 'mm⁴', w: [[PI * d ** 4 / 32, X`$\pi d^4/32$ est le moment polaire $J$.`], [PI * d ** 3 / 32, X`C’est le module $Z = I/c$ (mm³).`], [PI * d ** 4 / 16, 'Non.']], ok: X`$I = \pi d^4/64$.`, h: '', sol: X`$I = \pi(${d})^4/64 = ${t(I * 1e12)}$ mm⁴` },
        { q: 'Masse par unité de longueur $m = \\rho A$ ?', a: mp, u: 'kg/m', w: [[mp * l, 'Masse totale (kg), pas linéique.'], [rho * PI * dm * dm, 'Aire sans /4.'], [rho * A * 9.81, 'Poids linéique (N/m), pas masse.'], [rho * PI * d * d / 4 / 1000, 'Section en mm² mélangée à ρ en kg/m³.']], ok: X`$m = \rho\pi d^2/4$.`, h: '', sol: X`$m = 7850\cdot\pi(${t(dm, 3)})^2/4 = ${t(mp)}$ kg/m` },
        { q: X`Première vitesse critique $\omega_1$ ?`, a: w, u: 'rad/s', w: [[PI / l * sq(E * I / mp), X`$(\pi/l)$ non élevé au carré.`], [(PI / l) ** 2 * sq(E * I / (mp * l)), 'Masse totale au lieu de linéique.'], [(PI / l) ** 2 * sq(E * I * 1e12 / mp), 'I en mm⁴ avec E en Pa.'], [w / (2 * PI), 'Déjà converti en tr/s alors qu’on demande des rad/s.']], ok: X`$\omega_1 = \left(\dfrac{\pi}{l}\right)^2\sqrt{\dfrac{EI}{m}}$ (7-22), unités SI cohérentes.`, h: '', sol: X`$\omega_1 = \left(\dfrac{\pi}{${l}}\right)^2\sqrt{\dfrac{207\times10^9(${t(I * 1e12)}\times10^{-12})}{${t(mp)}}} = ${t(w)}$ rad/s` },
        { q: X`Vitesse critique en tr/min ?`, a: n, u: 'tr/min', w: [[w, 'Non converti (rad/s).'], [w * 2 * PI / 60, 'Conversion inversée.'], [w / (2 * PI), 'tr/s, pas tr/min.']], ok: X`$n = 60\omega/(2\pi)$.`, h: '', sol: X`$n = ${t(w)}\times60/(2\pi) = ${t(n)}$ tr/min` }
      ] };
  } });

  add({ id: 'A09', ch: 'SF', kind: 'calc', n: 7, title: 'Vitesse critique : méthode de Rayleigh', gen(R) {
    const m1 = R.pick([8, 10, 12, 15, 20]), m2 = R.pick([5, 6, 8, 10, 14]), y1 = R.r(30, 120, 5), y2 = R.r(20, 100, 5), g = 9.81;
    const w1 = m1 * g, w2 = m2 * g, S1 = w1 * y1 * 1e-6 + w2 * y2 * 1e-6, S2 = w1 * (y1 * 1e-6) ** 2 + w2 * (y2 * 1e-6) ** 2, w = sq(g * S1 / S2), n = w * 30 / PI;
    return {
      intro: X`Deux masses (${m1} kg et ${m2} kg) sur un arbre ; les flèches statiques sous les poids valent $y_1 = ${y1}\ \mu$m et $y_2 = ${y2}\ \mu$m.`,
      fig: F.shaft(500, [{ x: 160, lab: 'm₁' }, { x: 340, lab: 'm₂' }]), data: [['$m_1$', m1 + ' kg'], ['$m_2$', m2 + ' kg'], ['$y_1$', y1 + ' µm'], ['$y_2$', y2 + ' µm']], tables: ['sf-061'],
      ask: ['$\\Sigma w_iy_i$', '$\\Sigma w_iy_i^2$', '$\\omega_1$', '$n_c$'],
      steps: [
        { q: X`$\sum w_iy_i$ (N·m) ?`, a: S1, u: 'N·m', s: 3, w: [[m1 * y1 * 1e-6 + m2 * y2 * 1e-6, X`Masses au lieu des poids $w = mg$.`], [w1 * y1 + w2 * y2, 'µm non convertis.'], [w1 * y1 * 1e-3 + w2 * y2 * 1e-3, 'µm pris pour des mm.']], ok: X`$w_i = m_ig$, $y$ en m.`, h: '', sol: X`$\sum w_iy_i = ${t(w1)}(${y1}\times10^{-6})+${t(w2)}(${y2}\times10^{-6}) = ${t(S1, 3)}$ N·m` },
        { q: X`$\sum w_iy_i^2$ ?`, a: S2, u: 'N·m²', s: 3, w: [[w1 * y1 * y1 * 1e-6 + w2 * y2 * y2 * 1e-6, 'Conversion µm → m appliquée une seule fois.'], [S1 * S1, 'Carré de la somme ≠ somme des carrés.'], [m1 * (y1 * 1e-6) ** 2 + m2 * (y2 * 1e-6) ** 2, 'Masses au lieu des poids.']], ok: 'Somme des poids × flèches².', h: '', sol: X`$\sum w_iy_i^2 = ${t(S2, 3)}$ N·m²` },
        { q: X`$\omega_1$ par Rayleigh ?`, a: w, u: 'rad/s', w: [[sq(S1 / S2), X`$g$ oublié.`], [g * S1 / S2, 'Racine oubliée.'], [sq(g * S2 / S1), 'Rapport inversé.']], ok: X`$\omega_1 = \sqrt{\dfrac{g\sum w_iy_i}{\sum w_iy_i^2}}$ (7-23) ; Rayleigh surestime légèrement.`, h: '', sol: X`$\omega_1 = \sqrt{\dfrac{9.81(${t(S1, 3)})}{${t(S2, 3)}}} = ${t(w)}$ rad/s` },
        { q: 'En tr/min ?', a: n, u: 'tr/min', w: [[w, 'rad/s.'], [w / (2 * PI), 'tr/s.'], [w * 2 * PI / 60, 'Conversion inversée.']], ok: X`$n = 30\omega/\pi$.`, h: '', sol: X`$n = ${t(n)}$ tr/min` }
      ] };
  } });

  add({ id: 'A10', ch: 'SF', kind: 'calc', n: 7, title: 'Vitesse critique : équation de Dunkerley', gen(R) {
    const ws = R.pick([900, 1200, 1500, 2000]), w11 = R.pick([500, 650, 800, 950]), w22 = R.pick([700, 850, 1100, 1300]), nop = R.pick([1450, 2900, 3600]);
    const inv = 1 / ws ** 2 + 1 / w11 ** 2 + 1 / w22 ** 2, w = 1 / sq(inv), nc = w * 30 / PI, ratio = nc / nop;
    return {
      intro: X`Arbre portant deux roues : vitesse critique de l’arbre seul $\omega_s = ${ws}$ rad/s, de chaque masse seule $\omega_{11} = ${w11}$ et $\omega_{22} = ${w22}$ rad/s. Vitesse de service ${nop} tr/min.`,
      fig: F.shaft(500, [{ x: 150, lab: 'm₁' }, { x: 360, lab: 'm₂' }]), data: [['$\\omega_s$', ws + ' rad/s'], ['$\\omega_{11}$', w11 + ' rad/s'], ['$\\omega_{22}$', w22 + ' rad/s'], ['$n$', nop + ' tr/min']], tables: ['sf-068'],
      ask: ['$\\Sigma 1/\\omega^2$', '$\\omega_1$', 'Rapport $n_c/n$'],
      steps: [
        { q: X`$\dfrac{1}{\omega_s^2}+\dfrac{1}{\omega_{11}^2}+\dfrac{1}{\omega_{22}^2}$ ?`, a: inv, u: 's²', s: 3, w: [[1 / ws + 1 / w11 + 1 / w22, 'Carrés oubliés.'], [1 / (ws + w11 + w22) ** 2, 'Inverse de la somme.'], [1 / w11 ** 2 + 1 / w22 ** 2, 'Arbre seul oublié.']], ok: X`Dunkerley : $\dfrac{1}{\omega_1^2} \approx \sum\dfrac{1}{\omega_{ii}^2}$ (7-32).`, h: '', sol: X`$\sum = ${t(inv, 3)}$ s²` },
        { q: X`$\omega_1$ ?`, a: w, u: 'rad/s', w: [[1 / inv, 'Racine oubliée.'], [1 / sq(1 / w11 ** 2 + 1 / w22 ** 2), 'Arbre oublié : surestime.'], [Math.min(ws, w11, w22), 'Le minimum surestime : Dunkerley donne moins que chaque ωᵢᵢ.']], ok: X`$\omega_1 = 1/\sqrt{\sum 1/\omega_{ii}^2}$ ; Dunkerley sous-estime (conservatif).`, h: '', sol: X`$\omega_1 = ${t(w)}$ rad/s $= ${t(nc)}$ tr/min` },
        { q: X`Rapport $n_c/n_{service}$ ?`, a: ratio, u: '', s: 3, w: [[w / nop, 'ω (rad/s) comparé à des tr/min.'], [nop / nc, 'Inversé.'], [nc / nop * 2, 'Non.']], ok: X`Recommandation : rester loin de la critique (souvent $n_c \ge 2n$ si possible).`, h: '', sol: X`$${t(nc)}/${nop} = ${t(ratio, 3)}$` }
      ] };
  } });

  add({ id: 'A11', ch: 'SF', kind: 'calc', n: 8, title: 'Clavette carrée : cisaillement et matage', gen(R) {
    const d = R.pick([25, 30, 35, 40, 45, 50]), tk = d < 30 ? 8 : d < 38 ? 10 : d < 44 ? 12 : d < 50 ? 14 : 16, T = R.pick([120, 180, 250, 320, 400, 500]), Sy = R.pick([390, 420, 460]), n = R.pick([1.5, 2, 2.5, 3]);
    const Fk = T * 1000 / (d / 2), ls = Fk * n / (tk * 0.577 * Sy), lc = 2 * Fk * n / (tk * Sy), l = Math.max(ls, lc);
    const verdict = l <= 1.5 * d ? 'Oui : l ≤ 1.5 d' : 'Non : l > 1.5 d → deux clavettes ou cannelures';
    return {
      intro: X`Clavette carrée ${tk}×${tk} mm en acier ($S_y = ${Sy}$ MPa) sur un arbre de ${d} mm transmettant ${T} N·m. Coefficient de sécurité ${n}.`,
      fig: F.key(), data: [['$d$', d + ' mm'], ['$t$', tk + ' mm'], ['$T$', T + ' N·m'], ['$S_y$', Sy + ' MPa'], ['$n$', n]], tables: ['sf-105', 'sf-093', 'sf-096'],
      ask: ['Force $F$', '$l$ cisaillement', '$l$ matage', 'Vérif. 1.5 d'],
      steps: [
        { q: 'Force sur la clavette $F$ ?', a: Fk, u: 'N', w: [[T * 1000 / d, 'Diamètre au lieu du rayon.'], [T / (d / 2), 'N·m non convertis.'], [T * 1000 / (d / 2 + tk / 2), 'Rayon pris au centre de la clavette (approximation non utilisée).']], ok: X`$F = T/r$ avec $r = d/2$.`, h: '', sol: X`$F = \dfrac{${T}\,000}{${d / 2}} = ${t(Fk)}$ N` },
        { q: 'Longueur pour le cisaillement ?', a: ls, u: 'mm', w: [[Fk * n / (tk * 0.5 * Sy), X`Tresca ($0.5S_y$) au lieu de $S_{sy} = 0.577S_y$.`], [Fk * n / (tk * Sy), X`$S_y$ au lieu de $S_{sy}$.`], [Fk / (tk * 0.577 * Sy), 'n oublié.']], ok: X`$\dfrac{S_{sy}}{n} = \dfrac{F}{tl}$, $S_{sy} = 0.577S_y$.`, h: '', sol: X`$l = \dfrac{${t(Fk)}(${n})}{${tk}(0.577)(${Sy})} = ${t(ls)}$ mm` },
        { q: 'Longueur pour le matage (écrasement) ?', a: lc, u: 'mm', w: [[Fk * n / (tk * Sy), X`Surface de matage $t\cdot l$ : seule la moitié ($t/2$) porte.`], [Fk * n / (tk / 2 * 0.577 * Sy), X`$S_{sy}$ au lieu de $S_y$ pour la compression.`], [2 * Fk / (tk * Sy), 'n oublié.']], ok: X`$\dfrac{S_y}{n} = \dfrac{F}{tl/2}$.`, h: '', sol: X`$l = \dfrac{2(${t(Fk)})(${n})}{${tk}(${Sy})} = ${t(lc)}$ mm` },
        { q: X`Longueur retenue et vérification $l \le 1.5d$ ?`, a: verdict, w: [[verdict.startsWith('Oui') ? 'Non : l > 1.5 d → deux clavettes ou cannelures' : 'Oui : l ≤ 1.5 d', X`$l = ${t(l)}$ mm et $1.5d = ${t(1.5 * d)}$ mm.`], ['On retient la plus petite des deux longueurs', 'Il faut satisfaire les deux critères : la plus grande.'], ['La clavette doit être plus résistante que l’arbre', 'On la veut plus faible (élément fusible bon marché).']], ok: 'On garde la plus grande longueur (matage ici). Au-delà de 1.5d, risque de mauvaise répartition par torsion.', h: '', sol: X`$l = \max(${t(ls)},\ ${t(lc)}) = ${t(l)}$ mm ; $1.5d = ${t(1.5 * d)}$ mm` }
      ] };
  } });

  add({ id: 'A12', ch: 'SF', kind: 'calc', n: 7, title: 'Ajustement serré : pression et couple transmissible', gen(R) {
    const d = R.pick([30, 40, 50, 60]), dO = d * R.pick([1.6, 1.8, 2, 2.2]), dl = R.pick([0.02, 0.03, 0.04, 0.05]), l = R.pick([40, 50, 60, 80]), fr = R.pick([0.12, 0.15, 0.2]), E = 207000;
    const p = E * dl / (2 * d) * (dO * dO - d * d) / (dO * dO), sth = p * (dO * dO + d * d) / (dO * dO - d * d), T = PI / 2 * fr * p * l * d * d / 1000;
    return {
      intro: X`Moyeu en acier (diamètre extérieur ${t(dO)} mm, longueur ${l} mm) fretté sur un arbre plein en acier de ${d} mm. Serrage diamétral $\delta = ${dl}$ mm, $E = 207$ GPa, coefficient de frottement ${fr}.`,
      fig: F.fit(), data: [['$d$', d + ' mm'], ['$d_o$', f(dO) + ' mm'], ['$\\delta$', dl + ' mm'], ['$l$', l + ' mm'], ['$f$', fr]], tables: ['sf-126', 'sf-129'],
      ask: ['Pression $p$', 'Contrainte tangentielle du moyeu', 'Couple'],
      steps: [
        { q: X`Pression de contact $p$ ?`, a: p, u: 'MPa', w: [[E * dl / (4 * d) * (dO * dO - d * d) / (dO * dO), X`$\delta$ pris comme serrage radial (divisé par 2) : $\delta$ est diamétral.`], [E * dl / (2 * d), X`Facteur géométrique $(d_o^2-d^2)/d_o^2$ oublié.`], [E * dl / d * (dO * dO - d * d) / (dO * dO), 'Facteur 2 oublié.']], ok: X`Même matériau, arbre plein : $p = \dfrac{E\delta}{2d}\cdot\dfrac{d_o^2-d^2}{d_o^2}$ (3-57 avec $d_i = 0$).`, h: '', sol: X`$p = \dfrac{207\,000(${dl})}{2(${d})}\cdot\dfrac{${t(dO)}^2-${d}^2}{${t(dO)}^2} = ${t(p)}$ MPa` },
        { q: 'Contrainte tangentielle au bord intérieur du moyeu ?', a: sth, u: 'MPa', w: [[p, 'Pression, pas contrainte tangentielle.'], [-p, 'C’est la contrainte radiale.'], [p * (dO * dO - d * d) / (dO * dO + d * d), 'Rapport inversé.']], ok: X`$\sigma_t = p\dfrac{d_o^2+d^2}{d_o^2-d^2}$ (traction, moyeu).`, h: '', sol: X`$\sigma_t = ${t(sth)}$ MPa` },
        { q: 'Couple transmissible par frottement ?', a: T, u: 'N·m', w: [[fr * p * PI * d * l * d / 1000, 'Rayon remplacé par le diamètre.'], [PI / 2 * fr * p * l * d * d, 'N·mm non convertis.'], [PI / 2 * p * l * d * d / 1000, 'Frottement oublié.']], ok: X`$T = \dfrac{\pi}{2}fpld^2$.`, h: '', sol: X`$T = \dfrac{\pi}{2}(${fr})(${t(p)})(${l})(${d})^2 = ${t(T)}$ N·m` }
      ] };
  } });

  add({ id: 'A13', ch: 'SF', kind: 'calc', n: 7, title: 'Angle de torsion d’un arbre étagé', gen(R) {
    const d1 = R.pick([30, 35, 40]), d2 = d1 + R.pick([5, 10, 15]), l1 = R.pick([100, 150, 200]), l2 = R.pick([150, 200, 250, 300]), T = R.pick([200, 300, 400, 500]), G = 79300;
    const J1 = PI * d1 ** 4 / 32, J2 = PI * d2 ** 4 / 32, th = T * 1000 * (l1 / J1 + l2 / J2) / G, deg = th * 180 / PI;
    return {
      intro: X`Arbre étagé en acier ($G = 79.3$ GPa) : tronçon 1 de ${d1} mm sur ${l1} mm, tronçon 2 de ${d2} mm sur ${l2} mm ; couple ${T} N·m transmis à travers les deux.`,
      fig: F.shaft(l1 + l2, [{ x: l1, lab: 'épaulement' }]), data: [['$d_1$, $l_1$', d1 + ', ' + l1 + ' mm'], ['$d_2$, $l_2$', d2 + ', ' + l2 + ' mm'], ['$T$', T + ' N·m'], ['$G$', '79.3 GPa']], tables: ['sf-058'],
      ask: ['$J_1$', 'Angle (rad)', 'Angle (°)'],
      steps: [
        { q: X`$J_1$ ?`, a: J1, u: 'mm⁴', w: [[PI * d1 ** 4 / 64, X`$\pi d^4/64$ est $I$, pas $J$.`], [PI * d1 ** 3 / 16, 'Module de torsion (mm³).'], [PI * d1 ** 4 / 16, 'Non.']], ok: X`$J = \pi d^4/32$.`, h: '', sol: X`$J_1 = ${t(J1)}$ mm⁴, $J_2 = ${t(J2)}$ mm⁴` },
        { q: 'Angle de torsion total (rad) ?', a: th, u: 'rad', s: 3, w: [[T * 1000 * (l1 + l2) / (G * J1), 'Diamètre unique (le plus petit) pour toute la longueur.'], [T * (l1 / J1 + l2 / J2) / G, 'N·m non convertis.'], [T * 1000 * (l1 / J1 + l2 / J2) / G * 2, 'Facteur 2 (I au lieu de J).']], ok: X`$\theta = \sum\dfrac{T_il_i}{G_iJ_i}$ (7-19).`, h: '', sol: X`$\theta = \dfrac{${T}\,000}{79\,300}\left(\dfrac{${l1}}{${t(J1)}}+\dfrac{${l2}}{${t(J2)}}\right) = ${t(th, 3)}$ rad` },
        { q: 'En degrés ?', a: deg, u: '°', w: [[th, 'Non converti.'], [th * PI / 180, 'Conversion inversée.'], [deg / 2, 'Non.']], ok: '× 180/π.', h: '', sol: X`$${t(deg, 3)}^\circ$` }
      ] };
  } });

  const FITS = { 25: { IT6: 13, IT7: 21, f: -20, g: -7, k: 2, n: 15, p: 22, s: 35 }, 40: { IT6: 16, IT7: 25, f: -25, g: -9, k: 2, n: 17, p: 26, s: 43 }, 60: { IT6: 19, IT7: 30, f: -30, g: -10, k: 2, n: 20, p: 32, s: 53 } };
  add({ id: 'A14', ch: 'SF', kind: 'calc', n: 8, title: 'Ajustements ISO (système de l’alésage)', gen(R) {
    const D = R.pick([25, 40, 60]), T = FITS[D]; const fit = R.pick([['H7/f6', 'f'], ['H7/g6', 'g'], ['H7/k6', 'k'], ['H7/n6', 'n'], ['H7/p6', 'p'], ['H7/s6', 's']]);
    const dF = T[fit[1]], Dmax = D + T.IT7 / 1000, Dmin = D, dmin = D + dF / 1000, dmax = dmin + T.IT6 / 1000;
    const cmax = (Dmax - dmin) * 1000, cmin = (Dmin - dmax) * 1000; // cmin négatif = serrage
    const type = cmin >= 0 ? 'Avec jeu (clearance)' : cmax <= 0 ? 'Serré (interference)' : 'Incertain (transition)';
    return {
      intro: X`Ajustement ${D} ${fit[0]}. Pour ce diamètre : IT7 = ${T.IT7} µm, IT6 = ${T.IT6} µm, écart fondamental de l’arbre « ${fit[1]} » = ${dF > 0 ? '+' : ''}${dF} µm (écart ${dF > 0 ? 'inférieur' : 'supérieur'}), alésage H : écart inférieur 0.`,
      fig: F.fit(), data: [['Cote nominale', D + ' mm'], ['Ajustement', fit[0]], ['IT7 / IT6', T.IT7 + ' / ' + T.IT6 + ' µm'], ['Écart fondamental', (dF > 0 ? '+' : '') + dF + ' µm']], tables: ['sf-116', 'sf-117', 'sf-118', 'sf-121'],
      ask: ['$D_{max}$', 'Arbre : $d_{min}$, $d_{max}$', 'Jeu maxi', 'Type'],
      steps: [
        { q: X`Diamètre maximal de l’alésage $D_{max}$ ?`, a: Dmax, u: 'mm', s: 5, tol: 0, w: [[D + T.IT6 / 1000, 'IT6 au lieu de IT7 pour l’alésage.'], [D - T.IT7 / 1000, 'H : la tolérance est au-dessus de la cote nominale.'], [D + T.IT7 / 100, 'µm mal convertis.']], ok: X`$D_{max} = D+\Delta D$ (IT7), $D_{min} = D$.`, h: '', sol: X`$D_{max} = ${D}+0.0${String(T.IT7).padStart(2, '0')} = ${t(Dmax, 5)}$ mm` },
        { q: X`Diamètre maximal de l’arbre $d_{max}$ ?`, a: dmax, u: 'mm', s: 5, tol: 0, w: dF > 0 ? [[D + dF / 1000, 'C’est d_min (écart fondamental = écart inférieur).'], [D + T.IT6 / 1000, 'Écart fondamental oublié.'], [dmax + 0.009, 'IT7 au lieu de IT6.']] : [[D + dF / 1000 - T.IT6 / 1000, X`Pour $f$, $g$ l’écart fondamental est l’écart supérieur : $d_{max} = D+\delta_F$.`], [D, 'Écart fondamental oublié.'], [D - dF / 1000, 'Signe de l’écart inversé.']], ok: dF > 0 ? X`Écart fondamental inférieur : $d_{min} = D+\delta_F$, $d_{max} = d_{min}+\Delta d$.` : X`Écart fondamental supérieur : $d_{max} = D+\delta_F$, $d_{min} = d_{max}-\Delta d$.`, h: '', sol: X`$d_{min} = ${t(dmin, 5)}$ ; $d_{max} = ${t(dmax, 5)}$ mm` },
        { q: X`Jeu maximal $D_{max}-d_{min}$ (négatif = serrage minimal) ?`, a: cmax, u: 'µm', s: 3, tol: 0, w: [[(Dmin - dmax) * 1000, X`C’est $D_{min}-d_{max}$ (jeu minimal / serrage maximal).`], [-cmax, 'Signe inversé.'], [cmax + T.IT6, 'Tolérance ajoutée deux fois.']], ok: 'Jeu maxi = alésage le plus grand − arbre le plus petit.', h: '', sol: X`$${t(Dmax, 5)}-${t(dmin, 5)} = ${t(cmax)}$ µm ; $D_{min}-d_{max} = ${t(cmin)}$ µm` },
        { q: 'Type d’ajustement ?', a: type, w: ['Avec jeu (clearance)', 'Incertain (transition)', 'Serré (interference)', 'Glissant juste (sliding, H7/h6)'].filter(x => x !== type).slice(0, 3).map(x => [x, X`Jeu maxi ${t(cmax)} µm, jeu mini ${t(cmin)} µm.`]), ok: 'Jeu mini ≥ 0 : avec jeu ; jeu maxi ≤ 0 : serré ; sinon incertain.', h: '', sol: type }
      ] };
  } });

  const N = (id, title, steps) => add({ id, ch: 'SF', kind: 'notion', n: 1, title, gen() { return { intro: 'Série de questions courtes : notions, choix de méthode et pièges classiques.', data: [], ask: steps.map((s, i) => 'Question ' + (i + 1)), steps: steps.map(s => ({ q: s[0], a: s[1], w: s[2], ok: s[3], h: '', sol: s[1] })) }; } });
  N('SF-N1', 'Pièges : matériaux, implantation, concentration', [
    ['Remplacer un acier ordinaire par un acier allié très résistant réduit-il la flèche ?', 'Non : la flèche dépend de E, quasiment identique pour tous les aciers', [['Oui, proportionnellement à S_y', 'S_y n’intervient pas dans la flèche.'], ['Oui de 50 %', 'Non.'], ['Seulement en torsion', 'G est aussi quasi constant.']], 'Deflection is affected by stiffness, not strength.'],
    ['Premières estimations de $K_t$ pour un épaulement à congé vif (r/d = 0.02) en flexion :', '2.7', [['1.7', 'Congé bien arrondi.'], ['5.0', 'Gorge d’anneau élastique.'], ['2.14', 'Rainure de clavette fraisée en bout.']], 'Tableau 7-1.'],
    ['Pour une gorge de circlip (retaining ring groove), $K_t$ en flexion ~', '5.0', [['1.7', 'Non.'], ['2.7', 'Épaulement vif.'], ['3.0', 'Valeur en torsion.']], 'Tableau 7-1 : très sévère.'],
    ['Où chercher les sections critiques d’un arbre ?', 'Là où le moment est grand ET où il y a une concentration de contraintes', [['Uniquement au milieu', 'Non.'], ['Seulement aux roulements', 'Pas forcément.'], ['Là où le diamètre est le plus grand', 'Au contraire.']], 'Combiner M, T, d et K_t.'],
    ['En flexion rotative avec couple constant :', 'la flexion est purement alternée et la torsion purement moyenne', [['les deux sont moyennes', 'La rotation fait alterner la flexion.'], ['les deux sont alternées', 'Le couple constant ne fluctue pas.'], ['la flexion est moyenne', 'Non.']], 'D’où M_m = T_a = 0 dans DE-Goodman.']
  ]);
  N('SF-N2', 'Pièges : critères de fatigue et vitesses critiques', [
    ['Classement des critères pour un même chargement (du plus prudent au moins prudent) :', 'Soderberg, Goodman, ASME-elliptique / Gerber', [['Gerber, Goodman, Soderberg', 'Inversé.'], ['Goodman, Soderberg, Gerber', 'Soderberg est le plus prudent.'], ['Tous identiques', 'Non.']], 'Soderberg utilise S_y : le plus conservatif.'],
    ['Le critère DE-Goodman vérifie-t-il la plastification au premier cycle ?', 'Non : il faut vérifier σ′_max ≤ S_y séparément', [['Oui toujours', 'Goodman peut accepter un point qui plastifie.'], ['Oui si n > 1', 'Non.'], ['Seulement en torsion', 'Non.']], 'Eq. (7-15)/(7-16).'],
    ['La méthode de Rayleigh, par rapport à la vitesse critique exacte :', 'la surestime légèrement', [['la sous-estime', 'C’est Dunkerley.'], ['donne la valeur exacte', 'Approximation.'], ['donne la 2ᵉ critique', 'Non.']], 'Dunkerley sous-estime, Rayleigh surestime.'],
    ['Dans DE-Goodman, le terme moyen est divisé par…', 'S_ut', [['S_e', 'C’est le terme alterné.'], ['S_y', 'C’est Soderberg.'], ['S_sy', 'Non.']], '(7-8).'],
    ['Pour redimensionner sur la flèche, l’exposant est 1/4 car…', 'I est proportionnel à d⁴', [['Z est proportionnel à d³', 'Z sert pour les contraintes.'], ['la flèche varie comme d²', 'Non.'], ['c’est une convention', 'C’est physique.']], '(7-17).']
  ]);
  N('SF-N3', 'Pièges : clavettes, goupilles, ajustements', [
    ['Pourquoi dimensionner la clavette pour qu’elle casse avant l’arbre ?', 'C’est un élément fusible peu coûteux et facile à remplacer', [['Pour réduire le poids', 'Non.'], ['Parce qu’elle est en acier dur', 'Non.'], ['Pour augmenter K_t', 'Non.']], 'Diapositive Parallel keys.'],
    ['Résistance au cisaillement utilisée (énergie de distorsion) :', 'S_sy = 0.577 S_y', [['0.5 S_y', 'Tresca.'], ['S_y', 'Non.'], ['0.6 S_ut', 'Non.']], 'Diapositive Keys and Pins.'],
    ['Système de l’alésage : la lettre majuscule H signifie…', 'écart inférieur de l’alésage nul (D_min = cote nominale)', [['arbre avec écart nul', 'Lettre minuscule h.'], ['ajustement serré', 'Non.'], ['IT7 obligatoire', 'Non.']], 'Hole basis.'],
    ['Ajustement recommandé pour une bague tournante de roulement :', 'serré (press fit)', [['avec jeu', 'La bague tournante tournerait sur son siège.'], ['glissant libre', 'Non.'], ['aucun', 'Non.']], 'La bague fixe peut être montée glissante.'],
    ['Pour une clavette, faut-il garder la plus grande ou la plus petite des longueurs (cisaillement, matage) ?', 'La plus grande', [['La plus petite', 'Un critère serait violé.'], ['La moyenne', 'Non.'], ['La longueur du moyeu toujours', 'Elle ne doit pas dépasser le moyeu.']], 'Les deux critères doivent être satisfaits.']
  ]);
})();
