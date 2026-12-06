/* Chapitre G — Engrenages : généralités (géométrie, interférence, trains, efforts) */
(function () {
  const { add, fmt: f, tx: t, sin, cos, tan, atan, PI, F } = CDM; const X = String.raw;
  const ceil = Math.ceil, sq = Math.sqrt;

  add({ id: 'G01', ch: 'G', kind: 'calc', n: 7, title: 'Géométrie d’une paire d’engrenages droits', gen(R) {
    const m = R.pick([1.5, 2, 2.5, 3, 4, 5, 6]), Np = R.int(17, 28), Ng = R.int(42, 96), phi = 20;
    const dp = m * Np, dg = m * Ng, C = (dp + dg) / 2, rb = dp / 2 * cos(phi), pb = PI * m * cos(phi), da = dp + 2 * m;
    return {
      intro: X`Un pignon de ${Np} dents engrène avec une roue de ${Ng} dents. Denture normale (full depth), angle de pression $\phi = 20^\circ$, module $m = ${t(m)}$ mm.`,
      fig: F.spur(Np, Ng), data: [['$m$', m + ' mm'], ['$N_P$', Np], ['$N_G$', Ng], ['$\\phi$', '20°']],
      ask: ['Diamètre primitif du pignon', 'Entraxe', 'Diamètre de tête du pignon', 'Rayon de base du pignon', 'Pas de base'],
      steps: [
        { q: 'Diamètre primitif du pignon $d_P$ ?', a: dp, u: 'mm', w: [[Np / m, X`$d=N/m$ : c’est la définition du pas diamétral $P=N/d$ (pouces), pas du module.`], [PI * m * Np, X`$\pi m N$ est la circonférence primitive, pas le diamètre.`], [dp / 2, 'C’est le rayon primitif.']], ok: X`Par définition du module : $m = d/N \Rightarrow d_P = mN_P$.`, h: 'Le module est le diamètre primitif divisé par le nombre de dents.', sol: X`$d_P = mN_P = ${t(m)}\times${Np} = ${t(dp)}$ mm` },
        { q: 'Entraxe $C$ ?', a: C, u: 'mm', w: [[dp + dg, 'Somme des diamètres : il faut la somme des rayons.'], [(dg - dp) / 2, X`$(d_G-d_P)/2$ est l’entraxe d’un engrenage intérieur (roue à denture intérieure).`], [(dp + dg) / 4, 'Division par 4 : les rayons ont été divisés deux fois.']], ok: X`Les cercles primitifs sont tangents : $C = r_P + r_G = m(N_P+N_G)/2$.`, h: 'Les cercles primitifs roulent sans glisser l’un sur l’autre.', sol: X`$C = \dfrac{d_P+d_G}{2} = \dfrac{${t(dp)}+${t(dg)}}{2} = ${t(C)}$ mm` },
        { q: 'Diamètre de tête (addendum circle) du pignon $d_{aP}$ ?', a: da, u: 'mm', w: [[dp + m, 'La saillie $a=m$ s’ajoute de chaque côté : $+2a$.'], [dp + 2.5 * m, X`$2.5m = 2b$ correspond au creux $b=1.25m$, pas à la saillie.`], [dp - 2.5 * m, 'C’est le diamètre de pied (root diameter) $d-2b$.'], [dp / 2 + m, 'C’est le rayon de tête, pas le diamètre.']], ok: X`Denture normale : saillie $a = 1m$, creux $b = 1.25m$. Donc $d_a = d + 2a$.`, h: 'Tableau des systèmes de denture : full depth 20°.', sol: X`$d_{aP} = d_P + 2m = ${t(dp)} + 2(${t(m)}) = ${t(da)}$ mm` },
        { q: 'Rayon du cercle de base du pignon $r_{bP}$ ?', a: rb, u: 'mm', w: [[dp * cos(phi), X`$d\cos\phi$ est le diamètre de base, pas le rayon.`], [dp / 2 * sin(phi), X`Le cercle de base vaut $r\cos\phi$, pas $r\sin\phi$.`], [dp / 2 / cos(phi), X`Diviser par $\cos\phi$ donne un rayon plus grand que le primitif : impossible, le cercle de base est intérieur.`]], ok: X`La ligne d’action est tangente au cercle de base : $r_b = r\cos\phi$ (Fig. 13-10).`, h: 'Le cercle de base est toujours plus petit que le cercle primitif.', sol: X`$r_{bP} = \dfrac{d_P}{2}\cos\phi = ${t(dp / 2)}\cos 20^\circ = ${t(rb)}$ mm` },
        { q: 'Pas de base $p_b$ ?', a: pb, u: 'mm', w: [[PI * m, X`$\pi m$ est le pas primitif (circular pitch) $p$, pas le pas de base.`], [PI * m * sin(phi), X`$p_b = p\cos\phi$ et non $p\sin\phi$.`], [PI * m / cos(phi), X`$p_b < p$ : on multiplie par $\cos\phi$.`]], ok: X`$p_b = p_c\cos\phi$ (13-7), avec $p_c = \pi m$.`, h: 'Le pas de base est mesuré sur le cercle de base, plus petit que le primitif.', sol: X`$p_b = \pi m\cos\phi = \pi(${t(m)})\cos20^\circ = ${t(pb)}$ mm` }
      ] };
  } });

  add({ id: 'G02', ch: 'G', kind: 'calc', n: 7, title: 'Rapport de conduite (contact ratio)', gen(R) {
    const m = R.pick([2, 2.5, 3, 4, 5]), Np = R.int(16, 26), Ng = R.int(30, 80), phi = R.pick([20, 20, 25]);
    const rp = m * Np / 2, rg = m * Ng / 2, rap = rp + m, rag = rg + m, rbp = rp * cos(phi), rbg = rg * cos(phi), C = rp + rg;
    const Lab = sq(rap ** 2 - rbp ** 2) + sq(rag ** 2 - rbg ** 2) - C * sin(phi), pb = PI * m * cos(phi), mc = Lab / pb;
    const Lbad = sq(rap ** 2 - rbp ** 2) + sq(rag ** 2 - rbg ** 2);
    return {
      intro: `Engrenage extérieur, denture normale ($a = m$), module ${m} mm, $\\phi = ${phi}^\\circ$, pignon ${Np} dents, roue ${Ng} dents. On cherche la longueur de la ligne d’action et le rapport de conduite.`,
      fig: F.spur(Np, Ng, { phi }), data: [['$m$', m + ' mm'], ['$N_P$ / $N_G$', Np + ' / ' + Ng], ['$\\phi$', phi + '°'], ['saillie $a$', '1 m']],
      ask: ['Rayon de tête du pignon', 'Rayon de base du pignon', 'Longueur d’action $L_{ab}$', 'Rapport de conduite $m_c$', 'Interprétation'],
      steps: [
        { q: 'Rayon de tête du pignon $r_{aP}$ ?', a: rap, u: 'mm', w: [[rp + 1.25 * m, X`$1.25m$ est le creux $b$, pas la saillie.`], [rp, 'Saillie oubliée : c’est le rayon primitif.'], [m * Np + 2 * m, 'C’est le diamètre de tête, pas le rayon.'], [rp + 2 * m, X`La saillie s’ajoute une seule fois au rayon : $r_a = r + a$.`]], ok: X`$r_a = r + a = mN/2 + m$.`, h: 'Rayon = diamètre/2, puis + saillie.', sol: X`$r_{aP} = ${t(rp)} + ${t(m)} = ${t(rap)}$ mm` },
        { q: 'Rayon de base du pignon $r_{bP}$ ?', a: rbp, u: 'mm', w: [[rp * sin(phi), X`Le cercle de base est $r\cos\phi$.`], [rp, 'Rayon primitif, pas rayon de base.'], [rap * cos(phi), 'On part du rayon primitif, pas du rayon de tête.'], [rp / cos(phi), 'Le cercle de base est plus petit que le primitif.']], ok: X`$r_b = r\cos\phi$.`, h: 'Fig. 13-10.', sol: X`$r_{bP} = ${t(rp)}\cos ${phi}^\circ = ${t(rbp)}$ mm ; de même $r_{bG} = ${t(rbg)}$ mm, $r_{aG} = ${t(rag)}$ mm` },
        { q: 'Longueur de la ligne d’action $L_{ab}$ ?', a: Lab, u: 'mm', w: [[Lbad, X`Le terme $-C\sin\phi$ a été oublié : chaque racine part du point de tangence au cercle de base, il faut retirer la portion commune.`], [Lab + 2 * C * sin(phi), X`Signe inversé sur $C\sin\phi$.`], [2 * sq(rap ** 2 - rbp ** 2) - C * sin(phi), 'La racine du pignon a été utilisée deux fois : la roue a son propre rayon de tête et de base.']], ok: X`$L_{ab} = \sqrt{r_{aP}^2-r_{bP}^2}+\sqrt{r_{aG}^2-r_{bG}^2}-C\sin\phi$.`, h: 'Deux segments tangents au cercle de base, moins la distance entre points de tangence sur la ligne des centres projetée.', sol: X`$L_{ab} = \sqrt{${t(rap)}^2-${t(rbp)}^2}+\sqrt{${t(rag)}^2-${t(rbg)}^2}-${t(C)}\sin${phi}^\circ = ${t(Lab)}$ mm` },
        { q: 'Rapport de conduite $m_c$ ?', a: mc, u: '', w: [[Lab / (PI * m), X`On divise par le pas de base $p\cos\phi$, pas par le pas primitif $p$.`], [Lab * cos(phi) / (PI * m), X`$\cos\phi$ doit être au dénominateur.`], [Lbad / pb, X`Utilise $L_{ab}$ sans le terme $-C\sin\phi$.`]], ok: X`$m_c = \dfrac{L_{ab}}{p\cos\phi}$ (13-9). Il doit être $\geq 1.2$.`, h: 'Nombre moyen de paires en prise.', sol: X`$m_c = \dfrac{${t(Lab)}}{\pi(${t(m)})\cos${phi}^\circ} = ${t(mc)}$` },
        { q: 'Pendant quelle fraction de l’engrènement deux paires de dents sont-elles en prise ?', a: (mc - 1) * 100, u: '%', w: [[100 / mc, X`$1/m_c$ n’a pas de sens physique ici.`], [(2 - mc) * 100, X`$2-m_c$ est la fraction avec une seule paire en prise.`], [mc * 50, X`$m_c/2$ : confusion avec une moyenne.`]], ok: X`Entre 1 et 2 paires : deux paires pendant $(m_c-1)$ de la période, une seule paire pendant $(2-m_c)$.`, h: 'Si mc = 1.6 : 60 % du temps à deux paires.', sol: X`$(m_c - 1)\times100 = ${t((mc - 1) * 100)}\ \%$` }
      ] };
  } });

  add({ id: 'G03', ch: 'G', kind: 'calc', n: 7, title: 'Interférence — nombre minimal de dents', gen(R) {
    const phi = R.pick([20, 20, 25, 14.5]); const stub = phi === 20 && R.f() < 0.3; const k = stub ? 0.8 : 1; const mg = R.pick([2, 3, 4, 5, 6]);
    const s2 = sin(phi) ** 2;
    const Np = 2 * k / ((1 + 2 * mg) * s2) * (mg + sq(mg * mg + (1 + 2 * mg) * s2)); const Npi = ceil(Np - 1e-9);
    const Nrack = 2 * k / s2; const Nr = ceil(Nrack - 1e-9);
    const N0 = Math.max(Npi - 3, 6); const NG = (N0 * N0 * s2 - 4 * k * k) / (4 * k - 2 * N0 * s2);
    const k1Np = 2 / ((1 + 2 * mg) * s2) * (mg + sq(mg * mg + (1 + 2 * mg) * s2));
    const okG = NG > 0 && 4 * k - 2 * N0 * s2 > 0;
    const steps = [
      { q: X`Valeur exacte de $N_P$ donnée par (13-11) ?`, a: Np, u: 'dents', s: 4, w: [[stub ? k1Np : Np * (1 + 2 * mg) / (1 + mg), stub ? X`$k = 1$ utilisé alors que la denture est courte (stub) : $k = 0.8$.` : X`Erreur de dénominateur : c’est $(1+2m)\sin^2\phi$.`], [2 * k / ((1 + 2 * mg) * sin(phi)) * (mg + sq(mg * mg + (1 + 2 * mg) * sin(phi))), X`$\sin\phi$ au lieu de $\sin^2\phi$.`], [2 * k / s2 / 2 * (1 + sq(1 + 3 * s2)), X`Formule (13-10) du rapport 1:1 appliquée à un rapport $m_G = ${mg}$.`]], ok: X`$N_P = \dfrac{2k}{(1+2m)\sin^2\phi}\left(m+\sqrt{m^2+(1+2m)\sin^2\phi}\right)$ avec $m = m_G$.`, h: X`$k = 1$ (normale) ou $0.8$ (courte).`, sol: X`$N_P = \dfrac{2(${k})}{(1+2\cdot${mg})\sin^2${phi}^\circ}\left(${mg}+\sqrt{${mg}^2+(1+2\cdot${mg})\sin^2${phi}^\circ}\right) = ${t(Np, 4)}$` },
      { q: 'Nombre de dents minimal à retenir pour le pignon ?', a: Npi, u: 'dents', s: 4, tol: 0, w: [[Math.floor(Np), 'Arrondir vers le bas donne un pignon qui interfère : on arrondit toujours vers le haut.'], [Npi + 1, 'Une dent de plus est permise mais ce n’est pas le minimum.'], [Nr, 'C’est la limite avec une crémaillère, plus sévère que nécessaire ici.'], [Math.max(Npi - 2, 5), 'Valeur obtenue avec une formule de rapport 1:1.'], [Npi + 2, 'Marge inutile.']], ok: 'Un nombre de dents est entier et la condition est un minimum : on arrondit à l’entier supérieur.', h: 'Ex. 15.4 → 16 dents.', sol: X`$N_{P,\min} = \lceil ${t(Np, 4)} \rceil = ${Npi}$ dents` },
      { q: 'Plus petit pignon sans interférence avec une crémaillère (13-13) ?', a: Nr, u: 'dents', s: 4, tol: 0, w: [[Math.floor(Nrack), 'Arrondi vers le bas : interférence.'], [ceil(2 * k / sin(phi) - 1e-9), X`$\sin\phi$ au lieu de $\sin^2\phi$.`], [ceil(k / s2 - 1e-9), X`Facteur 2 oublié : $N_P = 2k/\sin^2\phi$.`]], ok: X`Crémaillère = roue de diamètre infini : $N_P = \dfrac{2k}{\sin^2\phi}$.`, h: 'Pour k = 1, φ = 20° on trouve 17.1 → 18 dents.', sol: X`$N_P = \dfrac{2(${k})}{\sin^2${phi}^\circ} = ${t(Nrack, 4)} \Rightarrow ${Nr}$ dents` }
    ];
    if (okG) steps.push({ q: X`Plus grande roue acceptable avec un pignon de ${N0} dents (13-12) ?`, a: Math.floor(NG + 1e-9), u: 'dents', s: 4, tol: 0, w: [[ceil(NG + 1e-9), 'Ici c’est un maximum : on arrondit vers le bas.'], [Math.floor((N0 * N0 * s2 - 4) / (4 - 2 * N0 * s2)) === Math.floor(NG) ? Math.floor(NG) + 3 : Math.floor((N0 * N0 * s2 - 4) / (4 - 2 * N0 * s2)), stub ? 'k = 1 utilisé pour une denture courte.' : 'Erreur de calcul dans le dénominateur 4k − 2N sin²φ.'], [Math.floor(N0 * N0 * s2 / (4 * k)), X`Le terme $-4k^2$ du numérateur et $-2N_P\sin^2\phi$ du dénominateur ont été oubliés.`]], ok: X`$N_G = \dfrac{N_P^2\sin^2\phi-4k^2}{4k-2N_P\sin^2\phi}$ puis arrondi vers le bas (maximum).`, h: 'Valable seulement si le dénominateur est positif.', sol: X`$N_G = \dfrac{${N0}^2\sin^2${phi}^\circ-4(${k})^2}{4(${k})-2(${N0})\sin^2${phi}^\circ} = ${t(NG, 4)} \Rightarrow ${Math.floor(NG + 1e-9)}$ dents` });
    return { intro: `Engrenage droit ${stub ? 'à denture courte (stub, $k = 0.8$)' : 'à denture normale ($k = 1$)'}, $\\phi = ${phi}^\\circ$, rapport de réduction $m_G = N_G/N_P = ${mg}$. On veut éviter l’interférence (et la taille de pied).`, fig: F.spur(16, 16 * Math.min(mg, 4)), data: [['$\\phi$', phi + '°'], ['$k$', k], ['$m_G$', mg]], ask: ['$N_P$ exact', '$N_P$ retenu', 'Limite crémaillère', ...(okG ? ['Roue maximale'] : [])], steps };
  } });

  add({ id: 'G04', ch: 'G', kind: 'calc', n: 7, title: 'Engrenage hélicoïdal — géométrie', gen(R) {
    const mn = R.pick([2, 2.5, 3, 4, 5]), psi = R.pick([15, 20, 22, 25, 30]), phin = 20, Np = R.int(17, 30), Ng = R.int(40, 90);
    const mt = mn / cos(psi), dp = mt * Np, dg = mt * Ng, pt = PI * mt, px = pt / tan(psi), phit = atan(tan(phin) / cos(psi)), C = (dp + dg) / 2;
    return {
      intro: X`Engrenage hélicoïdal à axes parallèles : module normal $m_n = ${t(mn)}$ mm, angle d’hélice $\psi = ${psi}^\circ$, angle de pression normal $\phi_n = 20^\circ$, pignon ${Np} dents, roue ${Ng} dents.`,
      fig: F.helix(psi), data: [['$m_n$', mn + ' mm'], ['$\\psi$', psi + '°'], ['$\\phi_n$', '20°'], ['$N_P$ / $N_G$', Np + ' / ' + Ng]],
      ask: ['Module apparent', 'Diamètre primitif du pignon', 'Pas axial', 'Angle de pression apparent', 'Entraxe'],
      steps: [
        { q: X`Module apparent (transverse) $m_t$ ?`, a: mt, u: 'mm', w: [[mn * cos(psi), X`$m_t = m_n/\cos\psi$ : le module apparent est plus grand que le normal.`], [mn / sin(psi), X`$\sin\psi$ au lieu de $\cos\psi$.`], [mn * tan(psi), 'Confusion avec le pas axial.']], ok: X`$p_n = p_t\cos\psi \Rightarrow m_t = m_n/\cos\psi$ (13-16).`, h: 'Dans le plan de rotation la dent paraît plus large.', sol: X`$m_t = \dfrac{${t(mn)}}{\cos${psi}^\circ} = ${t(mt)}$ mm` },
        { q: 'Diamètre primitif du pignon $d_P$ ?', a: dp, u: 'mm', w: [[mn * Np, X`$d = m_nN$ : erreur classique, le diamètre se calcule avec le module apparent $m_t$.`], [mn * Np * cos(psi), X`On divise par $\cos\psi$, on ne multiplie pas.`], [mt * Np / 2, 'C’est le rayon.']], ok: X`$d_P = \dfrac{N_P}{P_n\cos\psi} = \dfrac{m_nN_P}{\cos\psi}$ (Tableau 13-4).`, h: 'Tableau des proportions hélicoïdales.', sol: X`$d_P = m_tN_P = ${t(mt)}\times${Np} = ${t(dp)}$ mm` },
        { q: X`Pas axial $p_x$ ?`, a: px, u: 'mm', w: [[PI * mn / tan(psi), X`On part du pas apparent $p_t$, pas du pas normal : $p_x = p_t/\tan\psi$.`], [pt * tan(psi), X`$p_x = p_t/\tan\psi$, pas $p_t\tan\psi$.`], [pt / sin(psi), X`$\sin\psi$ au lieu de $\tan\psi$.`]], ok: X`$p_x = \dfrac{p_t}{\tan\psi}$ (13-17).`, h: 'Pas axial le long de l’axe de l’arbre.', sol: X`$p_x = \dfrac{\pi(${t(mt)})}{\tan${psi}^\circ} = ${t(px)}$ mm` },
        { q: X`Angle de pression apparent $\phi_t$ ?`, a: phit, u: '°', w: [[phin / cos(psi), X`On ne divise pas l’angle : la relation porte sur les tangentes $\tan\phi_t = \tan\phi_n/\cos\psi$.`], [atan(tan(phin) / sin(psi)), X`$\sin\psi$ au lieu de $\cos\psi$.`], [atan(tan(phin) * cos(psi)), X`Il faut diviser $\tan\phi_n$ par $\cos\psi$ : $\phi_t > \phi_n$.`], [phin, X`$\phi_t = \phi_n$ seulement pour une denture droite ($\psi = 0$).`]], ok: X`$\cos\psi = \dfrac{\tan\phi_n}{\tan\phi_t}$ (13-19).`, h: 'Le résultat est un peu plus grand que 20°.', sol: X`$\phi_t = \tan^{-1}\dfrac{\tan20^\circ}{\cos${psi}^\circ} = ${t(phit)}^\circ$` },
        { q: 'Entraxe $C$ ?', a: C, u: 'mm', w: [[mn * (Np + Ng) / 2, 'Entraxe calculé avec le module normal.'], [dp + dg, 'Somme des diamètres sans diviser par 2.'], [C / cos(psi), X`$\cos\psi$ appliqué deux fois (diamètres déjà apparents).`]], ok: X`$C = \dfrac{d_P+d_G}{2} = \dfrac{m_n(N_P+N_G)}{2\cos\psi}$.`, h: 'Comme pour les droites, mais avec m_t.', sol: X`$C = \dfrac{${t(mn)}(${Np}+${Ng})}{2\cos${psi}^\circ} = ${t(C)}$ mm` }
      ] };
  } });

  add({ id: 'G05', ch: 'G', kind: 'calc', n: 7, title: 'Interférence d’un pignon hélicoïdal', gen(R) {
    const psi = R.pick([15, 20, 25, 30, 35]), phin = 20, mg = R.pick([1, 2, 3, 4]), k = 1;
    const phit = atan(tan(phin) / cos(psi)), s2 = sin(phit) ** 2;
    const Np = 2 * k * cos(psi) / ((1 + 2 * mg) * s2) * (mg + sq(mg * mg + (1 + 2 * mg) * s2));
    const Npn = 2 * k * cos(psi) / ((1 + 2 * mg) * sin(phin) ** 2) * (mg + sq(mg * mg + (1 + 2 * mg) * sin(phin) ** 2));
    const Nr = 2 * k * cos(psi) / s2;
    return {
      intro: X`Pignon hélicoïdal, denture normale, $\phi_n = 20^\circ$, $\psi = ${psi}^\circ$, rapport $m_G = ${mg}$. On cherche le plus petit pignon sans interférence.`,
      fig: F.helix(psi), data: [['$\\phi_n$', '20°'], ['$\\psi$', psi + '°'], ['$m_G$', mg], ['$k$', '1']],
      ask: ['$\\phi_t$', '$N_P$ (13-22)', 'Nombre retenu', 'Limite crémaillère (13-24)'],
      steps: [
        { q: X`Angle de pression apparent $\phi_t$ ?`, a: phit, u: '°', w: [[phin / cos(psi), 'Division de l’angle au lieu de la tangente.'], [atan(tan(phin) / sin(psi)), X`$\sin\psi$ au lieu de $\cos\psi$.`], [atan(tan(phin) * cos(psi)), X`Multiplication par $\cos\psi$ au lieu de division.`], [phin, X`$\phi_n$ utilisé à la place de $\phi_t$.`]], ok: X`$\phi_t = \tan^{-1}(\tan\phi_n/\cos\psi)$.`, h: '(13-19)', sol: X`$\phi_t = \tan^{-1}\dfrac{\tan20^\circ}{\cos${psi}^\circ} = ${t(phit)}^\circ$` },
        { q: X`$N_P$ exact (13-22) ?`, a: Np, u: 'dents', s: 4, w: [[Npn, X`$\phi_n$ utilisé dans $\sin^2$ : la formule hélicoïdale utilise $\phi_t$.`], [Np / cos(psi), X`Le facteur $\cos\psi$ est au numérateur (le nombre de dents virtuel est plus grand).`], [Np / cos(psi) / cos(psi), X`$\cos\psi$ oublié et $\phi$ mal choisi.`]], ok: X`$N_P = \dfrac{2k\cos\psi}{(1+2m)\sin^2\phi_t}\left[m+\sqrt{m^2+(1+2m)\sin^2\phi_t}\right]$.`, h: 'Même forme que (13-11) avec cos ψ et φt.', sol: X`$N_P = ${t(Np, 4)}$` },
        { q: 'Nombre de dents retenu ?', a: ceil(Np - 1e-9), u: 'dents', s: 4, tol: 0, w: [[Math.floor(Np), 'Arrondi vers le bas : interférence.'], [ceil(Npn - 1e-9) === ceil(Np - 1e-9) ? ceil(Np) + 2 : ceil(Npn - 1e-9), 'Valeur issue du calcul avec φn.'], [ceil(Np / cos(psi) - 1e-9) === ceil(Np - 1e-9) ? ceil(Np) + 3 : ceil(Np / cos(psi) - 1e-9), 'cos ψ mal placé.']], ok: 'Arrondi à l’entier supérieur. L’hélice permet moins de dents qu’en denture droite (N′ = N/cos³ψ plus grand).', h: 'Comparer avec 13 ou 16 dents en denture droite.', sol: X`$N_P = ${ceil(Np - 1e-9)}$ dents` },
        { q: 'Plus petit pignon sans interférence avec une crémaillère hélicoïdale ?', a: ceil(Nr - 1e-9), u: 'dents', s: 4, tol: 0, w: [[ceil(2 / sin(phin) ** 2 - 1e-9), 'Formule de denture droite (13-13) : 18 dents.'], [Math.floor(Nr), 'Arrondi vers le bas.'], [ceil(2 * cos(psi) / sin(phin) ** 2 - 1e-9) === ceil(Nr - 1e-9) ? ceil(Nr) + 2 : ceil(2 * cos(psi) / sin(phin) ** 2 - 1e-9), X`$\phi_n$ au lieu de $\phi_t$.`]], ok: X`$N_P = \dfrac{2k\cos\psi}{\sin^2\phi_t}$ (13-24).`, h: 'Pour ψ = 30° on trouve 9 dents.', sol: X`$N_P = \dfrac{2\cos${psi}^\circ}{\sin^2${t(phit)}^\circ} = ${t(Nr, 4)} \Rightarrow ${ceil(Nr - 1e-9)}$` }
      ] };
  } });

  add({ id: 'G06', ch: 'G', kind: 'calc', n: 7, title: 'Train composé — rapport, vitesse et sens', gen(R) {
    const N = [R.int(16, 22), R.int(40, 70), R.int(17, 24), R.int(45, 72), R.int(16, 22), R.int(36, 60)];
    const n2 = R.pick([1200, 1450, 1750, 960, 2900]);
    const e = N[0] * N[2] * N[4] / (N[1] * N[3] * N[5]); const n7 = e * n2;
    return {
      intro: X`Train composé : le pignon 2 (${N[0]} dents, ${n2} tr/min, sens horaire) entraîne 3 (${N[1]}) ; 4 (${N[2]}) est calé sur l’arbre de 3 et entraîne 5 (${N[3]}) ; 6 (${N[4]}) est calé sur l’arbre de 5 et entraîne 7 (${N[5]}). Toutes les roues sont extérieures.`,
      fig: F.train([[N[0], N[1]], [N[2], N[3]], [N[4], N[5]]]), data: [['$N_2, N_3$', N[0] + ', ' + N[1]], ['$N_4, N_5$', N[2] + ', ' + N[3]], ['$N_6, N_7$', N[4] + ', ' + N[5]], ['$n_2$', n2 + ' tr/min']],
      ask: ['Valeur du train $e$', 'Vitesse $n_7$', 'Sens de 7', 'Puissance & couple'],
      steps: [
        { q: X`Valeur du train $e$ (en valeur absolue) ?`, a: e, u: '', s: 4, w: [[1 / e, 'Rapport inversé : e = produit des menantes / produit des menées.'], [N[0] / N[5], 'Seules la première et la dernière roue ont été prises : faux pour un train composé.'], [(N[0] + N[2] + N[4]) / (N[1] + N[3] + N[5]), 'Somme au lieu de produit.']], ok: X`$e = \dfrac{\text{produit des dents menantes}}{\text{produit des dents menées}} = \dfrac{N_2N_4N_6}{N_3N_5N_7}$ (13-30).`, h: 'Menantes : 2, 4, 6.', sol: X`$e = \dfrac{${N[0]}\cdot${N[2]}\cdot${N[4]}}{${N[1]}\cdot${N[3]}\cdot${N[5]}} = ${t(e, 4)}$` },
        { q: X`Vitesse de la roue 7, $n_7$ ?`, a: n7, u: 'tr/min', w: [[n2 / e, 'Division par e : on multiplie, n_L = e·n_F.'], [n2 * N[0] / N[5], 'Train traité comme simple (2 → 7).'], [n2 * e * e, 'Rapport appliqué deux fois.']], ok: X`$n_L = e\,n_F$ (13-31).`, h: 'Réducteur : n7 < n2.', sol: X`$n_7 = ${t(e, 4)}\times${n2} = ${t(n7)}$ tr/min` },
        { q: 'Sens de rotation de 7 par rapport à 2 ?', a: 'Sens opposé (antihoraire)', w: [['Même sens (horaire)', 'Trois engrènements extérieurs : (−1)³ = −1, le sens s’inverse.'], ['Impossible à dire sans les diamètres', 'Le sens ne dépend que du nombre d’engrènements extérieurs.'], ['Même sens car 4 et 6 sont sur les mêmes arbres que 3 et 5', 'Les roues coaxiales tournent ensemble mais chaque engrènement extérieur inverse le sens.']], ok: 'Chaque engrènement extérieur inverse le sens ; les roues calées sur un même arbre gardent le sens. 3 engrènements → sens opposé.', h: 'Compter les contacts extérieurs.', sol: X`$(-1)^3 = -1$ : la roue 7 tourne en sens antihoraire` },
        { q: X`Si la roue 2 transmet 5 kW (pertes négligées), couple sur l’arbre de 7 ?`, a: 9549.3 * 5 / n7, u: 'N·m', w: [[9549.3 * 5 / n2, 'Couple de l’entrée : la vitesse a changé, le couple aussi.'], [5000 / n7, X`$H/n$ avec $n$ en tr/min : il faut $\omega = 2\pi n/60$.`], [9549.3 * 5 / n2 * e, 'Rapport appliqué dans le mauvais sens : un réducteur multiplie le couple.']], ok: X`Sans pertes, la puissance se conserve : $T = \dfrac{H}{\omega} = \dfrac{9\,549\,H}{n}$.`, h: 'H = Tω, ω = 2πn/60.', sol: X`$T_7 = \dfrac{60\times5000}{2\pi(${t(n7)})} = ${t(9549.3 * 5 / n7)}$ N·m` }
      ] };
  } });

  add({ id: 'G07', ch: 'G', kind: 'calc', n: 7, title: 'Roue intermédiaire (folle) et flexion alternée', gen(R) {
    const N2 = R.int(18, 26), N3 = R.int(30, 60), N4 = R.int(40, 80), n2 = R.pick([900, 1200, 1500, 1800]);
    const e = N2 / N4;
    return {
      intro: X`Le pignon 2 (${N2} dents, ${n2} tr/min) entraîne la roue 4 (${N4} dents) par l’intermédiaire d’une roue folle 3 (${N3} dents) montée seule sur son axe.`,
      fig: F.chain([N2, N3, N4]), data: [['$N_2$', N2], ['$N_3$ (folle)', N3], ['$N_4$', N4], ['$n_2$', n2 + ' tr/min']],
      ask: ['Valeur du train', '$n_4$', 'Sens', 'Effet sur la résistance de la roue 3'],
      steps: [
        { q: 'Valeur du train $e = n_4/n_2$ (valeur absolue) ?', a: e, u: '', s: 4, w: [[N2 * N3 / (N3 * N4) === e ? N3 / N4 : N2 / N3, 'La roue folle ne change pas le rapport : N3 se simplifie.'], [N4 / N2, 'Rapport inversé.'], [N3 / N2, 'Rapport du premier engrènement inversé.'], [N2 * N3 / (N4 * N4), 'Produit mal construit : la roue 3 est menée puis menante.']], ok: X`$e = \dfrac{N_2}{N_3}\cdot\dfrac{N_3}{N_4} = \dfrac{N_2}{N_4}$.`, h: 'La roue 3 est à la fois menée et menante.', sol: X`$e = ${N2}/${N4} = ${t(e, 4)}$` },
        { q: X`Vitesse $n_4$ ?`, a: e * n2, u: 'tr/min', w: [[n2 * N2 / N3, 'C’est la vitesse de la roue folle.'], [n2 / e, 'Division au lieu de multiplication.'], [n2 * N3 / N4, 'Rapport 3 → 4 seul.']], ok: X`$n_4 = e\,n_2$.`, h: 'Réduction : n4 < n2 si N4 > N2.', sol: X`$n_4 = ${t(e, 4)}\times${n2} = ${t(e * n2)}$ tr/min` },
        { q: 'Sens de rotation de 4 par rapport à 2 ?', a: 'Même sens', w: [['Sens opposé', 'Deux engrènements extérieurs : (−1)² = +1.'], ['Opposé si N3 > N4', 'Le nombre de dents n’influence pas le sens.'], ['Dépend de la vitesse', 'Le sens ne dépend que de la topologie.']], ok: 'Rôle principal d’une roue folle : inverser (ou rétablir) le sens sans changer le rapport.', h: 'Compter les contacts.', sol: X`$(-1)^2 = +1$ : même sens` },
        { q: 'Quelle résistance en flexion utiliser pour la roue folle 3 (AGMA) ?', a: X`$0.70\,S_t$ (flexion alternée)`, w: [[X`$S_t$ sans correction`, 'Chaque dent de la roue folle est fléchie dans les deux sens (une fois par la 2, une fois par la 4).'], [X`$1.43\,S_t$`, X`1.43 = 1/0.70 : c’est l’inverse, la résistance diminue.`], [X`$S_t/2$`, 'Trop pénalisant : AGMA recommande 70 %.']], ok: X`Chargement alterné (idler) : AGMA recommande 70 % de $S_t$, soit un facteur $1/0.70 = 1.43$, entre Goodman (1.33) et Gerber (1.66).`, h: 'Diapositive « Allowable Bending Stress ».', sol: X`$S_{t,\text{folle}} = 0.70\,S_t$` }
      ] };
  } });

  add({ id: 'G08', ch: 'G', kind: 'calc', n: 7, title: 'Train réversé à deux étages identiques', gen(R) {
    const Rt = R.pick([20, 24, 28, 30, 32, 35, 40, 45]); const Np = 16; const rs = sq(Rt); const Ng = Math.round(Np * rs); const Ra = (Ng / Np) ** 2; const err = (Ra - Rt) / Rt * 100;
    return {
      intro: X`On veut un réducteur réversé (arbres d’entrée et de sortie coaxiaux) de rapport global ${Rt}:1, en deux étages identiques, module unique, $\phi = 20^\circ$, pignons de 16 dents (minimum sans interférence).`,
      fig: F.train([[16, Ng], [16, Ng]]), data: [['Rapport visé', Rt + ' : 1'], ['$N_P$', '16'], ['$\\phi$', '20°']],
      ask: ['Rapport par étage', 'Dents de la roue', 'Rapport obtenu', 'Écart', 'Condition géométrique'],
      steps: [
        { q: 'Rapport idéal par étage ?', a: rs, u: '', s: 4, w: [[Rt / 2, 'Les rapports se multiplient : on prend la racine carrée, pas la moitié.'], [Rt, 'Rapport global appliqué à un seul étage.'], [Math.cbrt(Rt), 'Racine cubique : il y a 2 étages, pas 3.']], ok: X`Rapport global = produit des étages : $r_1 r_2 = ${Rt}$, étages identiques $\Rightarrow r = \sqrt{${Rt}}$.`, h: 'Produit des rapports.', sol: X`$r = \sqrt{${Rt}} = ${t(rs, 4)}$` },
        { q: 'Nombre de dents de chaque roue ?', a: Ng, u: 'dents', s: 4, tol: 0, w: [[Math.round(16 * Rt / 2), 'Basé sur Rt/2.'], [Math.ceil(16 * rs) === Ng ? Ng + 1 : Math.ceil(16 * rs), 'Arrondi supérieur systématique : ici on prend l’entier le plus proche du rapport visé.'], [Math.round(16 * Rt), 'Rapport global sur un seul étage.']], ok: 'N_G = 16 × r arrondi à l’entier le plus proche.', h: '16 × r.', sol: X`$N_G = 16\times${t(rs, 4)} = ${t(16 * rs, 4)} \Rightarrow ${Ng}$ dents` },
        { q: 'Rapport global réellement obtenu ?', a: Ra, u: '', s: 4, w: [[2 * Ng / Np, 'Somme des rapports au lieu du produit.'], [Ng / Np, 'Un seul étage.'], [Ng * Ng / Np, 'Dénominateur non élevé au carré.']], ok: X`$(N_G/N_P)^2$.`, h: 'Produit des deux étages.', sol: X`$\left(${Ng}/16\right)^2 = ${t(Ra, 4)}$` },
        { q: 'Écart relatif sur le rapport ?', a: err, u: '%', s: 3, tol: 0.05, w: [[-err, 'Signe inversé.'], [(Ng / 16 - rs) / rs * 100, 'Écart d’un seul étage : le rapport global cumule les deux écarts.'], [Math.abs(Ra - Rt), 'Écart absolu, pas en %.']], ok: '(obtenu − visé)/visé × 100.', h: 'Relatif au rapport visé.', sol: X`$\dfrac{${t(Ra, 4)}-${Rt}}{${Rt}}\times100 = ${t(err)}\ \%$` },
        { q: 'Pourquoi des étages identiques satisfont-ils la condition du train réversé ?', a: X`$N_2+N_3 = N_4+N_5$ est automatiquement vérifié`, w: [[X`Parce que $N_2N_3 = N_4N_5$`, 'La condition porte sur les entraxes, donc sur les sommes (même module).'], ['Parce que les roues tournent dans le même sens', 'Le sens n’impose pas l’entraxe.'], ['Ce n’est jamais vérifié', 'Avec même module et mêmes dents, les entraxes sont égaux.']], ok: X`Entraxes égaux avec même module : $d_2/2+d_3/2 = d_4/2+d_5/2 \Rightarrow N_2+N_3 = N_4+N_5$.`, h: 'Même module m.', sol: X`$16+${Ng} = 16+${Ng}$ ✓` }
      ] };
  } });

  add({ id: 'G09', ch: 'G', kind: 'calc', n: 7, title: 'Train à plusieurs étages — choix du nombre d’étages', gen(R) {
    const Rt = R.pick([150, 220, 400, 600, 892, 1200, 3000]); const ns = Math.ceil(Math.log(Rt) / Math.log(10) - 1e-9); const r = Rt ** (1 / ns); const Np = 17; const Ng = Math.round(Np * r); const Ra = (Ng / Np) ** ns;
    return {
      intro: X`On doit réaliser une réduction globale d’environ ${Rt}:1 avec des étages de réduction identiques. Limite pratique : 10:1 par paire. Pignons de 17 dents.`,
      fig: F.drive({ box: 'Réducteur ?', mid: '…', end: 'Sortie', cap: 'combien d’étages ?' }), data: [['Rapport global', Rt + ' : 1'], ['Limite par paire', '10 : 1'], ['$N_P$', 17]],
      ask: ['Nombre minimal d’étages', 'Rapport par étage', 'Dents de roue', 'Rapport obtenu'],
      steps: [
        { q: 'Nombre minimal d’étages ?', a: ns, u: 'étages', s: 3, tol: 0, w: [[ns + 1, 'Un étage de plus est possible mais n’est pas le minimum.'], [Math.ceil(Rt / 10), 'Division par 10 : les rapports se multiplient (10ⁿ).'], [ns - 1 || 4, X`Avec ${ns - 1} étage(s) on dépasse 10:1 par paire.`]], ok: X`Il faut $10^{n} \geq ${Rt}$, soit $n = \lceil\log_{10}${Rt}\rceil$.`, h: '10, 100, 1000…', sol: X`$n = \lceil\log_{10}${Rt}\rceil = ${ns}$` },
        { q: 'Rapport par étage ?', a: r, u: '', s: 4, w: [[Rt / ns, 'Division au lieu de racine n-ième.'], [Math.sqrt(Rt), 'Racine carrée : ne correspond pas au nombre d’étages.'], [Rt ** (1 / (ns + 1)), 'Calculé avec un étage de trop.']], ok: X`$r = \sqrt[n]{${Rt}}$.`, h: 'Produit de n rapports égaux.', sol: X`$r = ${Rt}^{1/${ns}} = ${t(r, 4)}$` },
        { q: 'Dents de chaque roue (pignons de 17 dents) ?', a: Ng, u: 'dents', s: 4, tol: 0, w: [[Math.round(17 * Rt / ns), 'Basé sur Rt/n.'], [Math.round(17 * Math.sqrt(Rt)), 'Basé sur la racine carrée.'], [Ng + 3, 'Arrondi trop large.']], ok: '17 × r arrondi.', h: '', sol: X`$N_G = 17\times${t(r, 4)} \approx ${Ng}$` },
        { q: 'Rapport global obtenu ?', a: Ra, u: '', s: 4, w: [[ns * Ng / 17, 'Somme des rapports.'], [Ng / 17, 'Un seul étage.'], [(Ng / 17) ** (ns - 1), 'Un étage oublié.']], ok: X`$(N_G/N_P)^n$.`, h: '', sol: X`$(${Ng}/17)^{${ns}} = ${t(Ra, 4)}$` }
      ] };
  } });

  add({ id: 'G10', ch: 'G', kind: 'calc', n: 8, title: 'Train épicycloïdal (planétaire)', gen(R, v) {
    const Ns = R.int(18, 40), Np = R.int(16, 34), Nr = Ns + 2 * Np; const cs = v % 3; const nin = R.pick([600, 900, 1200, 1500]);
    const e = -Ns / Nr; let out, q, sol, trapW, lab;
    if (cs === 0) { out = Ns * nin / (Ns + Nr); q = 'Couronne fixe, soleil moteur : vitesse du bras ?'; lab = X`$n_A = \dfrac{N_S\,n_S}{N_S+N_R}$`; sol = X`$e = \dfrac{0-n_A}{${nin}-n_A} = ${t(e, 4)} \Rightarrow n_A = \dfrac{${Ns}\times${nin}}{${Ns}+${Nr}} = ${t(out)}$ tr/min`; trapW = [[nin * Ns / Nr, 'Train traité comme ordinaire (bras fixe) : on oublie le mouvement du bras.'], [nin * Nr / (Ns + Nr), 'Rôles soleil/couronne échangés.'], [nin * Ns / (Nr - Ns), 'Signe de e ignoré (e pris positif).']]; }
    else if (cs === 1) { out = nin * (1 + Nr / Ns); q = 'Couronne fixe, bras moteur : vitesse du soleil ?'; lab = X`$n_S = n_A\left(1+\dfrac{N_R}{N_S}\right)$`; sol = X`$e = \dfrac{0-${nin}}{n_S-${nin}} = ${t(e, 4)} \Rightarrow n_S = ${nin}\left(1+\dfrac{${Nr}}{${Ns}}\right) = ${t(out)}$ tr/min`; trapW = [[nin * Nr / Ns, 'Bras supposé fixe.'], [nin * (1 + Ns / Nr), 'Rapport inversé.'], [nin * (Nr / Ns - 1), 'Signe de e ignoré.']]; }
    else { out = nin * Nr / (Nr + Ns); q = 'Soleil fixe, couronne motrice : vitesse du bras ?'; lab = X`$n_A = \dfrac{N_R\,n_R}{N_R+N_S}$`; sol = X`$e = \dfrac{${nin}-n_A}{0-n_A} = ${t(e, 4)} \Rightarrow n_A = \dfrac{${Nr}\times${nin}}{${Nr}+${Ns}} = ${t(out)}$ tr/min`; trapW = [[nin * Ns / Nr, 'Bras supposé fixe.'], [nin * Ns / (Nr + Ns), 'Rôles soleil/couronne échangés.'], [nin * Nr / (Nr - Ns), 'Signe de e ignoré.']]; }
    return {
      intro: X`Train planétaire simple : soleil ${Ns} dents, satellites ${Np} dents, couronne intérieure. ${cs === 0 ? 'La couronne est fixe ; le soleil tourne à ' + nin + ' tr/min.' : cs === 1 ? 'La couronne est fixe ; le bras (porte-satellites) tourne à ' + nin + ' tr/min.' : 'Le soleil est fixe ; la couronne tourne à ' + nin + ' tr/min.'}`,
      fig: F.planet(Ns, Np), data: [['$N_S$', Ns], ['$N_{sat}$', Np], ['Entrée', nin + ' tr/min']],
      ask: ['Dents de la couronne', 'Valeur du train', 'Vitesse cherchée', 'Sens'],
      steps: [
        { q: 'Nombre de dents de la couronne $N_R$ ?', a: Nr, u: 'dents', s: 4, tol: 0, w: [[Ns + Np, 'Il faut deux satellites sur le diamètre : N_R = N_S + 2N_sat.'], [2 * Ns + Np, 'Coefficients inversés.'], [Np * 2, 'Le soleil a été oublié.']], ok: X`Même module : $d_R = d_S + 2d_{sat} \Rightarrow N_R = N_S + 2N_{sat}$.`, h: 'Dessiner le diamètre de la couronne.', sol: X`$N_R = ${Ns}+2(${Np}) = ${Nr}$` },
        { q: 'Valeur du train $e$ (soleil = première, couronne = dernière, bras fixe) ?', a: e, u: '', s: 4, tol: 0.01, w: [[-e, 'Signe : soleil→satellite extérieur (−), satellite→couronne intérieur (+), donc e < 0.'], [-Nr / Ns, 'Rapport inversé.'], [-Ns / Np, 'Le satellite n’influence pas e : il se simplifie.']], ok: X`$e = \left(-\dfrac{N_S}{N_{sat}}\right)\left(+\dfrac{N_{sat}}{N_R}\right) = -\dfrac{N_S}{N_R}$.`, h: 'Contact intérieur : pas d’inversion de sens.', sol: X`$e = -${Ns}/${Nr} = ${t(e, 4)}$` },
        { q, a: out, u: 'tr/min', w: trapW, ok: X`$e = \dfrac{n_L-n_A}{n_F-n_A}$ (13-32), avec la vitesse nulle de l’élément fixe. Résultat : ${lab}$.`, h: 'Écrire e avec les vitesses relatives au bras.', sol },
        { q: 'Sens de la sortie par rapport à l’entrée ?', a: 'Même sens', w: [['Sens opposé', 'Le calcul donne une vitesse de même signe que l’entrée.'], ['Dépend du nombre de satellites', 'Le nombre de satellites ne change pas la cinématique.'], ['Le bras est immobile', 'Le bras n’est fixe que dans le train « ordinaire » fictif.']], ok: 'Avec un élément fixe, l’entrée et la sortie (soleil/bras/couronne) tournent dans le même sens.', h: 'Regarder le signe du résultat.', sol: 'Résultat positif → même sens.' }
      ] };
  } });

  add({ id: 'G11', ch: 'G', kind: 'calc', n: 8, title: 'Efforts sur un engrenage droit', gen(R) {
    const H = R.pick([2.2, 4, 5.5, 7.5, 11, 15, 22]), n = R.pick([960, 1450, 1750, 2900, 720]), m = R.pick([2, 2.5, 3, 4, 5]), Np = R.int(17, 30), phi = R.pick([20, 20, 25]);
    const d = m * Np, V = PI * d * n / 60000, Wt = 60000 * H / (PI * d * n), Wr = Wt * tan(phi), W = Wt / cos(phi), T = Wt * d / 2;
    return {
      intro: X`Un pignon droit de ${Np} dents, module ${m} mm, $\phi = ${phi}^\circ$, transmet ${H} kW à ${n} tr/min.`,
      fig: F.spur(Np, Np * 2.5, { phi }), data: [['$H$', H + ' kW'], ['$n$', n + ' tr/min'], ['$m$', m + ' mm'], ['$N_P$', Np], ['$\\phi$', phi + '°']],
      ask: ['$d$', 'Vitesse tangentielle', '$W_t$', '$W_r$', '$W$', 'Couple'],
      steps: [
        { q: 'Vitesse tangentielle (pitch-line velocity) $V$ ?', a: V, u: 'm/s', w: [[PI * d * n / 60, 'd en mm : il faut diviser par 60 000 pour des m/s.'], [PI * d / 2 * n / 60000, 'Rayon utilisé avec la formule du diamètre.'], [d * n / 60000, 'π oublié.']], ok: X`$V = \pi dn/60$ avec $d$ en m (13-35) ; ici $d = ${d}$ mm.`, h: 'd = mN, en mètres.', sol: X`$V = \dfrac{\pi(${d})(${n})}{60\,000} = ${t(V)}$ m/s` },
        { q: 'Charge transmise $W_t$ ?', a: Wt, u: 'kN', w: [[Wt * 1000, 'Unités : avec H en kW et d en mm, (13-36) donne des kN.'], [60000 * H / (PI * d / 2 * n), 'Rayon utilisé dans une formule écrite avec le diamètre.'], [Wt / cos(phi), 'C’est la force totale W, pas la composante tangentielle.'], [Wt * 2, 'Rayon/diamètre : T = W_t·d/2.']], ok: X`$W_t = \dfrac{60\,000\,H}{\pi dn}$ (13-36) : $W_t$ en kN, $H$ en kW, $d$ en mm.`, h: 'W_t = H/V.', sol: X`$W_t = \dfrac{60\,000(${H})}{\pi(${d})(${n})} = ${t(Wt)}$ kN` },
        { q: 'Composante radiale $W_r$ ?', a: Wr, u: 'kN', w: [[Wt * sin(phi), X`$W_r = W_t\tan\phi$ (ou $W\sin\phi$), pas $W_t\sin\phi$.`], [Wt * cos(phi), 'cos φ : pas de sens ici.'], [Wt / tan(phi), 'Inversé.']], ok: X`$W_r = W_t\tan\phi$, dirigée vers le centre de la roue.`, h: 'Triangle des forces.', sol: X`$W_r = ${t(Wt)}\tan${phi}^\circ = ${t(Wr)}$ kN` },
        { q: 'Force totale $W$ (le long de la ligne d’action) ?', a: W, u: 'kN', w: [[Wt * cos(phi), 'W > W_t : on divise par cos φ.'], [Wt + Wr, 'Somme algébrique de composantes orthogonales.'], [Wt / sin(phi), 'sin au lieu de cos.']], ok: X`$W = W_t/\cos\phi = \sqrt{W_t^2+W_r^2}$.`, h: 'Hypoténuse.', sol: X`$W = ${t(Wt)}/\cos${phi}^\circ = ${t(W)}$ kN` },
        { q: 'Couple sur l’arbre du pignon ?', a: T, u: 'N·m', w: [[Wt * d, 'Diamètre au lieu du rayon.'], [Wt * d / 2000, 'Erreur d’unité (kN·mm → N·m : ×1).'], [W * d / 2, 'Seule W_t produit le couple.']], ok: X`$T = W_t\,d/2$ (kN × mm = N·m). Vérification : $9\,549\,H/n$.`, h: 'Seule la composante tangentielle travaille.', sol: X`$T = ${t(Wt)}\times${d}/2 = ${t(T)}$ N·m $= 9549(${H})/${n}$` }
      ] };
  } });

  add({ id: 'G12', ch: 'G', kind: 'calc', n: 7, title: 'Efforts sur un engrenage hélicoïdal', gen(R) {
    const H = R.pick([3, 5.5, 7.5, 11, 15, 18.5]), n = R.pick([960, 1450, 1750, 2900]), mn = R.pick([2, 2.5, 3, 4]), psi = R.pick([15, 20, 25, 30]), phin = 20, Np = R.int(18, 32);
    const d = mn * Np / cos(psi), Wt = 60000 * H / (PI * d * n), phit = atan(tan(phin) / cos(psi)), Wr = Wt * tan(phit), Wa = Wt * tan(psi), W = Wt / (cos(phin) * cos(psi));
    const dbad = mn * Np, Wtb = 60000 * H / (PI * dbad * n);
    return {
      intro: X`Pignon hélicoïdal : ${Np} dents, $m_n = ${mn}$ mm, $\psi = ${psi}^\circ$, $\phi_n = 20^\circ$, ${H} kW à ${n} tr/min.`,
      fig: F.helix(psi), data: [['$H$', H + ' kW'], ['$n$', n + ' tr/min'], ['$m_n$', mn + ' mm'], ['$\\psi$', psi + '°'], ['$\\phi_n$', '20°']],
      ask: ['$d_P$', '$W_t$', '$W_r$', '$W_a$', '$W$'],
      steps: [
        { q: 'Diamètre primitif $d_P$ ?', a: d, u: 'mm', w: [[dbad, X`Diamètre calculé avec $m_n$ : il faut $m_t = m_n/\cos\psi$.`], [dbad * cos(psi), X`Multiplication par $\cos\psi$.`], [d / 2, 'Rayon.']], ok: X`$d = m_nN/\cos\psi$.`, h: '', sol: X`$d_P = \dfrac{${mn}(${Np})}{\cos${psi}^\circ} = ${t(d)}$ mm` },
        { q: 'Charge tangentielle $W_t$ ?', a: Wt, u: 'kN', w: [[Wtb, X`$W_t$ calculée avec le diamètre faux $m_nN$.`], [Wt * cos(psi), X`Projection en trop : $W_t$ est déjà la composante tangentielle.`], [Wt * 1000, 'kN/N.']], ok: X`$W_t = \dfrac{60\,000H}{\pi dn}$.`, h: '', sol: X`$W_t = \dfrac{60\,000(${H})}{\pi(${t(d)})(${n})} = ${t(Wt)}$ kN` },
        { q: 'Composante radiale $W_r$ ?', a: Wr, u: 'kN', w: [[Wt * tan(phin), X`Avec $W_t$ il faut l’angle apparent : $W_r = W_t\tan\phi_t$.`], [W * sin(psi), 'Composantes mélangées.'], [Wt * sin(phit), 'sin au lieu de tan.']], ok: X`$W_r = W_t\tan\phi_t = W\sin\phi_n$ (13-40).`, h: X`$\phi_t = \tan^{-1}(\tan\phi_n/\cos\psi)$.`, sol: X`$\phi_t = ${t(phit)}^\circ$, $W_r = ${t(Wt)}\tan${t(phit)}^\circ = ${t(Wr)}$ kN` },
        { q: 'Composante axiale $W_a$ ?', a: Wa, u: 'kN', w: [[Wt * sin(psi), X`$W_a = W_t\tan\psi$.`], [Wt / tan(psi), 'Inversé.'], [Wt * tan(phin), 'Confusion avec W_r.']], ok: X`$W_a = W_t\tan\psi$ : poussée axiale à reprendre par une butée.`, h: '', sol: X`$W_a = ${t(Wt)}\tan${psi}^\circ = ${t(Wa)}$ kN` },
        { q: 'Force totale $W$ ?', a: W, u: 'kN', w: [[Wt / cos(phin), X`$\cos\psi$ oublié.`], [Wt + Wr + Wa, 'Somme scalaire de composantes orthogonales.'], [Wt * cos(phin) * cos(psi), X`Multiplication par $\cos\phi_n\cos\psi$ au lieu de division : $W$ doit être plus grande que $W_t$.`]], ok: X`$W = \dfrac{W_t}{\cos\phi_n\cos\psi}$ ; vérif. $\sqrt{W_t^2+W_r^2+W_a^2}$.`, h: '', sol: X`$W = \dfrac{${t(Wt)}}{\cos20^\circ\cos${psi}^\circ} = ${t(W)}$ kN` }
      ] };
  } });

  add({ id: 'G13', ch: 'G', kind: 'calc', n: 7, title: 'Efforts sur un pignon conique', gen(R) {
    const Np = R.int(15, 24), Ng = R.int(30, 60), m = R.pick([3, 4, 5, 6]), F_ = R.pick([20, 25, 30, 35, 40]), H = R.pick([2.2, 3, 4, 5.5, 7.5]), n = R.pick([600, 900, 1200, 1500]), phi = 20;
    const dp = m * Np, g = atan(Np / Ng), rav = dp / 2 - F_ / 2 * sin(g), T = 9549.3 * H / n, Wt = T / rav, Wr = Wt * tan(phi) * cos(g), Wa = Wt * tan(phi) * sin(g);
    return {
      intro: X`Pignon conique droit (axes à 90°) : ${Np} dents, roue ${Ng} dents, module (gros bout) ${m} mm, largeur de denture $F = ${F_}$ mm, $\phi = 20^\circ$. Puissance ${H} kW à ${n} tr/min.`,
      fig: F.bevel(Np, Ng), data: [['$N_P$ / $N_G$', Np + ' / ' + Ng], ['$m$', m + ' mm'], ['$F$', F_ + ' mm'], ['$H$', H + ' kW'], ['$n$', n + ' tr/min']],
      ask: ['$\\gamma$', '$r_{av}$', '$W_t$', '$W_r$', '$W_a$'],
      steps: [
        { q: X`Angle primitif du pignon $\gamma$ ?`, a: g, u: '°', w: [[atan(Ng / Np), X`C’est l’angle de la roue $\Gamma = \tan^{-1}(N_G/N_P)$.`], [90 - g - 5, 'Erreur de complément.'], [Np / Ng * 57.3, 'Rapport pris pour un angle en radians.']], ok: X`$\tan\gamma = N_P/N_G$ (13-14) ; $\gamma+\Gamma = 90^\circ$.`, h: 'Le pignon a le plus petit angle.', sol: X`$\gamma = \tan^{-1}(${Np}/${Ng}) = ${t(g)}^\circ$` },
        { q: X`Rayon moyen $r_{av}$ ?`, a: rav, u: 'mm', w: [[dp / 2, 'Rayon au gros bout : les forces sont prises au milieu de la denture.'], [dp / 2 - F_ / 2 * cos(g), X`$\sin\gamma$ et non $\cos\gamma$.`], [dp / 2 - F_ * sin(g), 'Il faut la moitié de la largeur.']], ok: X`$r_{av} = \dfrac{d_P}{2}-\dfrac{F}{2}\sin\gamma$.`, h: 'Milieu de la largeur de denture, le long de la génératrice.', sol: X`$r_{av} = ${t(dp / 2)}-${t(F_ / 2)}\sin${t(g)}^\circ = ${t(rav)}$ mm` },
        { q: X`Charge tangentielle $W_t$ ?`, a: Wt, u: 'kN', w: [[T / (dp / 2), 'Rayon du gros bout.'], [T / rav * 1000, 'Unités : N·m / mm = kN.'], [T / (2 * rav), 'Diamètre et rayon mélangés.']], ok: X`$W_t = T/r_{av}$ (13-37), $T = 9\,549H/n$.`, h: '', sol: X`$T = ${t(T)}$ N·m ; $W_t = ${t(T)}/${t(rav)} = ${t(Wt)}$ kN` },
        { q: X`Composante radiale sur le pignon $W_r$ ?`, a: Wr, u: 'kN', w: [[Wt * tan(phi) * sin(g), 'sin et cos échangés : ce serait la composante axiale.'], [Wt * tan(phi), 'La répartition par γ a été oubliée (formule des droites).'], [Wt * tan(phi) / cos(g), 'Division au lieu de multiplication par cos γ.']], ok: X`$W_r = W_t\tan\phi\cos\gamma$ (13-38).`, h: '', sol: X`$W_r = ${t(Wt)}\tan20^\circ\cos${t(g)}^\circ = ${t(Wr)}$ kN` },
        { q: X`Composante axiale sur le pignon $W_a$ ?`, a: Wa, u: 'kN', w: [[Wt * tan(phi) * cos(g), 'C’est W_r.'], [Wt * tan(phi), 'Formule des engrenages droits : la répartition par γ manque.'], [Wt * sin(g), 'tan φ oublié.']], ok: X`$W_a = W_t\tan\phi\sin\gamma$. Pour des axes à 90°, $W_a$ du pignon $= W_r$ de la roue.`, h: '', sol: X`$W_a = ${t(Wt)}\tan20^\circ\sin${t(g)}^\circ = ${t(Wa)}$ kN` }
      ] };
  } });

  add({ id: 'G14', ch: 'G', kind: 'calc', n: 7, title: 'Pas diamétral ↔ module (unités US / SI)', gen(R) {
    const P = R.pick([4, 5, 6, 8, 10, 12]), N = R.int(18, 48);
    const din = N / P, dmm = din * 25.4, m = 25.4 / P, p = PI / P;
    return {
      intro: X`Un plan américain indique un pignon de ${N} dents, pas diamétral $P = ${P}$ dents/in, $\phi = 20^\circ$. On travaille en SI.`,
      fig: F.spur(N, N * 2), data: [['$P$', P + ' dents/in'], ['$N$', N]],
      ask: ['$d$ (in)', '$d$ (mm)', 'Module équivalent', 'Pas circulaire'],
      steps: [
        { q: 'Diamètre primitif en pouces ?', a: din, u: 'in', w: [[N * P, 'd = N/P : on divise.'], [P / N, 'Inversé.'], [PI * N / P, 'π en trop (circonférence).']], ok: X`$P = N/d \Rightarrow d = N/P$.`, h: '', sol: X`$d = ${N}/${P} = ${t(din)}$ in` },
        { q: 'Diamètre primitif en mm ?', a: dmm, u: 'mm', w: [[din * 10, 'Conversion par 10 au lieu de 25.4.'], [din / 25.4, 'Division au lieu de multiplication.'], [din * 2.54, 'cm et mm confondus.']], ok: '1 in = 25.4 mm.', h: '', sol: X`$${t(din)}\times25.4 = ${t(dmm)}$ mm` },
        { q: 'Module équivalent $m$ ?', a: m, u: 'mm', w: [[P / 25.4, 'Inversé : m = 25.4/P.'], [1 / P, 'Unité oubliée (in → mm).'], [PI / P * 25.4, 'C’est le pas circulaire, pas le module.']], ok: X`$m = d/N = 25.4/P$. Ce n’est pas un module normalisé : on prendrait la valeur préférée la plus proche.`, h: '', sol: X`$m = 25.4/${P} = ${t(m)}$ mm` },
        { q: 'Pas circulaire $p$ en mm ?', a: p * 25.4, u: 'mm', w: [[PI * P, 'p = π/P.'], [p, 'Valeur en pouces.'], [25.4 / P, 'C’est le module.']], ok: X`$pP = \pi \Rightarrow p = \pi/P$ (in), soit $\pi m$ (mm).`, h: '', sol: X`$p = \pi m = ${t(p * 25.4)}$ mm` }
      ] };
  } });

  // ----- Notions & pièges (séries indépendantes) -----
  const N = (id, title, steps) => add({ id, ch: 'G', kind: 'notion', n: 1, title, gen() { return { intro: 'Série de questions courtes : notions, choix de méthode et pièges classiques.', data: [], ask: steps.map((s, i) => 'Question ' + (i + 1)), steps: steps.map(s => ({ q: s[0], a: s[1], w: s[2], ok: s[3], h: s[4] || '', sol: s[1] })) }; } });
  N('G-N1', 'Pièges : classification des engrenages', [
    ['Pourquoi utilise-t-on une denture en chevrons (herringbone) ?', 'Pour annuler la poussée axiale des dentures hélicoïdales', [['Pour augmenter le rapport de réduction', 'Le rapport dépend des nombres de dents, pas de la forme.'], ['Pour pouvoir engrener des axes concourants', 'Ce sont les engrenages coniques.'], ['Pour réduire le prix', 'Les chevrons sont plus chers à tailler.']], 'Deux hélices opposées : les poussées axiales s’annulent.'],
    ['Deux roues coniques identiques à 90° (même nombre de dents) s’appellent…', 'Engrenages coniques « mitre »', [['Engrenages hypoïdes', 'Les hypoïdes ont des axes décalés.'], ['Engrenages Zerol', 'Zerol = dents courbes à angle de spirale nul.'], ['Engrenages spiroïdes', 'Proches des vis sans fin.']], 'Mitre gears : dents égales et angles primitifs égaux (45°).'],
    ['Un engrenage intérieur (couronne) par rapport à un extérieur :', 'Les deux roues tournent dans le même sens et C = (D − d)/2', [['Sens opposés et C = (D + d)/2', 'C’est l’engrenage extérieur.'], ['Même sens et C = (D + d)/2', 'L’entraxe d’un intérieur est la différence des rayons.'], ['Il ne peut pas transmettre de puissance', 'Il est très utilisé (trains planétaires).']], 'Contact intérieur : pas d’inversion de sens, entraxe = différence des rayons.'],
    ['Une roue tourne à 12 m/s sur son cercle primitif. Classe de vitesse ?', 'Moyenne (3 à 15 m/s)', [['Faible (< 3 m/s)', '12 > 3.'], ['Élevée (> 15 m/s)', '12 < 15.'], ['On ne peut pas classer sans le module', 'La classe dépend de V seulement.']], 'Classes du cours : < 3 m/s faible, 3–15 moyenne, > 15 élevée.'],
    ['Axes non parallèles et non concourants avec un grand rapport en un étage :', 'Roue et vis sans fin', [['Engrenage conique droit', 'Axes concourants.'], ['Engrenage hélicoïdal parallèle', 'Axes parallèles.'], ['Crémaillère', 'Transforme rotation en translation.']], 'La vis sans fin donne de grands rapports (jusqu’à ~100:1) entre axes orthogonaux non concourants.']
  ]);
  N('G-N2', 'Pièges : géométrie de la denture', [
    ['Relation entre pas diamétral et pas circulaire :', X`$pP = \pi$`, [[X`$p = \pi P$`, 'Il faut diviser.'], [X`$p = P/\pi$`, 'Inversé.'], [X`$pP = 1$`, 'π manquant.']], 'Définitions de la Fig. 13-5.'],
    ['Saillie et creux d’une denture normale 20° (module m) :', X`$a = 1m$, $b = 1.25m$`, [[X`$a = 1.25m$, $b = m$`, 'Inversés.'], [X`$a = 0.8m$, $b = m$`, 'C’est la denture courte (stub).'], [X`$a = b = m$`, 'Il faut un jeu au fond : c = b − a.']], 'Tableau 13-1 ; le jeu en fond de dent vaut c = b − a = 0.25m.'],
    ['Épaisseur de dent sur le cercle primitif :', X`$t = p/2 = \pi/(2P)$`, [[X`$t = p$`, 'La dent et le creux se partagent le pas.'], [X`$t = m$`, 'Ce n’est pas l’épaisseur.'], [X`$t = p\cos\phi$`, 'C’est le pas de base.']], 'Dent et intervalle égaux sur le primitif (sans jeu).'],
    ['L’action conjuguée signifie que…', 'le rapport des vitesses angulaires reste constant', [['les dents ne glissent jamais', 'Il y a du glissement sauf au point primitif.'], ['le point de contact est fixe', 'Le point de contact se déplace sur la ligne d’action.'], ['les deux roues ont le même nombre de dents', 'Aucun rapport.']], 'Le point primitif P reste fixe sur la ligne des centres ; la développante assure cette condition.'],
    ['Si le cercle de base est plus grand que le cercle de pied :', 'une partie du flanc sous le cercle de base n’est pas en développante', [['la dent est impossible à tailler', 'Elle se taille, mais le profil sous le cercle de base n’est pas conjugué.'], ['le rapport de conduite devient infini', 'Aucun rapport.'], ['il n’y a jamais d’interférence', 'C’est au contraire une cause d’interférence.']], 'La développante n’existe qu’à l’extérieur du cercle de base.']
  ]);
  N('G-N3', 'Pièges : interférence et taillage', [
    ['Comment éliminer l’interférence en gardant le même module ?', 'Augmenter l’angle de pression (ex. 25°)', [['Diminuer le nombre de dents', 'Cela aggrave l’interférence.'], ['Augmenter la largeur de denture', 'La largeur n’intervient pas.'], ['Utiliser une denture plus haute', 'Une saillie plus grande aggrave le problème.']], 'Un φ plus grand donne un cercle de base plus petit : plus de profil en développante.'],
    ['Si on taille par génération (fraise-mère, outil-pignon), l’interférence produit…', 'une taille en pied (undercutting) qui affaiblit la dent', [['un blocage de la machine', 'L’outil enlève la matière gênante.'], ['un meilleur rapport de conduite', 'Au contraire, la conduite diminue.'], ['aucun effet', 'Le pied est creusé.']], 'Undercutting : la racine est amincie.'],
    ['Pignon 20°, k = 1, rapport 1:1 : nombre minimal de dents ?', '13 dents (12.3 arrondi)', [['12 dents', 'On arrondit vers le haut.'], ['18 dents', 'C’est la limite avec une crémaillère.'], ['16 dents', 'C’est pour m_G = 4.']], 'Formule (13-10).'],
    ['Pourquoi un pignon hélicoïdal peut-il avoir moins de dents sans interférence ?', 'Son nombre de dents virtuel N′ = N/cos³ψ est plus grand', [['Parce que φn est plus petit', 'φt est plus grand que φn.'], ['Parce que le module normal est plus grand', 'Le module n’intervient pas.'], ['C’est faux', 'Les formules (13-21) à (13-24) le montrent.']], 'Le rayon apparent vu le long des dents est plus grand.'],
    ['Denture courte (stub) : valeur de k dans les formules d’interférence ?', 'k = 0.8', [['k = 1', 'Denture normale.'], ['k = 1.25', 'C’est le coefficient de creux.'], ['k = 0.5', 'Non.']], 'La saillie vaut 0.8m.']
  ]);
  N('G-N4', 'Pièges : trains d’engrenages', [
    ['Limite pratique du rapport pour une seule paire d’engrenages :', '10:1', [['3:1', 'Possible mais pas la limite.'], ['100:1', 'Réservé à la vis sans fin.'], ['Il n’y a pas de limite', 'Au-delà, la roue devient énorme.']], 'Au-delà on compose plusieurs étages.'],
    ['Signe de e dans un train simple 2 → 3 (extérieur) :', 'négatif (sens inversé)', [['positif', 'Un engrènement extérieur inverse le sens.'], ['nul', 'Non.'], ['dépend de N', 'Non.']], 'Convention : e < 0 si les sens sont opposés.'],
    ['Un train planétaire a combien de degrés de liberté ?', 'Deux : il faut deux entrées (ou une entrée + un élément fixe)', [['Un seul', 'C’est un train ordinaire.'], ['Trois', 'Non.'], ['Zéro', 'Non.']], 'D’où l’usage de la formule e = (n_L − n_A)/(n_F − n_A).'],
    ['Dans un train réversé, quelle condition supplémentaire faut-il imposer ?', 'Égalité des entraxes : N₂ + N₃ = N₄ + N₅ (même module)', [['N₂N₃ = N₄N₅', 'Ce sont les sommes.'], ['Rapports égaux obligatoirement', 'Ils peuvent différer.'], ['Aucune', 'Les arbres d’entrée et sortie sont coaxiaux.']], 'Fig. du train réversé.'],
    ['Vitesse de sortie quand on ajoute une roue folle entre 2 et 4 :', 'inchangée, seul le sens change', [['divisée par N₃', 'N₃ se simplifie.'], ['multipliée par N₃/N₂', 'Non.'], ['nulle', 'Non.']], 'Rôle d’inverseur.']
  ]);
  N('G-N5', 'Pièges : analyse des efforts', [
    ['Quelle composante transmet le couple sur un engrenage droit ?', X`La composante tangentielle $W_t$`, [[X`La composante radiale $W_r$`, 'W_r passe par le centre : pas de moment.'], [X`La force totale $W$`, 'Seule sa projection tangentielle donne le couple.'], ['La composante axiale', 'Inexistante sur un engrenage droit.']], 'T = W_t·d/2.'],
    ['La composante radiale sur le pignon est dirigée…', 'vers le centre du pignon', [['vers l’extérieur', 'Elle repousse les deux roues l’une de l’autre : vers chaque centre.'], ['parallèle à l’axe', 'C’est une composante axiale.'], ['selon le sens de rotation', 'Non.']], 'La force de la roue sur le pignon tend à écarter les centres.'],
    ['Dans un couple conique à 90°, la charge axiale du pignon est égale à…', 'la charge radiale de la roue', [['la charge axiale de la roue', 'Elle est égale à la radiale du pignon.'], ['la charge tangentielle', 'Non.'], ['zéro', 'Non.']], 'Les directions s’échangent car les axes sont perpendiculaires.'],
    ['Sur une vis sans fin à 90°, $W_{Wt}$ (tangentielle vis) est égale à…', X`$-W_{Ga}$ (axiale de la roue)`, [[X`$W_{Gt}$`, 'Ce sont deux directions différentes.'], [X`$W_{Gr}$`, 'La radiale correspond à la radiale.'], ['zéro', 'Non.']], 'Relations (13-42).'],
    ['En SI, (13-36) $W_t = 60\,000H/(\pi dn)$ : unités ?', 'W_t en kN, H en kW, d en mm, n en tr/min', [['W_t en N, H en W, d en m', 'Ce n’est pas la forme 60 000.'], ['W_t en kN, H en W, d en m', 'Facteurs incohérents.'], ['W_t en N, H en kW, d en mm', 'Le résultat est en kN.']], 'Vérifier : 60 000 = 60 s × 1000 mm/m.']
  ]);
})();
