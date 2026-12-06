/* Chapitre SY — Problèmes de synthèse (chaîne cinématique, engrenage → arbre → roulement, réducteur à vis) */
(function () {
  const { add, fmt: f, tx: t, sin, cos, tan, atan, PI, F } = CDM; const X = String.raw; const sq = Math.sqrt, cb = Math.cbrt, ln = Math.log;
  const MOT = [0.75, 1.1, 1.5, 2.2, 3, 4, 5.5, 7.5, 11, 15, 18.5, 22];

  add({ id: 'Y01', ch: 'SY', kind: 'synth', n: 5, title: 'Convoyeur à chaîne : du besoin au moteur et aux rapports', gen(R) {
    const Fk = R.pick([8, 10, 12, 14, 16]), V = R.pick([0.2, 0.25, 0.3, 0.35, 0.4]), P = R.pick([100, 125, 150, 160]), Z = R.pick([8, 10, 12, 14]), eg = R.pick([0.75, 0.8, 0.85]), ec = 0.96, eb = 0.99, ek = 0.99, nm = R.pick([1440, 1450, 960]), ig = R.pick([20, 25, 31.5, 40]);
    const Pout = Fk * V, Cc = P * Z / 1000, nout = 60 * V / Cc, Tout = 9549.3 * Pout / nout, eta = eb ** 3 * eg * ec * ek, Pm = Pout / eta, Pstd = MOT.find(x => x >= Pm), itot = nm / nout, ich = itot / ig;
    return {
      intro: X`Convoyeur à chaîne entraîné par : moteur → accouplement élastique ($\eta = 0.99$) → réducteur ($\eta = ${eg}$) → transmission par chaîne ($\eta = 0.96$) → arbre du pignon du convoyeur. Trois paires de roulements ($\eta = 0.99$ chacune). Effort de traction ${Fk} kN, vitesse ${V} m/s, pignon du convoyeur : pas ${P} mm, ${Z} dents. Moteur asynchrone à ${nm} tr/min ; réducteur de rapport ${ig}.`,
      fig: F.drive(), data: [['$F$', Fk + ' kN'], ['$V$', V + ' m/s'], ['Pas $P$', P + ' mm'], ['$Z$', Z], ['$\\eta$ réducteur', eg], ['$n_m$', nm + ' tr/min'], ['$i$ réducteur', ig]],
      ask: ['Puissance utile', 'Vitesse de l’arbre IV', 'Couple de sortie', 'Rendement global', 'Puissance moteur', 'Moteur normalisé', 'Rapport global', 'Rapport de la chaîne'],
      steps: [
        { q: 'Puissance utile au convoyeur $P_{out}$ ?', a: Pout, u: 'kW', w: [[Fk * V * 1000, 'kN × m/s = kW, pas W×1000.'], [Fk / V, 'Division.'], [Fk * V / 60, 'V déjà en m/s.']], ok: X`$P = FV$.`, h: '', sol: X`$P_{out} = ${Fk}\times${V} = ${t(Pout)}$ kW` },
        { q: X`Vitesse de rotation de l’arbre du pignon $n_{IV}$ ?`, a: nout, u: 'tr/min', w: [[V / Cc, 'tr/s (oubli du ×60).'], [60 * V / (P / 1000), 'Le chemin parcouru par tour est P·Z, pas P.'], [60 * V / (PI * Cc), X`Division par $\pi$ : la longueur par tour est $PZ$, pas un diamètre.`]], ok: X`Par tour, la chaîne avance de $P\cdot Z$ : $n = \dfrac{60V}{PZ}$.`, h: '', sol: X`$n_{IV} = \dfrac{60(${V})}{${P / 1000}\times${Z}} = ${t(nout)}$ tr/min` },
        { q: 'Couple sur l’arbre du pignon ?', a: Tout, u: 'N·m', w: [[Pout * 1000 / nout, 'n en tr/min utilisé comme ω.'], [9549.3 * Pout / nm, 'Vitesse du moteur.'], [Fk * 1000 * Cc / 2, 'Rayon = PZ/2 : faux, PZ est une circonférence.']], ok: X`$T = 9\,549\,P/n$ (unité : kN·m ≠ kN !).`, h: '', sol: X`$T = 9549(${t(Pout)})/${t(nout)} = ${t(Tout)}$ N·m` },
        { q: 'Rendement global $\\eta_G$ ?', a: eta, u: '', s: 4, w: [[eg * ec * ek, 'Roulements oubliés.'], [eg, 'Seul le réducteur.'], [(eb + eg + ec + ek) / 4, 'Moyenne au lieu du produit.'], [eg * ec, 'Accouplement et roulements oubliés.']], ok: 'Éléments en série : produit des rendements.', h: '', sol: X`$\eta_G = 0.99^3(${eg})(0.96)(0.99) = ${t(eta, 4)}$` },
        { q: 'Puissance nécessaire au moteur ?', a: Pm, u: 'kW', w: [[Pout * eta, 'Multiplié par η : le moteur doit fournir plus que la sortie.'], [Pout, 'Pertes ignorées.'], [Pout / eg, 'Seul le réducteur.']], ok: X`$P_m = P_{out}/\eta_G$.`, h: '', sol: X`$P_m = ${t(Pout)}/${t(eta, 4)} = ${t(Pm)}$ kW` },
        { q: 'Moteur normalisé à choisir ?', a: Pstd + ' kW', w: [[(MOT[MOT.indexOf(Pstd) - 1] || 0.55) + ' kW', 'Puissance inférieure au besoin.'], [MOT[MOT.indexOf(Pstd) + 1] + ' kW', 'Surdimensionné.'], [MOT[MOT.indexOf(Pstd) + 2] + ' kW', 'Très surdimensionné.']], ok: 'Puissance normalisée immédiatement supérieure.', h: '', sol: X`$${t(Pm)}$ kW → ${Pstd} kW` },
        { q: 'Rapport de réduction global $i$ ?', a: itot, u: '', s: 4, w: [[nout / nm, 'Inversé.'], [nm / (nout / 60), 'Unités mélangées.'], [ig, 'Rapport du réducteur seul.']], ok: X`$i = n_m/n_{IV}$.`, h: '', sol: X`$i = ${nm}/${t(nout)} = ${t(itot, 4)}$` },
        { q: 'Rapport de la transmission par chaîne ?', a: ich, u: '', s: 4, w: [[itot - ig, 'Soustraction : les rapports se multiplient.'], [ig / itot, 'Inversé.'], [itot / (ig * eg), 'Rendement mêlé au rapport.']], ok: X`$i_{ch} = i/i_{réd}$.`, h: '', sol: X`$i_{ch} = ${t(itot, 4)}/${ig} = ${t(ich, 4)}$` }
      ] };
  } });

  add({ id: 'Y02', ch: 'SY', kind: 'synth', n: 5, title: 'Pignon → arbre → roulements : chaîne de calcul complète', gen(R) {
    const H = R.pick([3, 4, 5.5, 7.5]), n = R.pick([960, 1450]), m = R.pick([3, 4]), Np = R.pick([20, 22, 24]), L = R.pick([200, 240, 280]), a = Math.round(L * R.pick([0.3, 0.35, 0.4]) / 5) * 5;
    const Kf = 1.7, Kfs = 1.5, Se = R.pick([200, 230]), Sut = R.pick([590, 690]), ns = 2, LD = R.pick([15000, 25000]);
    const d = m * Np, Wt = 60000 * H / (PI * d * n), W = Wt / cos(20), RA = W * (L - a) / L, RB = W * a / L, M = RA * a, T = 9549.3 * H / n;
    const ds = cb(16 * ns / PI * (2 * Kf * M * 1000 / Se + sq(3) * Kfs * T * 1000 / Sut)), xD = 60 * LD * n / 1e6, C10 = RA * (xD / (0.02 + 4.439 * ln(1 / 0.9) ** (1 / 1.483))) ** (1 / 3);
    return {
      intro: X`Un pignon droit (${Np} dents, $m = ${m}$ mm, $\phi = 20^\circ$) calé à ${a} mm du roulement A transmet ${H} kW à ${n} tr/min. Entraxe des roulements A–B : ${L} mm. Arbre : $K_f = 1.7$, $K_{fs} = 1.5$ à l’épaulement du pignon, $S_e = ${Se}$ MPa, $S_{ut} = ${Sut}$ MPa, $n = 2$. Roulements à billes : ${LD} h, $R = 0.90$, $a_f = 1$ (fabricant 2).`,
      fig: F.shaft(L, [{ x: a, lab: 'pignon' }]), data: [['$H$', H + ' kW'], ['$n$', n + ' tr/min'], ['$m$, $N_P$', m + ' mm, ' + Np], ['$L$, $a$', L + ', ' + a + ' mm'], ['$S_e$ / $S_{ut}$', Se + ' / ' + Sut + ' MPa'], ['$L_D$', LD + ' h']],
      ask: ['$W_t$', '$W$', 'Réaction en A', 'Moment au pignon', 'Diamètre (DE-Goodman)', '$C_{10}$ de A'],
      steps: [
        { q: X`$W_t$ ?`, a: Wt, u: 'kN', w: [[Wt * 1000, 'kN/N.'], [60000 * H / (PI * d / 2 * n), 'Rayon.'], [Wt / cos(20), 'C’est W.']], ok: X`$W_t = 60\,000H/(\pi dn)$.`, h: '', sol: X`$W_t = ${t(Wt)}$ kN` },
        { q: X`Force totale $W$ (pour les réactions) ?`, a: W, u: 'kN', w: [[Wt, 'W_r oubliée.'], [Wt + Wt * tan(20), 'Somme algébrique de W_t et W_r.'], [Wt * cos(20), 'Multiplié au lieu de divisé.']], ok: X`$W = W_t/\cos\phi$ ; on peut traiter un seul plan contenant $W$.`, h: '', sol: X`$W = ${t(W)}$ kN` },
        { q: 'Réaction radiale en A ?', a: RA, u: 'kN', w: [[RB, 'Bras de levier inversé.'], [W / 2, 'Charge au milieu.'], [Wt * (L - a) / L, 'Seulement W_t.']], ok: X`$R_A = W(L-a)/L$.`, h: '', sol: X`$R_A = ${t(W)}\cdot${L - a}/${L} = ${t(RA)}$ kN` },
        { q: 'Moment fléchissant au droit du pignon ?', a: M, u: 'N·m', w: [[W * L / 4, 'Formule de la charge centrée.'], [RA * a / 1000, 'kN·mm = N·m.'], [RB * L, 'Bras faux.']], ok: X`$M = R_Aa$.`, h: '', sol: X`$M = ${t(RA)}\times${a} = ${t(M)}$ N·m` },
        { q: 'Diamètre minimal de l’arbre au pignon (DE-Goodman) ?', a: ds, u: 'mm', w: [[cb(16 * ns / PI * (2 * Kf * M / Se + sq(3) * Kfs * T / Sut)), 'N·m non convertis.'], [cb(32 * ns / PI * (2 * Kf * M * 1000 / Se + sq(3) * Kfs * T * 1000 / Sut)), '32 au lieu de 16.'], [cb(16 * ns / PI * (2 * Kf * M * 1000 + sq(3) * Kfs * T * 1000) / Se), 'Tout divisé par S_e.']], ok: X`$d = \left[\dfrac{16n}{\pi}\left(\dfrac{2K_fM_a}{S_e}+\dfrac{\sqrt3K_{fs}T_m}{S_{ut}}\right)\right]^{1/3}$, $T = ${t(T)}$ N·m.`, h: '', sol: X`$d = ${t(ds)}$ mm` },
        { q: X`$C_{10}$ requis pour le roulement A ?`, a: C10, u: 'kN', w: [[RA * xD ** 0.3, 'Exposant 10/3 (rouleaux).'], [RB * (xD / (0.02 + 4.439 * ln(1 / 0.9) ** (1 / 1.483))) ** (1 / 3), 'Charge de B.'], [RA * (LD * n / 1e6) ** (1 / 3), '×60 oublié.']], ok: '(11-9) avec F_D = R_A.', h: '', sol: X`$x_D = ${t(xD)}$ ; $C_{10} = ${t(C10)}$ kN` }
      ] };
  } });

  add({ id: 'Y03', ch: 'SY', kind: 'synth', n: 5, title: 'Réducteur à vis sans fin : du moteur à la poussée sur les roulements', gen(R) {
    const H = R.pick([2.2, 3, 4, 5.5]), nW = R.pick([1440, 1450]), NW = R.pick([1, 2]), NG = R.pick([30, 40, 50, 60]), d = R.pick([50, 60, 63]), mx = R.pick([5, 6, 8]), fr = R.pick([0.025, 0.03, 0.035]);
    const px = PI * mx, L = px * NW, lam = atan(L / (PI * d)), D = NG * px / PI, nG = nW * NW / NG, e = (cos(20) - fr * tan(lam)) / (cos(20) + fr / tan(lam)), Hout = e * H, TG = 9549.3 * Hout / nG, WGt = 2 * TG / D;
    return {
      intro: X`Réducteur à roue et vis : moteur ${H} kW à ${nW} tr/min sur une vis à ${NW} filet(s), $d = ${d}$ mm, module axial ${mx} mm ($p_x = \pi m_x$) ; roue de ${NG} dents ; $\phi_n = 20^\circ$, $f = ${fr}$.`,
      fig: F.worm(), data: [['$H$', H + ' kW'], ['$n_W$', nW + ' tr/min'], ['$N_W$ / $N_G$', NW + ' / ' + NG], ['$d$', d + ' mm'], ['$m_x$', mx + ' mm'], ['$f$', fr]],
      ask: ['$\\lambda$', '$n_G$', 'Rendement', 'Couple de sortie', 'Poussée axiale sur l’arbre de la vis'],
      steps: [
        { q: X`Angle d’hélice $\lambda$ ?`, a: lam, u: '°', w: [[atan(px / (PI * d)) === lam ? lam * 1.6 : atan(px / (PI * d)), 'Pas axial au lieu du pas d’hélice.'], [atan(L / d), 'π oublié.'], [90 - lam, 'Angle complémentaire.']], ok: X`$\tan\lambda = \dfrac{N_Wp_x}{\pi d}$.`, h: '', sol: X`$\lambda = ${t(lam)}^\circ$` },
        { q: X`Vitesse de la roue $n_G$ ?`, a: nG, u: 'tr/min', w: [[nW / NG === nG ? nG * 2 : nW / NG, 'Nombre de filets oublié.'], [nW * NG / NW / 1000, 'Non.'], [nW / (D / d), 'Rapport des diamètres.']], ok: X`$n_G = n_WN_W/N_G$.`, h: '', sol: X`$n_G = ${t(nG)}$ tr/min` },
        { q: 'Rendement $e_W$ ?', a: e * 100, u: '%', w: [[(cos(20) - fr / tan(lam)) / (cos(20) + fr * tan(lam)) * 100, 'Roue motrice.'], [100, 'Frottement ignoré.'], [(1 - fr) * 100, 'Approximation sans fondement.']], ok: X`$e_W = \dfrac{\cos\phi_n-f\tan\lambda}{\cos\phi_n+f\cot\lambda}$.`, h: '', sol: X`$e_W = ${t(e * 100)}\ \%$` },
        { q: 'Couple sur l’arbre de sortie ?', a: TG, u: 'N·m', w: [[9549.3 * H / nG, 'Rendement oublié.'], [9549.3 * Hout / nW, 'Vitesse de la vis.'], [9549.3 * Hout / nG * (NW === 1 ? 2 : 1 / NW), 'Nombre de filets mal pris en compte.']], ok: X`$T_G = 9\,549\,eH/n_G$.`, h: '', sol: X`$T_G = ${t(TG)}$ N·m` },
        { q: 'Poussée axiale sur l’arbre de la vis (à reprendre par les roulements coniques) ?', a: WGt, u: 'kN', w: [[TG / D, 'Diamètre au lieu du rayon.'], [60000 * H / (PI * d * nW), X`C’est $W_{Wt}$ (tangentielle de la vis).`], [2 * TG / d, 'Diamètre de la vis au lieu de celui de la roue.']], ok: X`$W_{Wa} = W_{Gt} = 2T_G/D$, $D = N_Gp_x/\pi = ${t(D)}$ mm.`, h: '', sol: X`$W_{Gt} = 2(${t(TG)})/${t(D)} = ${t(WGt)}$ kN` }
      ] };
  } });

  add({ id: 'Y04', ch: 'SY', kind: 'synth', n: 5, title: 'Accouplement à plateaux boulonnés : couple transmis par frottement', gen(R) {
    const H = R.pick([7.5, 11, 15, 22, 30]), n = R.pick([960, 1450, 720]), th = R.pick([[10, 58.0], [12, 84.3], [16, 157]]), Sp = 600, fr = R.pick([0.15, 0.2]), rb = R.pick([50, 60, 70, 80]), sf = R.pick([1.5, 2]);
    const T = 9549.3 * H / n, Fi = 0.75 * th[1] * Sp / 1000, Tbolt = fr * Fi * rb, N = sf * T / Tbolt, Nn = Math.max(3, Math.ceil(N - 1e-9));
    return {
      intro: X`Un accouplement à plateaux relie un moteur de ${H} kW (${n} tr/min) au réducteur. Le couple passe par frottement entre plateaux, serrés par des boulons M${th[0]} classe 8.8 ($A_t = ${th[1]}$ mm², $S_p = 600$ MPa) précontraints à $0.75F_p$, placés sur un rayon de ${rb} mm. $f = ${fr}$, coefficient de sécurité ${sf}.`,
      fig: F.pattern([[0, 1], [1, 2], [2, 1], [1, 0]], { cap: 'boulons sur le cercle de perçage' }), data: [['$H$', H + ' kW'], ['$n$', n + ' tr/min'], ['Boulons', 'M' + th[0] + ' 8.8'], ['$r_b$', rb + ' mm'], ['$f$', fr], ['Sécurité', sf]],
      ask: ['Couple', 'Précharge', 'Couple par boulon', 'Nombre de boulons'],
      steps: [
        { q: 'Couple à transmettre ?', a: T, u: 'N·m', w: [[H * 1000 / n, 'n utilisé comme ω.'], [9549.3 * H / n * sf, 'Sécurité appliquée trop tôt (non demandé ici).'], [9549.3 * H * n / 1e6, 'Multiplié.']], ok: X`$T = 9\,549H/n$.`, h: '', sol: X`$T = ${t(T)}$ N·m` },
        { q: X`Précharge $F_i$ d’un boulon ?`, a: Fi, u: 'kN', w: [[th[1] * Sp / 1000, 'F_p.'], [0.9 * th[1] * Sp / 1000, '0.9 (permanent).'], [0.75 * PI * th[0] ** 2 / 4 * Sp / 1000, 'Aire nominale.']], ok: X`$F_i = 0.75A_tS_p$.`, h: '', sol: X`$F_i = ${t(Fi)}$ kN` },
        { q: 'Couple transmissible par boulon ?', a: Tbolt, u: 'N·m', w: [[fr * Fi * rb * 2, 'Diamètre au lieu du rayon.'], [Fi * rb, 'Frottement oublié.'], [fr * Fi * rb / 1000, 'kN·mm = N·m.']], ok: X`$T_1 = fF_ir_b$ (frottement × bras).`, h: '', sol: X`$T_1 = ${fr}(${t(Fi)})(${rb}) = ${t(Tbolt)}$ N·m` },
        { q: 'Nombre de boulons ?', a: Nn, u: 'boulons', s: 3, tol: 0, w: [[Math.max(1, Math.floor(N)), 'Arrondi vers le bas.'], [Math.ceil(T / Tbolt - 1e-9) === Nn ? Nn + 2 : Math.ceil(T / Tbolt - 1e-9), 'Sécurité oubliée.'], [Nn + 1 === Math.ceil(N * 2) ? Nn + 3 : Math.ceil(N * 2), 'Sécurité appliquée deux fois.']], ok: X`$N \ge sT/T_1$, entier supérieur (au moins 3, souvent pair).`, h: '', sol: X`$N = ${sf}(${t(T)})/${t(Tbolt)} = ${t(N)} \Rightarrow ${Nn}$` }
      ] };
  } });

  add({ id: 'Y05', ch: 'SY', kind: 'synth', n: 5, title: 'Arbre de sortie : roue de chaîne en porte-à-faux, clavette et roulement', gen(R) {
    const H = R.pick([3, 4, 5.5]), n = R.pick([40, 60, 80, 100]), Ds = R.pick([200, 250, 300]), L = R.pick([200, 250]), c = R.pick([60, 80, 100]), d = R.pick([40, 45, 50]), tk = d < 44 ? 12 : 14, Sy = 390, nk = 2;
    const T = 9549.3 * H / n, Fc = 2 * T / Ds, R1 = Fc * (L + c) / L, R2 = Fc * c / L, Fk = T * 1000 / (d / 2), lk = 2 * Fk * nk / (tk * Sy);
    return {
      intro: X`L’arbre de sortie d’un réducteur (${H} kW à ${n} tr/min) porte en porte-à-faux une roue de chaîne de diamètre primitif ${Ds} mm, à ${c} mm du roulement le plus proche (1) ; l’autre roulement (2) est à ${L} mm du premier. La roue est clavetée (clavette carrée ${tk} mm, $S_y = 390$ MPa, sécurité 2) sur un diamètre de ${d} mm. Le brin mou est négligé.`,
      fig: F.shaft(L + c, [{ x: L + c, lab: 'chaîne' }], { sup: [0, L] }), data: [['$H$', H + ' kW'], ['$n$', n + ' tr/min'], ['$D$', Ds + ' mm'], ['$L$', L + ' mm'], ['$c$', c + ' mm'], ['$d$', d + ' mm'], ['Clavette', tk + '×' + tk]],
      ask: ['Couple', 'Tension de chaîne', 'Réaction roulement 1', 'Réaction roulement 2', 'Longueur de clavette'],
      steps: [
        { q: 'Couple sur l’arbre ?', a: T, u: 'N·m', w: [[H * 1000 / n, 'n comme ω.'], [9549.3 * H / n / 1000, 'Unités.'], [9549.3 * H * n, 'Multiplié.']], ok: X`$T = 9\,549H/n$.`, h: '', sol: X`$T = ${t(T)}$ N·m` },
        { q: 'Tension du brin tendu $F_c$ ?', a: Fc, u: 'kN', w: [[T / Ds, 'Diamètre au lieu du rayon.'], [2 * T / Ds * 1000, 'kN/N.'], [2 * T / d, 'Diamètre de l’arbre au lieu de la roue.']], ok: X`$F_c = 2T/D$.`, h: '', sol: X`$F_c = 2(${t(T)})/${Ds} = ${t(Fc)}$ kN` },
        { q: 'Réaction sur le roulement 1 (le plus proche de la roue) ?', a: R1, u: 'kN', w: [[Fc * c / L, 'C’est la réaction du roulement 2.'], [Fc, 'Porte-à-faux : le roulement 1 reprend plus que la charge.'], [Fc * L / (L + c), 'Bras inversés.']], ok: X`$\sum M_2 = 0$ : $R_1L = F_c(L+c)$.`, h: '', sol: X`$R_1 = ${t(Fc)}\dfrac{${L}+${c}}{${L}} = ${t(R1)}$ kN` },
        { q: 'Réaction sur le roulement 2 ?', a: R2, u: 'kN', w: [[R1, 'Même valeur : faux en porte-à-faux.'], [Fc - R1, 'Signe : R₂ est dirigée en sens opposé ; en module F·c/L.'], [Fc / 2, 'Charge centrée.']], ok: X`$R_2 = F_cc/L$ (sens opposé à $R_1$).`, h: '', sol: X`$R_2 = ${t(R2)}$ kN` },
        { q: 'Longueur de clavette (matage) ?', a: lk, u: 'mm', w: [[Fk * nk / (tk * Sy), 'Surface t·l : seule la moitié t/2 travaille au matage.'], [Fk * nk / (tk * 0.577 * Sy), 'Cisaillement (moins sévère ici).'], [2 * T * 1000 / (Ds / 2) * nk / (tk * Sy), 'Rayon de la roue au lieu de celui de l’arbre.']], ok: X`$l = \dfrac{2Fn}{tS_y}$ avec $F = 2T/d$.`, h: '', sol: X`$F = ${t(Fk)}$ N ; $l = ${t(lk)}$ mm` }
      ] };
  } });
})();
