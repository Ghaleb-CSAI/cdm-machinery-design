/* Chapitre BW — Engrenages coniques (AGMA, SI) et roues et vis sans fin */
(function () {
  const { add, fmt: f, tx: t, sin, cos, tan, atan, PI, F } = CDM; const X = String.raw; const sq = Math.sqrt;
  const KvQ = (Q, v) => { const B = 0.25 * (12 - Q) ** (2 / 3), A = 50 + 56 * (1 - B); return [B, A, ((A + sq(200 * v)) / A) ** B]; };

  add({ id: 'B01', ch: 'BW', kind: 'calc', n: 8, title: 'Conique droit : géométrie et largeur recommandée', gen(R) {
    const Np = R.int(15, 26), Ng = R.int(32, 70), m = R.pick([3, 4, 5, 6, 8]);
    const dp = m * Np, dg = m * Ng, g = atan(Np / Ng), G = 90 - g, A0 = dp / (2 * sin(g)), Fr = Math.min(0.3 * A0, 10 * m), Nv = Np / cos(g);
    return {
      intro: X`Couple conique droit à 90° : pignon ${Np} dents, roue ${Ng} dents, module extérieur (gros bout) ${m} mm, $\phi = 20^\circ$.`,
      fig: F.bevel(Np, Ng), data: [['$N_P$', Np], ['$N_G$', Ng], ['$m_{et}$', m + ' mm']], tables: ['bw-052', 'g-075', 'g-088'],
      ask: ['$\\Gamma$', 'Génératrice $A_0$', 'Largeur $F$', 'Dents virtuelles du pignon'],
      steps: [
        { q: X`Angle primitif de la roue $\Gamma$ ?`, a: G, u: '°', w: [[g, X`C’est $\gamma$ (pignon).`], [atan(Ng / Np) / 2, 'Divisé par 2.'], [Math.atan(Ng / Np), 'Calculatrice en radians.']], ok: X`$\tan\Gamma = N_G/N_P$ et $\gamma+\Gamma = 90^\circ$.`, h: '', sol: X`$\Gamma = \tan^{-1}(${Ng}/${Np}) = ${t(G)}^\circ$` },
        { q: X`Longueur de génératrice (cone distance) $A_0$ ?`, a: A0, u: 'mm', w: [[dp / (2 * cos(g)), X`$\cos\gamma$ au lieu de $\sin\gamma$.`], [dp / sin(g), 'Diamètre au lieu du rayon.'], [dg / (2 * sin(g)), X`$d_G$ doit être associé à $\Gamma$.`]], ok: X`$A_0 = \dfrac{d_P}{2\sin\gamma} = \dfrac{d_G}{2\sin\Gamma}$ (15-25).`, h: '', sol: X`$A_0 = \dfrac{${dp}}{2\sin${t(g)}^\circ} = ${t(A0)}$ mm` },
        { q: X`Largeur de denture recommandée $F = \min(0.3A_0,\ 10m)$ ?`, a: Fr, u: 'mm', w: [[Math.max(0.3 * A0, 10 * m), 'On prend la plus petite des deux valeurs.'], [A0 / 3 === Fr ? A0 / 2 : A0 / 3, 'A₀/3 approché ou mauvaise fraction.'], [10 / m, X`$10/P$ en pouces devient $10m$ en mm, pas $10/m$.`]], ok: X`(15-24) : $F = \min(0.3A_0,\ 10/P_d)$, soit $10m$ en SI.`, h: '', sol: X`$0.3A_0 = ${t(0.3 * A0)}$, $10m = ${10 * m}$ → $F = ${t(Fr)}$ mm` },
        { q: X`Nombre de dents virtuel (cône complémentaire) du pignon $N'$ ?`, a: Nv, u: 'dents', s: 4, w: [[Np * cos(g), X`On divise par $\cos\gamma$.`], [Np / cos(G), X`$\Gamma$ au lieu de $\gamma$.`], [Np / cos(g) ** 3, X`$\cos^3$ concerne l’hélicoïdal ($N/\cos^3\psi$).`]], ok: X`Rayon du cône complémentaire $r_b = r/\cos\gamma$ ⇒ $N' = 2\pi r_b/p = N/\cos\gamma$ (13-15).`, h: '', sol: X`$N' = ${Np}/\cos${t(g)}^\circ = ${t(Nv, 4)}$` }
      ] };
  } });

  add({ id: 'B02', ch: 'BW', kind: 'calc', n: 8, title: 'Conique AGMA : KHβ, Zx et Yx (SI)', gen(R) {
    const b = R.pick([20, 25, 30, 40, 50, 60, 75]), met = R.pick([3, 4, 5, 6, 8, 10]); const mnt = R.pick([['deux éléments entre paliers', 1.0], ['un seul élément entre paliers', 1.10], ['aucun élément entre paliers', 1.25]]);
    const KH = mnt[1] + 5.6e-6 * b * b, Zx = b < 12.7 ? 0.5 : b > 114.3 ? 1 : 0.00492 * b + 0.4375, Yx = met < 1.6 ? 0.5 : 0.4867 + 0.008339 * met;
    return {
      intro: X`Engrenage conique droit (SI) : largeur nette $b = ${b}$ mm, module extérieur $m_{et} = ${met}$ mm, montage : ${mnt[0]}.`,
      fig: F.bevel(18, 40), data: [['$b$', b + ' mm'], ['$m_{et}$', met + ' mm'], ['Montage', mnt[0]]], tables: ['bw-020', 'bw-021', 'bw-022'],
      ask: ['$K_{H\\beta}$', '$Z_x$', '$Y_x$'],
      steps: [
        { q: X`Facteur de répartition $K_{H\beta}$ ?`, a: KH, u: '', s: 4, w: [[(mnt[1] === 1 ? 1.1 : 1) + 5.6e-6 * b * b, 'Mauvaise valeur de K_mb pour ce montage.'], [(mnt[1] === 1.25 ? 1.1 : 1.25) + 5.6e-6 * b * b, 'Mauvaise valeur de K_mb pour ce montage.'], [mnt[1] + 5.6e-6 * b, 'b non élevé au carré.'], [mnt[1] + 0.0036 * b * b, 'Coefficient en pouces (0.0036F²) utilisé avec b en mm.']], ok: X`$K_{H\beta} = K_{mb}+5.6(10^{-6})b^2$ ; $K_{mb}$ = 1.00 / 1.10 / 1.25 (15-11).`, h: '', sol: X`$K_{H\beta} = ${mnt[1]}+5.6(10^{-6})(${b})^2 = ${t(KH, 4)}$` },
        { q: X`Facteur de taille au contact $Z_x$ ?`, a: Zx, u: '', s: 4, w: [[0.125 * b + 0.4375, X`Coefficient en pouces (0.125F) avec b en mm.`], [0.00492 * b, '+0.4375 oublié.'], [1, X`$Z_x = 1$ seulement pour $b > 114.3$ mm.`]], ok: X`$Z_x = 0.00492b+0.4375$ pour $12.7\le b\le114.3$ mm (15-9).`, h: '', sol: X`$Z_x = 0.00492(${b})+0.4375 = ${t(Zx, 4)}$` },
        { q: X`Facteur de taille en flexion $Y_x$ ?`, a: Yx, u: '', s: 4, w: [[0.4867 + 0.2132 / met, X`Forme US $0.4867+0.2132/P_d$ mélangée au module.`], [0.008339 * met, '0.4867 oublié.'], [0.5, X`0.5 seulement si $m_{et}<1.6$ mm.`], [0.4867 + 0.008339 / met, X`$m_{et}$ au dénominateur.`]], ok: X`$Y_x = 0.4867+0.008339\,m_{et}$ pour $1.6\le m_{et}\le50$ mm (15-10).`, h: '', sol: X`$Y_x = 0.4867+0.008339(${met}) = ${t(Yx, 4)}$` }
      ] };
  } });

  add({ id: 'B03', ch: 'BW', kind: 'calc', n: 7, title: 'Conique AGMA : vitesse vet et facteur Kv', gen(R) {
    const d = R.pick([60, 75, 90, 100, 120]), n = R.pick([600, 900, 1200, 1500, 1800]), Q = R.pick([6, 7, 8, 9, 10]);
    const v = 5.236e-5 * d * n, [B, A, Kv] = KvQ(Q, v), vmax = (A + (Q - 3)) ** 2 / 200;
    return {
      intro: X`Pignon conique, diamètre extérieur primitif ${d} mm, ${n} tr/min, qualité $Q_v = ${Q}$ (SI).`,
      fig: F.bevel(18, 36), data: [['$d$', d + ' mm'], ['$n$', n + ' tr/min'], ['$Q_v$', Q]], tables: ['bw-018', 'bw-019'],
      ask: ['$v_{et}$', '$B$', '$K_v$', '$v_{et,max}$'],
      steps: [
        { q: X`Vitesse au cercle primitif extérieur $v_{et}$ ?`, a: v, u: 'm/s', w: [[PI * d * n / 60, 'mm non convertis.'], [PI * d * n / 12, 'Formule US (ft/min, d en in).'], [v * 196.85, 'Converti en ft/min.']], ok: X`$v_{et} = 5.236(10^{-5})d_1n_1$ m/s $= \pi d n/60\,000$.`, h: '', sol: X`$v_{et} = 5.236(10^{-5})(${d})(${n}) = ${t(v)}$ m/s` },
        { q: X`$B$ ?`, a: B, u: '', s: 4, w: [[0.25 * (12 - Q) ** 1.5, 'Exposant inversé.'], [(12 - Q) ** (2 / 3), '0.25 oublié.'], [0.25 * (12 - Q), 'Exposant oublié.']], ok: X`$B = 0.25(12-Q_v)^{2/3}$.`, h: '', sol: X`$B = ${t(B, 4)}$, $A = ${t(A, 4)}$` },
        { q: X`$K_v$ ?`, a: Kv, u: '', s: 4, w: [[(A + sq(200 * v)) / A, 'Exposant B oublié.'], [((A + sq(v)) / A) ** B, '200 oublié.'], [((A + sq(200 * v * 196.85)) / A) ** B, 'v en ft/min dans la forme SI.']], ok: X`$K_v = \left(\dfrac{A+\sqrt{200v_{et}}}{A}\right)^B$ (15-5).`, h: '', sol: X`$K_v = ${t(Kv, 4)}$` },
        { q: X`Vitesse maximale $v_{et,max}$ ?`, a: vmax, u: 'm/s', w: [[(A + Q - 3) / 200, 'Carré oublié.'], [(A + (Q - 3)) ** 2, '/200 oublié.'], [(A - (Q - 3)) ** 2 / 200, 'Signe.']], ok: X`$v_{et,max} = \dfrac{[A+(Q_v-3)]^2}{200}$ (15-8).`, h: '', sol: X`$v_{et,max} = ${t(vmax)}$ m/s ${v <= vmax ? X`\ge` : X`<`} ${t(v)}$ m/s` }
      ] };
  } });

  add({ id: 'B04', ch: 'BW', kind: 'calc', n: 8, title: 'Conique AGMA : contrainte de contact σH et SH', gen(R) {
    const Wt = R.r(1.5, 6, 0.1), KA = R.pick([1, 1.25, 1.5]), Kv = R.r(1.1, 1.4, 0.02), b = R.pick([25, 30, 35, 40]), d = R.pick([80, 90, 100, 120]), KH = 1.1 + 5.6e-6 * b * b, Zx = 0.00492 * b + 0.4375, crowned = R.bool(), Zxc = crowned ? 1.5 : 2, ZI = R.r(0.06, 0.09, 0.002), ZE = 190, HB = R.pick([250, 280, 300, 330]);
    const sH = ZE * sq(1000 * Wt * KA * Kv * KH * Zx * Zxc / (b * d * ZI)), slim = 2.35 * HB + 162.89, SH = slim / sH;
    return {
      intro: X`Pignon conique droit acier/acier ($Z_E = 190\ \sqrt{\text{MPa}}$) : $W^t = ${t(Wt)}$ kN au gros bout, $K_A = ${KA}$, $K_v = ${t(Kv)}$, $b = ${b}$ mm, $d = ${d}$ mm, un élément entre paliers ($K_{H\beta} = ${t(KH, 4)}$), $Z_x = ${t(Zx, 4)}$, dents ${crowned ? 'correctement bombées' : 'non bombées'}, $Z_I = ${t(ZI, 3)}$. Grade 1, ${HB} HB, $Z_{NT} = Z_W = K_\theta = Z_Z = 1$.`,
      fig: F.bevel(18, 40), data: [['$W^t$', f(Wt) + ' kN'], ['$K_A$', KA], ['$K_v$', f(Kv)], ['$b$, $d$', b + ' / ' + d + ' mm'], ['$Z_I$', f(ZI, 3)], ['HB', HB]], tables: ['bw-012', 'bw-023', 'bw-039'],
      ask: ['$Z_{xc}$', '$\\sigma_H$', '$\\sigma_{H\\lim}$', '$S_H$'],
      steps: [
        { q: X`Facteur de bombé $Z_{xc}$ ?`, a: Zxc, u: '', s: 3, w: [[crowned ? 2 : 1.5, crowned ? '2.0 : dents non bombées ou bombé trop large.' : '1.5 : seulement pour dents correctement bombées.'], [1, 'Pas de valeur 1 dans ce tableau.'], [2.5, 'Non.']], ok: X`$Z_{xc} = 1.5$ (bombé correct), $2.0$ (pas bombé / bombé large).`, h: '', sol: X`$Z_{xc} = ${Zxc}$` },
        { q: X`Contrainte de contact $\sigma_H$ ?`, a: sH, u: 'MPa', w: [[ZE * sq(1000 * 1000 * Wt * KA * Kv * KH * Zx * Zxc / (b * d * ZI)), X`$W^t$ mis en N alors que le facteur 1000 convertit déjà les kN en N.`], [ZE * sq(1000 * Wt * KA * Kv * KH * Zx * (crowned ? 2 : 1.5) / (b * d * ZI)), X`Mauvais $Z_{xc}$.`], [ZE * 1000 * Wt * KA * Kv * KH * Zx * Zxc / (b * d * ZI) / 1000, 'Racine oubliée.']], ok: X`$\sigma_H = Z_E\left(\dfrac{1000W^t}{bdZ_I}K_AK_vK_{H\beta}Z_xZ_{xc}\right)^{1/2}$ (15-1), $W^t$ en kN.`, h: '', sol: X`$\sigma_H = 190\sqrt{\dfrac{1000(${t(Wt)})(${KA})(${t(Kv)})(${t(KH, 4)})(${t(Zx, 4)})(${Zxc})}{${b}(${d})(${t(ZI, 3)})}} = ${t(sH)}$ MPa` },
        { q: X`Contrainte de contact admissible $\sigma_{H\lim}$ (grade 1) ?`, a: slim, u: 'MPa', w: [[2.51 * HB + 203.86, 'Grade 2.'], [2.35 * HB, 'Constante +162.89 oubliée.'], [0.30 * HB + 14.48, 'Flexion.']], ok: X`$\sigma_{H\lim} = 2.35H_B+162.89$ MPa (15-22).`, h: '', sol: X`$\sigma_{H\lim} = 2.35(${HB})+162.89 = ${t(slim)}$ MPa` },
        { q: X`$S_H$ ?`, a: SH, u: '', s: 3, w: [[sH / slim, 'Inversé.'], [(slim / sH) ** 2, 'Carré : sert seulement à comparer avec S_F.'], [slim / (sH * Zxc), X`$Z_{xc}$ appliqué deux fois.`]], ok: X`$S_H = \dfrac{\sigma_{H\lim}Z_{NT}Z_W}{\sigma_HK_\theta Z_Z}$.`, h: '', sol: X`$S_H = ${t(slim)}/${t(sH)} = ${t(SH)}$` }
      ] };
  } });

  add({ id: 'B05', ch: 'BW', kind: 'calc', n: 8, title: 'Conique AGMA : contrainte de flexion σF et SF', gen(R) {
    const Wt = R.r(1.5, 6, 0.1), KA = R.pick([1, 1.25]), Kv = R.r(1.1, 1.4, 0.02), b = R.pick([25, 30, 40]), met = R.pick([4, 5, 6]), KH = 1.0 + 5.6e-6 * b * b, YJ = R.r(0.2, 0.28, 0.005), HB = R.pick([250, 280, 300]), YNT = R.pick([1, 0.95, 0.9]);
    const Yx = 0.4867 + 0.008339 * met, sF = 1000 * Wt / b * KA * Kv / met * Yx * KH / YJ, slim = 0.30 * HB + 14.48, SF = slim * YNT / sF;
    return {
      intro: X`Pignon conique droit (SI) : $W^t = ${t(Wt)}$ kN, $K_A = ${KA}$, $K_v = ${t(Kv)}$, $b = ${b}$ mm, $m_{et} = ${met}$ mm, deux éléments entre paliers ($K_{H\beta} = ${t(KH, 4)}$), $Y_\beta = 1$, $Y_J = ${t(YJ, 3)}$. Grade 1, ${HB} HB, $Y_{NT} = ${YNT}$, $K_\theta = Y_Z = 1$.`,
      fig: F.bevel(18, 40), data: [['$W^t$', f(Wt) + ' kN'], ['$K_A$', KA], ['$K_v$', f(Kv)], ['$b$', b + ' mm'], ['$m_{et}$', met + ' mm'], ['$Y_J$', f(YJ, 3)], ['HB', HB]], tables: ['bw-014', 'bw-043'],
      ask: ['$Y_x$', '$\\sigma_F$', '$\\sigma_{F\\lim}$', '$S_F$'],
      steps: [
        { q: X`$Y_x$ ?`, a: Yx, u: '', s: 4, w: [[0.4867 + 0.2132 / met, 'Forme US.'], [0.5, 'm_et ≥ 1.6 mm.'], [0.00492 * b + 0.4375, X`C’est $Z_x$ (contact).`]], ok: X`$Y_x = 0.4867+0.008339m_{et}$.`, h: '', sol: X`$Y_x = ${t(Yx, 4)}$` },
        { q: X`Contrainte de flexion $\sigma_F$ ?`, a: sF, u: 'MPa', w: [[Wt / b * KA * Kv / met * Yx * KH / YJ, 'Facteur 1000 oublié (W^t en kN).'], [1000 * Wt / b * KA * Kv / met * KH / YJ, X`$Y_x$ oublié.`], [1000 * Wt / b * KA * Kv / (PI * met) * Yx * KH / YJ, X`$\pi m$ (pas) au lieu du module $m_{et}$.`]], ok: X`$\sigma_F = \dfrac{1000W^t}{b}\dfrac{K_AK_v}{m_{et}}\dfrac{Y_xK_{H\beta}}{Y_\beta Y_J}$ (15-3).`, h: '', sol: X`$\sigma_F = \dfrac{1000(${t(Wt)})}{${b}}\cdot\dfrac{${KA}(${t(Kv)})}{${met}}\cdot\dfrac{${t(Yx, 4)}(${t(KH, 4)})}{${t(YJ, 3)}} = ${t(sF)}$ MPa` },
        { q: X`$\sigma_{F\lim}$ (grade 1) ?`, a: slim, u: 'MPa', w: [[0.33 * HB + 41.24, 'Grade 2.'], [0.533 * HB + 88.3, 'Formule des engrenages droits.'], [0.30 * HB, '+14.48 oublié.']], ok: X`$\sigma_{F\lim} = 0.30H_B+14.48$ MPa (15-23).`, h: '', sol: X`$\sigma_{F\lim} = ${t(slim)}$ MPa` },
        { q: X`$S_F$ ?`, a: SF, u: '', s: 3, w: [[slim / sF, X`$Y_{NT}$ oublié.`], [sF / (slim * YNT), 'Inversé.'], [slim * YNT / sF * 0.7, 'Pas de flexion alternée.'], [(0.533 * HB + 88.3) * YNT / sF, X`$S_t$ des engrenages droits (ch. 14) au lieu de $\sigma_{F\lim}$.`]], ok: X`$S_F = \dfrac{\sigma_{F\lim}Y_{NT}}{\sigma_FK_\theta Y_Z}$.`, h: '', sol: X`$S_F = \dfrac{${t(slim)}(${YNT})}{${t(sF)}} = ${t(SF)}$` }
      ] };
  } });

  add({ id: 'B06', ch: 'BW', kind: 'calc', n: 8, title: 'Roue et vis sans fin : géométrie', gen(R) {
    const mx = R.pick([3, 4, 5, 6, 8]), NW = R.pick([2, 3, 4]), NG = R.int(30, 60), q = R.pick([8, 10, 11, 12]);
    const px = PI * mx, d = q * mx, L = px * NW, lam = atan(L / (PI * d)), D = NG * px / PI, mG = NG / NW, C = (d + D) / 2;
    const Cin = C / 25.4, lo = Cin ** 0.875 / 3 * 25.4, hi = Cin ** 0.875 / 1.7 * 25.4;
    const verdict = d < lo ? 'Non : d trop petit' : d > hi ? 'Non : d trop grand' : 'Oui : dans la plage recommandée';
    return {
      intro: X`Vis sans fin à ${NW} filet(s), pas axial $p_x = ${t(px)}$ mm ($\pi\times${mx}$), diamètre primitif $d = ${d}$ mm ; roue de ${NG} dents. Axes à 90°.`,
      fig: F.worm(), data: [['$N_W$', NW], ['$p_x$', f(px) + ' mm'], ['$d$', d + ' mm'], ['$N_G$', NG]], tables: ['g-084', 'g-085', 'bw-055'],
      ask: ['Pas d’hélice $L$', '$\\lambda$', '$D$ (roue)', 'Rapport', 'Entraxe', 'Plage de $d$'],
      steps: [
        { q: X`Pas d’hélice (lead) $L$ ?`, a: L, u: 'mm', w: [[px, X`$L = p_xN_W$ : une vis à ${NW} filets avance de ${NW} pas par tour.`], [px / NW, 'Divisé au lieu de multiplié.'], [PI * d, 'C’est la circonférence primitive.']], ok: X`$L = p_xN_W$ (13-27).`, h: '', sol: X`$L = ${t(px)}\times${NW} = ${t(L)}$ mm` },
        { q: X`Angle d’hélice (lead angle) $\lambda$ ?`, a: lam, u: '°', w: [[atan(px / (PI * d)), X`Pas axial au lieu du pas d’hélice (seulement juste si $N_W = 1$).`], [90 - lam, X`C’est l’angle d’hélice $\psi_W = 90^\circ-\lambda$.`], [atan(L / d), X`$\pi$ oublié : $\tan\lambda = L/(\pi d)$.`]], ok: X`$\tan\lambda = \dfrac{L}{\pi d}$ (13-28).`, h: '', sol: X`$\lambda = \tan^{-1}\dfrac{${t(L)}}{\pi(${d})} = ${t(lam)}^\circ$` },
        { q: X`Diamètre primitif de la roue $D$ ?`, a: D, u: 'mm', w: [[NG * px, 'π oublié : D = N_G p_t/π.'], [NG * mx * 2, 'Facteur 2 en trop.'], [NG * L / PI, 'Pas d’hélice au lieu du pas axial.'], [NG * px / (2 * PI), 'Rayon primitif au lieu du diamètre.']], ok: X`$p_t$ (roue) $= p_x$ (vis) ⇒ $D = N_Gp_x/\pi$ (13-25).`, h: '', sol: X`$D = \dfrac{${NG}(${t(px)})}{\pi} = ${t(D)}$ mm` },
        { q: X`Rapport de réduction $m_G$ ?`, a: mG, u: '', s: 4, w: [[NG, 'Valable seulement pour une vis à un filet.'], [D / d, 'Rapport des diamètres : faux pour une vis.'], [NW / NG, 'Inversé.']], ok: X`$m_G = N_G/N_W$.`, h: '', sol: X`$m_G = ${NG}/${NW} = ${t(mG, 4)}$` },
        { q: 'Entraxe $C$ ?', a: C, u: 'mm', w: [[d + D, 'Somme des diamètres.'], [(D - d) / 2, 'Différence.'], [(L + D) / 2, 'L au lieu de d.']], ok: X`$C = (d+D)/2$.`, h: '', sol: X`$C = (${d}+${t(D)})/2 = ${t(C)}$ mm` },
        { q: X`$d$ respecte-t-il $C^{0.875}/3 \le d \le C^{0.875}/1.7$ (en pouces) ?`, a: verdict, w: ['Oui : dans la plage recommandée', 'Non : d trop petit', 'Non : d trop grand', 'Calcul impossible en mm'].filter(x => x !== verdict).slice(0, 3).map(x => [x, X`(13-26) est en pouces : $C = ${t(Cin, 3)}$ in ⇒ plage ${t(lo)} à ${t(hi)} mm.`]), ok: X`Formule dimensionnelle en pouces : convertir $C$ en in, puis revenir en mm. (Le chap. 15 donne la borne haute avec 1.6.)`, h: '', sol: X`$C = ${t(Cin, 3)}$ in ; $d \in [${t(lo)},\ ${t(hi)}]$ mm ; $d = ${d}$ mm → ${verdict}` }
      ] };
  } });

  add({ id: 'B07', ch: 'BW', kind: 'calc', n: 8, title: 'Vis sans fin : efforts avec frottement et rendement', gen(R) {
    const H = R.pick([0.75, 1.1, 1.5, 2.2, 3, 4]), nW = R.pick([1450, 1750, 960, 2900]), d = R.pick([40, 50, 60, 64, 80]), lam = R.pick([5, 8, 10, 12, 15, 20]), fr = R.pick([0.025, 0.03, 0.035, 0.04, 0.05]), ph = 20;
    const WWt = 60000 * H / (PI * d * nW), W = WWt / (cos(ph) * sin(lam) + fr * cos(lam)), WGt = W * (cos(ph) * cos(lam) - fr * sin(lam)), Wr = W * sin(ph), eta = (cos(ph) - fr * tan(lam)) / (cos(ph) + fr / tan(lam));
    return {
      intro: X`Vis motrice : ${H} kW à ${nW} tr/min, $d = ${d}$ mm, $\lambda = ${lam}^\circ$, $\phi_n = 20^\circ$, coefficient de frottement $f = ${fr}$.`,
      fig: F.worm(), data: [['$H$', H + ' kW'], ['$n_W$', nW + ' tr/min'], ['$d$', d + ' mm'], ['$\\lambda$', lam + '°'], ['$\\phi_n$', '20°'], ['$f$', fr]], tables: ['g-107', 'g-108', 'g-110', 'g-111'],
      ask: ['$W_{Wt}$', '$W$', '$W_{Gt}$', 'Radiale', 'Rendement'],
      steps: [
        { q: X`Force tangentielle sur la vis $W_{Wt}$ ?`, a: WWt, u: 'kN', w: [[WWt * 1000, 'N/kN.'], [60000 * H / (PI * d / 2 * nW), 'Rayon dans la formule du diamètre.'], [WWt / tan(lam), X`C’est (sans frottement) la force tangentielle de la roue $W_{Gt}$.`]], ok: X`$W_{Wt} = \dfrac{60\,000H}{\pi d n_W}$.`, h: '', sol: X`$W_{Wt} = \dfrac{60\,000(${H})}{\pi(${d})(${nW})} = ${t(WWt)}$ kN` },
        { q: X`Force normale totale $W$ ?`, a: W, u: 'kN', w: [[WWt / (cos(ph) * sin(lam)), X`Frottement oublié ($f\cos\lambda$).`], [WWt / (cos(ph) * sin(lam) - fr * cos(lam)), X`Signe du frottement inversé : la vis motrice doit vaincre $+f\cos\lambda$.`], [WWt / cos(ph), 'Formule d’engrenage droit.']], ok: X`$W^x = W(\cos\phi_n\sin\lambda+f\cos\lambda) = W_{Wt}$ (13-43).`, h: '', sol: X`$W = \dfrac{${t(WWt)}}{\cos20^\circ\sin${lam}^\circ+${fr}\cos${lam}^\circ} = ${t(W)}$ kN` },
        { q: X`Force tangentielle sur la roue $W_{Gt}$ (= poussée axiale sur la vis) ?`, a: WGt, u: 'kN', w: [[W * cos(ph) * sin(lam), X`$\sin\lambda$ au lieu de $\cos\lambda$ : c’est la projection sur l’axe x (vis).`], [WWt / tan(lam), 'Sans frottement : surestime W_Gt.'], [WWt * tan(lam), X`Multiplié par $\tan\lambda$ au lieu de divisé.`], [W * sin(ph), 'C’est la composante radiale.']], ok: X`$W_{Gt} = W^z = W(\cos\phi_n\cos\lambda-f\sin\lambda)$.`, h: '', sol: X`$W_{Gt} = ${t(W)}(\cos20^\circ\cos${lam}^\circ-${fr}\sin${lam}^\circ) = ${t(WGt)}$ kN` },
        { q: X`Composante radiale (séparatrice) $W^y$ ?`, a: Wr, u: 'kN', w: [[W * cos(ph), 'cos au lieu de sin.'], [WWt * tan(ph), 'Formule d’engrenage droit avec W_Wt.'], [W * tan(ph), 'tan au lieu de sin.']], ok: X`$W^y = W\sin\phi_n$.`, h: '', sol: X`$W^y = ${t(W)}\sin20^\circ = ${t(Wr)}$ kN` },
        { q: X`Rendement de la vis motrice $e_W$ ?`, a: eta * 100, u: '%', w: [[(cos(ph) - fr / tan(lam)) / (cos(ph) + fr * tan(lam)) * 100, X`C’est le rendement roue motrice $e_G$.`], [(1 - fr / tan(lam)) * 100, X`Formule tronquée $1-f\cot\lambda$.`], [(cos(ph) - fr * tan(lam)) / cos(ph) * 100, X`Terme $f\cot\lambda$ du dénominateur oublié.`], [100 - fr * 100, 'Approximation 1 − f sans fondement.']], ok: X`$e_W = \dfrac{\cos\phi_n-f\tan\lambda}{\cos\phi_n+f\cot\lambda}$ (13-46).`, h: 'Croît avec λ.', sol: X`$e_W = \dfrac{\cos20^\circ-${fr}\tan${lam}^\circ}{\cos20^\circ+${fr}\cot${lam}^\circ} = ${t(eta * 100)}\ \%$` }
      ] };
  } });

  add({ id: 'B08', ch: 'BW', kind: 'calc', n: 7, title: 'Vitesse de glissement et coefficient de frottement', gen(R) {
    const d = R.pick([40, 50, 60, 75]), nW = R.pick([600, 960, 1450, 1750, 2900]), lam = R.pick([4, 6, 8, 10, 14]);
    const VW = PI * d * nW / 60000, Vs = VW / cos(lam), Vf = Vs * 196.85, fr = Vf > 10 ? 0.103 * Math.exp(-0.110 * Vf ** 0.45) + 0.012 : 0.124 * Math.exp(-0.074 * Vf ** 0.645), eta = (cos(20) - fr * tan(lam)) / (cos(20) + fr / tan(lam));
    const fWrong = 0.103 * Math.exp(-0.110 * Vs ** 0.45) + 0.012;
    return {
      intro: X`Vis en acier cémenté et roue en bronze phosphoreux (courbe B) : $d = ${d}$ mm, $n_W = ${nW}$ tr/min, $\lambda = ${lam}^\circ$, $\phi_n = 20^\circ$. Formule (15-38) avec $V_s$ en ft/min.`,
      fig: F.worm(), data: [['$d$', d + ' mm'], ['$n_W$', nW + ' tr/min'], ['$\\lambda$', lam + '°']], tables: ['g-112', 'g-113', 'bw-061'],
      ask: ['$V_W$', '$V_s$', '$V_s$ (ft/min)', '$f$', '$e_W$'],
      steps: [
        { q: X`Vitesse tangentielle de la vis $V_W$ ?`, a: VW, u: 'm/s', w: [[PI * d * nW / 60, 'mm non convertis.'], [VW / cos(lam), 'C’est V_s.'], [d * nW / 60000, 'π oublié.'], [PI * d * nW / 30000, 'Diamètre traité comme un rayon (facteur 2).']], ok: X`$V_W = \pi dn_W/60\,000$.`, h: '', sol: X`$V_W = ${t(VW)}$ m/s` },
        { q: X`Vitesse de glissement $V_s$ ?`, a: Vs, u: 'm/s', w: [[VW * cos(lam), X`On divise par $\cos\lambda$ : $V_s > V_W$.`], [VW / sin(lam), 'sin au lieu de cos.'], [VW * tan(lam), X`C’est $V_G$, vitesse de la roue.`]], ok: X`$\mathbf V_W = \mathbf V_G+\mathbf V_s$ ⇒ $V_s = V_W/\cos\lambda$ (13-47).`, h: '', sol: X`$V_s = ${t(VW)}/\cos${lam}^\circ = ${t(Vs)}$ m/s` },
        { q: X`$V_s$ en ft/min ?`, a: Vf, u: 'ft/min', w: [[Vs * 3.281, 'Conversion en ft/s, pas ft/min.'], [Vs * 60, 'Seulement ×60 : m/min.'], [Vs / 196.85, 'Division.']], ok: '1 m/s = 196.85 ft/min.', h: '', sol: X`$${t(Vs)}\times196.85 = ${t(Vf)}$ ft/min` },
        { q: X`Coefficient de frottement $f$ ?`, a: fr, u: '', s: 3, tol: 0.03, w: [[fWrong, X`$V_s$ en m/s mis dans une formule en ft/min.`], [0.124 * Math.exp(-0.074 * Vf ** 0.645), X`Branche $0 < V_s \le 10$ ft/min.`], [0.15, X`Valeur au démarrage ($V_s = 0$).`]], ok: X`$f = 0.103\exp(-0.110V_s^{0.450})+0.012$ pour $V_s>10$ ft/min (15-38).`, h: '', sol: X`$f = 0.103\exp[-0.110(${t(Vf)})^{0.45}]+0.012 = ${t(fr, 3)}$` },
        { q: X`Rendement $e_W$ ?`, a: eta * 100, u: '%', w: [[(cos(20) - fWrong * tan(lam)) / (cos(20) + fWrong / tan(lam)) * 100, 'Avec le f faux (V_s en m/s).'], [(cos(20) - 0.15 * tan(lam)) / (cos(20) + 0.15 / tan(lam)) * 100, 'Avec f de démarrage.'], [(cos(20) - fr / tan(lam)) / (cos(20) + fr * tan(lam)) * 100, 'Rendement roue motrice.']], ok: X`$e_W = \dfrac{\cos\phi_n-f\tan\lambda}{\cos\phi_n+f\cot\lambda}$.`, h: '', sol: X`$e_W = ${t(eta * 100)}\ \%$` }
      ] };
  } });

  add({ id: 'B09', ch: 'BW', kind: 'calc', n: 8, title: 'Irréversibilité (autoblocage) d’une vis sans fin', gen(R) {
    const lam = R.pick([2, 3, 4, 5, 6, 8, 10, 15]), fs = R.pick([0.05, 0.08, 0.1, 0.12, 0.15]), ph = R.pick([14.5, 20, 25]);
    const lim = cos(ph) * tan(lam), lock = fs > lim, eG = (cos(ph) - fs / tan(lam)) / (cos(ph) + fs * tan(lam)), eW = (cos(ph) - fs * tan(lam)) / (cos(ph) + fs / tan(lam));
    const v = lock ? 'Oui : la roue ne peut pas entraîner la vis' : 'Non : la roue peut entraîner la vis (réversible)';
    return {
      intro: X`Treuil à vis sans fin : $\lambda = ${lam}^\circ$, $\phi_n = ${ph}^\circ$, coefficient de frottement statique $f = ${fs}$. On veut savoir si la charge peut faire tourner la vis à l’envers.`,
      fig: F.worm(), data: [['$\\lambda$', lam + '°'], ['$\\phi_n$', ph + '°'], ['$f_{stat}$', fs]], tables: ['bw-069'],
      ask: ['Seuil $\\cos\\phi_n\\tan\\lambda$', 'Irréversible ?', 'Rendement roue motrice', 'Rendement vis motrice'],
      steps: [
        { q: X`Valeur du seuil $\cos\phi_n\tan\lambda$ ?`, a: lim, u: '', s: 3, w: [[tan(lam), X`$\cos\phi_n$ oublié (formule des vis de manœuvre).`], [cos(ph) / tan(lam), 'Inversé.'], [sin(ph) * tan(lam), 'sin au lieu de cos.']], ok: X`Irréversible si $f > \cos\phi_n\tan\lambda$ (15-56).`, h: '', sol: X`$\cos${ph}^\circ\tan${lam}^\circ = ${t(lim, 3)}$` },
        { q: 'La transmission est-elle irréversible (autobloquante) ?', a: v, w: [[lock ? 'Non : la roue peut entraîner la vis (réversible)' : 'Oui : la roue ne peut pas entraîner la vis', X`Comparer $f = ${fs}$ à ${t(lim, 3)}.`], ['Toujours, une vis sans fin est irréversible', 'Faux : cela dépend de λ et f.'], ['Seulement si le rapport dépasse 40', 'Le rapport n’intervient pas directement.']], ok: 'Petit angle d’hélice et frottement élevé ⇒ irréversible. Une vis à plusieurs filets (λ grand) perd souvent cette propriété.', h: '', sol: X`$${fs} ${lock ? '>' : '<'} ${t(lim, 3)}$ → ${v}` },
        { q: X`Rendement quand la roue est motrice $e_G$ ?`, a: eG * 100, u: '%', tol: 0.02, w: [[eW * 100, 'Rendement vis motrice.'], [Math.abs(eG) * 100 + (eG < 0 ? 0 : 7), 'Calcul faux du signe : vérifier le numérateur.'], [(1 - fs / tan(lam)) * 100, 'cos φn oublié.']], ok: X`$e_G = \dfrac{\cos\phi_n-f\cot\lambda}{\cos\phi_n+f\tan\lambda}$ (15-55) ; $e_G \le 0$ ⇔ irréversible.`, h: '', sol: X`$e_G = ${t(eG * 100)}\ \%$` },
        { q: X`Rendement quand la vis est motrice $e_W$ ?`, a: eW * 100, u: '%', w: [[eG * 100, 'Roue motrice.'], [(cos(ph) - fs * tan(lam)) / (cos(ph) + fs * tan(lam)) * 100, X`$\cot\lambda$ remplacé par $\tan\lambda$.`], [50, 'Confusion : « irréversible ⇒ e_W < 50 % » est une conséquence, pas la valeur du rendement.']], ok: X`$e_W = \dfrac{\cos\phi_n-f\tan\lambda}{\cos\phi_n+f\cot\lambda}$ (15-54). Un treuil irréversible a toujours $e_W < 50\ \%$.`, h: '', sol: X`$e_W = ${t(eW * 100)}\ \%$` }
      ] };
  } });

  add({ id: 'B10', ch: 'BW', kind: 'calc', n: 7, title: 'Réducteur à vis : puissance, couple de sortie et chaleur', gen(R) {
    const Hin = R.pick([1.5, 2.2, 3, 4, 5.5, 7.5]), nW = R.pick([1440, 1450, 960, 1750]), NW = R.pick([2, 3]), NG = R.int(30, 60), eta = R.r(0.6, 0.88, 0.01), D = R.pick([160, 200, 240, 280]);
    const mG = NG / NW, nG = nW / mG, Hout = eta * Hin, TG = 9549.3 * Hout / nG, WGt = 2 * TG / D, loss = Hin - Hout;
    return {
      intro: X`Réducteur à roue et vis : moteur ${Hin} kW à ${nW} tr/min sur la vis (${NW} filet(s)), roue ${NG} dents de diamètre primitif ${D} mm, rendement d’engrènement ${t(eta * 100)} %.`,
      fig: F.drive({ box: 'Vis sans fin', mid: 'Arbre roue', end: 'Charge', cap: 'réducteur à vis' }), data: [['$H_{in}$', Hin + ' kW'], ['$n_W$', nW + ' tr/min'], ['$N_W$ / $N_G$', NW + ' / ' + NG], ['$D$', D + ' mm'], ['$e$', f(eta * 100) + ' %']],
      ask: ['$n_G$', '$H_{out}$', '$T_G$', '$W_{Gt}$', 'Chaleur'],
      steps: [
        { q: X`Vitesse de la roue $n_G$ ?`, a: nG, u: 'tr/min', w: [[nW / NG, X`Valable seulement pour $N_W = 1$.`], [nW * NW * NG / 100, 'Pas de sens.'], [nW * mG / 1000, 'Pas de sens.']], ok: X`$n_G = n_W N_W/N_G$.`, h: '', sol: X`$n_G = ${nW}\times${NW}/${NG} = ${t(nG)}$ tr/min` },
        { q: X`Puissance de sortie $H_{out}$ ?`, a: Hout, u: 'kW', w: [[Hin, 'Rendement oublié : il est faible pour une vis.'], [Hin / eta, 'Divisé au lieu de multiplié.'], [Hin * eta * eta, 'Rendement appliqué deux fois.']], ok: X`$H_{out} = e\,H_{in}$.`, h: '', sol: X`$H_{out} = ${t(eta)}\times${Hin} = ${t(Hout)}$ kW` },
        { q: X`Couple sur l’arbre de la roue $T_G$ ?`, a: TG, u: 'N·m', w: [[9549.3 * Hin / nG, 'Puissance d’entrée (pertes oubliées).'], [9549.3 * Hout / nW, 'Vitesse de la vis.'], [Hout * 1000 / nG, X`$n$ en tr/min utilisé comme $\omega$ en rad/s.`]], ok: X`$T_G = 9\,549\,H_{out}/n_G$.`, h: '', sol: X`$T_G = 9549(${t(Hout)})/${t(nG)} = ${t(TG)}$ N·m` },
        { q: X`Force tangentielle sur la roue $W_{Gt}$ ?`, a: WGt, u: 'kN', w: [[TG / D, 'Diamètre au lieu du rayon.'], [2 * TG / D * 1000, 'kN/N.'], [2 * 9549.3 * Hin / nG / D, 'Couple sans pertes.']], ok: X`$W_{Gt} = 2T_G/D$ (N·m / mm = kN).`, h: '', sol: X`$W_{Gt} = 2(${t(TG)})/${D} = ${t(WGt)}$ kN` },
        { q: 'Puissance dissipée en chaleur dans le carter ?', a: loss, u: 'kW', w: [[Hout, 'C’est la puissance utile.'], [loss / eta, 'Pas de division.'], [Hin * (1 - eta * eta), 'Rendement au carré.']], ok: X`$H_f = (1-e)H_{in}$ : à évacuer par le carter (bilan thermique, sect. 15-6).`, h: '', sol: X`$H_f = ${Hin}-${t(Hout)} = ${t(loss)}$ kW` }
      ] };
  } });

  add({ id: 'B11', ch: 'BW', kind: 'calc', n: 7, title: 'Choix de φn, angle d’hélice maximal et dents minimales', gen(R) {
    const lam = R.pick([8, 12, 18, 22, 28, 32, 37, 42]);
    const phn = lam <= 15 ? 14.5 : lam <= 30 ? 20 : lam <= 40 ? 25 : 30;
    const lmax = { 14.5: 16, 20: 25, 25: 35, 30: 45 }[phn], Nmin = { 14.5: 40, 20: 21, 25: 14, 30: 10 }[phn];
    const a = { 14.5: 0.3683, 20: 0.3683, 25: lam <= 35 ? 0.2865 : 0.2546, 30: 0.2228 }[phn];
    return {
      intro: X`Vis sans fin dont l’angle d’hélice vaut $\lambda = ${lam}^\circ$. Utiliser les tableaux du cours (angles de pression recommandés, Tableaux 15-9 et 15-10).`,
      fig: F.worm(), data: [['$\\lambda$', lam + '°']], tables: ['g-090', 'bw-073', 'bw-079'],
      ask: ['$\\phi_n$ recommandé', '$\\lambda_{max}$', '$N_{G,min}$', 'Saillie'],
      steps: [
        { q: X`Angle de pression normal recommandé $\phi_n$ ?`, a: phn, u: '°', s: 3, tol: 0, w: [14.5, 20, 25, 30].filter(x => x !== phn).map(x => [x, 'Ligne voisine : λ = ' + lam + '° tombe dans une autre plage.']), ok: 'Tableau : 0–15° → 14.5° ; 15–30° → 20° ; 30–40° → 25° ; 40–45° → 30°.', h: '', sol: X`$\phi_n = ${phn}^\circ$` },
        { q: X`Angle d’hélice maximal pour ce $\phi_n$ (Tableau 15-9) ?`, a: lmax, u: '°', s: 3, tol: 0, w: [16, 25, 35, 45].filter(x => x !== lmax).map(x => [x, 'Mauvaise ligne du tableau 15-9.']), ok: '14.5° → 16°, 20° → 25°, 25° → 35°, 30° → 45°.', h: '', sol: X`$\lambda_{max} = ${lmax}^\circ$ ${lam <= lmax ? '≥ ' + lam + '° ✓' : '< ' + lam + '° ✗'}` },
        { q: X`Nombre minimal de dents de la roue (Tableau 15-10) ?`, a: Nmin, u: 'dents', s: 3, tol: 0, w: [40, 27, 21, 17, 14, 12, 10].filter(x => x !== Nmin).slice(0, 3).map(x => [x, 'Mauvaise ligne du tableau 15-10.']), ok: '14.5° → 40 ; 17.5° → 27 ; 20° → 21 ; 22.5° → 17 ; 25° → 14 ; 27.5° → 12 ; 30° → 10.', h: '', sol: X`$(N_G)_{min} = ${Nmin}$` },
        { q: X`Saillie $a$ recommandée (en fraction de $p_x$) ?`, a: a, u: '× pₓ', s: 4, tol: 0, w: [0.3683, 0.2865, 0.2546, 0.2228, 0.3183].filter(x => x !== a).slice(0, 3).map(x => [x, x === 0.3183 ? 'Valeur du chapitre 15 (a = 0.3183 pₓ) pour une autre convention.' : 'Ligne voisine du tableau.']), ok: 'Tableau « Recommended pressure angles and tooth depths for worm gearing ».', h: '', sol: X`$a = ${a}\,p_x$` }
      ] };
  } });

  add({ id: 'B12', ch: 'BW', kind: 'calc', n: 7, title: 'Vis sans fin : dimensions et largeurs (sect. 15-5)', gen(R) {
    const mx = R.pick([4, 5, 6, 8]), px = PI * mx, d = R.pick([10, 11, 12]) * mx, NG = R.int(30, 50), D = NG * px / PI;
    const a = 0.3183 * px, b = 0.3683 * px, dO = d + 2 * a, FW = 2 * sq(2 * D * a), FG = 2 * d / 3;
    return {
      intro: X`Vis : $p_x = ${t(px)}$ mm, $d = ${d}$ mm ; roue : ${NG} dents, $D = ${t(D)}$ mm ($p_x > 4$ mm).`,
      fig: F.worm(), data: [['$p_x$', f(px) + ' mm'], ['$d$', d + ' mm'], ['$D$', f(D) + ' mm']], tables: ['bw-062', 'bw-063'],
      ask: ['$a$', '$b$', '$d_o$', '$(F_W)_{max}$', '$F_G$'],
      steps: [
        { q: X`Saillie $a$ ?`, a: a, u: 'mm', w: [[b, 'C’est le creux b.'], [px / 2, 'Non.'], [0.6866 * px, 'C’est la hauteur totale h_t.']], ok: X`$a = p_x/\pi = 0.3183p_x$ (15-39).`, h: '', sol: X`$a = ${t(a)}$ mm` },
        { q: X`Creux $b$ ?`, a: b, u: 'mm', w: [[a, 'Saillie.'], [1.25 * a * 1.1, 'Approximation.'], [0.3683 * mx, 'p_x ≠ m.']], ok: X`$b = 1.157p_x/\pi = 0.3683p_x$ (15-40).`, h: '', sol: X`$b = ${t(b)}$ mm` },
        { q: X`Diamètre extérieur de la vis $d_o$ ?`, a: dO, u: 'mm', w: [[d + a, 'Saillie des deux côtés.'], [d + 2 * b, 'Creux au lieu de saillie.'], [d - 2 * b, 'Diamètre de pied.']], ok: X`$d_o = d+2a$ (15-42).`, h: '', sol: X`$d_o = ${d}+2(${t(a)}) = ${t(dO)}$ mm` },
        { q: X`Longueur maximale utile de la vis $(F_W)_{max}$ ?`, a: FW, u: 'mm', w: [[sq(2 * D * a), 'Facteur 2 extérieur oublié.'], [2 * sq(D * a), 'Facteur 2 intérieur oublié.'], [2 * sq(2 * d * a), 'd au lieu de D.']], ok: X`$(F_W)_{max} = 2\sqrt{(D_t/2)^2-(D/2-a)^2} = 2\sqrt{2Da}$ (15-47).`, h: '', sol: X`$(F_W)_{max} = 2\sqrt{2(${t(D)})(${t(a)})} = ${t(FW)}$ mm` },
        { q: X`Largeur de la roue $F_G$ ?`, a: FG, u: 'mm', w: [[d, 'Égal à d : trop large.'], [0.67 * D, 'Basé sur D au lieu du diamètre de vis.'], [d / 3, 'Facteur 2 oublié.']], ok: X`$F_G = 2d_m/3$ pour $p_x > 4$ mm (0.16 in) (15-48).`, h: '', sol: X`$F_G = 2(${d})/3 = ${t(FG)}$ mm` }
      ] };
  } });

  add({ id: 'B13', ch: 'BW', kind: 'calc', n: 7, title: 'Conique : cycles, fiabilité ZZ et YZ', gen(R) {
    const Lh = R.pick([2000, 5000, 10000, 20000]), n = R.pick([600, 900, 1200, 1800]), Rr = R.pick([0.95, 0.98, 0.995, 0.999]);
    const NL = 60 * Lh * n, ZNT = 3.4822 * NL ** -0.0602, YNT = 1.6831 * NL ** -0.0323, YZ = Rr >= 0.99 ? 0.5 - 0.25 * Math.log10(1 - Rr) : 0.7 - 0.15 * Math.log10(1 - Rr), ZZ = sq(YZ);
    return {
      intro: X`Pignon conique : ${n} tr/min pendant ${Lh} h, fiabilité ${Rr}. Facteurs du chapitre 15 (SI).`,
      fig: F.bevel(18, 40), data: [['$n$', n + ' tr/min'], ['Durée', Lh + ' h'], ['R', Rr]], tables: ['bw-027', 'bw-029', 'bw-036', 'bw-037'],
      ask: ['$N_L$', '$Z_{NT}$', '$Y_{NT}$', '$Y_Z$', '$Z_Z$'],
      steps: [
        { q: X`Nombre de cycles $N_L$ ?`, a: NL, u: 'cycles', w: [[Lh * n, '×60 oublié.'], [Lh * n * 3600, '×3600.'], [NL / 2, 'Non.']], ok: X`$N_L = 60L_hn$.`, h: '', sol: X`$N_L = ${t(NL)}$` },
        { q: X`$Z_{NT}$ (contact) ?`, a: ZNT, u: '', s: 4, tol: 0.003, w: [[1.4488 * NL ** -0.023, 'Formule du chapitre 14.'], [YNT, X`C’est $Y_{NT}$.`], [3.4822 * NL ** 0.0602, 'Signe de l’exposant.']], ok: X`$Z_{NT} = 3.4822N_L^{-0.0602}$ (15-14).`, h: '', sol: X`$Z_{NT} = ${t(ZNT, 4)}$` },
        { q: X`$Y_{NT}$ (flexion) ?`, a: YNT, u: '', s: 4, tol: 0.003, w: [[1.3558 * NL ** -0.0178, 'Formule du chapitre 14.'], [ZNT, X`C’est $Z_{NT}$.`], [1, 'Seulement à la durée de référence.']], ok: X`$Y_{NT} = 1.6831N_L^{-0.0323}$ (15-15).`, h: '', sol: X`$Y_{NT} = ${t(YNT, 4)}$` },
        { q: X`$Y_Z = K_R$ (15-19/20) ?`, a: YZ, u: '', s: 3, tol: 0.01, w: [[Rr >= 0.99 ? 0.7 - 0.15 * Math.log10(1 - Rr) : 0.5 - 0.25 * Math.log10(1 - Rr), 'Mauvaise branche.'], [Rr >= 0.99 ? 0.5 - 0.25 * Math.log(1 - Rr) : 0.7 - 0.15 * Math.log(1 - Rr), X`$\ln$ au lieu de $\log_{10}$.`], [ZZ, X`C’est $Z_Z = \sqrt{Y_Z}$.`]], ok: X`$Y_Z = 0.50-0.25\log(1-R)$ pour $0.99\le R\le0.999$ ; $0.70-0.15\log(1-R)$ pour $0.90\le R<0.99$.`, h: '', sol: X`$Y_Z = ${t(YZ, 4)}$` },
        { q: X`$Z_Z$ (contact) ?`, a: ZZ, u: '', s: 3, tol: 0.01, w: [[YZ, X`$Z_Z = \sqrt{Y_Z}$, pas $Y_Z$.`], [YZ * YZ, 'Carré au lieu de racine.'], [1, 'Seulement si R = 0.99.']], ok: X`$Z_Z = \sqrt{Y_Z}$ (note du cours : $C_R = \sqrt{K_R}$).`, h: '', sol: X`$Z_Z = \sqrt{${t(YZ, 4)}} = ${t(ZZ, 4)}$` }
      ] };
  } });

  const N = (id, title, steps) => add({ id, ch: 'BW', kind: 'notion', n: 1, title, gen() { return { intro: 'Série de questions courtes : notions, choix de méthode et pièges classiques.', data: [], ask: steps.map((s, i) => 'Question ' + (i + 1)), steps: steps.map(s => ({ q: s[0], a: s[1], w: s[2], ok: s[3], h: '', sol: s[1] })) }; } });
  N('BW-N1', 'Pièges : engrenages coniques', [
    ['Où mesure-t-on le module (pas) d’un engrenage conique ?', 'Au gros bout (large end) de la dent', [['Au petit bout', 'Non.'], ['Au milieu de la largeur', 'C’est là qu’on applique les forces, pas le module.'], ['Sur l’axe', 'Non.']], 'Diapositive Straight Bevel Gears.'],
    ['Pour calculer les forces d’un conique on utilise…', 'le rayon moyen r_av', [['le rayon au gros bout', 'Il surestime le bras de levier.'], ['la génératrice A₀', 'Non.'], ['le rayon du cône complémentaire', 'Non.']], 'W_t = T/r_av (13-37).'],
    ['Engrenages coniques Zerol :', 'dents courbes avec angle de spirale nul', [['dents droites', 'Ce sont les droits.'], ['axes décalés', 'Hypoïdes.'], ['forme de vis', 'Spiroïdes.']], 'Poussées axiales plus faibles que les spiraux.'],
    ['En SI, dans $\\sigma_H = Z_E(1000W^t\\ldots)^{1/2}$, $W^t$ est en…', 'kN', [['N', 'Le 1000 convertit les kN en N : avec des N on multiplie par 31.6.'], ['lbf', 'Forme US.'], ['MPa', 'Non.']], 'Contrôle dimensionnel : N/(mm·mm) = MPa.'],
    ['Engrenage conique droit : vitesse tangentielle usuelle maximale ~', '5 m/s (1000 ft/min)', [['50 m/s', 'Bien trop élevé (bruit).'], ['0.5 m/s', 'Trop bas.'], ['aucune limite', 'Bruit élevé.']], 'Au-delà : spiral bevel.']
  ]);
  N('BW-N2', 'Pièges : roue et vis sans fin', [
    ['Angle d’hélice de la vis $\\psi_W$ et angle λ (lead angle) :', 'ψ_W + λ = 90°', [['ψ_W = λ', 'C’est ψ_G = λ pour la roue.'], ['ψ_W = 2λ', 'Non.'], ['indépendants', 'Non.']], 'On spécifie λ pour la vis et ψ_G pour la roue.'],
    ['Pas transversal de la roue et pas axial de la vis :', 'p_t (roue) = p_x (vis)', [['p_t = p_x cos λ', 'Ils sont égaux.'], ['p_t = L', 'L = p_x N_W.'], ['aucun lien', 'Ils doivent être égaux pour engrener.']], 'D’où D = N_G p_x/π.'],
    ['Le frottement est beaucoup plus important que dans les autres engrenages car…', 'le mouvement relatif est un glissement et non un roulement', [['les dents sont plus petites', 'Non.'], ['la vitesse est faible', 'Non.'], ['le bronze est rugueux', 'Non.']], 'Diapositive Force Analysis – Worm Gearing.'],
    ['Une vis à plusieurs filets…', 'améliore le rendement mais peut supprimer l’irréversibilité', [['est toujours irréversible', 'Au contraire.'], ['diminue le rapport sans effet sur e', 'Le rendement augmente avec λ.'], ['ne change pas λ', 'λ augmente avec L.']], '(15-56) : multi-thread worms remove self-locking.'],
    ['La formule $C^{0.875}/3 \\le d \\le C^{0.875}/1.7$ :', 's’applique en pouces seulement', [['s’applique en mm', 'Formule dimensionnelle (exposant 0.875).'], ['donne D (roue)', 'Elle donne d (vis).'], ['donne λ', 'Non.']], 'Convertir C en pouces.']
  ]);
  N('BW-N3', 'Pièges : unités et lectures de courbes', [
    ['La courbe B du coefficient de frottement concerne…', 'vis acier cémentée / roue bronze phosphoreux', [['vis et roue en fonte', 'Courbe A.'], ['vis en bronze', 'Non.'], ['roulements', 'Non.']], 'Diapositive Worm Gearing Efficiency.'],
    ['Quand $V_s$ augmente, le coefficient de frottement f…', 'diminue', [['augmente', 'Voir la courbe.'], ['reste constant', 'Non.'], ['devient nul', 'Non.']], 'D’où un meilleur rendement à grande vitesse.'],
    ['Avec f = 0.05 et φn = 20°, le rendement pour λ = 5° vaut environ', '62.6 %', [['25.2 %', 'λ = 1°.'], ['82.7 %', 'λ = 15°.'], ['88.7 %', 'λ = 30°.']], 'Tableau du cours.'],
    ['Conversion utile : 1 m/s =', '196.85 ft/min', [['3.28 ft/min', 'C’est en ft/s.'], ['60 ft/min', 'Non.'], ['39.37 ft/min', 'Non.']], '3.2808 × 60.'],
    ['Pour la vis, quelle composante est égale à la poussée axiale sur la vis ?', 'La force tangentielle sur la roue W_Gt', [['La radiale', 'Non.'], ['W_Wt', 'C’est la force tangentielle de la vis.'], ['Le poids', 'Non.']], 'W_Wa = −W_Gt.']
  ]);
})();
