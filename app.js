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
const lock = () => document.querySelectorAll('form button,#note,#bulkgo,#go,#mcartes,#mqcm,[data-post],#lcorps [data-ch],#fajout button').forEach(b => b.disabled = !ready);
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

/* ---------- Tuiles de l'accueil ---------- */
const calme = matchMedia('(prefers-reduced-motion:reduce)'), nuit = matchMedia('(prefers-color-scheme:dark)');
const allume = (a, e) => { if (e) { const r = a.getBoundingClientRect(); a.style.setProperty('--x', e.clientX - r.left + 'px'); a.style.setProperty('--y', e.clientY - r.top + 'px'); } };
$('shelf').addEventListener('pointerover', e => { const a = e.target.closest('a'); if (!a || a.contains(e.relatedTarget)) return; allume(a, e); a.classList.add('on'); });
$('shelf').addEventListener('pointerout', e => { const a = e.target.closest('a'); if (!a || a.contains(e.relatedTarget)) return; allume(a, e); a.classList.remove('on'); });
$('shelf').addEventListener('focusin', e => { const a = e.target.closest('a'); if (a?.matches(':focus-visible')) a.classList.add('on'); });
$('shelf').addEventListener('focusout', e => e.target.closest('a')?.classList.remove('on'));

/* Les dessins ne tournent que s'ils sont visibles, à 30 images par seconde au plus. */
const dessins = new Map(); let trame = 0, dernier = 0;
const rvb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), melange = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), css = a => `rgb(${a.map(Math.round)})`;
const vus = new IntersectionObserver(l => { for (const e of l) { const d = dessins.get(e.target); if (d) d.vu = e.isIntersecting; } lancer(); });
function dessiner(cv, m, plein) { // plein : toujours sur fond de couleur
  const d = dessins.get(cv); if (d) { d.m = m; lancer(); return; }
  dessins.set(cv, { m, plein, k: 0, h: plein ? 1 : 0, vu: false, t: m.nom.length * 1.7 }); vus.observe(cv);
}
function lancer() { if (!trame && !document.hidden && [...dessins.values()].some(d => d.vu)) { dernier = performance.now() - 33; trame = requestAnimationFrame(peindre); } }
function peindre(now) {
  trame = 0; const dt = Math.min(.05, (now - dernier) / 1000); if (now - dernier < 28) { trame = requestAnimationFrame(peindre); return; } dernier = now; let encore = false;
  for (const [cv, d] of dessins) {
    if (!cv.isConnected) { vus.unobserve(cv); dessins.delete(cv); continue; } if (!d.vu) continue;
    const w = Math.round(cv.clientWidth * Math.min(devicePixelRatio, 2)), h = Math.round(w * 530 / 600); if (!w) continue; if (cv.width !== w) { cv.width = w; cv.height = h; }
    const sur = d.plein || cv.closest('a')?.classList.contains('on'); if (calme.matches) { d.k = 1; d.h = +!!sur; } else { d.k = Math.min(1, d.k + dt / 1.1); d.h += ((sur ? 1 : 0) - d.h) * (1 - Math.exp(-dt * 9)); d.t += dt * (sur && !d.plein ? 1.7 : 1); encore = true; }
    const c = rvb(d.m.c), b = [255, 255, 255], n = nuit.matches, fond = n ? [24, 26, 32] : b, fort = n ? melange(c, b, .38) : c;
    const x = cv.getContext('2d'); x.setTransform(w / 600, 0, 0, w / 600, 0, 0); x.clearRect(0, 0, 600, 530);
    MOTIFS[d.m.id]?.(x, { a: css(melange(fort, b, d.h)), b: css(melange(melange(fond, fort, n ? .42 : .3), melange(c, b, .34), d.h)), f: css(melange(fond, c, d.h)) }, d.t, 1 - Math.pow(1 - d.k, 3));
  }
  if (encore) trame = requestAnimationFrame(peindre);
}
document.addEventListener('visibilitychange', lancer); nuit.addEventListener('change', lancer);
function anime(change) { // passage fluide d'une page à l'autre, quand le navigateur le permet
  if (!document.startViewTransition || document.hidden || matchMedia('(prefers-reduced-motion:reduce)').matches) return change();
  const panneau = id => id && document.querySelector(`#shelf [data-m="${id}"]`), avant = cur;
  let p = view() === 'matiere' && !$('accueil').hidden ? panneau(part(0)) : null;
  if (p) p.style.viewTransitionName = 'matiere';
  document.documentElement.style.setProperty('--vt', MATIERES.find(m => m.id === (p?.dataset.m || avant))?.c || 'transparent');
  const t = document.startViewTransition(() => {
    if (p) p.style.viewTransitionName = '';
    change(); p = null;
    if (avant && view() === 'accueil') { p = panneau(avant); p?.scrollIntoView({ block: 'nearest', behavior: 'instant' }); if (p) p.style.viewTransitionName = 'matiere'; }
  });
  t.ready.catch(() => {}); t.updateCallbackDone.catch(() => {});
  t.finished.catch(() => {}).then(() => { if (p) p.style.viewTransitionName = ''; });
}

/* ---------- Navigation ---------- */
let cur = null, tab = 'cours', cvue = 'fiches', edit = null;
const part = i => decodeURIComponent(location.hash.slice(1)).split('/')[i];
const chapitre = () => M[part(0)]?.chapitres.find(c => c.id === part(1));
const view = () => { const h = part(0); return M[h] ? chapitre() ? 'lecteur' : 'matiere' : ['reviser', 'planning'].includes(h) ? h : 'accueil'; };
function route(first) {
  const lu0 = lu;
  const v = view(), h = part(0);
  if (cur !== (M[h] ? h : null)) { flushNote(); savePosts(); if (!first) stopEdit(); }
  if (cur !== (M[h] ? h : null)) quitteJeu();
  cur = M[h] ? h : null;
  for (const s of ['accueil', 'matiere', 'lecteur', 'reviser', 'planning']) $(s).hidden = s !== v;
  document.querySelectorAll('header a').forEach(a => a.hash === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (v === 'reviser' && !S) begin(); else draw();
  if (first !== true) { if (v === 'lecteur' && lu0 === cur + '/' + part(1) && scrollY > 200) $('lgrille').scrollIntoView({ block: 'start', behavior: 'instant' }); else scrollTo(0, 0); }
}

/* ---------- Affichage ---------- */
function planRow(e) {
  return `<li style="--c:${M[e.m]?.c || '#777'}"><input type="checkbox" data-ok="${esc(e.id)}" aria-label="Marquer comme fait" ${e.ok ? 'checked' : ''}><span class="dot"></span><div class="${e.ok ? 'done' : ''}">${esc(e.t)} : ${esc(M[e.m]?.nom)}<small>${esc(long(e.d))}${e.x ? ', ' + esc(e.x) : ''}</small></div><span class="j">${when(e.d)}</span><button class="mini" data-del="${esc(e.id)}">Supprimer</button></li>`;
}
function draw() {
  const v = view(), plan = rows('plan').sort((a, b) => a.d < b.d ? -1 : 1), next = plan.filter(e => e.d >= day());
  if (v === 'accueil') {
    const n = dues().length; drawPosts($('posts'));
    if (!$('shelf').children.length) { // tuiles larges : 4 rangées pleines sur ordinateur, 8 sur téléphone
      $('shelf').innerHTML = MATIERES.map((m, i) => `<a href="#${m.id}" data-m="${m.id}" class="${[0, 5, 6, 11].includes(i) ? 'l' : ''}" style="--c:${m.c};--i:${i}"><canvas aria-hidden="true"></canvas><b>${esc(m.nom)}</b><span></span></a>`).join('');
      for (const a of $('shelf').children) dessiner(a.firstChild, M[a.dataset.m]);
    }
    for (const a of $('shelf').children) { const m = M[a.dataset.m], d = ready ? dues(m.id).length : 0, c = fiches(m).length, na = annales(m).length, t = !c && na ? pl(na, 'annale') : c ? `${d ? `<span class="n">${d} à revoir</span>` : ''}<span><i>${pl(c, 'chapitre')}, </i>${pl(cards(m.id).length, 'carte')}</span>` : 'Pas encore de cours'; if (a.dataset.t !== t) { a.dataset.t = t; a.lastChild.innerHTML = t; } }
    const j0 = inDays(EXAMENS.debut), j1 = inDays(EXAMENS.fin); $('compte').hidden = j1 < 0;
    $('jours').textContent = Math.max(0, j0 > 0 ? j0 : j1); $('rebours').innerHTML = (j0 > 0 ? `jour${j0 > 1 ? 's' : ''} avant la période de partiels` : 'jours avant la fin des partiels') + `<br>du ${long(EXAMENS.debut).replace(/ \S+$/, '')} au ${long(EXAMENS.fin)}`;
    if ($('frise').childElementCount !== Math.min(42, j1 + 1)) $('frise').innerHTML = Array.from({ length: Math.max(0, Math.min(42, j1 + 1)) }, (_, i) => { const w = new Date(); w.setDate(w.getDate() + i); return `<i style="--i:${i}" class="${w.getDay() === 0 ? 'w' : i >= j0 ? 'x' : ''}"></i>`; }).join('');
    $('next').innerHTML = next.filter(e => !e.ok).slice(0, 4).map(e => `<li style="--c:${M[e.m]?.c}"><span class="dot"></span><div>${esc(e.t)} : ${esc(M[e.m]?.nom)}<small>${esc(long(e.d))}</small></div><span class="j">${when(e.d)}</span></li>`).join('') || `<li><div>Période d'examens : du ${long(EXAMENS.debut)} au ${long(EXAMENS.fin)}, d'après le calendrier de Dauphine. <a href="#planning">Ajoute tes dates exactes</a>.</div></li>`;
    $('due').textContent = n ? pl(n, 'carte') + ' à revoir, toutes matières confondues.' : cards().length ? 'Tout est à jour pour aujourd\'hui.' : 'Pas encore de cartes. Ouvre une matière pour en créer.';
    $('go').hidden = !n;
  }
  if (v === 'matiere') {
    const m = M[cur], cs = cards(cur), nq = m.chapitres.reduce((n, c) => n + c.qcm.length, 0), ex = next.find(e => e.m === cur && !e.ok && e.t !== 'Révision');
    if ($('band').dataset.m !== m.id) { $('band').dataset.m = m.id; $('band').style.setProperty('--c', m.c); } dessiner($('motif'), m, true); $('mnom').textContent = m.nom;
    $('minfo').textContent = [pl(fiches(m).length, 'chapitre'), pl(cs.length, 'carte'), nq && nq + ' questions de QCM', dues(cur).length + ' à revoir', ex && ex.t + ' ' + long(ex.d) + ' (' + when(ex.d) + ')'].filter(Boolean).join(' · ');
    drawPosts($('mposts'), cur);
    $('tabs').innerHTML = PARTIES.map(([i, t]) => `<button data-tab="${i}" aria-pressed="${i === tab}">${t}</button>`).join('');
    for (const [t] of PARTIES) $('t-' + t).hidden = t !== tab;
    dessineParties(m);
    if (tab !== 'exos' || !$('dcartes').open) $('cards').innerHTML = ''; else {
    const f = norm($('find').value), l = cs.filter(c => norm(c.q + ' ' + c.r).includes(f));
    $('cards').innerHTML = l.map(c => `<li><div>${esc(c.q)}<small>${esc(c.r)}</small></div>${c.mine ? `<span><button class="mini" data-edit="${esc(c.id)}">Modifier</button><button class="mini" data-delc="${esc(c.id)}">Supprimer</button></span>` : ''}</li>`).join('') || `<li><div>${cs.length ? 'Aucune carte ne correspond.' : 'Aucune carte dans cette matière.'}</div></li>`;
    }
    if (document.activeElement !== $('note') && !noteT) $('note').value = D['note_' + cur]?.txt || '';
  }
  if (v === 'lecteur') lire();
  if (v === 'planning') {
    $('plan').innerHTML = next.map(planRow).join('') || '<li><div>Rien de prévu. Commence par la date de ton premier partiel.</div></li>';
    const o = plan.filter(e => e.d < day()).reverse(); $('olds').hidden = !o.length; $('old').innerHTML = o.map(planRow).join('');
  }
  if (v === 'reviser') show();
}

/* ---------- Les quatre parties d'une matière ---------- */
const PARTIES = [['cours', 'Cours'], ['exos', 'Exercices'], ['annales', 'Annales'], ['ajouter', 'Ajouter']];
const LIENS = typeof FICHIERS === 'undefined' ? {} : FICHIERS;
const estExo = (m, c) => (EXERCICES[m.id] || []).includes(c.id);
const fiches = m => m.chapitres.filter(c => !c.corrige && !estExo(m, c));
const annales = m => [...(LIENS[m.id] || []).filter(f => f[0] === 'annale'), ...m.chapitres.filter(c => c.corrige && !(LIENS[m.id] || []).some(f => f[4] === '#' + c.id)).map(c => ['annale', c.titre.replace(/^Corrigé du /, ''), /CC/.test(c.titre) ? 'CC' : 'Partiel', null, '#' + c.id])];
const lien = i => i.startsWith('#') ? `#${cur}/${i.slice(1)}` : 'https://drive.google.com/file/d/' + encodeURIComponent(i) + '/view';
const ext = u => u.startsWith('#') ? '' : ' target="_blank" rel="noopener"';
const ajouts = c => rows('fichier').filter(f => f.m === cur && (!c || f.c === c)).sort((a, b) => b.t - a.t);
const adresse = f => f.b ? '/_blob/' + encodeURIComponent(f.b) : /^https:\/\//.test(f.u || '') ? f.u : '';
const ligne = (t, u, d, x = '') => `<li><div>${u ? `<a href="${esc(u)}"${ext(u)}>${esc(t)}</a>` : esc(t)}${d ? `<small>${d}</small>` : ''}</div>${x}</li>`;
const lignesAjout = c => ajouts(c).map(f => ligne(f.nom, adresse(f), 'Ajouté le ' + new Date(f.t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }))).join('');
const TYPES = { pdf: 'PDF sur ton Drive', docx: 'Word sur ton Drive', xlsx: 'Excel sur ton Drive' };
const appris = (m, c) => (D['s_' + m + '_' + c]?.ok || []);
const titres = new Map(); // titres des sections, lus une seule fois par chapitre
function sections(m, c) {
  const k = m + '/' + c.id; if (titres.has(k)) return titres.get(k);
  const l = [...c.fiche.matchAll(/<h3[^>]*>(.*?)<\/h3>/gs)].length; titres.set(k, l); return l;
}
function dessineParties(m) {
  if (tab === 'cours') {
    const F = fiches(m), L = (LIENS[m.id] || []).filter(f => f[0] === 'cours'), P = m.pages.filter(p => !PAGE_EXO.test(p[0]));
    $('flcours').innerHTML = lignesAjout('cours') + P.map(([t, u]) => ligne(t, u, 'Page Claude')).join('') + L.map(f => ligne(f[1], lien(f[2]), TYPES[f[3]] || '')).join('') || `<li><div>Aucun fichier de cours ici. <button class="mini" data-va="ajouter">Ajouter un fichier</button></div></li>`;
    $('chaps').innerHTML = F.map((c, i) => { const n = Math.max(1, sections(m.id, c)), o = Math.min(n, appris(m.id, c.id).length), [, a, b] = c.titre.match(/^((?:Chapitre|Thème|Dossier|Cours|Méthode) [\d]+(?: bis)?) : (.*)$/) || [, '', c.titre];
      return `<a class="chap hue${i % 6}" href="#${m.id}/${encodeURIComponent(c.id)}"><span class="num">${i + 1}</span><span class="ct">${a ? `<small>${esc(a)}</small>` : ''}<b>${esc(b[0].toUpperCase() + b.slice(1))}</b><small>${pl(n, 'section')}${c.cartes.length ? ', ' + pl(c.cartes.length, 'carte') : ''}</small></span><span class="jauge" role="img" aria-label="${o} sur ${n} apprises"><i style="width:${o / n * 100}%"></i></span></a>`; }).join('') || `<div class="pan"><h2>Pas encore de cours ici</h2><p>Ajoute tes PDF ou tes photos de notes. Claude en fera des fiches comme dans les autres matières.</p><button data-va="ajouter">Ajouter mon cours</button></div>`;
    $('cgrille').dataset.vue = cvue; $('cvue').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.cv === cvue));
  }
  if (tab === 'exos') {
    const L = (LIENS[m.id] || []).filter(f => f[0] === 'exo'), P = m.pages.filter(p => PAGE_EXO.test(p[0]));
    $('flexos').innerHTML = lignesAjout('exo') + m.chapitres.filter(c => estExo(m, c)).map(c => ligne(c.titre, '#' + m.id + '/' + c.id, 'Corrigé, à lire ici')).join('') + P.map(([t, u]) => ligne(t, u, 'Page Claude')).join('') + L.map(f => ligne(f[1], lien(f[2]), TYPES[f[3]] || '')).join('') || `<li><div>Aucun exercice pour l'instant. <button class="mini" data-va="ajouter">Ajouter un fichier</button></div></li>`;
    $('ateliers').innerHTML = listeAteliers(m).map((a, i) => { const r = D['j_' + m.id + '_' + a.id]?.best; return `<button class="atelier hue${i % 6}" data-at="${a.id}"${ready ? '' : ' disabled'}><small>${NOMS[a.t]}</small><b>${esc(a.titre)}</b><span>${esc(a.desc)}</span>${r != null ? `<em>Record : ${r} %</em>` : ''}</button>`; }).join('') || '<p>Rien à travailler pour le moment. Ajoute un cours ou crée tes premières cartes juste en dessous.</p>';
  }
  if (tab === 'annales') {
    const A = annales(m), bloc = (g, t) => { const l = A.filter(f => f[2] === g); return l.length ? `<div class="pan esp"><h2>${t}</h2><ul class="ann">${l.map(([, n, , s, c]) => `<li><div><b>${esc(n)}</b>${c?.startsWith('#') ? '<small>Corrigé rédigé par Claude, non officiel</small>' : !c ? '<small>Pas de corrigé</small>' : ''}</div><span class="liens">${s ? `<a href="${lien(s)}"${ext(s)}>Sujet</a>` : ''}${c ? `<a class="cor" href="${lien(c)}"${ext(c)}>${s || c.startsWith('#') ? 'Corrigé' : 'Sujet et corrigé'}</a>` : ''}</span></li>`).join('')}</ul></div>` : ''; };
    const mien = lignesAjout('annale');
    $('annales').innerHTML = (NOTES_ANNALES[m.id] ? `<p>${NOTES_ANNALES[m.id]}</p>` : '') + bloc('CC', 'Contrôles continus') + bloc('Partiel', 'Partiels') + (mien ? `<div class="pan esp"><h2>Ajoutées par toi</h2><ul class="fich">${mien}</ul></div>` : '') || `<div class="pan"><h2>Pas encore d'annales</h2><p>Si tu en trouves, ajoute-les : Claude pourra rédiger un corrigé.</p><button data-va="ajouter">Ajouter une annale</button></div>`;
  }
  if (tab === 'ajouter') {
    $('flajout').innerHTML = ajouts().map(f => ligne(f.nom, adresse(f), `${{ cours: 'Cours', exo: 'Exercices', annale: 'Annales' }[f.c] || ''}, ${f.fait ? 'intégré au site' : 'en attente'}${f.mot ? '. ' + esc(f.mot) : ''}`, `<button class="mini" data-supf="${esc(f.id)}">Supprimer</button>`)).join('') || '<li><div>Rien pour l\'instant.</div></li>';
    $('depot').hidden = !stock; $('dsans')?.remove(); if (!stock) $('depot').insertAdjacentHTML('afterend', '<p id="dsans">L\'envoi de fichiers marche seulement quand le site est ouvert sur claude.ai. En attendant, colle un lien.</p>');
  }
}
const NOTES_ANNALES = { 'excel-vba': 'Ces sujets sont en Python, le langage des années précédentes. La logique est la même (variables, conditions, boucles), pas la syntaxe.', droit: 'Les sujets de droit privé viennent d\'un autre programme que ton cours de droit public.', gestion: 'Les exemples notés « S2 » portent sur le second semestre.' };
document.querySelector('main').addEventListener('click', e => { const v = e.target.closest('[data-va]'); if (v) { tab = v.dataset.va; draw(); $('tabs').scrollIntoView({ block: 'start' }); } });
$('cvue').onclick = e => { const b = e.target.closest('[data-cv]'); if (b) { cvue = b.dataset.cv; draw(); } };
$('dcartes').addEventListener('toggle', () => draw());

/* ---------- Exercices interactifs ---------- */
const NOMS = { qcm: 'QCM', vf: 'Contre la montre', paires: 'À relier', calcul: 'Calcul', tri: 'À classer', ordre: 'À ordonner', saisie: 'À écrire', cartes: 'Cartes' };
function listeAteliers(m) {
  const q = m.chapitres.flatMap(c => c.qcm), cs = cards(m.id), l = [];
  if (q.length || cs.length > 3) l.push({ id: 'qcm', t: 'qcm', titre: 'QCM mélangé', desc: q.length ? q.length > 20 ? `20 questions tirées parmi ${q.length}, tous chapitres confondus.` : `${pl(q.length, 'question')}, tous chapitres confondus.` : '20 questions tirées de tes cartes.' });
  (ATELIERS[m.id] || []).forEach((a, i) => l.push({ id: 'a' + i, ...a }));
  if (q.length > 5) l.push({ id: 'vf', t: 'vf', titre: 'Vrai ou faux éclair', desc: 'Une minute, un maximum de bonnes réponses.' });
  if (new Set(cs.filter(c => c.r.length <= 70 && c.q.length <= 110).map(c => c.r)).size > 9) l.push({ id: 'paires', t: 'paires', titre: 'Relie question et réponse', desc: 'Cinq cartes de la matière à remettre ensemble.' });
  if (cs.length) l.push({ id: 'cartes', t: 'cartes', titre: 'Cartes du jour', desc: 'La révision espacée : ce que tu sais revient moins souvent.' });
  return l;
}
function quitteJeu() { JEU.ferme(); $('jeu').hidden = true; $('jeu').innerHTML = ''; $('exliste').hidden = false; }
$('ateliers').onclick = e => {
  const b = e.target.closest('[data-at]'); if (!b) return; const m = M[cur], a = listeAteliers(m).find(x => x.id === b.dataset.at);
  if (a.t === 'qcm') return start(cur, 'qcm'); if (a.t === 'cartes') return start(cur, dues(cur).length ? 'due' : 'all');
  $('exliste').hidden = true; $('jeu').hidden = false;
  JEU.ouvre($('jeu'), a, { cartes: cards(cur), qcm: m.chapitres.flatMap(c => c.qcm), quitte() { quitteJeu(); $('ateliers').querySelector(`[data-at="${a.id}"]`)?.focus(); },
    fini(g, n) { if (a.t === 'vf' && n < 5) return; const k = 'j_' + m.id + '_' + a.id, p = Math.round(g / n * 100); if (p > (D[k]?.best ?? -1)) put(k, { k: 'jeu', best: p }); } });
  $('jeu').scrollIntoView({ block: 'center' });
};

/* ---------- Lecture d'un chapitre, section par section ---------- */
let lu = '', secs = [], trous = false;
const GENRES = [[/^exemple|^cas |^illustration|^application/i, 'ex', 'Exemple'], [/pi[èe]ge|attention|erreur|contresens|confondre|hors programme|à vérifier|limite/i, 'pg', 'Piège'], [/^d[ée]finition|^qu'est-ce/i, 'df', 'Définition'], [/retenir|à savoir|essentiel|idée clé|en bref|résumé|phrase type|raccourci/i, 'rt', 'À retenir'], [/^compl[ée]ment|^pour aller/i, 'cp', 'Complément'], [/^«|citation/i, 'ci', 'Citation']];
const cle = t => norm(t).replace(/[^a-z0-9]+/g, ' ').trim().slice(0, 60);
const mots = t => new Set(norm(t).match(/[a-z0-9]{4,}/g) || []);
function prepare(m, c) { // découpe la fiche à chaque grand titre et donne une couleur à chaque encadré
  const t = document.createElement('template'); t.innerHTML = c.fiche; const l = []; let s = null;
  const w = document.createTreeWalker(t.content, NodeFilter.SHOW_TEXT); while (w.nextNode()) if (!w.currentNode.parentElement?.closest('pre,code')) w.currentNode.data = w.currentNode.data.replace(/ (?=[:;?!»%])/g, '\u00a0').replace(/« /g, '«\u00a0');
  for (const n of [...t.content.childNodes]) {
    if (n.nodeName === 'H3') { s = { titre: n.textContent.trim().replace(/^\d+(\.\d+)*[.)]?\s+/, ''), d: document.createElement('div') }; l.push(s); continue; }
    if (!s) { if (!n.textContent.trim() && !n.childElementCount) continue; s = { titre: "L'essentiel", intro: true, d: document.createElement('div') }; l.push(s); }
    s.d.append(n);
  }
  if (l.length > 1 && l[0].intro && l[0].d.textContent.length < 700) { l[1].avant = l[0].d; l.shift(); }
  for (const x of l) {
    for (const b of x.d.querySelectorAll('.box,.note,.card,.trap')) {
      const e = b.querySelector('h5,.h,h4'), txt = (e || b.querySelector('b') || b).textContent.trim(), g = b.matches('.trap,.bad,.warn') ? GENRES[1] : GENRES.find(g => g[0].test(txt.slice(0, 70)));
      b.classList.add('enc'); if (g) b.classList.add(g[1]);
      if (e) { e.classList.add('et'); if (/^(EXEMPLE|COMPLÉMENT|À SAVOIR|À RETENIR|PIÈGE|DÉFINITION|ATTENTION)S?$/.test(txt)) e.textContent = txt[0] + txt.slice(1).toLowerCase(); }
    }
    x.d.querySelectorAll('table').forEach(t => { if (!t.closest('.tw')) { const w = document.createElement('div'); w.className = 'tw'; t.replaceWith(w); w.append(t); } });
    x.d.querySelectorAll('.tw').forEach(w => w.tabIndex = 0);
    x.k = cle(x.titre); x.m = mots(x.titre + ' ' + x.d.textContent); x.q = [];
  }
  // chaque question de QCM va dans la section dont elle partage le plus de mots rares
  const freq = {}; l.forEach(x => x.m.forEach(w => freq[w] = (freq[w] || 0) + 1));
  for (const q of c.qcm) { let best = 0, ou = null; const mq = mots(q.q + ' ' + q.choix[q.bonne] + ' ' + (q.expl || '')); for (const x of l) { let n = 0; mq.forEach(w => { if (x.m.has(w)) n += 1 / freq[w]; }); if (n > best) { best = n; ou = x; } } if (ou && ou.q.length < 3) ou.q.push(q); }
  return l;
}
function lire() {
  const m = M[cur], c = chapitre(), k = cur + '/' + c.id;
  if (lu !== k) { lu = k; secs = prepare(m, c); $('lcorps').dataset.k = ''; }
  const tout = part(2) === 'tout' || secs.length === 1, i = Math.min(secs.length - 1, Math.max(0, (+part(2) || 1) - 1)), ok = appris(cur, c.id), n = secs.filter(s => ok.includes(s.k)).length;
  $('lecteur').style.setProperty('--c', m.c); $('ltitre').textContent = c.titre;
  $('lretour').href = '#' + cur; $('lretour').textContent = 'Retour à ' + m.nom;
  $('ljauge').style.width = n / secs.length * 100 + '%'; $('lprog').textContent = `${n} sur ${secs.length} ${secs.length > 1 ? 'sections apprises' : 'section apprise'}`;
  $('lgrille').classList.toggle('seul', secs.length === 1);
  $('lplan').innerHTML = `<select id="lsaut" aria-label="Aller à la section">${secs.map((s, j) => `<option value="${j + 1}" ${!tout && j === i ? 'selected' : ''}>${j + 1}. ${esc(s.titre)}${ok.includes(s.k) ? ' ✓' : ''}</option>`).join('')}<option value="tout" ${tout ? 'selected' : ''}>Tout le chapitre</option></select><ol>${secs.map((s, j) => `<li><a class="hue${j % 6}" href="#${k}/${j + 1}" ${!tout && j === i ? 'aria-current="true"' : ''}><span class="num">${ok.includes(s.k) ? '✓' : j + 1}</span>${esc(s.titre)}</a></li>`).join('')}</ol><a class="tt" href="#${k}/tout" ${tout ? 'aria-current="true"' : ''}>Tout le chapitre</a>`;
  const kk = k + (tout ? '/tout' : '/' + i);
  if ($('lcorps').dataset.k !== kk) {
    $('lcorps').dataset.k = kk; $('lcorps').innerHTML = `<div class="outils"><button class="alt" id="btrous" aria-pressed="${trous}"></button></div>`;
    (tout ? secs : [secs[i]]).forEach(s => {
      const j = secs.indexOf(s), a = document.createElement('section'); a.className = 'sect hue' + j % 6;
      a.innerHTML = `<header class="st"><span class="num">${j + 1}</span><h2 tabindex="-1">${esc(s.titre)}</h2></header><div class="fiche"></div>${s.q.length ? `<div class="verif"><h3>Vérifie que c'est compris</h3>${s.q.map((q, x) => `<div class="vq" data-s="${j}" data-q="${x}"><p>${esc(q.q)}</p><div class="ch">${mix(q.choix.map((_, y) => y)).map(y => `<button data-r="${y}">${esc(q.choix[y])}</button>`).join('')}</div><div role="status"></div></div>`).join('')}</div>` : ''}`;
      const f = a.querySelector('.fiche'); if (s.avant) { const p = s.avant.cloneNode(true); p.className = 'chapeau'; f.append(p); } f.append(...s.d.cloneNode(true).childNodes);
      $('lcorps').append(a);
    });
    const p = document.createElement('div'); p.className = 'row pied'; p.id = 'lpied'; $('lcorps').append(p);
  }
  $('btrous').textContent = trous ? 'Montrer les mots clés' : 'Cacher les mots clés'; $('btrous').setAttribute('aria-pressed', trous); $('lcorps').classList.toggle('trous', trous);
  const su = secs[i], fait = su && ok.includes(su.k), fin = i === secs.length - 1;
  $('lpied').innerHTML = (tout ? '' : `${i ? `<a class="btn alt" href="#${k}/${i}">Précédente</a>` : ''}<button data-su="${i}">${fait ? fin ? 'Revoir le début' : 'Section suivante' : fin ? "J'ai appris cette section" : "J'ai appris, section suivante"}</button>${fait ? `<button class="mini" data-oubli="${i}">Marquer à réapprendre</button>` : ''}`) + (tout || fin ? `${c.qcm.length ? `<button class="alt" data-ch="${esc(c.id)}" data-mode="qcm">QCM du chapitre</button>` : ''}${c.cartes.length ? `<button class="alt" data-ch="${esc(c.id)}" data-mode="all">Cartes du chapitre</button>` : ''}` : '');
}
const va = h => location.hash = h;
$('lplan').addEventListener('change', e => { if (e.target.id === 'lsaut') va(`${lu}/${e.target.value}`); });
$('lcorps').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) { const w = trous && e.target.closest('.fiche b,.fiche strong'); if (w) w.classList.toggle('vu'); return; }
  const c = chapitre(), id = 's_' + cur + '_' + c.id, d = b.dataset, ok = appris(cur, c.id);
  if (b.id === 'btrous') { trous = !trous; $('lcorps').querySelectorAll('.vu').forEach(x => x.classList.remove('vu')); draw(); }
  else if (d.ch) start(cur, d.mode, d.ch);
  else if (d.oubli) put(id, { k: 'sec', ok: ok.filter(x => x !== secs[d.oubli].k) });
  else if (d.su) { const i = +d.su, s = secs[i], deja = ok.includes(s.k); if (!deja && ready) put(id, { k: 'sec', ok: [...ok, s.k] }); if (i < secs.length - 1) va(`${lu}/${i + 2}`); else if (deja) va(`${lu}/1`); else toast('Chapitre parcouru jusqu\'au bout.'); }
  else if (d.r) { const v = b.closest('.vq'), q = secs[v.dataset.s].q[v.dataset.q], juste = +d.r === q.bonne; v.querySelectorAll('[data-r]').forEach(x => { x.disabled = true; if (+x.dataset.r === q.bonne) x.classList.add('ok'); else if (x === b) x.classList.add('ko'); }); v.querySelector('[role=status]').innerHTML = `<p class="${juste ? 'juste' : 'faux'}"><b>${juste ? 'Juste.' : 'Raté.'}</b> ${esc(q.expl)}</p>`; }
});

/* ---------- Ajout de fichiers ---------- */
let stock = null; // espace de fichiers de claude.ai, absent en local
window.claude?.use?.('assets').then(a => { stock = a; draw(); }).catch(() => {});
const depose = () => { const n = $('afile').files.length; $('dtitre').textContent = n ? [...$('afile').files].map(f => f.name).join(', ') : 'Choisir des fichiers'; };
$('afile').onchange = depose;
$('depot').ondragover = e => { e.preventDefault(); $('depot').classList.add('sur'); }; $('depot').ondragleave = () => $('depot').classList.remove('sur');
$('depot').ondrop = e => { e.preventDefault(); $('depot').classList.remove('sur'); if (e.dataTransfer.files.length) { $('afile').files = e.dataTransfer.files; depose(); } };
$('fajout').onsubmit = async e => {
  e.preventDefault(); if (!ready) return; const m = cur, c = $('acat').value, mot = $('amot').value.trim(), u = $('alien').value.trim(), F = stock ? [...$('afile').files] : [], dit = t => $('astat').textContent = t, rates = [];
  if (!F.length && !u) return dit('Choisis un fichier ou colle un lien.');
  if (u && !/^https:\/\//.test(u)) return dit('Le lien doit commencer par https://.');
  $('abtn').disabled = true; let n = 0;
  if (u) { put('f_' + uid(), { k: 'fichier', m, c, nom: u.replace(/^https:\/\/(www\.)?/, '').slice(0, 60), u, mot, t: Date.now() }); n++; }
  for (const f of F) {
    dit(`Envoi de ${f.name}…`);
    if (f.size > 32 * 1048576) { rates.push(`${f.name} dépasse 32 Mo.`); continue; }
    try { const a = await stock.upload(f); put('f_' + uid(), { k: 'fichier', m, c, nom: f.name, b: a.id, type: a.contentType || f.type, mot, t: Date.now() }); n++; }
    catch (x) { rates.push(`${f.name} : ${x?.message || 'envoi impossible.'}`); }
  }
  $('abtn').disabled = false; $('afile').value = ''; $('alien').value = ''; if (!rates.length) $('amot').value = ''; depose();
  dit([n ? pl(n, 'fichier') + (n > 1 ? ' ajoutés.' : ' ajouté.') : '', ...rates].filter(Boolean).join(' '));
};
$('flajout').onclick = e => { // le fichier stocké est effacé seulement quand le bouton Annuler a disparu
  const id = e.target.dataset.supf; if (!id) return; const f = D[id]; let garde = false; put(id, null);
  toast('Fichier supprimé.', () => { garde = true; put(id, f); });
  if (f.b) setTimeout(() => { if (!garde && !D[id]) stock?.delete(f.b).catch(() => {}); }, 6500);
};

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
  const n = S.list.length, k = [S.mode, S.i, S.open].join();
  C.classList.remove('neuf'); if (C.dataset.k !== k) { C.dataset.k = k; void C.offsetWidth; C.classList.add('neuf'); }
  C.style.setProperty('--c', M[$('rm').value]?.c || 'var(--act)');
  if (S.i >= n) {
    $('prog').textContent = '';
    const has = cards($('rm').value).filter(c => !$('rch').value || c.ci === $('rch').value).length;
    C.innerHTML = `<p class="q">${n ? S.mode === 'qcm' ? `Score : ${S.good} sur ${n}` : 'Session terminée' : S.mode === 'qcm' ? 'Pas encore assez de cartes pour un QCM' : has ? "Tout est à jour pour aujourd'hui" : 'Aucune carte ici pour le moment'}</p>` +
      (n ? '' : `<p>${S.mode === 'qcm' ? 'Il faut au moins 4 cartes avec des réponses différentes dans une même matière.' : has ? 'Tu peux quand même revoir toutes les cartes.' : 'Ouvre une matière depuis l\'accueil, puis l\'onglet Exercices.'}</p>`);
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
$('acts').onclick = e => { const b = e.target.closest('[data-a]'); if (b) act(b.dataset.a); };
$('card').onclick = e => { const b = e.target.closest('[data-c]'); if (!b || S.pick !== null) return; S.pick = +b.dataset.c; const q = S.list[S.i]; if (q.choix[S.pick] === q.bon) S.good++; show(); $('acts').firstElementChild.focus(); };
$('tabs').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) { flushNote(); quitteJeu(); tab = b.dataset.tab; draw(); $('tabs').querySelector('[aria-pressed=true]').focus(); } };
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
const F = ['cq', 'cr', 'bulk', 'amot', 'alien', 'acat', 'pt', 'pm', 'pd', 'px', 'rm', 'rch', 'rmode'];
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ f: Object.fromEntries(F.map(i => [i, $(i).value])), S, tab, cvue, edit }));
function run(d) {
  if (d?.f) { for (const i of F) if (d.f[i] != null) { $(i).value = d.f[i]; if (i === 'rm') chapters(); } S = d.S; tab = PARTIES.some(p => p[0] === d.tab) ? d.tab : tab; cvue = d.cvue || cvue; edit = d.edit; if (edit) { $('ftitre').textContent = 'Modifier la carte'; $('cancel').hidden = false; } }
  lock(); route(true); addEventListener('hashchange', () => anime(() => route(false)));
  boot();
}
hot?.ready ? hot.ready(run) : run(hot?.data);
}
