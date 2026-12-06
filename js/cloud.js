/* Comptes et suivi des membres (version GitHub Pages uniquement) — même projet Firebase que l’app « Droit » */
(function () {
  const ON = /github\.io$/.test(location.hostname) || /[?&]cloud=1/.test(location.search);
  if (!ON) return;
  const CFG = { apiKey: "AIzaSyCVumvXW8KAp-saxd6nqkI3qRAxCIpCtHI", authDomain: "labour-law-trainer.firebaseapp.com", projectId: "labour-law-trainer", storageBucket: "labour-law-trainer.firebasestorage.app", messagingSenderId: "956281918372", appId: "1:956281918372:web:8d75d1ee2eb8d275ad6731" };
  const ADMIN = "eliasghaleb85@gmail.com";
  const A = window.CDMAPP; const $ = id => document.getElementById(id); const esc = A.esc;
  const gate = $('gate');
  const showGate = () => { gate.classList.remove('hide'); $('gwait').classList.add('hide'); $('gbody').classList.remove('hide'); document.body.style.overflow = 'hidden'; };
  const hideGate = () => { gate.classList.add('hide'); document.body.style.overflow = ''; };
  gate.classList.remove('hide');
  const load = src => new Promise((ok, ko) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = ko; document.head.appendChild(s); });
  const V = 'https://www.gstatic.com/firebasejs/10.12.2/';
  load(V + 'firebase-app-compat.js').then(() => Promise.all([load(V + 'firebase-auth-compat.js'), load(V + 'firebase-firestore-compat.js')])).then(init).catch(() => { $('gwait').textContent = 'Le service de connexion n’a pas pu se charger. Vérifie ta connexion puis recharge la page.'; });

  function init() {
    firebase.initializeApp(CFG);
    const auth = firebase.auth(), fs = firebase.firestore(), ts = () => firebase.firestore.FieldValue.serverTimestamp(), inc = n => firebase.firestore.FieldValue.increment(n);
    let mode = 'signup', pendingName = '', ref = null, me = null, syncT = null;
    const err = m => { $('gerr').textContent = m || ''; $('gok').textContent = ''; }, ok = m => { $('gok').textContent = m || ''; $('gerr').textContent = ''; };
    const getC = n => { try { const m = document.cookie.match(new RegExp('(?:^|; )' + n + '=([^;]*)')); return m ? decodeURIComponent(m[1]) : ''; } catch (e) { return ''; } };
    const setC = (n, v, d) => { try { document.cookie = n + '=' + encodeURIComponent(v) + '; Max-Age=' + (d * 86400) + '; Path=/; SameSite=Lax; Secure'; } catch (e) { } };
    function setMode(m) { mode = m; $('tab-signup').classList.toggle('on', m === 'signup'); $('tab-login').classList.toggle('on', m === 'login'); $('gname-l').classList.toggle('hide', m !== 'signup'); $('gforgot').classList.toggle('hide', m !== 'login'); $('gsubmit').textContent = m === 'signup' ? 'Créer le compte' : 'Se connecter'; $('gpass').autocomplete = m === 'signup' ? 'new-password' : 'current-password'; err(''); }
    document.querySelectorAll('[data-g]').forEach(b => b.addEventListener('click', () => setMode(b.dataset.g)));
    const rem = getC('cdm_email'); if (rem) { $('gemail').value = rem; setMode('login'); }
    const MSG = { 'auth/email-already-in-use': 'Un compte existe déjà avec cet e-mail : utilise « Se connecter ».', 'auth/invalid-email': 'Adresse e-mail invalide.', 'auth/weak-password': 'Mot de passe : 6 caractères minimum.', 'auth/invalid-credential': 'E-mail ou mot de passe incorrect.', 'auth/wrong-password': 'E-mail ou mot de passe incorrect.', 'auth/user-not-found': 'Aucun compte avec cet e-mail : crée-le d’abord.', 'auth/too-many-requests': 'Trop d’essais. Patiente un instant.', 'auth/network-request-failed': 'Pas de connexion internet.' };
    const fb = e => MSG[e && e.code] || 'Une erreur est survenue. Réessaie.';
    $('gform').addEventListener('submit', async ev => {
      ev.preventDefault(); const email = $('gemail').value.trim(), pass = $('gpass').value, name = $('gname').value.trim();
      if (mode === 'signup' && !name) return err('Indique ton nom complet.'); if (!email) return err('Indique ton e-mail.'); if (pass.length < 6) return err('Mot de passe : 6 caractères minimum.');
      $('gsubmit').disabled = true; err('');
      try {
        await auth.setPersistence($('gremember').checked ? firebase.auth.Auth.Persistence.LOCAL : firebase.auth.Auth.Persistence.SESSION);
        if ($('gremember').checked) setC('cdm_email', email, 180); else setC('cdm_email', '', 0);
        if (mode === 'signup') { pendingName = name; const c = await auth.createUserWithEmailAndPassword(email, pass); try { await c.user.updateProfile({ displayName: name }); } catch (e) { } try { await c.user.sendEmailVerification(); } catch (e) { } }
        else await auth.signInWithEmailAndPassword(email, pass);
      } catch (e) { err(fb(e)); }
      $('gsubmit').disabled = false;
    });
    $('gforgot').addEventListener('click', async () => { const email = $('gemail').value.trim(); if (!email) return err('Saisis ton e-mail puis clique « Mot de passe oublié ».'); try { await auth.sendPasswordResetEmail(email); ok('Lien de réinitialisation envoyé à ' + email + '.'); } catch (e) { err(fb(e)); } });

    const isAdmin = u => u && u.email && u.email.toLowerCase() === ADMIN;
    const summary = S => { const keys = Object.keys(S.r || {}); const steps = keys.reduce((s, k) => s + (S.r[k].n || 0), 0), good = keys.reduce((s, k) => s + (S.r[k].c || 0), 0); return { done: keys.length, steps, good }; };
    async function sync() { if (!ref) return; const S = A.S, m = summary(S); try { await ref.update({ 'cdm.lastSeen': ts(), 'cdm.done': m.done, 'cdm.steps': m.steps, 'cdm.good': m.good, 'cdm.xp': S.xp || 0, 'cdm.progress': S.r }); } catch (e) { console.warn('sync', e && e.code); } }
    window.__cdmSave = () => { clearTimeout(syncT); syncT = setTimeout(sync, 1500); };
    window.addEventListener('pagehide', () => { if (ref) sync(); });
    document.addEventListener('click', e => { if (e.target.closest('[data-logout]')) { clearTimeout(syncT); sync().finally(() => auth.signOut()); } });

    const fmtT = t => t && t.toDate ? t.toDate().toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '–';
    let mf = 'all';
    async function members() {
      const box = document.getElementById('main');
      if (!isAdmin(me)) { box.innerHTML = '<div class="empty">Page réservée au propriétaire de l’application.</div>'; return; }
      box.innerHTML = '<div class="empty">Chargement des membres…</div>';
      try {
        await auth.currentUser.getIdToken(true);
        const snap = await fs.collection('users').get();
        const rows = snap.docs.map(d => d.data()).map(r => ({ ...r, cd: r.cdm || null })).sort((a, b) => ((b.cd && b.cd.lastSeen && b.cd.lastSeen.toMillis()) || 0) - ((a.cd && a.cd.lastSeen && a.cd.lastSeen.toMillis()) || 0));
        const opened = rows.filter(r => r.cd && r.cd.visits), week = Date.now() - 7 * 864e5, active = opened.filter(r => r.cd.lastSeen && r.cd.lastSeen.toMillis && r.cd.lastSeen.toMillis() > week).length;
        const shown = rows.filter(r => mf === 'all' || (mf === 'yes' ? (r.cd && r.cd.visits) : !(r.cd && r.cd.visits)));
        box.innerHTML = `<div class="bar"><h2>Membres</h2><button class="btn ghost" id="mref">Actualiser</button></div>
          <div class="kpis"><div class="kpi"><b>${rows.length}</b><span>comptes (CDM + Droit)</span></div><div class="kpi"><b>${opened.length}</b><span>ont ouvert l’app CDM</span></div><div class="kpi"><b>${rows.length - opened.length}</b><span>ne l’ont pas encore ouverte</span></div><div class="kpi"><b>${active}</b><span>actifs sur CDM (7 jours)</span></div></div>
          <div class="chips" style="margin-bottom:12px">${[['all', 'Tous'], ['yes', 'Ont ouvert CDM'], ['no', 'Pas encore']].map(([k, l]) => `<button class="chip" data-mf="${k}" aria-pressed="${mf === k}">${l}</button>`).join('')}</div>
          <div class="scroll"><table class="mtable stack"><thead><tr><th>Nom</th><th>CDM ouvert</th><th>Première visite</th><th>Dernière visite</th><th class="n">Visites</th><th class="n">Exercices</th><th class="n">Étapes justes</th><th class="n">XP</th></tr></thead><tbody>
          ${shown.map(r => { const c = r.cd || {}; return `<tr><td><b>${esc(r.name || '')}</b><br><small style="color:var(--mute)">${esc(r.email || '')}</small></td><td>${c.visits ? '<span class="pill y">Oui</span>' : '<span class="pill no">Non</span>'}</td><td>${esc(fmtT(c.firstSeen))}</td><td>${esc(fmtT(c.lastSeen))}</td><td class="n">${+c.visits || 0}</td><td class="n">${+c.done || 0}</td><td class="n">${c.steps ? Math.round((+c.good || 0) / c.steps * 100) + ' %' : '–'}</td><td class="n">${+c.xp || 0}</td></tr>`; }).join('') || '<tr><td colspan="8">Aucun membre.</td></tr>'}</tbody></table></div>`;
        document.getElementById('mref').onclick = members;
      } catch (e) { box.innerHTML = `<div class="empty">Impossible de charger les membres (${esc(e && e.code || 'erreur')}). Recharge la page.</div>`; }
    }
    document.addEventListener('click', e => { const b = e.target.closest('[data-mf]'); if (b) { mf = b.dataset.mf; members(); } });

    auth.onAuthStateChanged(async u => {
      me = u;
      if (!u) { ref = null; window.__cdmFoot = ''; showGate(); setMode(getC('cdm_email') ? 'login' : 'signup'); return; }
      ref = fs.collection('users').doc(u.uid); let name = pendingName || u.displayName || u.email.split('@')[0];
      try {
        const snap = await ref.get();
        if (!snap.exists) await ref.set({ name, email: u.email, createdAt: ts(), lastSeen: ts(), visits: 0, answered: 0, correct: 0, progress: {}, cdm: { firstSeen: ts(), lastSeen: ts(), visits: 1 } });
        else { const d = snap.data(); name = d.name || name; const up = { 'cdm.lastSeen': ts(), 'cdm.visits': inc(1) }; if (!d.cdm || !d.cdm.firstSeen) up['cdm.firstSeen'] = ts(); await ref.update(up);
          const cp = d.cdm && d.cdm.progress; if (cp) { A.S.r = Object.assign({}, cp, A.S.r); A.save(); } }
      } catch (e) { console.warn('profil', e && e.code); }
      pendingName = '';
      window.__cdmFoot = `Connecté : <b>${esc(name)}</b> (${esc(u.email)}) · progression synchronisée · <button data-logout class="btn ghost" style="min-height:34px;padding:4px 12px">Se déconnecter</button>`;
      if (isAdmin(u)) A.addTab('membres', 'Membres', members);
      hideGate(); A.render();
    });
  }
})();
