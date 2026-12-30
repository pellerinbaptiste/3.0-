// Lecteur des vidéos : le son est un MP3, l'image est dessinée en direct par scene.js. Un seul son pour tout le site, qui continue quand on change de page.
const VIDEO = (() => {
  const T = window.VIDEOS || {}, h = SCENE.h, ic = SCENE.ic, mn = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  let api = { nom: () => '', titre: () => '', vus: () => [], vu() {}, reprise: () => null, retient() {}, qcm: () => null }; // rempli par app.js
  const G = new Map(); // « matière/id » -> vidéo
  for (const m in T) for (const c in T[m]) T[m][c].v.forEach((v, i) => { v.l = v.l.map(([q, x, t0, d, f]) => { let t = t0; const M = x.split(' '), E = d ? d.split(' ').map(Number) : []; return { q, m: M, t: [t0 / 100, ...E.map(e => (t += e) / 100)], f: f / 100 }; }); Object.assign(v, { mat: m, c: T[m][c].c, chap: c, rg: i }); G.set(m + '/' + v.i, v); });
  // quelle vidéo pour quelle section, quand ce n'est pas la même position (0 : aucune)
  const TABLE = { 'droit/d9': [5, 5, 6, 2, 4], 'gestion/g1': [1, 2, 3, 4, 5, 5, 1, 6, 0], 'gestion/g2': [1, 2, 3, 4, 5, 0, 0], 'gestion/g5': [1, 2, 3, 4, 5, 5, 6, 7, 7, 7, 7], 'gestion/g8': [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 7, 8, 7], 'macroeconomie/d4': [1, 2, 2, 3, 3, 4, 4, 4, 4], 'macroeconomie/d5': [1, 2, 3, 3, 3, 3], 'macroeconomie/d6': [1, 1, 2, 3, 4, 4] };
  const liste = (m, c) => T[m]?.[c]?.v || [], video = (m, id) => G.get(m + '/' + id), duree = l => l.reduce((n, v) => n + v.d, 0), min = (m, c) => Math.max(1, Math.round(duree(liste(m, c)) / 60));
  const section = (m, c, i) => { const t = TABLE[m + '/' + c]; return video(m, c + '-' + (t ? t[i] : i + 1)); };
  const url = v => `videos/a/${v.mat}-${v.i}.mp3`, page = v => v.chap === 'veille' ? `#${v.mat}/veille` : `#${v.mat}/${v.chap}/v/${v.rg + 1}`, chap = v => { const t = api.titre(v.mat, v.chap); return t.match(/^((?:Chapitre|Dossier) \d+)/)?.[1] || t.split(' : ')[0]; };

  /* ---------- Le son ---------- */
  const A = new Audio(); A.preload = 'none'; let v0 = null, attente = 0, blobs = '', erreur = '', suite = true, file = null, sauve = 0, vit = 1, st = true;
  try { const p = JSON.parse(localStorage.getItem('lecteur') || '{}'); vit = p.vit || 1; suite = p.suite !== false; st = p.st !== false; } catch {}
  const garde = () => { try { localStorage.setItem('lecteur', JSON.stringify({ vit, suite, st })); } catch {} };
  const temps = () => attente || A.currentTime || 0, joue = () => !A.paused && !A.ended;
  function charge(v, t = 0) { if (v0 === v) return; if (blobs) { URL.revokeObjectURL(blobs); blobs = ''; } v0 = v; erreur = ''; A.src = url(v); A.playbackRate = A.defaultPlaybackRate = vit; attente = t > 1 && t < v.d - 5 ? t : 0; if ('mediaSession' in navigator) try { navigator.mediaSession.metadata = new MediaMetadata({ title: v.n, artist: chap(v), album: 'Révisions, ' + api.nom(v.mat) }); } catch {} }
  function lance() { erreur = ''; const p = A.play(); p?.catch(e => { if (e.name !== 'AbortError') { erreur = A.error ? 'Le son n\'a pas pu être chargé. Vérifie ta connexion, puis appuie de nouveau.' : 'La lecture est bloquée. Appuie encore une fois sur le bouton de lecture.'; peint(); } }); }
  async function vers(t) { // si le serveur ne permet pas de sauter dans le son, on le charge en entier
    if (!v0) return; t = Math.max(0, Math.min(v0.d - .3, t));
    if (!A.readyState) { attente = t; peint(true); return; }
    A.currentTime = t; if (Math.abs(A.currentTime - t) > 1 && !blobs) { const r = joue(), v = v0; attente = t; try { const b = await (await fetch(url(v))).blob(); if (v !== v0) return; blobs = URL.createObjectURL(b); A.src = blobs; A.playbackRate = vit; if (r) lance(); } catch { attente = 0; } }
    peint(true);
  }
  A.addEventListener('loadedmetadata', () => { A.playbackRate = vit; if (attente) { const t = attente; A.currentTime = t; if (Math.abs(A.currentTime - t) > 1 && !blobs) vers(t); else attente = 0; } });
  A.addEventListener('seeked', () => { attente = 0; peint(true); });
  for (const e of ['play', 'pause', 'waiting', 'playing', 'timeupdate']) A.addEventListener(e, () => { peint(); if (joue()) boucle(); });
  A.addEventListener('pause', () => v0 && !A.ended && note(true));
  A.addEventListener('error', () => { if (v0 && A.src) { erreur = 'Le son n\'a pas pu être chargé. Vérifie ta connexion, puis appuie de nouveau.'; peint(); } });
  A.addEventListener('ended', () => { api.vu(v0.mat, v0.i); note(true, true); const n = suivante(); if (suite && n) va(n, 0, true); else peint(true); });
  const suivante = () => { const l = file || liste(v0.mat, v0.chap); return l[l.indexOf(v0) + 1]; }, avant = () => { const l = file || liste(v0.mat, v0.chap); return l[l.indexOf(v0) - 1]; };
  function note(force, fin) { if (!v0 || (!force && Date.now() - sauve < 20000)) return; sauve = Date.now(); const n = fin ? suivante() : v0; api.retient(n ? { m: n.mat, i: n.i, t: fin ? 0 : Math.round(temps()) } : null); }
  function va(v, t = 0, jouer) { const d = v0; charge(v, t); if (jouer) lance(); if (E && E.v === d && d !== v && E.z.isConnected && !E.z.closest('[hidden]') && v.chap === E.m[1] && v.mat === E.m[0]) dessine(v); peint(true); }
  const vitesse = x => { vit = x; A.playbackRate = A.defaultPlaybackRate = x; garde(); peint(); };
  if ('mediaSession' in navigator) for (const [a, f] of [['play', () => lance()], ['pause', () => A.pause()], ['seekbackward', () => vers(temps() - 10)], ['seekforward', () => vers(temps() + 10)], ['previoustrack', () => { const p = avant(); p && temps() < 4 ? va(p, 0, true) : vers(0); }], ['nexttrack', () => { const n = suivante(); n && va(n, 0, true); }]]) try { navigator.mediaSession.setActionHandler(a, f); } catch {}

  /* ---------- L'écran, dans un chapitre ---------- */
  let E = null, rafs = 0; // E : {z, m:[matière, chapitre], v, sc}
  const I = { joue: '<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>', pause: '<path d="M8 5v14M16 5v14" stroke-width="4"/>', moins: '<path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5"/>', plus: '<path d="M20 12a8 8 0 1 1-2.6-5.9M20 4v4.5h-4.5"/>', plein: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', reduit: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>', st: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M7 14h4M14 14h3M7 10.5h2M12 10.5h5"/>', suiv: '<path d="M6 5v14l9-7z" fill="currentColor"/><path d="M18.5 5v14" stroke-width="3"/>', croix: '<path d="M6 6l12 12M18 6L6 18"/>' };
  const g = n => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;
  function montre(z, m, c, v) { // v : vidéo à présenter quand rien ne joue déjà dans ce chapitre
    const l = liste(m, c); z.hidden = !l.length; if (!l.length) { if (E?.z === z) ferme(); z.innerHTML = ''; z.dataset.k = ''; return; }
    // la vidéo affichée ne change que si on demande une autre section, jamais pendant une lecture
    const ici = v0 && v0.mat === m && v0.chap === c && (joue() || !v || v === v0), k = m + '/' + c, dem = v?.i || ''; v = E?.z === z && z.dataset.k === k && z.dataset.dem === dem ? E.v : ici ? v0 : v || l[0]; z.dataset.dem = dem;
    if (z.dataset.k !== k) {
      ferme(); z.dataset.k = k; z.innerHTML = `<div class="vgrand"><div class="vecran"><div class="vscene" aria-hidden="true"></div><button class="vjoue" data-a="joue"><i aria-hidden="true"></i><span></span></button><div class="vfin" hidden></div><p class="verr" role="alert"></p></div><div class="vbar"><button data-a="joue" class="vp"></button><button data-a="-10" aria-label="Reculer de 10 secondes">${g('moins')}</button><button data-a="+10" aria-label="Avancer de 10 secondes">${g('plus')}</button><div class="vpiste"><div class="vseg" aria-hidden="true"></div><input type="range" min="0" step="1" aria-label="Position dans la vidéo"></div><span class="vt"></span><button data-a="vit" class="vvit"></button><button data-a="st" aria-label="Sous-titres">${g('st')}</button><button data-a="plein"></button></div></div>
        <div class="vcote"><h2></h2><ol></ol><label class="vsuite"><input type="checkbox">Enchaîner les vidéos</label></div><details class="vtexte"><summary>Lire le dialogue</summary><div></div></details>`;
      E = { z, m: [m, c], v: null, sc: null }; z.querySelector('.vsuite input').checked = suite; z.querySelector('.vsuite input').onchange = e => { suite = e.target.checked; garde(); };
      z.onclick = clic; const r = z.querySelector('input[type=range]'); r.oninput = () => { if (v0 !== E.v) charge(E.v); vers(+r.value); };
      z.querySelector('.vecran').onclick = e => { if (!e.target.closest('button')) bascule(); };
      z.querySelector('.vtexte').ontoggle = () => texte();
    }
    if (E.v !== v) dessine(v); else { const vus = api.vus(m); z.querySelectorAll('.vnum').forEach((x, i) => x.textContent = vus.includes(l[i].i) ? '✓' : i + 1); } peint(true);
  }
  function ferme() { E?.sc?.fini(); if (E) { E.z.dataset.k = ''; } if (document.fullscreenElement) document.exitFullscreen?.(); document.body.classList.remove('vplein'); E = null; }
  function range() { // la page a changé : si le lecteur n'est plus visible, on sort du plein écran, qui bloque le défilement
    if (!document.body.classList.contains('vplein') || E && E.z.isConnected && !E.z.closest('[hidden]')) return;
    document.body.classList.remove('vplein'); if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  }
  function dessine(v) {
    const { z } = E; E.sc?.fini(); E.v = v; const l = liste(...E.m), vus = api.vus(v.mat); v.ch = chap(v) + (l.length > 1 ? ', ' + (v.rg + 1) + ' sur ' + l.length : ''); z.classList.toggle('seule', l.length < 2);
    E.sc = SCENE.cree(z.querySelector('.vscene'), v, { repond: r => { if (v0 === E.v && temps() < r) { vers(r + .05); if (!joue()) lance(); } } });
    z.querySelector('.vseg').innerHTML = v.s.map((s, i) => `<i style="flex:${((v.s[i + 1]?.t ?? v.d) - s.t).toFixed(1)}"><b></b></i>`).join('');
    const r = z.querySelector('input[type=range]'); r.max = Math.floor(v.d);
    z.querySelector('.vcote h2').textContent = l.length + ' vidéos, ' + min(...E.m) + ' min';
    z.querySelector('.vcote ol').innerHTML = l.map((x, i) => `<li><button data-v="${i}" ${x === v ? 'aria-current="true"' : ''}><span class="vnum">${vus.includes(x.i) ? '✓' : i + 1}</span><span>${h(x.n)}</span><small>${mn(x.d)}</small></button></li>`).join('');
    z.querySelector('.vjoue span').innerHTML = `Regarder<small>${mn(v.d)}</small>`; texte();
    const a = z.querySelector('.vcote [aria-current]'); if (a) { const o = a.closest('ol'); o.scrollLeft = a.offsetLeft - 20; o.scrollTop = a.offsetTop - o.offsetTop - 60; }
  }
  function texte() { const d = E?.z.querySelector('.vtexte'); if (!d?.open || d.dataset.v === E.v.i) return; d.dataset.v = E.v.i; d.lastElementChild.innerHTML = E.v.l.map((l, i) => `<button data-l="${i}" class="v${l.q}">${h(l.m.join(' '))}</button>`).join(''); }
  function bascule() { if (v0 !== E.v) { const r = api.reprise(); charge(E.v, r && r.m === E.v.mat && r.i === E.v.i ? r.t : 0); file = null; lance(); } else if (joue()) A.pause(); else { if (A.ended) A.currentTime = 0; lance(); } peint(true); }
  function clic(e) {
    const b = e.target.closest('button'); if (!b || b.dataset.o) return; const a = b.dataset.a;
    if (a === 'joue') bascule(); else if (a === '-10' || a === '+10') { if (v0 !== E.v) charge(E.v); vers(temps() + +a); }
    else if (a === 'revoir') { A.currentTime = 0; lance(); } else if (a === 'suite') va(suivante(), 0, true); else if (a === 'qcm') api.qcm(E.v.mat, E.v.chap)(); else if (a === 'chap') { const cs = Object.keys(T[E.v.mat]), n = liste(E.v.mat, cs[cs.indexOf(E.v.chap) + 1])[0]; file = null; va(n, 0, true); location.hash = page(n); }
    else if (a === 'vit') { const L = [1, 1.25, 1.5, 1.75, .8]; vitesse(L[(L.indexOf(vit) + 1) % L.length]); }
    else if (a === 'st') { st = !st; garde(); peint(true); } else if (a === 'plein') plein();
    else if (b.dataset.v) { file = null; const v = liste(...E.m)[b.dataset.v]; if (v === v0) bascule(); else { dessine(v); va(v, 0, true); } }
    else if (b.dataset.l) { if (v0 !== E.v) charge(E.v); vers(E.v.l[b.dataset.l].t[0] - .1); lance(); }
  }
  async function plein() { const x = E.z.querySelector('.vgrand'); if (document.body.classList.contains('vplein')) { document.body.classList.remove('vplein'); if (document.fullscreenElement) await document.exitFullscreen().catch(() => {}); } else { document.body.classList.add('vplein'); try { await x.requestFullscreen?.(); } catch {} } peint(true); }
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) { document.body.classList.remove('vplein'); peint(true); } });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && document.body.classList.contains('vplein')) { document.body.classList.remove('vplein'); peint(true); return; }
    if (!E || E.v !== v0 || E.z.closest('[hidden]') || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input:not([type=range]),textarea,select,button,a,summary,[contenteditable]')) return;
    if (e.key === ' ') { e.preventDefault(); bascule(); } else if (e.key === 'ArrowLeft' && e.target.type !== 'range') vers(temps() - 10); else if (e.key === 'ArrowRight' && e.target.type !== 'range') vers(temps() + 10); else if (e.key === 'f') plein();
  });
  const visible = () => E && E.z.isConnected && !E.z.closest('[hidden]') && !document.hidden;
  function boucle() { if (!rafs && visible() && E.v === v0) rafs = requestAnimationFrame(() => { rafs = 0; if (!visible() || E.v !== v0) return; E.sc.va(temps()); if (joue()) boucle(); }); }
  function peint(sec) {
    const j = joue(), t = temps();
    if (j) note();
    if (v0 && j && t > v0.d * .9) api.vu(v0.mat, v0.i);
    if (visible()) {
      const { z, v } = E, moi = v === v0, x = moi ? t : 0; z.classList.toggle('joue', moi && j); z.classList.toggle('entame', moi && (j || t > 0)); z.classList.toggle('sansst', !st); z.classList.toggle('charge', moi && j && A.readyState < 3);
      const aff = moi && (j || t > 0) ? x : 2.6; E.sc.plateau.classList.toggle('affiche', !(moi && (j || t > 0))); E.sc.plateau.classList.toggle('arrete', !(moi && j)); E.sc.va(aff, sec === true);
      z.querySelectorAll('.vseg b').forEach((b, i) => { const a = v.s[i].t, f = v.s[i + 1]?.t ?? v.d; b.style.transform = `scaleX(${Math.max(0, Math.min(1, (x - a) / (f - a)))})`; });
      const r = z.querySelector('input[type=range]'); if (document.activeElement !== r || !r.matches(':active')) r.value = Math.floor(x); r.setAttribute('aria-valuetext', mn(x) + ' sur ' + mn(v.d));
      z.querySelector('.vt').textContent = mn(x) + ' / ' + mn(v.d); const p = z.querySelector('.vp'), e = moi && j ? 'pause' : 'joue'; if (p.dataset.e !== e) { p.dataset.e = e; p.innerHTML = g(e); p.setAttribute('aria-label', e === 'pause' ? 'Pause' : 'Lecture'); }
      const vv = z.querySelector('.vvit'); vv.textContent = '×' + String(vit).replace('.', ','); vv.setAttribute('aria-label', 'Vitesse : ' + vv.textContent); z.querySelector('[data-a=st]').setAttribute('aria-pressed', st);
      const pl = z.querySelector('[data-a=plein]'), q = document.body.classList.contains('vplein') ? 'reduit' : 'plein'; if (pl.dataset.e !== q) { pl.dataset.e = q; pl.innerHTML = g(q); pl.setAttribute('aria-label', q === 'plein' ? 'Plein écran' : 'Quitter le plein écran'); }
      z.querySelector('.verr').textContent = moi ? erreur : '';
      const f = z.querySelector('.vfin'), fini = moi && A.ended && !erreur; if (f.hidden === fini) { f.hidden = !fini; if (fini) { const n = suivante(), cs = Object.keys(T[v.mat]), c2 = n ? null : liste(v.mat, cs[cs.indexOf(v.chap) + 1])[0]; f.innerHTML = `<b>${n ? 'Et la suite ?' : 'Chapitre terminé'}</b>${n ? `<button data-a="suite">${h(n.n)}</button>` : ''}${api.qcm(v.mat, v.chap) ? `<button data-a="qcm" class="${n ? 'alt' : ''}">Tester ce que j'ai retenu</button>` : ''}${c2 ? `<button data-a="chap" class="alt">${h(chap(c2) + ', ' + c2.n)}</button>` : ''}<button data-a="revoir" class="alt">Revoir cette vidéo</button>`; } }
      if (z.querySelector('.vtexte').open && moi) { const n = v.l.findLastIndex(l => x >= l.t[0] - .1); z.querySelectorAll('.vtexte [data-l]').forEach((b, i) => b.toggleAttribute('aria-current', i === n)); }
    }
    quai();
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { peint(true); boucle(); } });

  /* ---------- Le petit lecteur, sur les autres pages ---------- */
  let Q = null, cache = false;
  function quai() {
    const faut = v0 && !cache && (joue() || temps() > 0) && !(E && E.z.isConnected && !E.z.closest('[hidden]') && E.v === v0);
    if (!Q) { if (!faut) return; Q = document.createElement('div'); Q.id = 'quai'; Q.setAttribute('role', 'region'); Q.setAttribute('aria-label', 'Lecture en cours'); Q.innerHTML = `<button data-q="joue"></button><a><b></b><small></small></a><button data-q="suiv" aria-label="Vidéo suivante">${g('suiv')}</button><button data-q="fin" aria-label="Arrêter la lecture">${g('croix')}</button><i aria-hidden="true"></i>`; document.body.append(Q); Q.onclick = e => { const a = e.target.closest('button')?.dataset.q; if (a === 'joue') joue() ? A.pause() : lance(); if (a === 'suiv') { const n = suivante(); n && va(n, 0, true); } if (a === 'fin') { A.pause(); note(true); cache = true; quai(); } }; }
    Q.hidden = !faut; document.body.classList.toggle('avecquai', !!faut); if (!faut) return; const v = v0, x = Q.querySelector('a'); x.href = page(v); x.firstChild.textContent = v.n; x.lastChild.textContent = erreur || api.nom(v.mat) + ', ' + mn(temps()) + ' / ' + mn(v.d);
    const b = Q.firstChild, e = joue() ? 'pause' : 'joue'; if (b.dataset.e !== e) { b.dataset.e = e; b.innerHTML = g(e); b.setAttribute('aria-label', e === 'pause' ? 'Pause' : 'Lecture'); }
    Q.querySelector('[data-q=suiv]').hidden = !suivante(); Q.lastChild.style.transform = `scaleX(${temps() / v.d})`; Q.style.setProperty('--vi', v.c[2]); Q.style.setProperty('--fo', v.c[0]);
  }
  A.addEventListener('play', () => { cache = false; });

  /* ---------- La page « Vidéos » ---------- */
  function ecoute(l, t = 0) { file = l; const v = l[0]; if (v0 === v && temps() > 0) lance(); else va(v, t, true); peint(true); }
  const matieres = () => Object.keys(T).filter(m => Object.keys(T[m]).length), toutes = m => Object.keys(T[m] || {}).flatMap(c => liste(m, c));
  const dessin = v => { const x = window.DESSINS?.[v.mat]?.[v.i]?.[0]; return x ? DESSIN.dessine(x, v.c, 'xMidYMid slice') : ''; };
  function affiche(c, v) { return `<span class="vaff" style="--fo:${v.c[0]};--cl:${v.c[1]};--vi:${v.c[2]}" aria-hidden="true">${dessin(v) || ic(v.s[0].a[0])}</span>`; }
  return { liste, video, section, min, montre, range, ecoute, matieres, toutes, duree, mn, affiche, page, chap, en: () => ({ v: v0, joue: joue(), t: temps() }), pause: () => A.pause(), relie: o => { api = { ...api, ...o }; }, partout: (v, l, t) => { file = l; va(v, t, true); }, audio: A };
})();
