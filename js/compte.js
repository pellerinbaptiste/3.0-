// Compte du joueur : la progression est rangée dans son espace privé, lié à son compte Claude, et suit sur tous ses appareils.
// L'appareil garde toujours sa copie : sans réseau ou sans compte, on joue quand même.
const COMPTE = (() => {
const CLE = 'megafoire1-compte', lireM = () => { try { return {...JSON.parse(localStorage.getItem(CLE))}; } catch (e) { return {}; } };
// meta : à quel compte appartient la copie de l'appareil (uid), sa version envoyée (v), l'envoi en cours (vol), et s'il reste à envoyer (sale)
let meta = lireM(), h = null, doc = null, uid = null, moi = null, etat = 'lien', serveur, enCours = 0, minuteur = 0, echecs = 0, n = 0, litige = 0, attente = 0;
const miens = new Set(), noter = () => { try { localStorage.setItem(CLE, JSON.stringify(meta)); } catch (e) {} }, dire = e => { etat = e; if (h) h.change(); }, copie = o => JSON.parse(JSON.stringify(o));
const planifier = (d = 1200) => { clearTimeout(minuteur); if (doc && serveur !== undefined && !litige && meta.sale) minuteur = setTimeout(envoyer, d); };
function sale() { n++; if (!meta.sale) { meta.sale = 1; noter(); } planifier(); if (h && etat === 'ok') h.change(); }
async function envoyer() {
  if (enCours || litige || !meta.sale || !doc || serveur === undefined) return;
  if (serveur && serveur.v !== meta.v) return juger();
  enCours = 1; clearTimeout(minuteur); const v = Date.now().toString(36) + Math.random().toString(36).slice(2, 8), n0 = n, e = copie(h.lire()); let suite = 1200; miens.add(v); meta.vol = v; noter();
  try { await doc.set({v, t: Date.now(), e}); if (!serveur || serveur.v === meta.v || miens.has(serveur.v)) serveur = {v, e}; meta.v = v; if (n === n0) meta.sale = 0; delete meta.vol; noter(); echecs = 0; enCours = 0; dire('ok'); }
  catch (x) { enCours = 0; const c = x && x.code; if (['invalid_argument', 'quota_exceeded', 'transform_error'].includes(c)) { doc = null; dire('refus'); } else if (['revoked', 'not_granted', 'capability_disabled', 'capability_removed'].includes(c)) { doc = null; dire('hors'); } else { suite = Math.min(60000, 4000 * 2 ** echecs++); dire('hors'); } }
  if (serveur && serveur.v !== meta.v && !miens.has(serveur.v)) juger(); else planifier(suite);
}
function recu(s) {
  if (s.metadata.fromCache || s.metadata.hasPendingWrites) return; const d = s.exists ? s.data() : null;
  serveur = d && d.e && Array.isArray(d.e.deb) ? {v: d.v, e: d.e} : null;
  if (serveur && miens.has(serveur.v)) return; if (!enCours) juger();
}
// la copie de l'appareil et celle du compte : laquelle est la bonne ?
function juger() {
  if (serveur === undefined || !doc) return; if (!h.libre()) { attente = 1; return; } attente = 0;
  if (meta.uid && meta.uid !== uid) { h.ranger(meta.uid); meta = {uid, v: serveur ? serveur.v : null, sale: serveur ? 0 : 1}; noter(); h.adopter(serveur && copie(serveur.e)); dire('ok'); return planifier(0); }
  meta.uid = uid;
  if (!serveur) { meta.v = null; meta.sale = 1; noter(); dire('ok'); return planifier(0); }
  if (serveur.v === meta.v || serveur.v === meta.vol) { meta.v = serveur.v; noter(); litige = 0; dire('ok'); return planifier(); }
  if (h.vierge() || (meta.v && !meta.sale)) return prendre();
  litige = 1; dire('ok'); h.conflit(copie(serveur.e));
}
function prendre() { litige = 0; meta = {uid, v: serveur.v, sale: 0}; noter(); h.adopter(copie(serveur.e)); dire('ok'); }
function trancher(compte) { if (!litige) return; if (compte) return prendre(); litige = 0; meta.v = serveur.v; meta.sale = 1; noter(); dire('ok'); planifier(0); }
async function brancher(hooks) {
  h = hooks; if (!window.claude || !window.claude.use) return dire('local');
  setTimeout(() => { if (serveur === undefined && etat === 'lien') dire('hors'); }, 10000);
  try { const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); if (user) { moi = await user.me(); uid = moi.id; } if (!db || !uid) return dire('anonyme'); doc = db.doc('data/users/' + uid + '/partie'); h.change(); doc.onSnapshot(recu, () => { doc = null; dire('hors'); }); }
  catch (e) { doc = null; dire('hors'); }
}
addEventListener('visibilitychange', () => { if (document.hidden) envoyer(); });
return {brancher, sale, trancher, libre: () => { if (attente && h.libre()) juger(); }, get etat() { return etat === 'ok' && meta.sale ? 'envoi' : etat; }, get moi() { return moi && moi.id ? moi : null; }, get litige() { return litige; },
  // première visite sur cet appareil : on laisse au compte le temps de répondre avant d'entrer
  patience: () => etat === 'lien' && !meta.v && !!h && h.vierge()};
})();
