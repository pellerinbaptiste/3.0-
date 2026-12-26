{
const $ = i => document.getElementById(i);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const M = Object.fromEntries(MATIERES.map(m => [m.id, m]));
const day = (n = 0) => { const d = new Date(); d.setDate(d.getDate() + n); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); };
const asDate = s => { const [y, m, d] = s.split('-'); return new Date(y, m - 1, d); };
const inDays = s => Math.round((asDate(s) - asDate(day())) / 864e5);
const when = s => { const n = inDays(s); return n === 0 ? "Aujourd'hui" : n === 1 ? 'Demain' : n > 0 ? 'J-' + n : 'Passé'; };
const long = s => asDate(s).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pl = (n, s) => n + ' ' + s + (n > 1 ? 's' : '');

/* ---------- Données : base privée sur Claude, sinon stockage du navigateur ---------- */
let D = {}, ver = 0, ready = false, remote = null;
const KEY = 'revisions-lso', wait = new Map(), chain = new Map();
const local = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); return true; } catch { return false; } };
function put(id, o) { // o = null supprime
  if (o) D[id] = o; else delete D[id];
  ver++;
  if (!remote) { if (!local()) state("Ton navigateur bloque l'enregistrement : les ajouts seront perdus en fermant la page."); draw(); return; }
  const mark = {}; wait.set(id, { o, mark });
  const ref = remote.db.doc(remote.path + '/' + id);
  const p = (chain.get(id) || Promise.resolve()).then(() => o ? ref.set(o) : ref.delete())
    .then(() => { if (wait.get(id)?.mark === mark) wait.delete(id); })
    .catch(() => state("Un enregistrement a échoué. Vérifie ta connexion, puis recommence la dernière action."));
  chain.set(id, p); draw();
}
function state(t) { $('etat').textContent = t; $('etat').hidden = !t; }
function opened() { ready = true; lock(); state(""); view() === "reviser" && !S ? begin() : draw(); }
const lock = () => document.querySelectorAll('form button,#note,#bulkgo,#go,#mcartes,#mqcm,[data-post],#chaps [data-ch]').forEach(b => b.disabled = !ready);
async function boot() {
  const slow = setTimeout(() => state('La connexion est lente. Tes données arrivent, les ajouts sont en pause.'), 10000);
  try {
    if (window.claude?.use) {
      const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
      const id = db && user && await user.id();
      if (id) {
        remote = { db, path: 'data/users/' + id };
        db.collection(remote.path).onSnapshot(s => {
          if (!ready && s.metadata?.fromCache) return;
          clearTimeout(slow);
          const n = {}; s.docs.forEach(d => n[d.id] = d.data());
          wait.forEach((w, k) => { if (w.o) n[k] = w.o; else delete n[k]; });
          D = n; ver++; ready ? draw() : opened();
        }, () => { clearTimeout(slow); state('Impossible de lire tes données. Recharge la page.'); });
        return;
      }
    }
    try { D = JSON.parse(localStorage.getItem(KEY)) || {}; ver++; } catch {}
    clearTimeout(slow); opened();
    if (window.claude) state("Données gardées dans ce navigateur uniquement.");
  } catch { clearTimeout(slow); state('Impossible de lire tes données. Recharge la page.'); }
}
let last = {};
function toast(t, undo) { $('tmsg').textContent = t; $('undo').hidden = !undo; last.undo = undo; $('toast').hidden = false; clearTimeout(last.t); last.t = setTimeout(() => $('toast').hidden = true, 6000); }
$('undo').onclick = () => { last.undo?.(); $('toast').hidden = true; };
function remove(id, t) { const o = D[id]; put(id, null); toast(t, () => put(id, o)); }

/* ---------- Lecture ---------- */
const rows = k => Object.entries(D).filter(([, o]) => o.k === k).map(([id, o]) => ({ id, ...o }));
const BASE = MATIERES.flatMap(x => x.chapitres.flatMap(c => c.cartes.map(k => ({ ...k, m: x.id, ci: c.id, ch: c.titre }))));
let memo = { ver: -1 };
function index() { // recalculé seulement quand les données changent
  if (memo.ver === ver) return memo;
  const all = [...rows('carte').map(c => ({ ...c, mine: true })), ...BASE].filter(c => M[c.m]);
  const by = Object.fromEntries(MATIERES.map(m => [m.id, []])), due = {};
  for (const c of all) by[c.m].push(c);
  for (const m in by) { // cartes déjà vues à revoir, puis au plus NEW nouvelles par jour et par matière
    let left = NEW - by[m].filter(c => D['p_' + c.id]?.n === day()).length;
    due[m] = by[m].filter(c => { const p = D['p_' + c.id]; return p ? p.due <= day() : left-- > 0; });
  }
  return memo = { ver, all, by, due, id: new Map(all.map(c => [c.id, c])) };
}
const NEW = 10;
const cards = m => m ? index().by[m] : index().all;
const dues = m => m ? index().due[m] : Object.values(index().due).flat();
const prog = id => D['p_' + id] || { lvl: 0, due: '' };
function qcm(m, ch) {
  const ok = c => !ch || c.ci === ch, own = MATIERES.filter(x => !m || x.id === m).flatMap(x => x.chapitres.filter(c => !ch || c.id === ch).flatMap(c => c.qcm.map(q => ({ m: x.id, src: q }))));
  // les cartes ne deviennent des questions que s'il n'y a pas de QCM rédigé, ou si l'élève les a créées
  const made = mix(cards(m).filter(c => ok(c) && (c.mine || !M[c.m].chapitres.some(x => x.qcm.length)))).slice(0, 20).map(c => {
    const o = [...new Set(cards(c.m).map(x => x.r))].filter(r => r !== c.r);
    return o.length < 3 ? null : { m: c.m, q: c.q, bon: c.r, choix: mix([c.r, ...mix(o).slice(0, 3)]) };
  }).filter(Boolean);
  return mix([...mix(own).slice(0, 20), ...made]).slice(0, 20).map(({ m, src: q, ...k }) => q ? { m, q: q.q, bon: q.choix[q.bonne], choix: mix(q.choix), expl: q.expl } : { m, ...k });
}

/* ---------- Post-it ---------- */
const posts = () => [...POSTITS.filter(p => !D[p.id]), ...rows('post').filter(p => !p.off)].sort((a, b) => (a.t || 0) - (b.t || 0));
const typing = new Map(); // textes en cours de frappe, pas encore enregistrés
function savePost(id) { const w = typing.get(id); if (!w) return; clearTimeout(w.t); typing.delete(id); const p = posts().find(x => x.id === id); if (p) put(id, { k: 'post', m: p.m || '', txt: w.txt, t: p.t || 0 }); }
const savePosts = () => [...typing.keys()].forEach(savePost);
function drawPosts(box, m) {
  const l = ready ? posts().filter(p => !m || p.m === m) : [], key = l.map(p => p.id).join();
  if (box.dataset.key !== key) {
    box.dataset.key = key;
    box.innerHTML = l.map(p => `<div class="post" data-id="${esc(p.id)}"><textarea rows="3" aria-label="Post-it" placeholder="Écris ton pense-bête"></textarea><div class="row"><select aria-label="Matière du post-it"><option value="">Général</option>${opts}</select><button class="mini" data-off>Retirer</button></div></div>`).join('');
  }
  l.forEach((p, i) => {
    const t = box.children[i].querySelector('textarea'), s = box.children[i].querySelector('select');
    if (t !== document.activeElement) t.value = typing.get(p.id)?.txt ?? p.txt;
    s.value = p.m || '';
  });
}
document.querySelectorAll('.posts').forEach(box => {
  const id = e => e.target.closest('.post').dataset.id;
  box.oninput = e => { if (e.target.tagName !== 'TEXTAREA') return; const k = id(e); clearTimeout(typing.get(k)?.t); typing.set(k, { txt: e.target.value, t: setTimeout(savePost, 800, k) }); };
  box.addEventListener('focusout', e => { if (e.target.tagName === 'TEXTAREA') savePost(id(e)); });
  box.onchange = e => { if (e.target.tagName !== 'SELECT') return; const k = id(e); savePost(k); const p = posts().find(x => x.id === k); put(k, { k: 'post', m: e.target.value, txt: p.txt, t: p.t || 0 }); };
  box.onclick = e => {
    if (!('off' in e.target.dataset)) return;
    const k = id(e); savePost(k); const old = D[k] || null;
    put(k, POSTITS.some(p => p.id === k) ? { k: 'post', off: true } : null); toast('Post-it retiré.', () => put(k, old));
  };
});
document.querySelectorAll('[data-post]').forEach(b => b.onclick = () => {
  const k = 'post_' + uid(); put(k, { k: 'post', m: cur || '', txt: '', t: Date.now() });
  document.querySelector(`${cur ? '#mposts' : '#posts'} [data-id="${k}"] textarea`)?.focus();
});

/* ---------- Bibliothèque de l'accueil : textures dessinées ici, livre que l'on tire ---------- */
function texture(w, h, paint) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  let s = 7; const rnd = n => (s = (s * 16807) % 2147483647) % n;
  paint((col, a, b, l = 1, t = 1) => { x.fillStyle = col; x.fillRect(a, b, l, t); }, rnd);
  return `url(${c.toDataURL()})`;
}
const cesure = s => esc(s).replace(/(acro|icro|ompta|cono|colo)(?=.{4})/g, '$1&shy;');
const BOIS = ['#a9834e', '#b48d56', '#9c7745', '#a47e4a'];
const planches = (px, r, w, y, h) => { for (let j = y; j < y + h; j++) for (let i = 0; i < w; i++) px(BOIS[r(4)], i, j); };
const mur = texture(96, 46, (px, r) => { // une rangée de livres, puis la planche qui la porte
  const dos = ['#6b2a26', '#7a4226', '#3a5232', '#2d4460', '#523659', '#7d6632', '#4a3524', '#2f5553'];
  px('#1a1007', 0, 0, 96, 40); planches(px, r, 96, 40, 6); px('#c49b62', 0, 40, 96, 1); px('#6d5230', 0, 45, 96, 1);
  for (const x of [15, 47, 79]) px('#6d5230', x, 41, 1, 4);
  for (let i = 0; i < 96;) {
    const w = Math.min(4 + r(5), 96 - i), h = 26 + r(10), y = 40 - h, c = dos[r(dos.length)];
    if (w > 2 && r(12)) {
      px(c, i, y, w - 1, h); px('#fff2', i, y, 1, h); px('#0005', i + w - 2, y, 1, h); px('#0004', i, y, w - 1, 1);
      px('#b8963f', i, y + 4, w - 1, 1); if (r(2)) px('#b8963f', i, y + 6, w - 1, 1); px('#b8963f', i, 36, w - 1, 1);
      for (let n = 0; n < 5; n++) px('#0002', i + r(w - 1), y + 8 + r(h - 12), 1, 2);
    }
    i += w;
  }
});
const bois = texture(16, 16, (px, r) => { planches(px, r, 16, 0, 16); for (const y of [3, 7, 11, 15]) px('#6d5230', 0, y, 16, 1); for (const [a, b] of [[4, 0], [12, 4], [7, 8], [14, 12]]) px('#6d5230', a, b, 1, 3); });
$('biblio').style.setProperty('--mur', mur); $('biblio').style.setProperty('--pl', bois);
let ouverture = false;
$('shelf').onclick = async e => {
  const a = e.target.closest('a');
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey || matchMedia('(prefers-reduced-motion:reduce)').matches || !a.animate) return;
  e.preventDefault(); if (ouverture) return; ouverture = true;
  const box = a.parentNode, livre = a.nextElementSibling, deja = getComputedStyle(livre).visibility === 'visible' && e.detail && matchMedia('(hover:hover)').matches;
  box.classList.add('sorti'); // le livre sort et s'ouvre, puis sa page remplit l'écran
  await new Promise(f => setTimeout(f, deja ? 260 : 640));
  const r = livre.getBoundingClientRect(), o = $('ouvre');
  Object.assign(o.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); o.hidden = false;
  await o.animate([{ transform: 'none', opacity: .2 }, { opacity: 1, offset: .3 }, { transform: `translate(${-r.left}px,${-r.top}px) scale(${innerWidth / r.width},${innerHeight / r.height})`, opacity: 1 }], { duration: 340, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {});
  location.hash = a.hash; route(false); box.classList.remove('sorti');
  await o.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }).finished.catch(() => {});
  o.hidden = true; o.getAnimations().forEach(x => x.cancel()); ouverture = false;
};

/* ---------- Navigation ---------- */
let cur = null, tab = 'fiches', edit = null;
const view = () => { const h = location.hash.slice(1); return M[h] ? 'matiere' : ['reviser', 'planning'].includes(h) ? h : 'accueil'; };
function route(first) {
  const v = view(), h = location.hash.slice(1);
  if (cur !== (M[h] ? h : null)) { flushNote(); savePosts(); if (!first) stopEdit(); }
  cur = M[h] ? h : null;
  for (const s of ['accueil', 'matiere', 'reviser', 'planning']) $(s).hidden = s !== v;
  document.querySelectorAll('nav a').forEach(a => a.hash === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (v === 'reviser' && !S) begin(); else draw();
  if (first !== true) scrollTo(0, 0);
}

/* ---------- Affichage ---------- */
function planRow(e) {
  return `<li style="--c:${M[e.m]?.c || '#777'}"><input type="checkbox" data-ok="${esc(e.id)}" aria-label="Marquer comme fait" ${e.ok ? 'checked' : ''}><span class="dot"></span><div class="${e.ok ? 'done' : ''}">${esc(e.t)} : ${esc(M[e.m]?.nom)}<small>${esc(long(e.d))}${e.x ? ', ' + esc(e.x) : ''}</small></div><span class="j">${when(e.d)}</span><button class="mini" data-del="${esc(e.id)}">Supprimer</button></li>`;
}
function draw() {
  const v = view(), plan = rows('plan').sort((a, b) => a.d < b.d ? -1 : 1), next = plan.filter(e => e.d >= day());
  if (v === 'accueil') {
    const n = dues().length; drawPosts($('posts'));
    if (!ouverture) $('shelf').innerHTML = MATIERES.map(m => { const d = ready ? dues(m.id).length : 0, n = m.chapitres.length; return `<div class="case" style="--c:${m.c}"><a class="livre" href="#${m.id}" aria-label="${esc(m.nom)}${n ? `, ${d} à revoir` : ', à remplir'}"><b${m.nom.length > 24 ? ' class="long"' : ''}>${esc(m.nom)}</b><i>${d || ''}</i></a><div class="ouvert" aria-hidden="true"><span>${cesure(m.nom)}</span><span>${n ? pl(n, 'chapitre') + '\n\n' + d + ' à revoir' : 'À remplir'}</span></div></div>`; }).join('');
    $('next').innerHTML = next.filter(e => !e.ok).slice(0, 4).map(e => `<li style="--c:${M[e.m]?.c}"><span class="dot"></span><div>${esc(e.t)} : ${esc(M[e.m]?.nom)}<small>${esc(long(e.d))}</small></div><span class="j">${when(e.d)}</span></li>`).join('') || '<li><div>Aucune date pour le moment. <a href="#planning">Ajoute tes partiels</a> pour voir le compte à rebours.</div></li>';
    $('due').textContent = n ? pl(n, 'carte') + ' à revoir, toutes matières confondues.' : cards().length ? 'Tout est à jour pour aujourd\'hui.' : 'Pas encore de cartes. Ouvre un livre pour en créer.';
    $('go').hidden = !n;
  }
  if (v === 'matiere') {
    const m = M[cur], cs = cards(cur), nq = m.chapitres.reduce((n, c) => n + c.qcm.length, 0), ex = next.find(e => e.m === cur && !e.ok && e.t !== 'Révision');
    $('band').style.setProperty('--c', m.c); $('mnom').textContent = m.nom;
    $('minfo').textContent = [pl(m.chapitres.length, 'chapitre'), pl(cs.length, 'carte'), nq && nq + ' questions de QCM', dues(cur).length + ' à revoir', ex && ex.t + ' ' + long(ex.d) + ' (' + when(ex.d) + ')'].filter(Boolean).join(' · ');
    drawPosts($('mposts'), cur);
    $('tabs').innerHTML = [['fiches', 'Fiches'], ['cartes', 'Cartes'], ['notes', 'Notes']].map(([i, t]) => `<button data-tab="${i}" aria-pressed="${i === tab}">${t}</button>`).join('');
    for (const t of ['fiches', 'cartes', 'notes']) $('t-' + t).hidden = t !== tab;
    if ($('chaps').dataset.m !== cur) { $('chaps').dataset.m = cur; $('chaps').innerHTML = m.chapitres.map(c => `<details><summary>${esc(c.titre)}</summary><div class="fiche">${c.fiche}${c.cartes.length || c.qcm.length ? `<div class="row">${c.qcm.length ? `<button data-ch="${c.id}" data-mode="qcm">QCM du chapitre</button>` : ''}${c.cartes.length ? `<button class="alt" data-ch="${c.id}" data-mode="all">Cartes du chapitre</button>` : ''}</div>` : ''}</div></details>`).join('') || '<p>Aucune fiche pour l\'instant. Elles apparaîtront ici, chapitre par chapitre, une fois tes cours ajoutés.</p>'; }
    $('pagesbox').hidden = !m.pages.length;
    $('pages').innerHTML = m.pages.map(([t, u]) => `<li><div><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></div></li>`).join('');
    if (tab !== 'cartes') $('cards').innerHTML = ''; else {
    const f = norm($('find').value), l = cs.filter(c => norm(c.q + ' ' + c.r).includes(f));
    $('cards').innerHTML = l.map(c => `<li><div>${esc(c.q)}<small>${esc(c.r)}</small></div>${c.mine ? `<span><button class="mini" data-edit="${esc(c.id)}">Modifier</button><button class="mini" data-delc="${esc(c.id)}">Supprimer</button></span>` : ''}</li>`).join('') || `<li><div>${cs.length ? 'Aucune carte ne correspond.' : 'Aucune carte dans cette matière.'}</div></li>`;
    }
    if (document.activeElement !== $('note') && !noteT) $('note').value = D['note_' + cur]?.txt || '';
  }
  if (v === 'planning') {
    $('plan').innerHTML = next.map(planRow).join('') || '<li><div>Rien de prévu. Commence par la date de ton premier partiel.</div></li>';
    const o = plan.filter(e => e.d < day()).reverse(); $('olds').hidden = !o.length; $('old').innerHTML = o.map(planRow).join('');
  }
  if (v === 'reviser') show();
}

/* ---------- Session de révision ---------- */
let S = null; // { mode, list, i, open, pick, good }
function begin() {
  if (!ready) return;
  const m = $('rm').value, ch = $('rch').value, mode = $('rmode').value, src = mode === 'due' ? dues(m) : cards(m);
  S = { mode, i: 0, good: 0, open: false, pick: null, list: mode === 'qcm' ? qcm(m, ch) : mix(src.filter(c => !ch || c.ci === ch)).map(c => c.id) };
  draw();
}
function show() {
  const C = $('card'), a = $('acts');
  if (!S) { C.innerHTML = ''; a.innerHTML = ''; return; }
  const n = S.list.length;
  C.style.setProperty('--c', M[$('rm').value]?.c || 'var(--act)');
  if (S.i >= n) {
    $('prog').textContent = '';
    const has = cards($('rm').value).filter(c => !$('rch').value || c.ci === $('rch').value).length;
    C.innerHTML = `<p class="q">${n ? S.mode === 'qcm' ? `Score : ${S.good} sur ${n}` : 'Session terminée' : S.mode === 'qcm' ? 'Pas encore assez de cartes pour un QCM' : has ? "Tout est à jour pour aujourd'hui" : 'Aucune carte ici pour le moment'}</p>` +
      (n ? '' : `<p>${S.mode === 'qcm' ? 'Il faut au moins 4 cartes avec des réponses différentes dans une même matière.' : has ? 'Tu peux quand même revoir toutes les cartes.' : 'Ouvre un livre depuis l\'accueil, puis l\'onglet Cartes.'}</p>`);
    a.innerHTML = n ? '<button data-a="again">Recommencer</button>' : has && S.mode === 'due' ? '<button data-a="all">Revoir toutes les cartes</button>' : ''; return;
  }
  $('prog').textContent = `${S.mode === 'qcm' ? 'Question' : 'Carte'} ${S.i + 1} sur ${n}`;
  if (S.mode === 'qcm') {
    const q = S.list[S.i], p = S.pick !== null; C.style.setProperty('--c', M[q.m].c);
    C.innerHTML = `<small>${esc(M[q.m].nom)}</small><p class="q">${esc(q.q)}</p><div class="ch">${q.choix.map((c, i) => `<button data-c="${i}" ${p ? 'disabled' : ''} class="${p ? c === q.bon ? 'ok' : i === S.pick ? 'ko' : '' : ''}">${esc(c)}</button>`).join('')}</div>${p ? `<p role="status"><b>${q.choix[S.pick] === q.bon ? 'Bonne réponse.' : 'Raté. La bonne réponse est encadrée en vert.'}</b> ${esc(q.expl)}</p>` : ''}`;
    a.innerHTML = p ? '<button data-a="next">Suivante</button>' : ''; return;
  }
  const c = index().id.get(S.list[S.i]);
  if (!c) { S.list.splice(S.i, 1); return show(); }
  C.style.setProperty('--c', M[c.m].c);
  C.innerHTML = `<small>${esc(M[c.m].nom)}${c.ch ? ', ' + esc(c.ch) : ''}</small><p class="q">${esc(c.q)}</p>${S.open ? `<p class="r">${esc(c.r)}</p>` : ''}`;
  a.innerHTML = S.open ? '<button class="alt" data-a="0">À revoir</button><button class="alt" data-a="1">Difficile</button><button data-a="2">Facile</button>' : '<button data-a="flip">Voir la réponse</button>';
}
const GAP = [0, 1, 3, 7, 14, 30, 60];
function act(a) {
  if (!S) return;
  if (a === 'again') return begin();
  if (a === 'all') { $('rmode').value = 'all'; return begin(); }
  if (a === 'flip') { S.open = true; show(); $('acts').lastElementChild.focus(); return; }
  if (a === 'next') { S.i++; S.pick = null; return show(); }
  const id = S.list[S.i], p = prog(id), g = +a;
  const lvl = g === 0 ? 0 : g === 1 ? 1 : p.due <= day() ? Math.min(6, p.lvl + 1) : p.lvl;
  if (g === 0) S.list.push(id);
  S.i++; S.open = false;
  // une carte facile revue en avance garde sa date
  put('p_' + id, { k: 'p', lvl, n: p.n || (p.due ? '' : day()), due: g === 2 && p.due > day() ? p.due : day(GAP[lvl]) });
  $('acts').querySelector('button')?.focus();
}

/* ---------- Actions ---------- */
function chapters() { const l = (M[$('rm').value]?.chapitres || []).filter(c => c.cartes.length || c.qcm.length); $('rch').innerHTML = '<option value="">Tous les chapitres</option>' + l.map(c => `<option value="${esc(c.id)}">${esc(c.titre)}</option>`).join(''); $('rch').disabled = !l.length; }
function start(m, mode, ch = '') { $('rm').value = m; chapters(); $('rch').value = ch; $('rmode').value = mode; S = null; if (view() === 'reviser') begin(); else location.hash = 'reviser'; }
$('go').onclick = () => start('', 'due');
$('mcartes').onclick = () => start(cur, dues(cur).length ? 'due' : 'all');
$('mqcm').onclick = () => start(cur, 'qcm');
$('rm').onchange = () => { chapters(); begin(); }; $('rch').onchange = $('rmode').onchange = begin;
$('chaps').onclick = e => { const b = e.target.closest('[data-ch]'); if (b) start(cur, b.dataset.mode, b.dataset.ch); };
$('acts').onclick = e => { const b = e.target.closest('[data-a]'); if (b) act(b.dataset.a); };
$('card').onclick = e => { const b = e.target.closest('[data-c]'); if (!b || S.pick !== null) return; S.pick = +b.dataset.c; const q = S.list[S.i]; if (q.choix[S.pick] === q.bon) S.good++; show(); $('acts').firstElementChild.focus(); };
$('tabs').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) { tab = b.dataset.tab; draw(); $('tabs').querySelector('[aria-pressed=true]').focus(); } };
function stopEdit() { edit = null; $('fcarte').reset(); $('ftitre').textContent = 'Ajouter une carte'; $('cancel').hidden = true; }
$('cancel').onclick = stopEdit;
$('fcarte').onsubmit = e => {
  e.preventDefault(); const q = $('cq').value.trim(), r = $('cr').value.trim(); if (!q || !r || !ready) return;
  const id = edit || uid(), b = $('bulk').value; put(id, { k: 'carte', m: cur, q, r }); stopEdit(); $('bulk').value = b; toast('Carte enregistrée.'); $('cq').focus();
};
$('bulkgo').onclick = () => {
  const bad = []; let n = 0;
  $('bulk').value.split('\n').filter(l => l.trim()).forEach(l => {
    const s = l.includes('\t') ? '\t' : ';', i = l.indexOf(s), q = l.slice(0, i).trim(), r = l.slice(i + 1).trim();
    if (i < 1 || !q || !r) bad.push(l); else { put(uid(), { k: 'carte', m: cur, q, r }); n++; }
  });
  $('bulk').value = bad.join('\n'); toast(pl(n, 'carte') + (n > 1 ? ' ajoutées.' : ' ajoutée.') + (bad.length ? ' Les lignes restantes n\'ont pas de point-virgule.' : ''));
};
$('find').oninput = draw;
$('cards').onclick = e => {
  const d = e.target.dataset;
  if (d.delc) { if (edit === d.delc) stopEdit(); remove(d.delc, 'Carte supprimée.'); }
  if (d.edit) { edit = d.edit; $('cq').value = D[edit].q; $('cr').value = D[edit].r; $('ftitre').textContent = 'Modifier la carte'; $('cancel').hidden = false; $('cq').focus(); }
};
let noteT = 0;
function flushNote() { if (!noteT) return; clearTimeout(noteT); noteT = 0; put('note_' + cur, { k: 'note', txt: $('note').value }); $('nstat').textContent = 'Notes enregistrées.'; }
$('note').oninput = () => { clearTimeout(noteT); $('nstat').textContent = 'Enregistrement…'; noteT = setTimeout(flushNote, 800); };
$('note').onblur = flushNote; addEventListener('pagehide', () => { flushNote(); savePosts(); });
$('fplan').onsubmit = e => { e.preventDefault(); if (!ready) return; put(uid(), { k: 'plan', t: $('pt').value, m: $('pm').value, d: $('pd').value, x: $('px').value.trim(), ok: false }); $('px').value = ''; toast('Échéance ajoutée.'); };
$('planning').addEventListener('click', e => { const d = e.target.dataset; if (d.del) remove(d.del, 'Échéance supprimée.'); });
$('planning').addEventListener('change', e => { const id = e.target.dataset.ok; if (id && D[id]) put(id, { ...D[id], ok: e.target.checked }); });
addEventListener('keydown', e => {
  if (view() !== 'reviser' || !S || S.i >= S.list.length || S.mode === 'qcm' || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || e.ctrlKey || e.metaKey) return;
  if (S.open && '123'.includes(e.key)) act(String(e.key - 1));
});

const opts = MATIERES.map(m => `<option value="${m.id}">${esc(m.nom)}</option>`).join('');
$('rm').innerHTML = '<option value="">Toutes les matières</option>' + opts; $('pm').innerHTML = opts; chapters();

/* ---------- Démarrage, en gardant la saisie si la page est mise à jour ---------- */
const F = ['cq', 'cr', 'bulk', 'pt', 'pm', 'pd', 'px', 'rm', 'rch', 'rmode'];
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ f: Object.fromEntries(F.map(i => [i, $(i).value])), S, tab, edit }));
function run(d) {
  if (d?.f) { for (const i of F) if (d.f[i] != null) { $(i).value = d.f[i]; if (i === 'rm') chapters(); } S = d.S; tab = d.tab || tab; edit = d.edit; if (edit) { $('ftitre').textContent = 'Modifier la carte'; $('cancel').hidden = false; } }
  lock(); route(true); addEventListener('hashchange', () => route(false));
  boot();
}
hot?.ready ? hot.ready(run) : run(hot?.data);
}
