/* Chapitre RB — Roulements (durée, fiabilité, charges combinées, coniques) */
(function () {
  const { add, fmt: f, tx: t, PI, F } = CDM; const X = String.raw; const ln = Math.log, ex = Math.exp;
  const W2 = { x0: 0.02, th: 4.459, b: 1.483, LR: 1e6 }, W1 = { x0: 0, th: 4.48, b: 1.5, LR: 90e6 };
  const T11 = [[0.014, 0.19, 2.30], [0.021, 0.21, 2.15], [0.028, 0.22, 1.99], [0.042, 0.24, 1.85], [0.056, 0.26, 1.71], [0.070, 0.27, 1.63], [0.084, 0.28, 1.55], [0.110, 0.30, 1.45], [0.17, 0.34, 1.31], [0.28, 0.38, 1.15], [0.42, 0.42, 1.04], [0.56, 0.44, 1.00]];
  const interp = (r, col) => { if (r <= T11[0][0]) return T11[0][col]; for (let i = 0; i < T11.length - 1; i++) { const a = T11[i], b = T11[i + 1]; if (r >= a[0] && r <= b[0]) return a[col] + (b[col] - a[col]) * (r - a[0]) / (b[0] - a[0]); } return T11[T11.length - 1][col]; };
  const near = (r, col) => { let best = T11[0]; for (const row of T11) if (Math.abs(row[0] - r) < Math.abs(best[0] - r)) best = row; return best[col]; };
  const T112 = [[10, 5.07, 2.24], [12, 6.89, 3.10], [15, 7.80, 3.55], [17, 9.56, 4.50], [20, 12.7, 6.20], [25, 14.0, 6.95], [30, 19.5, 10.0], [35, 25.5, 13.7], [40, 30.7, 16.6], [45, 33.2, 18.6], [50, 35.1, 19.6], [55, 43.6, 25.0], [60, 47.5, 28.0], [65, 55.9, 34.0], [70, 61.8, 37.5], [75, 66.3, 40.5], [80, 70.2, 45.0], [85, 83.2, 53.0], [90, 95.6, 62.0], [95, 108, 69.5]];
  const T113 = [[25, 16.8], [30, 22.4], [35, 31.9], [40, 41.8], [45, 44.0], [50, 45.7], [55, 56.1], [60, 64.4], [65, 76.5], [70, 79.2], [75, 93.1], [80, 106], [85, 119], [90, 142], [95, 165], [100, 183], [110, 229], [120, 260], [130, 270], [140, 319], [150, 446]];
  const ds = { 10: 12.5, 12: 14.5, 15: 17.5, 17: 19.5, 20: 25, 25: 30, 30: 35, 35: 41, 40: 46, 45: 52, 50: 56, 55: 63, 60: 70, 65: 74, 70: 79, 75: 86, 80: 93, 85: 99, 90: 104, 95: 110 };
  const C10req = (FD, LD, n, R, a, af, W) => { const xD = LD * n * 60 / W.LR; return af * FD * (xD / (W.x0 + (W.th - W.x0) * ln(1 / R) ** (1 / W.b))) ** (1 / a); };
  CDM.T11 = T11; CDM.T112 = T112; CDM.T113 = T113;

  add({ id: 'R01', ch: 'RB', kind: 'calc', n: 9, title: 'Charge de base C10 d’un roulement à billes (Weibull)', gen(R) {
    const FD = R.pick([1.5, 2, 2.5, 3.2, 4, 5]), LD = R.pick([5000, 8000, 10000, 15000, 25000, 40000]), n = R.pick([500, 900, 1200, 1750, 3000]), Rr = R.pick([0.9, 0.95, 0.98, 0.99]), af = R.pick([1, 1.2, 1.5]);
    const W = W2, xD = LD * n * 60 / W.LR, den = W.x0 + (W.th - W.x0) * ln(1 / Rr) ** (1 / W.b), C = af * FD * (xD / den) ** (1 / 3);
    return {
      intro: X`Roulement à billes à choisir : charge radiale $F_D = ${FD}$ kN, durée ${LD} h à ${n} tr/min, fiabilité ${Rr}, facteur d’application $a_f = ${af}$. Catalogue « fabricant 2 » : $L_{10} = 10^6$ tours, $x_0 = 0.02$, $\theta = 4.459$, $b = 1.483$.`,
      fig: F.bearing(), data: [['$F_D$', FD + ' kN'], ['$L_D$', LD + ' h'], ['$n_D$', n + ' tr/min'], ['$R_D$', Rr], ['$a_f$', af]], tables: ['rb-081', 'rb-082', 'fs-02'],
      ask: ['$x_D$', 'Dénominateur de Weibull', '$C_{10}$'],
      steps: [
        { q: X`Durée adimensionnelle $x_D = L_D/L_{10}$ ?`, a: xD, u: '', s: 4, w: [[LD * n / 1e6, '×60 oublié (heures → minutes).'], [LD * 60 / 1e6, 'Vitesse oubliée.'], [LD * n * 60 / 90e6, X`$L_{10} = 90\times10^6$ concerne le fabricant 1 (coniques).`]], ok: X`$x_D = \dfrac{60\,L_Dn_D}{L_{10}}$.`, h: '', sol: X`$x_D = \dfrac{60(${LD})(${n})}{10^6} = ${t(xD, 4)}$` },
        { q: X`$x_0+(\theta-x_0)\left[\ln(1/R_D)\right]^{1/b}$ ?`, a: den, u: '', s: 4, tol: 0.01, w: [[W.x0 + (W.th - W.x0) * (1 - Rr) ** (1 / W.b), X`Forme approchée $(1-R)^{1/b}$ : très proche… mais on demande la forme exacte (11-9).`], [W.x0 + (W.th - W.x0) * ln(Rr) ** 2, 'ln(R) (négatif) mal manipulé.'], [W.th * ln(1 / Rr) ** W.b, X`Exposant $b$ au lieu de $1/b$, $x_0$ oublié.`]], ok: X`Ligne de fiabilité constante : $x = x_0+(\theta-x_0)[\ln(1/R)]^{1/b}$.`, h: '', sol: X`$0.02+4.439[\ln(1/${Rr})]^{1/1.483} = ${t(den, 4)}$` },
        { q: X`Charge de base requise $C_{10}$ ?`, a: C, u: 'kN', w: [[af * FD * (xD / den) ** (3 / 10), X`Exposant $3/10$ (rouleaux) : billes $a = 3$.`], [FD * (xD / den) ** (1 / 3), X`$a_f$ oublié.`], [af * FD * xD ** (1 / 3), 'Fiabilité ignorée (R = 0.9 supposé exact).'], [C10req(FD, LD, n, Rr, 3, af, W1), 'Paramètres de Weibull du fabricant 1 (coniques).']], ok: X`$C_{10} = a_fF_D\left[\dfrac{x_D}{x_0+(\theta-x_0)\ln^{1/b}(1/R_D)}\right]^{1/a}$ (11-9).`, h: '', sol: X`$C_{10} = ${af}(${FD})\left[\dfrac{${t(xD, 4)}}{${t(den, 4)}}\right]^{1/3} = ${t(C)}$ kN` }
      ] };
  } });

  add({ id: 'R02', ch: 'RB', kind: 'calc', n: 8, title: 'Roulement à rouleaux cylindriques : C10 et choix (Tableau 11-3)', gen(R) {
    const FD = R.pick([4, 6, 8, 10, 12, 15]), LD = R.pick([10000, 20000, 30000, 50000]), n = R.pick([300, 600, 900, 1200]), Rr = R.pick([0.9, 0.95, 0.99]), af = R.pick([1, 1.2, 1.3]);
    const xD = LD * n * 60 / 1e6, C = C10req(FD, LD, n, Rr, 10 / 3, af, W2); const pick = T113.find(r => r[1] >= C);
    const bore = pick ? pick[0] : 150; const lower = T113[Math.max(0, T113.indexOf(pick) - 1)][0];
    return {
      intro: X`Roulement à rouleaux cylindriques série 02 : $F_D = ${FD}$ kN, ${LD} h à ${n} tr/min, $R = ${Rr}$, $a_f = ${af}$. Weibull du fabricant 2 ($L_{10} = 10^6$, $x_0 = 0.02$, $\theta = 4.459$, $b = 1.483$).`,
      fig: F.bearing({ cap: 'rouleaux cylindriques : charge radiale' }), data: [['$F_D$', FD + ' kN'], ['$L_D$', LD + ' h'], ['$n$', n + ' tr/min'], ['R', Rr], ['$a_f$', af]], tables: ['fs-03', 'rb-081'],
      ask: ['Exposant $a$', '$C_{10}$', 'Alésage choisi'],
      steps: [
        { q: 'Exposant de la loi charge–durée $a$ ?', a: '10/3', w: [['3', 'Billes (contact ponctuel).'], ['3/10', 'C’est 1/a.'], ['1.483', 'C’est le paramètre de forme b de Weibull.']], ok: 'Contact linéique (rouleaux) : a = 10/3.', h: '', sol: X`$a = 10/3$` },
        { q: X`$C_{10}$ requis ?`, a: C, u: 'kN', w: [[C10req(FD, LD, n, Rr, 3, af, W2), 'a = 3 (billes).'], [af * FD * xD ** 0.3, 'Fiabilité ignorée.'], [C10req(FD, LD, n, Rr, 10 / 3, 1, W2), X`$a_f$ oublié.`], [C10req(FD, LD, n, Rr, 10 / 3, af, W1), 'Paramètres du fabricant 1.']], ok: X`(11-9) avec $a = 10/3$.`, h: X`$x_D = ${t(xD, 4)}$.`, sol: X`$C_{10} = ${af}(${FD})\left[\dfrac{${t(xD, 4)}}{0.02+4.439\ln^{1/1.483}(1/${Rr})}\right]^{3/10} = ${t(C)}$ kN` },
        { q: 'Plus petit alésage convenable (série 02) ?', a: bore + ' mm', w: [[lower + ' mm', 'C₁₀ de cet alésage est inférieur au besoin.'], [(T113[Math.min(T113.length - 1, T113.indexOf(pick) + 1)][0]) + ' mm', 'Convient mais n’est pas le plus petit.'], [(T113[Math.min(T113.length - 1, T113.indexOf(pick) + 2)][0]) + ' mm', 'Surdimensionné.']], ok: X`On choisit la première ligne avec $C_{10}$ catalogue $\ge$ besoin (${pick ? pick[1] : '—'} kN).`, h: '', sol: X`Besoin ${t(C)} kN → alésage ${bore} mm ($C_{10} = ${pick ? pick[1] : '—'}$ kN)` }
      ] };
  } });

  add({ id: 'R03', ch: 'RB', kind: 'calc', n: 8, title: 'Fiabilité d’un arbre à deux roulements', gen(R) {
    const Rs = R.pick([0.9, 0.95, 0.96, 0.98, 0.99]), FD = R.pick([2, 3, 4]), LD = R.pick([8000, 12000, 20000]), n = R.pick([900, 1200, 1750]);
    const Ri = Math.sqrt(Rs), C = C10req(FD, LD, n, Ri, 3, 1, W2), Cs = C10req(FD, LD, n, Rs, 3, 1, W2);
    return {
      intro: X`Un arbre est porté par deux roulements à billes identiques. On exige une fiabilité de l’ensemble de ${Rs}. Chaque roulement : $F_D = ${FD}$ kN, ${LD} h à ${n} tr/min, $a_f = 1$ (fabricant 2).`,
      fig: F.shaft(300, [{ x: 150, lab: 'F' }]), data: [['$R$ système', Rs], ['$F_D$', FD + ' kN'], ['$L_D$', LD + ' h'], ['$n$', n + ' tr/min']], tables: ['rb-084', 'rb-085'],
      ask: ['Fiabilité de chaque roulement', '$C_{10}$'],
      steps: [
        { q: 'Fiabilité à exiger pour chaque roulement ?', a: Ri, u: '', s: 4, tol: 0.0005, w: [[Rs, 'La fiabilité de l’ensemble est le produit : chaque roulement doit être plus fiable.'], [Rs * Rs, 'Produit au lieu de racine.'], [(1 + Rs) / 2, 'Moyenne : faux.'], [Rs ** (1 / 3), 'Racine cubique : il n’y a que deux roulements.']], ok: X`$R = R_AR_B$ ⇒ roulements identiques : $R_i = \sqrt{R}$.`, h: '', sol: X`$R_i = \sqrt{${Rs}} = ${t(Ri, 4)}$` },
        { q: X`$C_{10}$ requis pour chacun ?`, a: C, u: 'kN', w: [[Cs, 'Calculé avec la fiabilité de l’ensemble.'], [C10req(FD, LD, n, Rs * Rs, 3, 1, W2), 'Avec R².'], [FD * (LD * n * 60 / 1e6) ** (1 / 3), 'Sans correction de fiabilité.'], [C10req(FD, LD, n, Ri, 3, 1, W1), 'Paramètres du fabricant 1.']], ok: '(11-9) avec R_i.', h: '', sol: X`$C_{10} = ${t(C)}$ kN` }
      ] };
  } });

  add({ id: 'R04', ch: 'RB', kind: 'calc', n: 9, title: 'Charge équivalente d’un roulement rigide à billes (Fr + Fa)', gen(R, v) {
    const brg = R.pick(T112.slice(5, 15)), Fr = R.pick([2, 2.5, 3, 4, 5, 6]), outer = v % 4 === 0;
    const Fa = Math.round(brg[2] * R.pick([0.05, 0.08, 0.12, 0.2, 0.3]) * 100) / 100, n = R.pick([600, 900, 1200, 1800]);
    const V = outer ? 1.2 : 1, r = Fa / brg[2], e = interp(r, 1), Y2 = interp(r, 2), useY = Fa / (V * Fr) > e;
    const Fe = useY ? 0.56 * V * Fr + Y2 * Fa : V * Fr, L = (brg[1] / Fe) ** 3 * 1e6 / (60 * n);
    const cmpTxt = useY ? X`$F_a/(VF_r) > e$ : $X = 0.56$, $Y = Y_2$` : X`$F_a/(VF_r) \le e$ : $X = 1$, $Y = 0$`;
    return {
      intro: X`Roulement rigide à billes 02-${brg[0]} mm ($C_{10} = ${brg[1]}$ kN, $C_0 = ${brg[2]}$ kN), ${outer ? 'bague extérieure tournante (bague intérieure fixe)' : 'bague intérieure tournante'}. $F_r = ${Fr}$ kN, $F_a = ${f(Fa)}$ kN, ${n} tr/min.`,
      fig: F.bearing({ cap: outer ? 'bague extérieure tournante : V = 1.2' : 'bague intérieure tournante : V = 1' }), data: [['Roulement', '02-' + brg[0]], ['$C_{10}$ / $C_0$', brg[1] + ' / ' + brg[2] + ' kN'], ['$F_r$', Fr + ' kN'], ['$F_a$', f(Fa) + ' kN'], ['$n$', n + ' tr/min']], tables: ['fs-02', 'fs-03', 'rb-094', 'rb-098'],
      ask: ['$F_a/C_0$', '$e$', 'Choix de X, Y', '$F_e$', '$L_{10}$ (h)'],
      steps: [
        { q: X`$F_a/C_0$ ?`, a: r, u: '', s: 3, tol: 0.01, w: [[Fa / brg[1], X`$C_{10}$ au lieu de $C_0$.`], [Fa / Fr, X`C’est $F_a/F_r$, pas $F_a/C_0$.`], [brg[2] / Fa, 'Inversé.']], ok: X`On entre dans le Tableau 11-1 avec $F_a/C_0$.`, h: '', sol: X`$${f(Fa)}/${brg[2]} = ${t(r, 3)}$` },
        { q: X`Valeur de $e$ (interpolée) ?`, a: e, u: '', s: 3, tol: 0.01, w: [[near(r, 1) === e ? e + 0.02 : near(r, 1), 'Ligne la plus proche sans interpolation.'], [Y2, X`C’est $Y_2$.`], [interp(Fa / brg[1], 1), X`Interpolé avec $F_a/C_{10}$.`]], ok: 'Interpolation linéaire dans le Tableau 11-1.', h: '', sol: X`$e = ${t(e, 3)}$` },
        { q: 'Quels facteurs X et Y utiliser ?', a: cmpTxt, w: [[useY ? X`$F_a/(VF_r) \le e$ : $X = 1$, $Y = 0$` : X`$F_a/(VF_r) > e$ : $X = 0.56$, $Y = Y_2$`, X`$F_a/(VF_r) = ${t(Fa / (V * Fr), 3)}$ à comparer à $e = ${t(e, 3)}$.`], [X`Toujours $X = 0.56$, $Y = Y_2$`, 'Seulement si le rapport dépasse e.'], [X`$X = 0.4$, $Y = K$`, 'Ce sont les facteurs Timken des coniques.']], ok: X`Comparer $F_a/(VF_r)$ à $e$ (11-12).`, h: '', sol: X`$F_a/(VF_r) = ${t(Fa / (V * Fr), 3)}$ ${useY ? '>' : '≤'} ${t(e, 3)}` },
        { q: X`Charge équivalente $F_e$ ?`, a: Fe, u: 'kN', w: [[useY ? 0.56 * Fr + Y2 * Fa : Fr * 1.2 === Fe ? Fr : Fr * 1.2, outer ? X`$V = 1.2$ oublié (bague extérieure tournante).` : X`$V = 1.2$ seulement si la bague extérieure tourne.`], [useY ? Fr + Y2 * Fa : 0.56 * V * Fr + Y2 * Fa, useY ? X`$X = 1$ au lieu de 0.56.` : X`$Y_2$ utilisé alors que $F_a/(VF_r) \le e$.`], [Fr + Fa, 'Somme simple des charges.'], [useY ? Y2 * Fa : 0.56 * V * Fr, useY ? 'Terme radial oublié.' : 'X = 0.56 appliqué alors que F_a/(VF_r) ≤ e.']], ok: X`$F_e = X_iVF_r+Y_iF_a$.`, h: '', sol: useY ? X`$F_e = 0.56(${V})(${Fr})+${t(Y2, 3)}(${f(Fa)}) = ${t(Fe)}$ kN` : X`$F_e = ${V}(${Fr}) = ${t(Fe)}$ kN` },
        { q: X`Durée $L_{10}$ en heures ?`, a: L, u: 'h', w: [[(brg[1] / Fe) ** (10 / 3) * 1e6 / (60 * n), 'a = 10/3 (rouleaux).'], [(brg[1] / Fe) ** 3 * 1e6 / n, '×60 oublié.'], [(brg[1] / Fr) ** 3 * 1e6 / (60 * n), X`$F_r$ au lieu de $F_e$.`]], ok: X`$L_{10} = (C_{10}/F_e)^3\times10^6$ tours $\div 60n$.`, h: '', sol: X`$L_{10} = \left(\dfrac{${brg[1]}}{${t(Fe)}}\right)^3\dfrac{10^6}{60(${n})} = ${t(L)}$ h` }
      ] };
  } });

  add({ id: 'R05', ch: 'RB', kind: 'calc', n: 8, title: 'Durée d’un roulement connu et effet de la charge', gen(R) {
    const brg = R.pick(T112.slice(4, 16)), Fe = R.pick([1.5, 2, 2.5, 3, 4, 5]), n = R.pick([500, 800, 1200, 1500, 2400]), k = R.pick([1.25, 1.5, 2]);
    const Lrev = (brg[1] / Fe) ** 3 * 1e6, Lh = Lrev / (60 * n), L2 = Lh / k ** 3, roll = R.bool();
    return {
      intro: X`Roulement rigide à billes 02-${brg[0]} ($C_{10} = ${brg[1]}$ kN) sous $F_e = ${Fe}$ kN à ${n} tr/min (fiabilité 90 %).`,
      fig: F.bearing(), data: [['$C_{10}$', brg[1] + ' kN'], ['$F_e$', Fe + ' kN'], ['$n$', n + ' tr/min'], ['Surcharge', '× ' + k]], tables: ['fs-03', 'rb-072', 'rb-073'],
      ask: ['$L_{10}$ (tours)', '$L_{10}$ (h)', 'Durée si la charge est multipliée'],
      steps: [
        { q: X`$L_{10}$ en tours ?`, a: Lrev, u: 'tours', w: [[(brg[1] / Fe) ** (10 / 3) * 1e6, 'a = 10/3.'], [brg[1] / Fe * 1e6, 'Exposant oublié.'], [(brg[1] / Fe) ** 3, X`$\times10^6$ oublié.`]], ok: X`$L = (C_{10}/F)^a\cdot10^6$ tours, $a = 3$ (billes).`, h: '', sol: X`$L_{10} = (${brg[1]}/${Fe})^3\times10^6 = ${t(Lrev)}$ tours` },
        { q: X`$L_{10}$ en heures ?`, a: Lh, u: 'h', w: [[Lrev / n, '×60 oublié.'], [Lrev / (3600 * n), '3600 au lieu de 60.'], [Lrev * 60 / n, 'Multiplié par 60.']], ok: X`$L_h = L/(60n)$.`, h: '', sol: X`$L_h = ${t(Lrev)}/(60\cdot${n}) = ${t(Lh)}$ h` },
        { q: X`Nouvelle durée si la charge est multipliée par ${k} ?`, a: L2, u: 'h', w: [[Lh / k, 'Durée inversement proportionnelle à la charge : faux, c’est la puissance a.'], [Lh / k ** (10 / 3), 'a = 10/3.'], [Lh / (k * k), 'Exposant 2.']], ok: X`$L \propto F^{-a}$ : $L_2 = L_1/k^3$.`, h: '', sol: X`$L_2 = ${t(Lh)}/${k}^3 = ${t(L2)}$ h` }
      ] };
  } });

  add({ id: 'R06', ch: 'RB', kind: 'calc', n: 8, title: 'Charge variable par paliers : charge équivalente', gen(R) {
    const F = [R.pick([2, 3, 4]), R.pick([5, 6, 7]), R.pick([1, 1.5])], tt = [R.pick([0.2, 0.3, 0.5]), R.pick([0.1, 0.2]), 0], ns = [R.pick([600, 900, 1200]), R.pick([300, 450, 600]), R.pick([900, 1500])];
    tt[2] = +(1 - tt[0] - tt[1]).toFixed(2);
    const rev = tt.map((x, i) => x * ns[i]), S = rev.reduce((a, b) => a + b), fr = rev.map(r => r / S);
    const Feq = (fr.reduce((s, fi, i) => s + fi * F[i] ** 3, 0)) ** (1 / 3), FeqT = (tt.reduce((s, fi, i) => s + fi * F[i] ** 3, 0)) ** (1 / 3), mean = fr.reduce((s, fi, i) => s + fi * F[i], 0);
    return {
      intro: X`Un roulement à billes subit un cycle répété : ${F[0]} kN pendant ${tt[0] * 100} % du temps à ${ns[0]} tr/min, ${F[1]} kN pendant ${tt[1] * 100} % à ${ns[1]} tr/min, ${F[2]} kN pendant ${Math.round(tt[2] * 100)} % à ${ns[2]} tr/min.`,
      fig: F_sv(F), data: [['$F_1$, $t_1$, $n_1$', F[0] + ' kN, ' + tt[0] * 100 + ' %, ' + ns[0]], ['$F_2$, $t_2$, $n_2$', F[1] + ' kN, ' + tt[1] * 100 + ' %, ' + ns[1]], ['$F_3$, $t_3$, $n_3$', F[2] + ' kN, ' + Math.round(tt[2] * 100) + ' %, ' + ns[2]]], tables: ['rb-103', 'rb-104', 'rb-105'],
      ask: ['Fraction de tours $f_1$', '$F_{eq}$'],
      steps: [
        { q: X`Fraction des tours effectués au palier 1, $f_1$ ?`, a: fr[0], u: '', s: 3, tol: 0.01, w: [[tt[0], 'Fraction du temps : les vitesses diffèrent, il faut la fraction des tours.'], [ns[0] / (ns[0] + ns[1] + ns[2]), 'Rapport des vitesses seul.'], [tt[0] * ns[0] / (ns[0] + ns[1] + ns[2]), 'Pondération incohérente (temps × vitesse / somme des vitesses).']], ok: X`$f_i = \dfrac{t_in_i}{\sum t_jn_j}$ : le dommage se compte en tours.`, h: '', sol: X`$f_1 = \dfrac{${tt[0]}(${ns[0]})}{${t(S)}} = ${t(fr[0], 3)}$` },
        { q: X`Charge équivalente $F_{eq}$ ?`, a: Feq, u: 'kN', w: [[mean, 'Moyenne arithmétique pondérée : il faut la moyenne d’ordre a = 3.'], [FeqT, 'Pondération par le temps au lieu des tours.'], [Math.max(...F), 'Charge maximale : trop conservatif.']], ok: X`$F_{eq} = \left[\sum f_iF_i^a\right]^{1/a}$ (11-14), $a = 3$.`, h: '', sol: X`$F_{eq} = [${fr.map((x, i) => t(x, 3) + '(' + F[i] + ')^3').join('+')}]^{1/3} = ${t(Feq)}$ kN` }
      ] };
  } });
  function F_sv(Fs) { const W = 420, H = 200; let x = 40, s = ''; const w = [110, 70, 120]; Fs.forEach((v, i) => { const h = v * 22; s += `<rect x="${x}" y="${170 - h}" width="${w[i]}" height="${h}" class="plate"/><text x="${x + w[i] / 2}" y="${160 - h}" class="lb s" text-anchor="middle">F${i + 1}</text>`; x += w[i]; }); return F.sv(W, H, s + `<line x1="30" y1="170" x2="400" y2="170" class="ax"/><text x="380" y="190" class="lb s">t</text>`); }

  add({ id: 'R07', ch: 'RB', kind: 'calc', n: 9, title: 'Roulements à rouleaux coniques : poussées induites et charges équivalentes', gen(R) {
    const FrA = R.pick([3, 4, 5, 6, 8]), FrB = R.pick([2, 3, 4, 5, 7]), Fae = R.pick([0.5, 1, 1.5, 2, 3]), K = 1.5;
    const FiA = 0.47 * FrA / K, FiB = 0.47 * FrB / K; const caseA = FiA <= FiB + Fae;
    let FeA, FeB; if (caseA) { FeA = 0.4 * FrA + K * (FiB + Fae); FeB = FrB; } else { FeB = 0.4 * FrB + K * (FiA - Fae); FeA = FrA; }
    FeA = Math.max(FeA, FrA); FeB = Math.max(FeB, FrB);
    const who = caseA ? 'A porte la charge axiale nette' : 'B porte la charge axiale nette';
    const rawA = caseA ? 0.4 * FrA + K * (FiB + Fae) : FrA, rawB = caseA ? FrB : 0.4 * FrB + K * (FiA - Fae);
    return {
      intro: X`Arbre monté sur deux roulements à rouleaux coniques ($K = 1.5$ pour les deux). Charges radiales $F_{rA} = ${FrA}$ kN, $F_{rB} = ${FrB}$ kN. La poussée externe $F_{ae} = ${Fae}$ kN est dirigée de façon à « serrer » le roulement A.`,
      fig: F.tapered(R.pick(['direct', 'indirect'])), data: [['$F_{rA}$', FrA + ' kN'], ['$F_{rB}$', FrB + ' kN'], ['$F_{ae}$', Fae + ' kN (vers A)'], ['$K_A = K_B$', '1.5']], tables: ['rb-112', 'rb-113', 'rb-114', 'rb-115', 'rb-116', 'fs-05'],
      ask: ['$F_{iA}$', '$F_{iB}$', 'Qui porte la charge axiale ?', '$F_{eA}$', '$F_{eB}$'],
      steps: [
        { q: X`Poussée induite $F_{iA}$ ?`, a: FiA, u: 'kN', w: [[0.47 * FrA * K, 'Multiplié par K au lieu de divisé.'], [0.4 * FrA, X`0.4 est le facteur $X$ de Timken.`], [FrA / K, '0.47 oublié.']], ok: X`$F_i = \dfrac{0.47F_r}{K}$ (11-18).`, h: '', sol: X`$F_{iA} = 0.47(${FrA})/1.5 = ${t(FiA, 3)}$ kN` },
        { q: X`Poussée induite $F_{iB}$ ?`, a: FiB, u: 'kN', w: [[0.47 * FrB * K, '×K.'], [0.4 * FrB, 'Facteur X.'], [FiA, 'Celle de A.']], ok: X`$F_{iB} = 0.47F_{rB}/K_B$.`, h: '', sol: X`$F_{iB} = ${t(FiB, 3)}$ kN` },
        { q: X`Comparer $F_{iA}$ et $F_{iB}+F_{ae}$ : quel roulement porte la charge axiale nette ?`, a: who, w: [[caseA ? 'B porte la charge axiale nette' : 'A porte la charge axiale nette', X`$F_{iA} = ${t(FiA, 3)}$, $F_{iB}+F_{ae} = ${t(FiB + Fae, 3)}$.`], ['Les deux se partagent F_ae à 50 %', 'Non : un seul porte la charge nette.'], ['Aucun : les poussées induites s’annulent', 'Non.']], ok: X`Si $F_{iA} \le F_{iB}+F_{ae}$ : A (serré) porte la charge nette ; sinon B.`, h: '', sol: X`$${t(FiA, 3)}$ ${caseA ? X`\le` : '>'} $${t(FiB + Fae, 3)}$ → ${who}` },
        { q: X`Charge équivalente retenue pour A, $F_{eA}$ ?`, a: FeA, u: 'kN', w: [[caseA ? FrA : 0.4 * FrA + K * (FiB + Fae), caseA ? 'A porte la charge nette : formule (11-19a).' : 'A ne porte pas la charge nette : F_eA = F_rA.'], [0.4 * FrA + K * Fae, X`$F_{iB}$ oublié.`], [rawA < FrA ? rawA : 0.4 * FrA + Fae + FiB, rawA < FrA ? X`$F_e < F_r$ : on garde $F_r$.` : 'K oublié devant la charge axiale.']], ok: X`$F_{eA} = 0.4F_{rA}+K_A(F_{iB}+F_{ae})$ si A porte ; sinon $F_{rA}$. Si $F_e < F_r$, on prend $F_r$.`, h: '', sol: X`$F_{eA} = ${t(FeA)}$ kN` },
        { q: X`Charge équivalente retenue pour B, $F_{eB}$ ?`, a: FeB, u: 'kN', w: [[caseA ? 0.4 * FrB + K * (FiA + Fae) : FrB, caseA ? 'B ne porte pas la charge nette.' : 'B porte : formule (11-20b).'], [rawB < FrB ? rawB : 0.4 * FrB + K * (FiA + Fae), rawB < FrB ? X`$F_e < F_r$ : garder $F_r$.` : X`Signe : $F_{iA}-F_{ae}$.`], [0.4 * FrB, 'Facteur X seul.'], [0.4 * FrB + K * Math.abs(FiA - Fae), 'Formule de B appliquée sans vérifier quel roulement porte.']], ok: X`$F_{eB} = 0.4F_{rB}+K_B(F_{iA}-F_{ae})$ si B porte ; sinon $F_{rB}$.`, h: '', sol: X`$F_{eB} = ${t(FeB)}$ kN` }
      ] };
  } });

  add({ id: 'R08', ch: 'RB', kind: 'calc', n: 8, title: 'Fiabilité réalisée d’un roulement choisi', gen(R) {
    const brg = R.pick(T112.slice(6, 16)), FD = R.pick([2, 3, 4, 5]), LD = R.pick([10000, 20000, 30000]), n = R.pick([600, 900, 1200]), af = R.pick([1, 1.2]);
    const xD = LD * n * 60 / 1e6, term = xD * (af * FD / brg[1]) ** 3, Rz = ex(-(((term - 0.02) / 4.439) ** 1.483)), Rapp = 1 - ((term - 0.02) / 4.439) ** 1.483;
    return {
      intro: X`On a retenu un roulement 02-${brg[0]} ($C_{10} = ${brg[1]}$ kN). Service : $F_D = ${FD}$ kN, ${LD} h à ${n} tr/min, $a_f = ${af}$ (fabricant 2). Quelle fiabilité obtient-on ?`,
      fig: F.bearing(), data: [['$C_{10}$', brg[1] + ' kN'], ['$F_D$', FD + ' kN'], ['$L_D$', LD + ' h'], ['$n$', n + ' tr/min'], ['$a_f$', af]], tables: ['rb-119'],
      ask: ['$x_D$', '$x_D(a_fF_D/C_{10})^a$', '$R$'],
      steps: [
        { q: X`$x_D$ ?`, a: xD, u: '', s: 4, w: [[LD * n / 1e6, '×60 oublié.'], [LD * n * 60 / 90e6, X`$L_{10}$ du fabricant 1.`], [LD * 60 / 1e6, 'Vitesse oubliée.']], ok: X`$x_D = 60L_Dn/L_{10}$.`, h: '', sol: X`$x_D = ${t(xD, 4)}$` },
        { q: X`$x_D\left(\dfrac{a_fF_D}{C_{10}}\right)^3$ ?`, a: term, u: '', s: 3, w: [[xD * (af * FD / brg[1]) ** (10 / 3), 'a = 10/3.'], [xD * (brg[1] / (af * FD)) ** 3, 'Rapport inversé.'], [xD * af * FD / brg[1], 'Exposant oublié.']], ok: 'Durée ramenée à la charge du catalogue.', h: '', sol: X`$${t(xD, 4)}\left(\dfrac{${af}(${FD})}{${brg[1]}}\right)^3 = ${t(term, 3)}$` },
        { q: 'Fiabilité réalisée $R$ ?', a: Rz, u: '', s: 4, tol: 0.0005, w: [[ex(-(((term) / 4.459) ** 1.483)), X`$x_0$ oublié (dénominateur $\theta$ au lieu de $\theta-x_0$).`], [Rapp, X`Approximation (11-22) : valable seulement si R ≥ 0.90… ici on demande (11-21).`], [ex(-(((term - 0.02) / 4.439) ** (1 / 1.483))), 'Exposant 1/b au lieu de b.']], ok: X`$R = \exp\left\{-\left[\dfrac{x_D(a_fF_D/C_{10})^a-x_0}{\theta-x_0}\right]^b\right\}$ (11-21).`, h: '', sol: X`$R = \exp\left[-\left(\dfrac{${t(term, 3)}-0.02}{4.439}\right)^{1.483}\right] = ${t(Rz, 4)}$` }
      ] };
  } });

  add({ id: 'R09', ch: 'RB', kind: 'calc', n: 8, title: 'Sélection dans le Tableau 11-2 et épaulement de montage', gen(R) {
    const FD = R.pick([1.5, 2, 2.5, 3, 3.5, 4.5]), LD = R.pick([8000, 15000, 25000, 40000]), n = R.pick([500, 900, 1200, 1750]), Rr = R.pick([0.9, 0.95, 0.99]), af = R.pick([1, 1.2, 1.3]);
    const C = C10req(FD, LD, n, Rr, 3, af, W2); const i = T112.findIndex(r => r[1] >= C); const pick = T112[i] || T112[T112.length - 1];
    return {
      intro: X`Choisir un roulement rigide à billes série 02 (Tableau 11-2) : $F_D = ${FD}$ kN, ${LD} h, ${n} tr/min, $R = ${Rr}$, $a_f = ${af}$ (fabricant 2).`,
      fig: F.bearing(), data: [['$F_D$', FD + ' kN'], ['$L_D$', LD + ' h'], ['$n$', n + ' tr/min'], ['R', Rr], ['$a_f$', af]], tables: ['fs-03'],
      ask: ['$C_{10}$', 'Roulement', 'Diamètre d’épaulement sur l’arbre $d_S$'],
      steps: [
        { q: X`$C_{10}$ requis ?`, a: C, u: 'kN', w: [[C10req(FD, LD, n, Rr, 10 / 3, af, W2), 'a = 10/3.'], [C10req(FD, LD, n, Rr, 3, 1, W2), 'a_f oublié.'], [C10req(FD, LD, n, 0.9, 3, af, W2) === C ? C * 1.15 : C10req(FD, LD, n, 0.9, 3, af, W2), 'Fiabilité ignorée.'], [C10req(FD, LD, n, Rr, 3, af, W1), 'Paramètres de Weibull du fabricant 1 (coniques) au lieu du fabricant 2.']], ok: '(11-9).', h: '', sol: X`$C_{10} = ${t(C)}$ kN` },
        { q: 'Roulement retenu (plus petit alésage) ?', a: '02-' + pick[0] + ' mm', w: [i > 0 ? ['02-' + T112[i - 1][0] + ' mm', 'C₁₀ insuffisant (' + T112[i - 1][1] + ' kN).'] : ['02-' + T112[i + 3][0] + ' mm', 'Surdimensionné.'], ['02-' + T112[Math.min(i + 1, 19)][0] + ' mm', 'Convient mais pas le plus petit.'], ['02-' + T112[Math.min(i + 2, 19)][0] + ' mm', 'Surdimensionné.']], ok: X`Première ligne avec $C_{10} \ge ${t(C)}$ kN.`, h: '', sol: X`02-${pick[0]} ($C_{10} = ${pick[1]}$ kN)` },
        { q: X`Diamètre d’épaulement recommandé sur l’arbre $d_S$ ?`, a: ds[pick[0]], u: 'mm', s: 4, tol: 0, w: [[pick[0] + 5, 'Valeur arbitraire : lire la colonne d_S.'], [ds[pick[0]] + 6, 'Colonne d_H (logement) confondue.'], [pick[0], 'C’est l’alésage.']], ok: 'Utiliser les diamètres d’épaulement du catalogue (d_S arbre, d_H logement).', h: '', sol: X`$d_S = ${ds[pick[0]]}$ mm` }
      ] };
  } });

  add({ id: 'R10', ch: 'RB', kind: 'calc', n: 8, title: 'Roulement conique : fiabilité (paramètres Timken)', gen(R) {
    const C = R.pick([10, 12.1, 14.5, 18.4, 22.7]), FD = R.pick([2, 2.5, 3, 4]), LD = R.pick([10000, 20000, 30000]), n = R.pick([300, 500, 800]), af = R.pick([1, 1.2]);
    const xD = LD * n * 60 / 90e6, term = xD * (af * FD / C) ** (10 / 3), Rz = ex(-((term / 4.48) ** 1.5));
    return {
      intro: X`Roulement à rouleaux coniques de charge de base $C_{10} = ${C}$ kN (catalogue fabricant 1 : $L_{10} = 90\times10^6$ tours, $x_0 = 0$, $\theta = 4.48$, $b = 1.5$). Service : $F_e = ${FD}$ kN, ${LD} h à ${n} tr/min, $a_f = ${af}$.`,
      fig: F.tapered('indirect'), data: [['$C_{10}$', C + ' kN'], ['$F_e$', FD + ' kN'], ['$L_D$', LD + ' h'], ['$n$', n + ' tr/min'], ['$a_f$', af]], tables: ['rb-120', 'fs-02'],
      ask: ['$x_D$', '$R$'],
      steps: [
        { q: X`$x_D$ ?`, a: xD, u: '', s: 3, w: [[LD * n * 60 / 1e6, X`$L_{10} = 10^6$ : catalogue des billes ; Timken = $90\times10^6$.`], [LD * n / 90e6, '×60 oublié.'], [LD * n * 60 / 9e6, 'Puissance de 10 mal lue.']], ok: X`$x_D = 60L_Dn/(90\times10^6)$.`, h: '', sol: X`$x_D = ${t(xD, 4)}$` },
        { q: 'Fiabilité $R$ ?', a: Rz, u: '', s: 4, tol: 0.0005, w: [[ex(-((xD * (af * FD / C) ** 3 / 4.48) ** 1.5)), 'a = 3 au lieu de 10/3.'], [ex(-((LD * n * 60 / 1e6 * (af * FD / C) ** (10 / 3) / 4.48) ** 1.5)), X`$L_{10} = 10^6$.`], [1 - (term / 4.48) ** 1.5 < 0 ? 0.5 : 1 - (term / 4.48), 'Exposant b oublié.']], ok: X`$R = \exp\left\{-\left[\dfrac{x_D(a_fF_D/C_{10})^{10/3}}{4.48}\right]^{3/2}\right\}$ (11-23).`, h: '', sol: X`$R = ${t(Rz, 4)}$` }
      ] };
  } });

  add({ id: 'R11', ch: 'RB', kind: 'calc', n: 8, title: 'Tableaux 11-4 et 11-5 : durée de conception et facteur af', gen(R) {
    const apps = [['Machines 8 h/jour pas toujours pleinement utilisées', '14–20 kh', 17000], ['Machines 8 h/jour pleinement utilisées', '20–30 kh', 25000], ['Machines en service continu 24 h', '50–60 kh', 55000], ['Machines à usage intermittent, fonctionnement fiable important', '8–14 kh', 11000]];
    const loads = [['Engrenage commercial', '1.1–1.3', 1.2], ['Machine sans choc', '1.0–1.2', 1.1], ['Machine à chocs légers', '1.2–1.5', 1.35], ['Engrenage de précision', '1.0–1.1', 1.05]];
    const A = R.pick(apps), Ld = R.pick(loads), FD = R.pick([2, 3, 4]), n = R.pick([600, 900, 1200]);
    const C = C10req(FD, A[2], n, 0.9, 3, Ld[2], W2);
    return {
      intro: X`Application : « ${A[0]} », charge transmise par « ${Ld[0]} ». Roulement à billes, $F_D = ${FD}$ kN, ${n} tr/min, $R = 0.90$ (fabricant 2). Prendre le milieu des plages des tableaux.`,
      fig: F.bearing(), data: [['Application', A[0]], ['Type de charge', Ld[0]], ['$F_D$', FD + ' kN'], ['$n$', n + ' tr/min']], tables: ['rb-099', 'fs-04'],
      ask: ['Durée de conception', '$a_f$', '$C_{10}$'],
      steps: [
        { q: 'Plage de durée recommandée (Tableau 11-4) ?', a: A[1], w: apps.filter(x => x !== A).map(x => [x[1], 'Ligne : ' + x[0]]), ok: 'Tableau 11-4.', h: '', sol: A[1] },
        { q: X`Plage du facteur d’application $a_f$ (Tableau 11-5) ?`, a: Ld[1], w: [...loads.filter(x => x !== Ld && x[1] !== Ld[1]).map(x => [x[1], 'Ligne : ' + x[0]]), ['1.5–3.0', 'Chocs modérés.']].slice(0, 3), ok: 'Tableau 11-5.', h: '', sol: Ld[1] },
        { q: X`$C_{10}$ avec $L_D = ${A[2]}$ h et $a_f = ${Ld[2]}$ ?`, a: C, u: 'kN', w: [[C10req(FD, A[2], n, 0.9, 3, 1, W2), 'a_f oublié.'], [C10req(FD, A[2] / 1000, n, 0.9, 3, Ld[2], W2), 'Durée en kh utilisée directement comme des heures.'], [C10req(FD, A[2], n, 0.9, 10 / 3, Ld[2], W2), 'a = 10/3 (rouleaux) pour un roulement à billes.']], ok: X`(11-9) ; à $R = 0.9$ le dénominateur vaut ≈ 1.`, h: '', sol: X`$C_{10} = ${t(C)}$ kN` }
      ] };
  } });

  add({ id: 'R12', ch: 'RB', kind: 'calc', n: 8, title: 'Conique monté sur arbre de réducteur : de la roue au roulement', gen(R) {
    const Wt = R.pick([3, 4, 5, 6]), psi = R.pick([15, 20, 25]), L = R.pick([200, 240, 300]), a = Math.round(L * R.pick([0.35, 0.4, 0.6]) / 5) * 5;
    const Wa = Wt * Math.tan(psi * Math.PI / 180), Wr = Wt * Math.tan(Math.atan(Math.tan(20 * Math.PI / 180) / Math.cos(psi * Math.PI / 180)));
    const FrA = Math.sqrt(Wt * Wt + Wr * Wr) * (L - a) / L, FrB = Math.sqrt(Wt * Wt + Wr * Wr) * a / L;
    const K = 1.5, FiA = 0.47 * FrA / K, FiB = 0.47 * FrB / K, Fae = Wa; const cA = FiA <= FiB + Fae;
    const FeA = cA ? Math.max(FrA, 0.4 * FrA + K * (FiB + Fae)) : FrA, FeB = cA ? FrB : Math.max(FrB, 0.4 * FrB + K * (FiA - Fae));
    return {
      intro: X`Une roue hélicoïdale ($\psi = ${psi}^\circ$, $\phi_n = 20^\circ$) à ${a} mm du roulement A (entraxe des roulements ${L} mm) transmet $W_t = ${Wt}$ kN. Roulements coniques ($K = 1.5$) ; la poussée axiale de la roue est dirigée vers A. On néglige le moment dû à $W_a$.`,
      fig: F.tapered('direct'), data: [['$W_t$', Wt + ' kN'], ['$\\psi$', psi + '°'], ['$L$', L + ' mm'], ['$a$', a + ' mm']], tables: ['g-106', 'rb-113', 'rb-115'],
      ask: ['$W_a$', '$F_{rA}$', '$F_{eA}$'],
      steps: [
        { q: X`Poussée axiale $W_a$ ?`, a: Wa, u: 'kN', w: [[Wt * Math.sin(psi * Math.PI / 180), 'sin au lieu de tan.'], [Wt / Math.tan(psi * Math.PI / 180), 'Inversé.'], [Wr, 'C’est la composante radiale.']], ok: X`$W_a = W_t\tan\psi$.`, h: '', sol: X`$W_a = ${t(Wa)}$ kN` },
        { q: X`Charge radiale sur A, $F_{rA}$ ?`, a: FrA, u: 'kN', w: [[Wt * (L - a) / L, X`Composante $W_r$ oubliée : il faut la résultante.`], [Math.sqrt(Wt * Wt + Wr * Wr) * a / L, 'Bras de levier de B.'], [(Wt + Wr) * (L - a) / L, 'Somme algébrique.']], ok: X`$F_{rA} = \sqrt{W_t^2+W_r^2}\,(L-a)/L$.`, h: X`$W_r = ${t(Wr)}$ kN.`, sol: X`$F_{rA} = ${t(FrA)}$ kN ; $F_{rB} = ${t(FrB)}$ kN` },
        { q: X`Charge équivalente de A ?`, a: FeA, u: 'kN', w: [[FrA, cA ? 'A porte la charge axiale nette.' : 'Correct seulement si B porte : vérifier.'], [0.4 * FrA + K * Fae, X`$F_{iB}$ oublié.`], [FrA + Fae, 'Somme simple.']], ok: X`Comparer $F_{iA} = ${t(FiA, 3)}$ à $F_{iB}+F_{ae} = ${t(FiB + Fae, 3)}$.`, h: '', sol: X`$F_{eA} = ${t(FeA)}$ kN (B : ${t(FeB)} kN)` }
      ] };
  } });

  const N = (id, title, steps) => add({ id, ch: 'RB', kind: 'notion', n: 1, title, gen() { return { intro: 'Série de questions courtes : notions, choix de méthode et pièges classiques.', data: [], ask: steps.map((s, i) => 'Question ' + (i + 1)), steps: steps.map(s => ({ q: s[0], a: s[1], w: s[2], ok: s[3], h: '', sol: s[1] })) }; } });
  N('RB-N1', 'Pièges : définitions et choix du type', [
    ['La charge de base dynamique $C_{10}$ est la charge…', 'qui donne 10 % de défaillances après la durée de référence du catalogue', [['de rupture statique', 'C’est plutôt C₀ (déformation permanente).'], ['maximale en service', 'Non.'], ['donnant 90 % de défaillances', 'Inversé.']], 'Fiabilité 0.90 à L₁₀.'],
    ['La charge statique $C_0$ correspond à…', 'une déformation permanente de 0.0001 du diamètre de l’élément roulant', [['10⁶ tours', 'C’est la référence dynamique.'], ['la limite de fatigue', 'Non.'], ['la rupture de la cage', 'Non.']], 'Diapositive Load rating definitions.'],
    ['Roulement le mieux adapté à une forte charge axiale dans un sens et une charge radiale :', 'à rouleaux coniques (ou à contact oblique)', [['à rouleaux cylindriques', 'Pas de charge axiale.'], ['à aiguilles', 'Radiale seulement.'], ['butée à billes', 'Axial seul.']], 'Fiches type des roulements.'],
    ['Montage « fixe / libre » : le roulement libre (non-locating)…', 'permet le déplacement axial dû à la dilatation', [['reprend toute la charge axiale', 'C’est le fixe.'], ['doit être conique', 'Non.'], ['est inutile', 'Non.']], 'Locating / non-locating.'],
    ['Défaillance d’un roulement (définition du cours) :', 'écaillage (spalling) d’une surface de 6.45 mm²', [['bruit audible', 'Non.'], ['échauffement > 100 °C', 'Non.'], ['rupture de bague', 'Non.']], 'Bearing failure : 0.01 in².']
  ]);
  N('RB-N2', 'Pièges : durée et fiabilité', [
    ['Si la charge double sur un roulement à billes, la durée est…', 'divisée par 8', [['divisée par 2', 'L ∝ F⁻³.'], ['divisée par 10', 'Non.'], ['divisée par 4', 'Non.']], 'a = 3.'],
    ['Pour un arbre à deux roulements identiques et $R_{tot} = 0.96$, chaque roulement doit avoir…', 'R = 0.98', [['R = 0.96', 'Le produit serait 0.92.'], ['R = 0.92', 'Non.'], ['R = 0.48', 'Non.']], '√0.96 = 0.98.'],
    ['À R = 0.90 exactement, le dénominateur de Weibull vaut…', '≈ 1', [['0', 'Non.'], ['4.459', 'C’est θ.'], ['0.02', 'C’est x₀.']], 'x₀ + (θ − x₀)(ln 1/0.9)^{1/b} ≈ 1.'],
    ['Avec une bague extérieure tournante (charge fixe), le facteur V vaut…', '1.2', [['1', 'Bague intérieure tournante.'], ['0.56', 'C’est X₂.'], ['1.5', 'Non.']], 'Rotation factor.'],
    ['Sous charges variables, il faut pondérer par…', 'le nombre de tours de chaque palier', [['le temps seul', 'Seulement si la vitesse est constante.'], ['la charge maximale', 'Non.'], ['rien : moyenne simple', 'Il faut la moyenne d’ordre a.']], '(11-14).']
  ]);
  N('RB-N3', 'Pièges : roulements coniques', [
    ['Pourquoi une charge radiale crée-t-elle une poussée axiale dans un roulement conique ?', 'À cause de l’inclinaison des rouleaux', [['À cause du jeu', 'Non.'], ['Par la dilatation', 'Non.'], ['Ce n’est pas le cas', 'F_i = 0.47F_r/K.']], 'Induced thrust load.'],
    ['Les roulements coniques se montent par paires…', 'en opposition (direct ou indirect) pour reprendre les poussées dans les deux sens', [['dans le même sens', 'Non.'], ['un seul suffit toujours', 'Non.'], ['avec des cylindriques', 'Pas forcément.']], 'Mounting directions.'],
    ['Le roulement « A » dans les formules de Timken est…', 'celui que la poussée externe F_ae vient serrer', [['toujours le gauche', 'Non : indépendant du sens de dessin.'], ['le plus chargé radialement', 'Non.'], ['le plus petit', 'Non.']], 'Visually inspect to determine which bearing is being squeezed.'],
    ['Si $F_e$ calculée est inférieure à $F_r$ :', 'on utilise F_r', [['on utilise F_e', 'Timken recommande la charge radiale complète.'], ['on prend la moyenne', 'Non.'], ['on annule F_a', 'Non.']], 'Diapositive Equivalent Radial Load.'],
    ['Paramètres de Weibull typiques du fabricant 1 (coniques) :', 'x₀ = 0, θ = 4.48, b = 1.5, L₁₀ = 90×10⁶ tours', [['x₀ = 0.02, θ = 4.459, b = 1.483, L₁₀ = 10⁶', 'Fabricant 2 (billes, cylindriques).'], ['x₀ = 1, θ = 1, b = 1', 'Non.'], ['x₀ = 0, θ = 4.48, b = 1.5, L₁₀ = 10⁶', 'Durée de référence fausse.']], 'Tableau des paramètres de Weibull.']
  ]);
})();
