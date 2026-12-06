/* Comptes et suivi des membres (version GitHub Pages uniquement) — même projet Firebase que l’app « Droit » */
(function () {
  const ON = /github\.io$/.test(location.hostname) || /[?&]cloud=1/.test(location.search);
  if (!ON) {
    /* Version Claude (artifact / app de bureau) : les connexions vers Firebase y sont bloquées → lien vers la version en ligne */
    const A = window.CDMAPP, WEB = 'https://ghaleb-csai.github.io/cdm-machinery-design/', ADMIN = 'eliasghaleb85@gmail.com';
    window.__cdmFoot = `Progression enregistrée sur cet appareil · <a href="${WEB}" target="_blank" rel="noopener" style="color:var(--cyan)">Version en ligne</a>`;
    A.render();
    const view = () => {
      document.getElementById('main').innerHTML = `<div class="bar"><h2>Membres</h2></div>
        <div class="kpis" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr))">
          <div class="kpi" style="display:grid;gap:10px;align-content:start"><b style="font-size:24px">Suivi des comptes</b><span>Qui a ouvert l’app, première et dernière visite, exercices faits et score de chacun. Ces données sont en ligne : l’application Claude bloque les connexions vers ce service, la page s’ouvre donc dans ton navigateur, où tu restes connecté.</span><a class="btn" style="justify-self:start" href="${WEB}#membres" target="_blank" rel="noopener">Ouvrir la page Membres</a></div>
          <div class="kpi" style="display:grid;gap:10px;align-content:start"><b style="font-size:24px">Lien à partager</b><span>Les étudiants créent leur compte (ou utilisent celui de l’app « Droit ») et restent connectés sur leur appareil.</span><code style="font-size:15px;word-break:break-all">${WEB}</code><button class="btn ghost" style="justify-self:start" id="cplink">Copier le lien</button></div>
        </div>`;
      const c = document.getElementById('cplink'); c.onclick = async () => { try { await navigator.clipboard.writeText(WEB); c.textContent = 'Lien copié'; } catch (e) { c.textContent = 'Sélectionne le lien ci-dessus'; } };
    };
    /* onglet « Membres » seulement si le compte Claude qui ouvre l’app a l’e-mail du propriétaire */
    (async () => { try { if (!window.claude || !claude.use) return; const u = await claude.use('user'); if (!u) return; const m = await u.me(); if (m && m.email && m.email.toLowerCase() === ADMIN) A.addTab('membres', 'Membres', view); } catch (e) { } })();
    return;
  }
  const CFG = { apiKey: "AIzaSyCVumvXW8KAp-saxd6nqkI3qRAxCIpCtHI", authDomain: "labour-law-trainer.firebaseapp.com", projectId: "labour-law-trainer", storageBucket: "labour-law-trainer.firebasestorage.app", messagingSenderId: "956281918372", appId: "1:956281918372:web:8d75d1ee2eb8d275ad6731" };
  const ADMIN = "eliasghaleb85@gmail.com";
  const A = window.CDMAPP; const $ = id => document.getElementById(id); const esc = A.esc;
  const gate = $('gate');
  const showGate = () => { gate.classList.remove('hide'); $('gwait').classList.add('hide'); $('gbody').classList.remove('hide'); document.body.style.overflow = 'hidden'; };
  const hideGate = () => { gate.classList.add('hide'); document.body.style.overflow = ''; };
  gate.classList.remove('hide');
  if (/(?:^|; )(cdm|llt)_email=/.test(document.cookie)) $('gwait').textContent = 'Reconnexion automatique…';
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
    const remembered = () => getC('cdm_email') || getC('llt_email');
    const rem = remembered(); if (rem) { $('gemail').value = rem; setMode('login'); }
    const storeCred = (id, password, name) => { try { if (window.PasswordCredential && navigator.credentials && navigator.credentials.store) navigator.credentials.store(new PasswordCredential({ id, password, name: name || id })).catch(() => { }); } catch (e) { } };
    document.addEventListener('click', e => { const b = e.target.closest('[data-eye]'); if (!b) return; const i = $(b.dataset.eye), show = i.type === 'password'; i.type = show ? 'text' : 'password'; b.textContent = show ? 'Masquer' : 'Afficher'; b.setAttribute('aria-label', show ? 'Masquer le mot de passe' : 'Afficher le mot de passe'); });
    const MSG = { 'auth/email-already-in-use': 'Un compte existe déjà avec cet e-mail : utilise « Se connecter ».', 'auth/invalid-email': 'Adresse e-mail invalide.', 'auth/weak-password': 'Mot de passe : 6 caractères minimum.', 'auth/invalid-credential': 'E-mail ou mot de passe incorrect.', 'auth/wrong-password': 'E-mail ou mot de passe incorrect.', 'auth/user-not-found': 'Aucun compte avec cet e-mail : crée-le d’abord.', 'auth/too-many-requests': 'Trop d’essais. Patiente un instant.', 'auth/network-request-failed': 'Pas de connexion internet.', 'auth/requires-recent-login': 'Reconnecte-toi puis réessaie.', 'auth/missing-password': 'Indique ton mot de passe.' };
    const fb = e => MSG[e && e.code] || 'Une erreur est survenue. Réessaie.';
    const BADPW = ['auth/invalid-credential', 'auth/wrong-password', 'auth/invalid-login-credentials'];
    $('gform').addEventListener('submit', async ev => {
      ev.preventDefault(); const email = $('gemail').value.trim(), pass = $('gpass').value, name = $('gname').value.trim();
      if (mode === 'signup' && !name) return err('Indique ton nom complet.'); if (!email) return err('Indique ton e-mail.'); if (pass.length < 6) return err('Mot de passe : 6 caractères minimum.');
      $('gsubmit').disabled = true; err('');
      try {
        await auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);
        setC('cdm_email', email, 400);
        if (mode === 'signup') {
          pendingName = name;
          try { const c = await auth.createUserWithEmailAndPassword(email, pass); try { await c.user.updateProfile({ displayName: name }); } catch (e) { } try { await c.user.sendEmailVerification(); } catch (e) { } }
          catch (e) {
            if (!e || e.code !== 'auth/email-already-in-use') throw e;
            /* e-mail déjà inscrit (app « Droit ») : même compte, on connecte directement */
            try { await auth.signInWithEmailAndPassword(email, pass); }
            catch (e2) {
              if (!e2 || !BADPW.includes(e2.code)) throw e2;
              setMode('login'); $('gemail').value = email; $('gpass').value = ''; pendingName = '';
              err('Cet e-mail est déjà inscrit sur l’app « Droit » : c’est le même compte. Entre le mot de passe que tu utilises là-bas, ou clique « Mot de passe oublié ? » pour en choisir un nouveau.');
              $('gsubmit').disabled = false; $('gpass').focus(); return;
            }
          }
        }
        else await auth.signInWithEmailAndPassword(email, pass);
        storeCred(email, pass, name); $('gpass').value = '';
      } catch (e) { err(BADPW.includes(e && e.code) ? 'E-mail ou mot de passe incorrect. Si tu utilises l’app « Droit », c’est le même mot de passe.' : fb(e)); }
      $('gsubmit').disabled = false;
    });
    $('gforgot').addEventListener('click', async () => { const email = $('gemail').value.trim(); if (!email) return err('Saisis ton e-mail puis clique « Mot de passe oublié ».'); try { await auth.sendPasswordResetEmail(email); ok('Lien de réinitialisation envoyé à ' + email + '.'); } catch (e) { err(fb(e)); } });

    const isAdmin = u => u && u.email && u.email.toLowerCase() === ADMIN;
    let curName = '', track = 'wait';
    const acctm = $('acctm'), pe = m => { $('pwerr').textContent = m || ''; $('pwok').textContent = ''; }, pk = m => { $('pwok').textContent = m || ''; $('pwerr').textContent = ''; };
    const initial = n => (String(n || '?').trim()[0] || '?').toUpperCase();
    function setAcct() {
      let b = $('acct'); if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'acct'; b.className = 'acct'; b.dataset.acct = 'open'; document.querySelector('.top').appendChild(b); }
      b.innerHTML = `<span class="av">${esc(initial(curName))}</span><span class="nm">${esc(curName)}</span>`; b.setAttribute('aria-label', 'Mon compte : ' + curName);
    }
    const openAcct = () => { if (!me) return; $('acct-av').textContent = initial(curName); $('acct-who').innerHTML = `<b>${esc(curName)}</b><br>${esc(me.email)}`; $('pwuser').value = me.email; $('pwold').value = ''; $('pwnew').value = ''; pe(''); $('acct-mem').classList.toggle('hide', !isAdmin(me)); acctm.classList.remove('hide'); document.body.style.overflow = 'hidden'; setTimeout(() => $('pwold').focus(), 50); };
    const closeAcct = () => { acctm.classList.add('hide'); document.body.style.overflow = ''; };
    document.addEventListener('click', e => { const b = e.target.closest('[data-acct]'); if (b) { b.dataset.acct === 'open' ? openAcct() : closeAcct(); } else if (e.target === acctm || e.target.closest('#acct-mem')) closeAcct(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !acctm.classList.contains('hide')) closeAcct(); });
    $('pwform').addEventListener('submit', async ev => {
      ev.preventDefault(); const u = auth.currentUser, old = $('pwold').value, nw = $('pwnew').value;
      if (!u) return; if (!old) return pe('Indique ton mot de passe actuel.'); if (nw.length < 6) return pe('Nouveau mot de passe : 6 caractères minimum.'); if (nw === old) return pe('Le nouveau mot de passe est identique à l’actuel.');
      $('pwsubmit').disabled = true; pe('');
      try { await u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email, old)); await u.updatePassword(nw); storeCred(u.email, nw, curName); $('pwold').value = ''; $('pwnew').value = ''; pk('Mot de passe modifié. Utilise le nouveau la prochaine fois que tu te connectes.'); }
      catch (e) { pe(e && (e.code === 'auth/invalid-credential' || e.code === 'auth/wrong-password') ? 'Mot de passe actuel incorrect.' : fb(e)); }
      $('pwsubmit').disabled = false;
    });
    $('pwforgot').addEventListener('click', async () => { if (!me) return; try { await auth.sendPasswordResetEmail(me.email); pk('Lien envoyé à ' + me.email + ' : ouvre-le pour choisir un nouveau mot de passe.'); } catch (e) { pe(fb(e)); } });
    const summary = S => { const keys = Object.keys(S.r || {}); const steps = keys.reduce((s, k) => s + (S.r[k].n || 0), 0), good = keys.reduce((s, k) => s + (S.r[k].c || 0), 0); return { done: keys.length, steps, good }; };
    async function sync() { if (!ref) return; const S = A.S, m = summary(S); try { await ref.update({ 'cdm.lastSeen': ts(), 'cdm.done': m.done, 'cdm.steps': m.steps, 'cdm.good': m.good, 'cdm.xp': S.xp || 0, 'cdm.progress': S.r }); } catch (e) { console.warn('sync', e && e.code); } }
    window.__cdmSave = () => { clearTimeout(syncT); syncT = setTimeout(sync, 1500); };
    window.addEventListener('pagehide', () => { if (ref) sync(); });
    document.addEventListener('click', e => { if (e.target.closest('[data-logout]')) { closeAcct(); clearTimeout(syncT); sync().finally(() => auth.signOut()); } });

    const fmtT = t => t && t.toDate ? t.toDate().toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '–';
    let mf = 'all';
    async function members() {
      const box = document.getElementById('main');
      if (!isAdmin(me)) { box.innerHTML = '<div class="empty">Page réservée au propriétaire de l’application.</div>'; return; }
      box.innerHTML = '<div class="empty">Chargement des membres…</div>';
      const tnote = track === 'ok' ? '<div class="note ok">Suivi actif : ta visite d’aujourd’hui a bien été enregistrée, celles des autres membres le sont de la même façon.</div>' : track === 'wait' ? '' : `<div class="note warn">Ta visite n’a pas pu être enregistrée (${esc(track)}) : les règles Firestore refusent le champ « cdm ». Le suivi CDM ne fonctionnera pas tant que ce n’est pas corrigé.</div>`;
      try {
        await auth.currentUser.getIdToken(true);
        const snap = await fs.collection('users').get();
        const rows = snap.docs.map(d => d.data()).map(r => ({ ...r, cd: r.cdm || null })).sort((a, b) => ((b.cd && b.cd.lastSeen && b.cd.lastSeen.toMillis()) || 0) - ((a.cd && a.cd.lastSeen && a.cd.lastSeen.toMillis()) || 0));
        const opened = rows.filter(r => r.cd && r.cd.visits), week = Date.now() - 7 * 864e5, active = opened.filter(r => r.cd.lastSeen && r.cd.lastSeen.toMillis && r.cd.lastSeen.toMillis() > week).length;
        const shown = rows.filter(r => mf === 'all' || (mf === 'yes' ? (r.cd && r.cd.visits) : !(r.cd && r.cd.visits)));
        box.innerHTML = `<div class="bar"><h2>Membres</h2><button class="btn ghost" id="mref">Actualiser</button></div>${tnote}
          <div class="kpis"><div class="kpi"><b>${rows.length}</b><span>comptes (CDM + Droit)</span></div><div class="kpi"><b>${opened.length}</b><span>ont ouvert l’app CDM</span></div><div class="kpi"><b>${rows.length - opened.length}</b><span>ne l’ont pas encore ouverte</span></div><div class="kpi"><b>${active}</b><span>actifs sur CDM (7 jours)</span></div></div>
          <div class="chips" style="margin-bottom:12px">${[['all', 'Tous'], ['yes', 'Ont ouvert CDM'], ['no', 'Pas encore']].map(([k, l]) => `<button class="chip" data-mf="${k}" aria-pressed="${mf === k}">${l}</button>`).join('')}</div>
          <div class="scroll"><table class="mtable stack"><thead><tr><th>Nom</th><th>CDM ouvert</th><th>Première visite</th><th>Dernière visite</th><th class="n">Visites</th><th class="n">Exercices</th><th class="n">Étapes justes</th><th class="n">XP</th></tr></thead><tbody>
          ${shown.map(r => { const c = r.cd || {}; return `<tr><td><b>${esc(r.name || '')}</b><br><small style="color:var(--mute)">${esc(r.email || '')}</small></td><td>${c.visits ? '<span class="pill y">Oui</span>' : '<span class="pill no">Non</span>'}</td><td>${esc(fmtT(c.firstSeen))}</td><td>${esc(fmtT(c.lastSeen))}</td><td class="n">${+c.visits || 0}</td><td class="n">${+c.done || 0}</td><td class="n">${c.steps ? Math.round((+c.good || 0) / c.steps * 100) + ' %' : '–'}</td><td class="n">${+c.xp || 0}</td></tr>`; }).join('') || '<tr><td colspan="8">Aucun membre.</td></tr>'}</tbody></table></div>`;
        document.getElementById('mref').onclick = members;
      } catch (e) {
        await auth.currentUser.reload().catch(() => { });
        if (e && e.code === 'permission-denied' && !auth.currentUser.emailVerified) {
          box.innerHTML = `${tnote}<div class="empty"><h3>Confirme ton e-mail pour ouvrir cette page</h3><p>Un lien de vérification a été envoyé à ${esc(me.email)}. Ouvre-le, puis recharge cette page.</p><button class="btn" id="mresend">Renvoyer le lien</button></div>`;
          $('mresend').onclick = async () => { try { await auth.currentUser.sendEmailVerification(); $('mresend').textContent = 'Lien envoyé'; } catch (er) { $('mresend').textContent = 'Réessaie plus tard'; } };
        } else box.innerHTML = `${tnote}<div class="empty">Impossible de charger les membres (${esc(e && e.code || 'erreur')}). Recharge la page.</div><p style="text-align:center"><button class="btn ghost" id="mref">Réessayer</button></p>`;
        const r = $('mref'); if (r) r.onclick = members;
      }
    }
    document.addEventListener('click', e => { const b = e.target.closest('[data-mf]'); if (b) { mf = b.dataset.mf; members(); } });

    auth.onAuthStateChanged(async u => {
      me = u;
      if (!u) { ref = null; track = 'wait'; window.__cdmFoot = ''; A.removeTab('membres'); const b = $('acct'); if (b) b.remove(); closeAcct(); const r = remembered(); if (r) $('gemail').value = r; showGate(); setMode(r ? 'login' : 'signup'); A.render(); return; }
      setC('cdm_email', u.email, 400);
      if (A.S.uid && A.S.uid !== u.uid) { A.S.r = {}; A.S.xp = 0; A.S.streak = 0; A.S.best = 0; A.S.q = null; }
      A.S.uid = u.uid; A.save();
      ref = fs.collection('users').doc(u.uid); let name = pendingName || u.displayName || u.email.split('@')[0];
      try {
        const snap = await ref.get();
        if (!snap.exists) await ref.set({ name, email: u.email, createdAt: ts(), lastSeen: ts(), visits: 0, answered: 0, correct: 0, progress: {}, cdm: { firstSeen: ts(), lastSeen: ts(), visits: 1 } });
        else { const d = snap.data(); name = d.name || name; const up = { 'cdm.lastSeen': ts(), 'cdm.visits': inc(1) }; if (!d.cdm || !d.cdm.firstSeen) up['cdm.firstSeen'] = ts(); await ref.update(up);
          const cp = d.cdm && d.cdm.progress; if (cp) A.S.r = Object.assign({}, cp, A.S.r); if (d.cdm && d.cdm.xp) A.S.xp = Math.max(A.S.xp || 0, +d.cdm.xp || 0); A.save(); }
        track = 'ok';
      } catch (e) { track = (e && e.code) || 'erreur'; console.warn('profil', e && e.code); }
      pendingName = ''; curName = name; setAcct();
      window.__cdmFoot = `Connecté : <b>${esc(name)}</b> (${esc(u.email)}) · progression synchronisée · <button data-logout class="btn ghost" style="min-height:34px;padding:4px 12px">Se déconnecter</button>`;
      if (isAdmin(u)) A.addTab('membres', 'Membres', members); else A.removeTab('membres');
      hideGate(); A.render();
    });
  }
})();
