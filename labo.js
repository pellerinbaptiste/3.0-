/* Excel VBA : labo (éditeur, exécution, feuille), exercices testés, lecture de code et outils placés dans les fiches. */
const LABO = (() => {
const { VBA, PRAT, TP, TRACE, NOTIONS, ECRITURES, MODELES, PRESETS } = VBA_ZERO;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const q = (s, r = document) => r.querySelector(s), qq = (s, r = document) => [...r.querySelectorAll(s)];
const RACINE = '#excel-vba/', TOUS = [...PRAT, ...TP], trouve = id => TOUS.find(e => e.id === id);
let O; // outils donnés par app.js : lit(cle, defaut), ecrit(cle, valeur), toast(texte, annuler), aide()

/* ---------- Enregistrement, groupé pour ne pas écrire à chaque lettre ---------- */
const attente = new Map();
function garde(k, f) { clearTimeout(attente.get(k)?.t); attente.set(k, { f, t: setTimeout(() => vide(k), 1200) }); }
function vide(k) { const a = attente.get(k); if (!a) return; clearTimeout(a.t); attente.delete(k); O.ecrit(k, a.f()); }
const videTout = () => [...attente.keys()].forEach(vide);
addEventListener('pagehide', videTout); document.addEventListener('visibilitychange', () => document.hidden && videTout());
const prog = () => O.lit('progres', {}), reglage = () => O.lit('reglages', {});
const regle = o => O.ecrit('reglages', { ...reglage(), ...o });
const reussi = (id, n) => { const p = prog(); if ((p[id] || 0) < n) O.ecrit('progres', { ...p, [id]: n }); };

/* ---------- Couleurs du code ---------- */
const CLES = new Set('sub end function dim as if then else elseif select case for to step next do loop while until wend exit call const option explicit integer long byte single double string boolean variant currency date object and or not mod xor true false is byval byref optional private public set new each in like static empty nothing goto'.split(' '));
const colore = l => l.replace(/(["“”][^"“”]*["“”]?)|(['’].*$)|([A-Za-zÀ-ɏ_][\wÀ-ɏ]*)|(\d[\d.]*)|[^]/g, (m, s, c, w, n, i) =>
  s ? `<i class="vs">${esc(m)}</i>` : c ? `<i class="vc">${esc(m)}</i>` : w ? CLES.has(w.toLowerCase()) && l[i - 1] !== '.' ? `<i class="vk">${w}</i>` : esc(w) : n ? `<i class="vn">${n}</i>` : esc(m));
const code = s => s.split('\n').map(colore).join('\n');
function copie(t, b) { const o = b.textContent, dit = x => { b.textContent = x; setTimeout(() => b.textContent = o, 1400); }; try { navigator.clipboard.writeText(t).then(() => dit('Copié'), () => dit('Sélectionne le code')); } catch { dit('Sélectionne le code'); } }

/* ---------- Boîtes de dialogue, comme dans Excel ---------- */
const BOUTONS = { 0: [['OK', 1]], 1: [['OK', 1], ['Annuler', 2]], 2: [['Abandonner', 3], ['Recommencer', 4], ['Ignorer', 5]], 3: [['Oui', 6], ['Non', 7], ['Annuler', 2]], 4: [['Oui', 6], ['Non', 7]], 5: [['Réessayer', 4], ['Annuler', 2]] };
const NOM_B = { 1: 'OK', 2: 'Annuler', 3: 'Abandonner', 4: 'Recommencer', 5: 'Ignorer', 6: 'Oui', 7: 'Non' };
let ferme = null;
function boite(titre, corps, boutons, annule, valeur) {
  return new Promise(res => {
    const d = document.createElement('dialog'); d.className = 'xl'; d.setAttribute('aria-label', titre);
    const fin = v => { ferme = null; d.close(); d.remove(); res(v); };
    d.innerHTML = `<form method="dialog"><div class="xlt"><span>${esc(titre)}</span><button type="button" data-x aria-label="Fermer"${annule === undefined ? ' disabled' : ''}>✕</button></div>${corps}<div class="xlb">${boutons.map(([t, v], i) => `<button type="${valeur && !i ? 'submit' : 'button'}" data-v="${v}">${t}</button>`).join('')}</div>${etat.actif ? '<button type="button" class="xls" data-stop>Arrêter la macro</button>' : ''}</form>`;
    d.addEventListener('cancel', e => { e.preventDefault(); if (annule !== undefined) fin(annule); });
    q('form', d).onsubmit = e => { e.preventDefault(); if (valeur) fin(valeur(d)); };
    d.onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('x' in b.dataset) fin(annule); else if ('stop' in b.dataset) arrete(); else if (b.type === 'button') fin(b.dataset.v === 'null' ? null : +b.dataset.v); };
    ferme = () => fin(null); document.body.append(d); d.showModal(); return d;
  });
}
function msgbox(texte, b, titre) {
  const l = BOUTONS[b & 7] || BOUTONS[0], ico = b & 0x70, p = boite(titre, `<div class="xlc">${{ 16: '<b class="xi i16">✕</b>', 32: '<b class="xi i32">?</b>', 48: '<b class="xi i48">!</b>', 64: '<b class="xi i32">i</b>' }[ico] || ''}<p>${esc(texte)}</p></div>`, l, l.find(x => x[1] === 2) ? 2 : l.length === 1 ? 1 : undefined);
  qq('.xlb button', [...qq('dialog.xl')].pop())[Math.min(l.length - 1, (b & 0x300) >> 8)]?.focus(); return p;
}
function saisie(texte, titre, defaut, type, erreur) {
  const aide = { 1: 'Nombre attendu', 2: 'Texte', 3: 'Nombre ou texte', 4: 'VRAI ou FAUX' }[type];
  const p = boite(titre, `<div class="xlc"><label>${esc(texte)}<input autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(defaut || '')}"></label></div>${erreur ? `<p class="xle" role="alert">${esc(erreur)}</p>` : ''}${aide ? `<p class="xla">${aide}</p>` : ''}`, [['OK', 1], ['Annuler', null]], null, d => q('input', d).value);
  const i = q('input', [...qq('dialog.xl')].pop()); i.focus(); i.select(); return p;
}

/* ---------- Exécution ---------- */
const etat = { actif: false, interp: null, suite: null };
const CONSEILS = [
  [/Dépassement/, 'La valeur est trop grande (ou négative) pour le type de la variable. Prends un type plus large : Byte, puis Integer, puis Long, ou Double pour des décimales.'],
  [/Incompatibilité/, 'On range une valeur dans une variable qui ne peut pas la contenir, par exemple du texte dans un nombre. Vérifie le type déclaré, ou utilise Application.InputBox(…, Type:=1) pour obtenir un nombre.'],
  [/Division par zéro/, 'Le diviseur vaut 0. Teste-le avec un If avant de diviser.'],
  [/Variable non définie/, "Avec Option Explicit, chaque variable doit être déclarée (Dim nom As Type) avant d'être utilisée. Vérifie aussi l'orthographe du nom."],
  [/Sub ou Function non définie/, 'VBA ne connaît pas ce nom : faute de frappe (MsBox, Inputbox…) ou procédure absente du module.'],
  [/Fin d'instruction attendue/, 'Très souvent : un & oublié entre un texte et une variable, ou un texte écrit sans guillemets.'],
  [/sans End If|sans Next|sans Loop|sans End Select|sans Wend|manque End/, 'Chaque bloc ouvert doit être fermé : If et End If, For et Next, Do et Loop, Select Case et End Select, Sub et End Sub.'],
  [/boucle infinie/, "La condition de sortie n'est jamais atteinte : une instruction de la boucle doit faire évoluer la variable testée."],
  [/attend des paramètres/, 'Seules les macros (Sub sans paramètre) se lancent directement.'],
  [/Argument non facultatif|Nombre d'arguments/, "L'appel ne fournit pas le bon nombre de valeurs : compare avec la ligne Sub ou Function de la procédure."],
  [/est une Sub/, "Une Sub ne renvoie rien : on ne peut pas l'utiliser à droite d'un = ni dans un MsgBox. Utilise une Function si tu as besoin d'un résultat."],
  [/Liste séparée par des virgules/, "Avec plusieurs arguments, une procédure s'appelle sans parenthèses : nomProc a, b."]];
const dit = v => v === true ? 'Vrai' : v === false ? 'Faux' : VBA.toStr(v);
function marche(oui) {
  etat.actif = oui; let p = q('#enmarche'); if (!oui) return p?.remove();
  p = document.createElement('div'); p.id = 'enmarche'; p.innerHTML = '<span>Macro en cours</span><button>Arrêter</button>'; q('button', p).onclick = arrete; document.body.append(p);
}
function arrete() { if (etat.interp) etat.interp.stop = true; ferme?.(); const s = etat.suite; etat.suite = null; s?.(); }
async function execute(src, macro, ui) { // ui : log(genre, texte), sheet, cells, pause, erreur, fini
  if (etat.actif) return ui.log('err', "Une macro est déjà en cours. Arrête-la d'abord.");
  marche(true); ui.log('run', 'Exécution de ' + macro); let ok = true;
  const prises = {
    msgbox: async (p, b, t) => { const r = await msgbox(p, b, t) ?? 2; ui.log('msg', 'MsgBox : ' + p + (b & 7 ? `  → ${NOM_B[r]} (${r})` : '')); return r; },
    inputbox: async (p, t, d, ty, e) => { const r = await saisie(p, t, d, ty, e); ui.log('in', 'InputBox : ' + p + '  → ' + (r === null ? 'Annuler' : `"${r}"`)); return r; },
    print: s => ui.log('dbg', s), cells: () => ui.cells?.(), pause: ui.pause };
  try { await VBA.run(src, macro, prises, ui.sheet || new VBA.Sheet(), { stepMode: !!ui.pas, onInterp: i => etat.interp = i }); }
  catch (e) {
    ok = false; if (!(e instanceof VBA.VBAError)) { console.error(e); ui.log('err', 'Le simulateur a rencontré un problème : ' + e.message); }
    else { const t = e.num === 18 ? 'Interrompu' : e.compile ? 'Erreur de compilation' : e.num ? `Erreur d'exécution '${e.num}'` : 'Erreur'; ui.erreur?.(t, e.message, e.line, e.num === 18 ? '' : (CONSEILS.find(c => c[0].test(e.message)) || [])[1]); ui.log('err', `${t} : ${e.message}${e.line ? ` (ligne ${e.line})` : ''}`); }
  } finally { marche(false); etat.interp = null; ui.fini?.(ok); }
  if (ok) ui.log('ok', 'Terminé.');
}

/* ---------- Pages ---------- */
const PAGES = [['labo', 'Labo'], ['entrainement', "S'entraîner"], ['tp', 'Exercices de TP'], ['lire', 'Lire du code']];
const barre = ou => `<div class="row vnav" role="navigation" aria-label="Pratique VBA">${PAGES.map(([i, t]) => `<a class="btn${i === ou ? '' : ' alt'}" href="${RACINE}${i}"${i === ou ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</div>`;
const est = s => ['labo', 'entrainement', 'lire'].includes(s);
let vu = '', L = null, lance = false;
function page(box, sous, id, pret) {
  const k = sous + '/' + (id || '') + '/' + pret; if (vu === k) return; quitte(); vu = k;
  if (!pret) { box.innerHTML = '<p>Chargement…</p>'; return; }
  sous === 'labo' ? pageLabo(box, trouve(id)) : sous === 'lire' ? pageLire(box) : pageListe(box);
}
function quitte() { if (L) { if (etat.actif) arrete(); videTout(); L = null; } vu = ''; }

/* ---------- Liste des exercices ---------- */
const ETOILES = { 1: 'Facile', 2: 'Moyen', 3: 'Difficile', 4: 'Débogage' }, NIVEAU = { 1: 'réussi pas à pas', 2: 'réussi avec les étapes', 3: 'réussi sans aide' };
function pageListe(box) {
  const r = reglage(), cats = [...NOTIONS.map(n => [n[0], n[1]]), ['bug', 'Débogage']], P = prog(), fait = l => l.filter(e => P[e.id]).length;
  let n = r.n || '', d = r.d || 0;
  box.innerHTML = `<div class="lhaut"><a class="retour" href="#excel-vba">Retour à Excel VBA</a><h1>S'entraîner</h1>${barre('entrainement')}</div>
    <p>${PRAT.length} exercices. Écris la macro, le site la teste. Commence pas à pas, puis refais l'exercice avec moins d'aide.</p>
    <div class="pan"><div class="reg vreg"><label>Notion<select id="vn"><option value="">Toutes les notions</option>${cats.map(c => { const l = PRAT.filter(e => e.n === c[0]); return `<option value="${c[0]}">${esc(c[1])} (${fait(l)} sur ${l.length})</option>`; }).join('')}</select></label><label>Difficulté<select id="vd"><option value="0">Toutes</option>${[1, 2, 3].map(i => `<option value="${i}">${ETOILES[i]}</option>`).join('')}</select></label><button id="vh">Un exercice au hasard</button></div>
    <div class="lbar" style="--c:#5530ad"><div class="jauge"><i style="width:${fait(PRAT) / PRAT.length * 100}%"></i></div><span>${fait(PRAT)} sur ${PRAT.length} réussis</span></div></div><div id="vl"></div>`;
  const choix = () => PRAT.filter(e => (!n || e.n === n) && (!d || e.lvl === d));
  const liste = () => { const l = choix(); q('#vl', box).innerHTML = cats.map(([c, t], i) => { const x = l.filter(e => e.n === c); return x.length ? `<div class="pan esp hue${i % 6}"><h2>${esc(t)}</h2><ul class="exl">${x.map(e => `<li><a href="${RACINE}labo/${e.id}"><b>${esc(e.t)}</b><small>${esc(e.but)}</small></a><span class="niv n${e.lvl}">${ETOILES[e.lvl]}</span>${P[e.id] ? `<span class="fini">${NIVEAU[P[e.id]]}</span>` : ''}</li>`).join('')}</ul></div>` : ''; }).join('') || '<p class="esp">Aucun exercice avec ces filtres. Choisis une autre difficulté.</p>'; };
  q('#vn', box).value = n; q('#vd', box).value = d;
  q('#vn', box).onchange = e => { n = e.target.value; regle({ n }); liste(); }; q('#vd', box).onchange = e => { d = +e.target.value; regle({ d }); liste(); };
  q('#vh', box).onclick = () => { const l = choix(), r = l.filter(e => P[e.id] !== 3), z = r.length ? r : l; if (z.length) location.hash = RACINE + 'labo/' + z[Math.floor(Math.random() * z.length)].id; };
  liste();
}

/* ---------- Lire du code ---------- */
function pageLire(box) {
  const P = prog();
  box.innerHTML = `<div class="lhaut"><a class="retour" href="#excel-vba">Retour à Excel VBA</a><h1>Lire du code</h1>${barre('lire')}</div>
    <p>Joue chaque macro dans ta tête, ligne par ligne, et écris ce que montre la dernière MsgBox. Au brouillon, fais un tableau avec une colonne par variable et une ligne par instruction.</p><div class="lirel">${TRACE.map((t, i) => `<div class="pan hue${i % 6}" data-i="${i}"><h2>${esc(t.th)} <span class="fini"${P[t.id] ? '' : ' hidden'}>réussi</span></h2><pre>${code(t.code)}</pre>${t.ins ? `<p>L'utilisateur tape ${t.ins.map(x => `<b>${esc(x)}</b>`).join(', puis ')}.</p>` : ''}<form class="row"><label class="champ">La MsgBox affiche<input autocomplete="off" autocapitalize="off" spellcheck="false"></label><button>Vérifier</button><button type="button" class="alt" data-pas>Voir pas à pas</button></form><div role="status"></div></div>`).join('')}</div>`;
  box.onsubmit = async e => {
    e.preventDefault(); const d = e.target.closest('[data-i]'), v = d && q('input', d).value; if (!d || !v.trim()) return;
    const t = TRACE[d.dataset.i], bon = await VBA_ZERO.attendu(t), ok = VBA_ZERO.normalise(v) === VBA_ZERO.normalise(bon);
    q('[role=status]', d).innerHTML = `<p class="${ok ? 'juste' : 'faux'}"><b>${ok ? 'Juste.' : `Raté, elle affiche « ${esc(bon)} ».`}</b> ${esc(t.why)}</p>`; if (ok) { q('.fini', d).hidden = false; reussi(t.id, 3); } };
  box.onclick = e => { if ('pas' in e.target.dataset) ouvre(TRACE[e.target.closest('[data-i]').dataset.i].code, 't', null, 'pas'); };
}

/* ---------- Labo ---------- */
const LIBRE = 'Option Explicit\n\nSub maMacro()\n    Dim x As Integer\n    \nEnd Sub\n';
function ouvre(src, macro, preset, go) { // charge un code dans le labo libre, avec retour en arrière possible
  const avant = O.lit('libre', null); O.ecrit('libre', { src, macro });
  if (preset) { const s = new VBA.Sheet(); PRESETS[preset](s); O.ecrit('feuille', [...s.m]); }
  if (avant && avant.src !== src) O.toast('Ton code précédent a été remplacé.', () => { O.ecrit('libre', avant); vu = ''; if (location.hash === RACINE + 'labo') O.redessine(); });
  lance = go; vu = ''; if (location.hash === RACINE + 'labo') O.redessine(); else location.hash = RACINE + 'labo';
}
const lettre = c => { let s = ''; for (; c > 0; c = Math.floor((c - 1) / 26)) s = String.fromCharCode(65 + (c - 1) % 26) + s; return s; };
function pageLabo(box, ex) {
  const cle = ex ? 'c_' + ex.id : 'libre', mien = O.lit(cle, null), R = reglage();
  const S = L = { sheet: new VBA.Sheet(), logs: [], vars: null, err: 0, cur: 0, onglet: 'sheet', sel: [1, 1], macro: ex ? ex.macro : mien?.macro || 'maMacro' };
  if (ex) { if (ex.preset) PRESETS[ex.preset](S.sheet); } else for (const [k, v] of O.lit('feuille', [])) S.sheet.m.set(k, v);
  box.innerHTML = `<div class="lhaut"><a class="retour" href="${ex ? RACINE + (ex.tp ? 'tp' : 'entrainement') : '#excel-vba'}">${ex ? ex.tp ? 'Retour aux TP' : 'Retour aux exercices' : 'Retour à Excel VBA'}</a><h1${ex ? ' class="petit"' : ''}>${ex ? esc(ex.t) : 'Labo VBA'}</h1>${ex ? '' : barre('labo')}</div>
  <div class="labo${ex ? ' avec' : ''}">${ex ? '<div class="pan guide hue3" id="vguide"></div>' : ''}<div class="ledit">
    <div class="row vbar"><label class="sr" for="vm">Macro à lancer</label><select id="vm"></select><button id="vgo" title="F5">Exécuter</button><button class="alt" id="vpas" title="F8">Pas à pas</button><button id="vsuiv" title="F8" hidden>Instruction suivante</button><button class="alt" id="vcont" hidden>Continuer</button></div>
    <div class="editeur"><div class="gout" aria-hidden="true"><div></div></div><div class="zone"><pre aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="Code VBA"></textarea></div></div>
    <div class="touches" role="group" aria-label="Symboles">${['Tab', '"', '&', '(', ')', '=', ',', ':', "'", '_', '<', '>', '\\'].map(s => `<button data-s="${esc(s)}">${esc(s)}</button>`).join('')}</div>
    <div id="verr"></div>
    ${ex ? '' : `<div class="row vmod"><label>Charger un exemple<select id="vex"><option value="">Choisir…</option>${MODELES.map((s, i) => `<option value="${i}">${esc(s[0])}</option>`).join('')}</select></label><button class="alt" id="vneuf">Nouvelle macro</button></div>`}
    <details class="pan pal"${R.pal === false ? '' : ' open'}><summary>Écritures à insérer</summary><label class="sr" for="vcat">Catégorie</label><select id="vcat">${ECRITURES.map((c, i) => `<option value="${i}">${esc(c[0])}</option>`).join('')}</select><div class="pali"></div></details>
  </div>
  <div class="pan lpan"><div class="row vong" role="group" aria-label="Résultats">${[['sheet', 'Feuille'], ['log', 'Journal'], ['vars', 'Variables']].map(([i, t]) => `<button data-o="${i}">${t}</button>`).join('')}</div><div class="corps"></div></div></div>`;
  const ta = q('.editeur textarea', box), vue = q('.editeur pre', box), gout = q('.gout div', box), sm = q('#vm', box), corps = q('.corps', box), err = q('#verr', box);
  ta.value = ex ? mien || ex.start : mien?.src || MODELES[0][2];

  /* éditeur */
  const cale = () => { vue.style.transform = `translate(${-ta.scrollLeft}px,${-ta.scrollTop}px)`; gout.style.transform = `translateY(${-ta.scrollTop}px)`; };
  const etatL = i => S.cur === i + 1 ? 'cur' : S.err === i + 1 ? 'err' : '';
  const peint = () => { const l = ta.value.split('\n'); vue.innerHTML = l.map((x, i) => `<span class="${etatL(i)}">${colore(x) || ' '}</span>`).join(''); gout.innerHTML = l.map((_, i) => `<b class="${etatL(i)}">${i + 1}</b>`).join(''); cale(); };
  const macros = () => { const l = VBA.listMacros(ta.value).filter(m => m.kind === 'sub'), v = (sm.value || S.macro || '').toLowerCase(), ok = l.find(m => m.name.toLowerCase() === v && !m.params) || l.find(m => !m.params); sm.innerHTML = l.map(m => `<option value="${esc(m.name)}"${m.params ? ' disabled' : ''}>${esc(m.name)}${m.params ? ' (paramètres)' : ''}</option>`).join('') || '<option value="">Aucune macro</option>'; if (ok) S.macro = sm.value = ok.name; };
  const ecrire = () => garde(cle, () => ex ? ta.value.slice(0, 60000) : { src: ta.value.slice(0, 60000), macro: S.macro });
  let tm; const change = () => { S.err = 0; err.innerHTML = ''; peint(); ecrire(); clearTimeout(tm); tm = setTimeout(macros, 300); };
  ta.oninput = change; ta.onscroll = cale;
  const pose = t => { ta.setRangeText(t, ta.selectionStart, ta.selectionEnd, 'end'); change(); };
  let place = false; ['click', 'keyup'].forEach(v => ta.addEventListener(v, () => place = true));
  ta.onkeydown = e => {
    if (e.key === 'Tab' && !e.shiftKey && !sorti) { e.preventDefault(); pose('    '); } else if (e.key === 'Escape') { sorti = true; return; }
    else if (e.key === 'Enter' && !e.isComposing) { const l = ta.value.slice(0, ta.selectionStart).split('\n').pop(); e.preventDefault(); pose('\n' + /^\s*/.exec(l)[0] + (/^\s*(sub|function|if .*then\s*$|else|elseif|for|do|select case|case|while)\b/i.test(l) || /^\s*if .*then\s*$/i.test(l) ? '    ' : '')); }
    sorti = false; }; let sorti = false; // Échap puis Tab : sortir de l'éditeur au clavier
  const curseur = () => { // premier endroit logique où écrire : une ligne vide de la première procédure
    const l = ta.value.split('\n'), k = l.findIndex(x => /^\s*(public |private )?(sub|function)\b/i.test(x)); if (k < 0) return ta.setSelectionRange(ta.value.length, ta.value.length);
    let f = k + 1; while (f < l.length && !/^\s*end\s+(sub|function)/i.test(l[f])) f++; let v = l.findIndex((x, i) => i > k && i < f && !x.trim()); if (v < 0) { v = f; l.splice(f, 0, ''); } l[v] = '    '; ta.value = l.join('\n'); const p = l.slice(0, v + 1).join('\n').length; ta.setSelectionRange(p, p); };
  const insere = t => { if (!place) { curseur(); place = true; } const p = ta.selectionStart, ind = /^\s*/.exec(ta.value.slice(0, p).split('\n').pop())[0]; let x = t.replace(/\n/g, '\n' + ind); const m = x.indexOf('§'); pose(x.replace('§', '')); if (m >= 0) ta.setSelectionRange(p + m, p + m); ta.focus({ preventScroll: true }); };
  q('.touches', box).onclick = e => { const s = e.target.dataset.s; if (s) { pose(s === 'Tab' ? '    ' : s); ta.focus({ preventScroll: true }); } };
  const pal = q('.pali', box), cat = q('#vcat', box), palette = () => pal.innerHTML = ECRITURES[cat.value][1].map((w, i) => `<button data-w="${i}"><code>${esc(w[0])}</code><small>${esc(w[2])}</small></button>`).join('');
  cat.value = R.cat ?? 2; palette(); cat.onchange = () => { regle({ cat: +cat.value }); palette(); };
  pal.onclick = e => { const b = e.target.closest('[data-w]'); if (b) insere(ECRITURES[cat.value][1][b.dataset.w][1]); };
  q('.pal', box).ontoggle = e => { if (e.target.open !== (reglage().pal !== false)) regle({ pal: e.target.open }); };
  sm.onchange = () => { S.macro = sm.value; if (!ex) ecrire(); };
  if (!ex) { q('#vex', box).onchange = e => { const m = MODELES[e.target.value]; if (m) { videTout(); ouvre(m[2], m[1]); } }; q('#vneuf', box).onclick = () => { videTout(); ouvre(LIBRE, 'maMacro'); }; }

  /* feuille, journal, variables */
  const texte = c => c.v === true ? 'VRAI' : c.v === false ? 'FAUX' : VBA.toStr(c.v), nomme = ([r, c]) => reglage().a1 ? lettre(c) + r : `L${r}C${c}`;
  const sauveF = () => { if (!ex) garde('feuille', () => [...S.sheet.m].slice(0, 2000)); };
  function feuille() {
    let R = 22, C = 13; const a1 = reglage().a1; for (const k of S.sheet.m.keys()) { const [r, c] = k.split(',').map(Number); R = Math.max(R, r + 2); C = Math.max(C, c + 1); } R = Math.min(R, 200); C = Math.min(C, 40);
    const x = q('.grille', corps), pos = x ? [x.scrollLeft, x.scrollTop] : [0, 0];
    if (!x) { corps.innerHTML = `<form class="fbar"><label for="vfx"></label><input id="vfx" placeholder="Valeur ou =formule" autocapitalize="off" autocomplete="off" spellcheck="false"></form><div class="grille"></div><div class="row"><button class="mini" data-a1></button><button class="mini" data-vide>Vider la feuille</button></div>`;
      q('.fbar', corps).onsubmit = async e => { e.preventDefault(); const v = q('#vfx', corps).value.trim(), [r, c] = S.sel; let o;
        if (v[0] === '=') { let w; try { w = await VBA.cellFormula(ta.value, S.sheet, r, c, v, reglage().a1 ? 'a1local' : 'l1c1'); } catch { w = '#ERREUR'; } o = { f: v, v: w }; }
        else if (!v) o = { v: undefined, f: null }; else { const n = VBA.parseNumStr(v), b = { vrai: true, faux: false }[v.toLowerCase()]; o = { v: b ?? (isNaN(n) ? v : n), f: null }; }
        S.sheet.set(r, c, o); sauveF(); S.sel = [r + 1, c]; feuille(); q('#vfx', corps).select(); };
      q('.grille', corps).onclick = e => { const t = e.target.closest('td'); if (t) { choisit(+t.dataset.r, +t.dataset.c); q('#vfx', corps).focus({ preventScroll: true }); } };
      q('.grille', corps).onkeydown = e => { const m = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key], [r, c] = S.sel; if (m) { e.preventDefault(); choisit(Math.max(1, r + m[0]), Math.max(1, c + m[1])); q('td.sel', corps)?.focus(); } else if (e.key === 'Enter' || e.key.length === 1 && !e.ctrlKey && !e.metaKey) q('#vfx', corps).focus(); };
      q('[data-a1]', corps).onclick = () => { regle({ a1: !reglage().a1 }); feuille(); }; q('[data-vide]', corps).onclick = () => { const a = [...S.sheet.m]; S.sheet.clear(); sauveF(); feuille(); O.toast('Feuille vidée.', () => { for (const [k, v] of a) S.sheet.m.set(k, v); sauveF(); if (L === S && S.onglet === 'sheet') feuille(); }); }; }
    let h = '<table><tr><th></th>'; for (let c = 1; c <= C; c++) h += `<th>${a1 ? lettre(c) : c}</th>`; h += '</tr>';
    for (let r = 1; r <= R; r++) { h += `<tr><th>${r}</th>`; for (let c = 1; c <= C; c++) { const x = S.sheet.get(r, c), k = x.color, f = x.fcolor, rgb = n => `${n & 255},${n >> 8 & 255},${n >> 16 & 255}`; const st = (k != null ? `background:rgb(${rgb(k)});color:${((k & 255) * 299 + (k >> 8 & 255) * 587 + (k >> 16 & 255) * 114) / 1000 > 140 ? '#000' : '#fff'};` : '') + (f != null ? `color:rgb(${rgb(f)});` : '') + (x.bold ? 'font-weight:700;' : '') + (x.italic ? 'font-style:italic;' : '') + (x.size ? `font-size:${Math.min(22, +x.size + 2)}px;` : ''), t = texte(x); h += `<td data-r="${r}" data-c="${c}" tabindex="-1"${typeof x.v === 'string' ? ' class="txt"' : ''}${st ? ` style="${st}"` : ''}${x.f || t ? ` title="${esc(x.f || t)}"` : ''}>${esc(t)}</td>`; } h += '</tr>'; }
    const g = q('.grille', corps); g.innerHTML = h + '</table>'; g.scrollTo(...pos); q('[data-a1]', corps).textContent = a1 ? 'Passer en L1C1' : 'Passer en A1'; choisit(...S.sel); }
  function choisit(r, c) { q('td.sel', corps)?.classList.remove('sel'); qq('td[tabindex="0"]', corps).forEach(t => t.tabIndex = -1); S.sel = [r, c]; const t = q(`td[data-r="${r}"][data-c="${c}"]`, corps); if (t) { t.classList.add('sel'); t.tabIndex = 0; } const x = S.sheet.get(r, c); q('.fbar label', corps).textContent = nomme(S.sel); q('#vfx', corps).value = x.f || (x.v === undefined ? '' : texte(x)); }
  const journal = () => { corps.innerHTML = `<div class="jrn" aria-live="polite">${S.logs.map(l => `<div class="l-${l[0]}">${esc(l[1])}</div>`).join('') || '<p>Chaque MsgBox, saisie, Debug.Print et erreur s\'affichera ici.</p>'}</div>`; corps.firstChild.scrollTop = 1e6; };
  const variables = () => corps.innerHTML = !S.vars ? '<p>Lance « Pas à pas » : ce tableau montre la valeur de chaque variable avant chaque instruction, comme la fenêtre « Variables locales » de VBE.</p>' : `<div class="tw"><table><tr><th>Variable</th><th>Type</th><th>Valeur</th><th>Portée</th></tr>${S.vars.map(v => `<tr><td>${esc(v.name)}</td><td>${esc(v.type)}</td><td>${esc(v.shown)}</td><td>${esc(v.scope)}</td></tr>`).join('') || '<tr><td colspan="4">Aucune variable pour l\'instant.</td></tr>'}</table></div>`;
  const onglet = o => { if (o !== S.onglet || !corps.childElementCount) corps.innerHTML = ''; S.onglet = o; qq('[data-o]', box).forEach(b => b.setAttribute('aria-pressed', b.dataset.o === o)); ({ sheet: feuille, log: journal, vars: variables })[o](); };
  q('.vong', box).onclick = e => { if (e.target.dataset.o) onglet(e.target.dataset.o); };

  /* lancer */
  const la = () => L === S, montre = n => { const h = parseFloat(getComputedStyle(vue).lineHeight), y = (n - 1) * h; if (y < ta.scrollTop || y > ta.scrollTop + ta.clientHeight - 50) ta.scrollTop = Math.max(0, y - ta.clientHeight / 3); cale(); };
  const pasapas = oui => { q('#vsuiv', box).hidden = q('#vcont', box).hidden = !oui; q('#vpas', box).hidden = q('#vgo', box).hidden = oui; };
  let tc = 0; const avance = () => { const s = etat.suite; etat.suite = null; s?.(); };
  const ui = { sheet: S.sheet,
    log: (g, t) => { S.logs.push([g, t]); if (S.logs.length > 400) S.logs.shift(); if (la() && S.onglet === 'log') journal(); },
    cells: () => { tc ||= setTimeout(() => { tc = 0; if (la()) { sauveF(); if (S.onglet === 'sheet') feuille(); } }, 60); },
    erreur: (t, m, l, c) => { if (!la()) return; S.err = l || 0; peint(); err.innerHTML = `<div class="enc-err" role="alert"><b>${esc(t)}${l ? ', ligne ' + l : ''}</b><p>${esc(m)}</p>${c ? `<p>${esc(c)}</p>` : ''}</div>`; if (l) montre(l); },
    fini: () => { if (!la()) return; S.cur = 0; ta.readOnly = false; peint(); pasapas(false); sauveF(); if (S.onglet === 'sheet') feuille(); },
    pause: (l, v) => new Promise(r => { if (!la()) return r(); S.cur = l; S.vars = v; etat.suite = r; peint(); montre(l); if (S.onglet === 'vars') variables(); }) };
  const go = pas => {
    if (etat.actif) return; macros(); if (!sm.value) return ui.erreur('Aucune macro', "Écris une Sub sans paramètre (Sub nom() … End Sub) pour pouvoir l'exécuter.");
    err.innerHTML = ''; S.err = 0; S.cur = 0; peint(); ta.readOnly = true; if (pas) { S.vars = []; pasapas(true); if (S.onglet !== 'log') onglet('vars'); }
    execute(ta.value, sm.value, { ...ui, pas }); };
  q('#vgo', box).onclick = () => go(false); q('#vpas', box).onclick = () => { go(true); q('#vsuiv', box).focus({ preventScroll: true }); }; q('#vsuiv', box).onclick = avance;
  q('#vcont', box).onclick = () => { if (etat.interp) etat.interp.stepMode = false; S.cur = 0; peint(); avance(); q('#vcont', box).hidden = q('#vsuiv', box).hidden = true; };
  S.touche = e => { if (q('dialog.xl')) return; if (e.key === 'F5') { e.preventDefault(); go(false); } if (e.key === 'F8') { e.preventDefault(); etat.suite ? avance() : go(true); } };
  peint(); macros(); onglet('sheet');
  if (ex) guide(q('#vguide', box), ex, { lit: () => ta.value, met: t => { ta.value = t; place = false; change(); vide(cle); }, ajoute(proc, lignes) {
    const l = ta.value.split('\n'), est = p => l.findIndex(x => new RegExp('^\\s*(public |private )?(sub|function)\\s+' + p + '\\b', 'i').test(x)); let k = proc ? est(proc) : -1; if (k < 0) k = est('\\w+');
    let f = k < 0 ? l.length : k + 1; while (k >= 0 && f < l.length && !/^\s*end\s+(sub|function)/i.test(l[f])) f++; while (f - 1 > k && k >= 0 && !l[f - 1].trim()) l.splice(--f, 1);
    l.splice(f, 0, ...lignes); ta.value = l.join('\n'); change(); montre(f + lignes.length); } });
  if (lance) { const p = lance === 'pas'; lance = false; setTimeout(() => la() && go(p), 200); }
}
document.addEventListener('keydown', e => L?.touche?.(e));

/* ---------- Énoncé, aides et tests d'un exercice ---------- */
function guide(box, ex, ed) {
  const court = !ex.steps, modes = court ? [['Sans aide', 0], ['Avec les indices', 1]] : [['Sans aide', 0], ['Avec les étapes', 1], ['Pas à pas', 2]];
  const serie = ex.tp ? TP : PRAT, suiv = serie[serie.indexOf(ex) + 1], coche = O.lit('e_' + ex.id, []);
  const dessine = () => {
    const a = Math.min(reglage().aide ?? 1, modes.length - 1);
    box.innerHTML = `<p class="genre"><span class="niv n${ex.lvl || 2}">${ex.tp ? esc(ex.th) : ETOILES[ex.lvl]}</span> ${ex.tp ? '' : esc(ex.th)} <span class="fini"></span></p><p class="enonce">${ex.butHtml || esc(ex.but)}</p><p>Macro à lancer : <code>${esc(ex.macro)}</code></p>
      <div class="row vaide" role="group" aria-label="Niveau d'aide">${modes.map(([t, i]) => `<button data-h="${i}" aria-pressed="${i === a}">${t}</button>`).join('')}</div>
      ${!a ? '' : court ? `<ol class="etapes">${ex.hints.map(h => `<li>${esc(h)}</li>`).join('')}</ol>` : `<ol class="etapes">${ex.steps.map((s, i) => `<li><label><input type="checkbox" data-c="${i}"${coche.includes(i) ? ' checked' : ''}><span>${ex.multi && s.proc ? `<code>${esc(s.proc)}</code> ` : ''}${esc(s.t)}</span></label>${a === 2 ? `<span class="row"><button class="mini" data-l="${i}">Voir la ligne</button><button class="mini" data-i="${i}">Insérer la ligne</button></span><pre hidden>${code(s.lines.join('\n'))}</pre>` : ''}</li>`).join('')}</ol>`}
      <div class="row"><button data-test>Vérifier mon code</button><button class="alt" data-sol>Voir la solution</button><button class="mini" data-zero>Recommencer à zéro</button>${suiv ? `<a class="retour" href="${RACINE}labo/${suiv.id}">Exercice suivant</a>` : ''}</div><div class="res" role="status"></div><div class="solu"></div>`;
    badge(); };
  const badge = () => { const n = prog()[ex.id]; q('.fini', box).textContent = n ? ex.tp && n < 3 ? 'réussi avec les indices' : NIVEAU[n].replace('étapes', court ? 'indices' : 'étapes') : ''; };
  const note = (i, oui) => { const k = coche.indexOf(i); if (oui && k < 0) coche.push(i); if (!oui && k >= 0) coche.splice(k, 1); O.ecrit('e_' + ex.id, coche.length ? [...coche] : null); const c = q(`[data-c="${i}"]`, box); if (c) c.checked = oui; };
  box.onchange = e => { if (e.target.dataset.c) note(+e.target.dataset.c, e.target.checked); };
  box.onclick = async e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.h) { regle({ aide: +d.h }); dessine(); q(`[data-h="${d.h}"]`, box).focus(); }
    else if (d.l) { const p = q('pre', b.closest('li')); p.hidden = !p.hidden; b.textContent = p.hidden ? 'Voir la ligne' : 'Cacher la ligne'; }
    else if (d.i) { const s = ex.steps[d.i]; ed.ajoute(s.proc, s.lines); note(+d.i, true); }
    else if ('zero' in d) { const a = ed.lit(); ed.met(ex.start); coche.length = 0; O.ecrit('e_' + ex.id, null); O.ecrit('c_' + ex.id, null); dessine(); O.toast('Exercice remis à zéro.', () => { if (box.isConnected) ed.met(a); else O.ecrit('c_' + ex.id, a); }); }
    else if ('sol' in d) { const z = q('.solu', box); if (z.innerHTML) z.innerHTML = ''; else z.innerHTML = `<pre>${code(ex.sol)}</pre><button class="alt" data-mets>Mettre cette solution dans l'éditeur</button>`; b.textContent = z.innerHTML ? 'Cacher la solution' : 'Voir la solution'; }
    else if ('mets' in d) { const a = ed.lit(); ed.met(ex.sol); O.toast('Solution placée dans l\'éditeur.', () => box.isConnected && ed.met(a)); }
    else if ('test' in d) {
      const z = q('.res', box); b.disabled = true; z.innerHTML = '<p>Tests en cours…</p>'; let r; try { r = await VBA_ZERO.teste(ex, ed.lit()); } catch (x) { r = [{ ok: false, label: 'Test', why: x.message }]; } b.disabled = false;
      const n = r.filter(x => x.ok).length, ok = n === r.length, a = Math.min(reglage().aide ?? 1, modes.length - 1);
      z.innerHTML = `<div class="tests ${ok ? 'oui' : 'pas'}"><b>${ok ? 'Bravo, tous les tests passent.' + (a === 2 ? " Refais-le avec moins d'aide." : '') : `${n} test${n > 1 ? 's' : ''} sur ${r.length} réussi${n > 1 ? 's' : ''}`}</b><ul>${r.map(x => `<li><span aria-hidden="true">${x.ok ? '✓' : '✗'}</span><div>${esc(x.label)}${x.ok ? '<small>Réussi</small>' : `<small>${esc(x.why)}</small>`}</div></li>`).join('')}</ul>${ok ? '' : `<p>Lance ta macro avec les mêmes saisies pour voir ce qui se passe.${a < modes.length - 1 ? ' Si tu bloques, monte le niveau d\'aide.' : ''}</p>`}</div>`;
      if (ok) { reussi(ex.id, 3 - a); badge(); } }
  };
  dessine();
}

/* ---------- Dans les fiches : codes exécutables, outils interactifs, boutons de TP ---------- */
function enrichit(el) {
  qq('pre[data-run]', el).forEach(p => {
    const src = p.textContent, { run, lab, preset } = p.dataset, d = document.createElement('div'); d.className = 'cod'; p.replaceWith(d); p.innerHTML = code(src); d.append(p);
    d.insertAdjacentHTML('beforeend', `<div class="row">${lab ? '<button data-lab="go">Exécuter dans le labo</button>' : '<button data-go>Exécuter</button><button class="alt" data-lab>Ouvrir dans le labo</button>'}<button class="mini" data-cop>Copier</button></div><div class="jrn" aria-live="polite" hidden></div>`);
    const j = q('.jrn', d), ui = { log: (g, t) => { j.hidden = false; const x = document.createElement('div'); x.className = 'l-' + g; x.textContent = t; j.append(x); j.scrollTop = 1e6; }, erreur: (t, m, l, c) => c && setTimeout(() => ui.log('tip', c)) };
    d.onclick = e => { const b = e.target.dataset; if ('go' in b) { if (!etat.actif) j.innerHTML = ''; execute(src, run, ui); } else if ('lab' in b) ouvre(src, run, preset, b.lab === 'go' && 'go'); else if ('cop' in b) copie(src, e.target); };
  });
  qq('.fiche pre:not([data-run])', el).forEach(p => p.innerHTML = code(p.textContent));
  qq('[data-w]', el).forEach(w => W[w.dataset.w]?.(w));
  const P = prog(); qq('[data-tp]', el).forEach(d => d.innerHTML = `<a class="btn" href="${RACINE}labo/${d.dataset.tp}">Faire ce TP dans le labo</a>${P[d.dataset.tp] ? '<span class="fini">réussi</span>' : ''}`);
}
const champ = (id, t, x) => `<label>${t}<input id="${id}" ${x} autocapitalize="off" autocomplete="off" spellcheck="false"></label>`;
const puces = l => `<div class="puces">${l.map((t, i) => `<button data-i="${i}">${esc(t)}</button>`).join('')}</div>`;
const sortie = (o, t, ok) => { o.className = 'sort' + (ok == null ? '' : ok ? ' oui' : ' pas'); o.textContent = t; };
const W = {
  ref(el) {
    let s = [3, 2]; el.innerHTML = `<h4>Touche une cellule</h4><div class="tw"><table class="mg"><tr><th></th>${[1, 2, 3, 4, 5, 6].map(c => `<th>${lettre(c)} ou ${c}</th>`).join('')}</tr>${[1, 2, 3, 4, 5, 6].map(r => `<tr><th>${r}</th>${[1, 2, 3, 4, 5, 6].map(c => `<td><button data-r="${r}" data-c="${c}" aria-label="Ligne ${r}, colonne ${c}"></button></td>`).join('')}</tr>`).join('')}</table></div><div class="sort" role="status"></div>`;
    const d = () => { qq('td button', el).forEach(b => b.setAttribute('aria-pressed', +b.dataset.r === s[0] && +b.dataset.c === s[1])); sortie(q('.sort', el), `Style A1 : ${lettre(s[1])}${s[0]}\nStyle L1C1 : L${s[0]}C${s[1]}\nEn VBA : Cells(${s[0]}, ${s[1]})`); };
    el.onclick = e => { const b = e.target.dataset; if (b.r) { s = [+b.r, +b.c]; d(); } }; d(); },
  sorter(el) {
    const I = [['2', ['byte', 'integer', 'long'], '2 est un petit entier positif : Byte suffit (0 à 255).'], ['5>2', ['boolean'], 'Une comparaison donne Vrai ou Faux : Boolean.'], ['2.3', ['single', 'double'], 'Un décimal : Single (ou Double).'], ['"hello"', ['string'], 'Entre guillemets : String.'], ['"345"', ['string'], 'Entre guillemets, donc du texte, même avec des chiffres : String.']];
    el.innerHTML = `<h4>Attribue un type</h4><div class="srt">${I.map((x, i) => `<label><code>${esc(x[0])}</code><select data-i="${i}"><option value="">Choisir…</option>${['Byte', 'Integer', 'Long', 'Single', 'Double', 'String', 'Boolean', 'Variant'].map(t => `<option>${t}</option>`).join('')}</select><span></span></label>`).join('')}</div><button>Vérifier</button><div class="sort" role="status" hidden></div>`;
    q('button', el).onclick = () => { const r = I.map((x, i) => x[1].includes(q(`[data-i="${i}"]`, el).value.toLowerCase())), n = r.filter(Boolean).length, o = q('.sort', el); qq('label>span', el).forEach((s, i) => { s.textContent = r[i] ? '✓' : '✗'; s.className = r[i] ? 'juste' : 'faux'; }); sortie(o, n === I.length ? 'Tout est juste. Réponse du cours : Byte, Boolean, Single, String, String.' : `${n} sur ${I.length}\n` + I.filter((_, i) => !r[i]).map(x => x[0] + ' : ' + x[2]).join('\n'), n === I.length); o.hidden = false; }; },
  coerce(el) {
    const P = [['Byte', '200'], ['Byte', '300'], ['Integer', '45000'], ['Long', '45000'], ['Single', '3.5'], ['String', '"hello"'], ['Integer', '"hello"'], ['Boolean', '5 > 2']];
    el.innerHTML = `<h4>Testeur de variable</h4><p>Choisis un type et tape une valeur comme dans le code : le texte entre guillemets, les décimales avec un point.</p><div class="ch2"><label>Dim x As<select>${['Byte', 'Integer', 'Long', 'Single', 'Double', 'String', 'Boolean', 'Variant'].map(t => `<option>${t}</option>`).join('')}</select></label>${champ('wco', 'x =', 'value="200"')}</div>${puces(P.map(p => p[0] + ' ← ' + p[1]))}<div class="sort" role="status"></div>`;
    const t = q('select', el), v = q('input', el), o = q('.sort', el), go = async () => { const h = `Dim x As ${t.value}\nx = ${v.value}\n→ `; try { const r = VBA.coerce((await VBA.evalExpr(v.value)).value, t.value.toLowerCase()); sortie(o, h + 'x contient : ' + (typeof r === 'string' ? `"${r}"` : r === undefined ? 'Empty' : dit(r)), true); } catch (e) { sortie(o, h + (e.num ? `Erreur ${e.num} : ` : '') + e.message, false); } };
    t.onchange = v.oninput = go; el.onclick = e => { const p = P[e.target.dataset.i]; if (p) { [t.value, v.value] = p; go(); } }; go(); },
  expr(el) {
    const X = ['17 \\ 5', '17 Mod 5', '2 + 3 * 4 ^ 2', '(2 + 3) * 4', '7 / 2', '2 ^ 3', '5 > 2', '3 <> 3', '"Bonjour, " & "vous allez bien ?"', '5 <= 10 And 5 >= 1', '636 \\ 100', '(636 \\ 10) Mod 10', '636 Mod 10'];
    el.innerHTML = `<h4>Calcule une expression</h4>${champ('wex', 'Expression VBA', 'value="2 + 3 * 4 ^ 2"')}${puces(X)}<div class="sort" role="status"></div>`;
    const i = q('input', el), o = q('.sort', el), go = async () => { if (!i.value.trim()) return sortie(o, ''); try { const r = await VBA.evalExpr(i.value); sortie(o, `= ${typeof r.value === 'string' ? `"${r.value}"` : dit(r.value)}    (${r.type})`, true); } catch (e) { sortie(o, (e.num ? `Erreur ${e.num} : ` : '') + e.message, false); } };
    i.oninput = go; el.onclick = e => { const x = X[e.target.dataset.i]; if (x) { i.value = x; go(); } }; go(); },
  loops(el) {
    const F = [['Do While i < N', 'Loop', 'Do While … Loop'], ['Do Until i >= N', 'Loop', 'Do Until … Loop'], ['Do', 'Loop While i < N', 'Do … Loop While'], ['Do', 'Loop Until i >= N', 'Do … Loop Until']];
    el.innerHTML = `<h4>Les 4 boucles Do côte à côte</h4><p>Même objectif : amener i jusqu'à N. Que se passe-t-il quand i vaut déjà N ou plus au départ ?</p><div class="ch2">${champ('wli', 'i au départ', 'type="number" value="0"')}${champ('wln', 'N', 'type="number" value="3"')}</div><div class="tw"><table><thead><tr><th>Forme</th><th>Tours</th><th>i à la fin</th></tr></thead><tbody></tbody></table></div>`;
    const go = async () => { const [a, n] = qq('input', el).map(x => Math.trunc(+x.value || 0)), R = []; for (const [d, f, t] of F) { let o = ''; try { await VBA.run(`Sub t()\nDim i As Long, tours As Long, N As Long\ni = ${a}: N = ${n}\n${d}\n i = i + 1 : tours = tours + 1\n${f}\nDebug.Print tours & ";" & i\nEnd Sub`, 't', { print: s => o = s }, null); R.push(`<tr><td><code>${t}</code></td>${o.split(';').map(x => `<td>${esc(x)}</td>`).join('')}</tr>`); } catch (e) { R.push(`<tr><td><code>${t}</code></td><td colspan="2">${esc(e.message)}</td></tr>`); } } q('tbody', el).innerHTML = R.join(''); };
    el.oninput = go; go(); },
  for(el) {
    el.innerHTML = `<h4>Que vaut i dans une boucle For ?</h4><div class="ch2">${champ('wfa', 'Début', 'type="number" value="1"')}${champ('wfb', 'Fin', 'type="number" value="10"')}${champ('wfs', 'Step', 'type="number" value="3"')}</div><div class="sort" role="status"></div>`;
    const go = () => { const [a, b, s] = qq('input', el).map(x => +x.value), o = q('.sort', el), h = `For i = ${a} To ${b}${s !== 1 ? ' Step ' + s : ''}\n`; if (!s) return sortie(o, h + 'Step 0 : i ne bouge jamais, boucle infinie.', false); const v = []; for (let i = a; (s > 0 ? i <= b : i >= b) && v.length < 201; i += s) v.push(VBA.fmtNum(i)); sortie(o, h + (v.length ? `i prend ${v.length > 200 ? 'plus de 200' : v.length} valeur${v.length > 1 ? 's' : ''} : ${v.slice(0, 60).join(', ')}${v.length > 60 ? ', …' : ''}` : `0 tour : avec un pas ${s > 0 ? 'positif, la fin doit être supérieure ou égale au début' : 'négatif, la fin doit être inférieure ou égale au début'}.`), !!v.length); };
    el.oninput = go; go(); },
  swap(el) {
    const M = { bon: [['z = x', 'z', 'x'], ['x = y', 'x', 'y'], ['y = z', 'y', 'z']], faux: [['x = y', 'x', 'y'], ['y = x', 'y', 'x']] }; let m = 'bon', k, s;
    el.innerHTML = `<h4>Permutation pas à pas</h4><div class="puces"><button data-m="bon">Avec une troisième variable</button><button data-m="faux">Sans (version fausse)</button></div><div class="cases"></div><div class="sort" role="status"></div><div class="row"><button data-n>Instruction suivante</button><button class="alt" data-z>Recommencer</button></div>`;
    const d = chaud => { const T = M[m], f = k === T.length; q('.cases', el).innerHTML = ['x', 'y', 'z'].filter(n => m === 'bon' || n !== 'z').map(n => `<div class="${chaud === n ? 'chaud' : ''}"><small>${n}</small><b>${s[n] ?? '?'}</b></div>`).join(''); sortie(q('.sort', el), T.map((l, i) => (i < k ? '✓ ' : i === k ? '→ ' : '   ') + l[0]).join('\n') + (f ? m === 'bon' ? '\nÉchange réussi : x et y sont inversés.' : `\nRaté : x = y a écrasé l'ancienne valeur de x. Les deux valent ${s.x}.` : ''), f ? m === 'bon' : null); q('[data-n]', el).disabled = f; qq('[data-m]', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m)); };
    const z = () => { s = { x: 5, y: 8 }; k = 0; d(); };
    el.onclick = e => { const b = e.target.dataset; if (b.m) { m = b.m; z(); } else if ('z' in b) z(); else if ('n' in b && k < M[m].length) { const l = M[m][k++]; s[l[1]] = s[l[2]]; d(l[1]); } }; z(); },
  msgbox(el) {
    el.innerHTML = `<h4>Teste les boutons de MsgBox</h4><div class="ch2">${champ('wmm', 'Message', 'value="Voulez-vous continuer ?"')}<label>Boutons<select>${Object.entries(BOUTONS).map(([i, b]) => `<option value="${i}"${i === '4' ? ' selected' : ''}>${i} : ${b.map(x => x[0]).join(', ')}</option>`).join('')}</select></label></div><div class="sort"></div><button>Tester</button><div class="sort" role="status" hidden></div>`;
    const m = q('input', el), b = q('select', el), [o, r] = qq('.sort', el), go = () => sortie(o, `rep = MsgBox("${m.value}", ${b.value})`); el.oninput = go; go();
    q('button', el).onclick = async () => { const v = await msgbox(m.value, +b.value, 'Microsoft Excel') ?? 2; r.hidden = false; sortie(r, `rep vaut ${v} (${NOM_B[v]})`, true); }; },
  dots(el) {
    const X = [[['Villes("Paris")', 'objet', 'on localise la ville'], ['Immeuble("MonImmeuble")', 'objet', "puis l'immeuble"], ['Appartement("MonAppart")', 'objet', "puis l'appartement"], ['RegarderTv', 'méthode', 'on lui applique une méthode']], [['Workbooks("classeur1.xlsm")', 'objet', 'le classeur'], ['Sheets("Feuil1")', 'objet', 'la feuille'], ['Activate', 'méthode', 'action : activer']], [['Cells(4, 5)', 'objet', 'la cellule ligne 4, colonne 5 (Range)'], ['Interior', 'propriété', 'son fond (classe Interior)'], ['Color', 'propriété', 'la couleur du fond'], ['= RGB(150,131,236)', 'valeur', 'lavande']], [['Range(Cells(1, 1), Cells(5, 5))', 'objet', 'la plage A1:E5'], ['Font', 'propriété', 'le style des caractères (classe Font)'], ['Bold', 'propriété', 'gras'], ['= True', 'valeur', 'activé']], [['Cells(1, 1)', 'objet', 'la cellule L1C1'], ['ClearContents', 'méthode', 'action : effacer le contenu']]];
    el.innerHTML = `<h4>Décompose une notation pointée</h4>${puces(['Regarder la télé', 'Activer une feuille', "Colorier une cellule", 'Mettre en gras', 'Effacer un contenu'])}<pre></pre><ol class="points"></ol>`;
    const d = i => { qq('[data-i]', el).forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === i)); q('pre', el).innerHTML = code(X[i].map(p => p[0]).join('.').replace(/\.=/g, ' =')); q('.points', el).innerHTML = X[i].map(p => `<li class="p-${norme(p[1])}"><code>${esc(p[0])}</code><small><b>${p[1]}</b>, ${esc(p[2])}</small></li>`).join(''); };
    const norme = s => s[0]; el.onclick = e => { if (e.target.dataset.i) d(+e.target.dataset.i); }; d(0); }
};

return { init: o => { O = o; }, est, page, quitte, enrichit, barre, videTout,
  /* pour la recherche du site */ exercices: TOUS.map(e => ({ h: RACINE + 'labo/' + e.id, t: e.t, d: e.tp ? e.th : 'Exercice, ' + e.th, x: e.but || e.butHtml.replace(/<[^>]+>/g, '') })),
  /* pour l'onglet Exercices */ total: PRAT.length, tp: TP.length, lire: TRACE.length };
})();
