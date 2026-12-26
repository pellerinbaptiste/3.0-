// Moteur des exercices interactifs. JEU.ouvre(boîte, atelier, outils) ; outils = { cartes, qcm, fini(score, total) }.
const JEU = (() => {
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’']/g, ' ').replace(/[^a-z0-9 ]/g, ' ').replace(/^(to|the|a|an|le|la|les|l|un|une|des|du|de) /, '').replace(/\s+/g, ' ').trim();
let chrono = 0;
function ferme() { clearInterval(chrono); chrono = 0; window.speechSynthesis?.cancel(); }
function ouvre(B, a, o) {
  ferme();
  B.innerHTML = `<div class="jtete"><h2 tabindex="-1">${esc(a.titre)}</h2><span class="jscore" role="status"></span><button class="mini" data-j="fin">Fermer</button></div><div class="jcorps"></div>`;
  const C = B.querySelector('.jcorps'), score = t => B.querySelector('.jscore').textContent = t;
  const fin = (g, n, t = '') => { ferme(); o.fini(g, n); C.innerHTML = `<p class="q">${g} sur ${n}</p><p>${t || (g === n ? 'Sans faute.' : 'Recommence : l\'ordre et les questions changent.')}</p><button data-j="encore">Recommencer</button>`; C.querySelector('button').focus(); };
  ({
    calcul() {
      let i = 0, g = 0; const N = 6;
      (function suite() {
        if (i >= N) return fin(g, N);
        const x = a.gen(); score(`${i + 1} sur ${N}`);
        C.innerHTML = `<p class="q">${esc(x.q)}</p>${x.code ? `<pre>${esc(x.code)}</pre>` : ''}<form class="row"><label class="champ">Ta réponse${x.u ? ' (' + esc(x.u) + ')' : ''}<input inputmode="text" autocomplete="off" required></label><button>Valider</button></form><div role="status"></div>`;
        const f = C.querySelector('form'), I = C.querySelector('input'); I.focus({ preventScroll: !i });
        f.onsubmit = e => {
          e.preventDefault(); let s = I.value.replace(/[\s\u202f]/g, '').replace(/−/g, '-').replace(',', '.').replace(/[^\d./-]/g, ''); const m = s.split('/'); const v = m.length === 2 ? m[0] / m[1] : parseFloat(s);
          const info = C.querySelector('[role=status]'); if (!isFinite(v)) { info.innerHTML = '<p>Écris un nombre, par exemple 12,5.</p>'; return; }
          const ok = Math.abs(v - x.rep) <= Math.max(.006, Math.abs(x.rep) * .005); if (ok) g++; i++;
          I.disabled = f.querySelector('button').disabled = true; info.className = ok ? 'juste' : 'faux';
          info.innerHTML = `<p><b>${ok ? 'Juste.' : 'Non, c\'est ' + (Math.round(x.rep * 100) / 100).toLocaleString('fr-FR') + (x.u ? ' ' + esc(x.u) : '') + '.'}</b> ${esc(x.expl)}</p><button type="button">${i < N ? 'Suivant' : 'Voir mon score'}</button>`;
          info.querySelector('button').onclick = suite; info.querySelector('button').focus();
        };
      })();
    },
    saisie() {
      const l = mix(o.cartes).slice(0, 10); let i = 0, g = 0;
      (function suite() {
        if (i >= l.length) return fin(g, l.length);
        const c = l[i]; score(`${i + 1} sur ${l.length}`);
        C.innerHTML = `<p class="q">${esc(c.q)}</p><form class="row"><label class="champ">Ta réponse<input autocomplete="off" autocapitalize="off" spellcheck="false" required></label><button>Valider</button></form><div role="status"></div>`;
        const f = C.querySelector('form'), I = C.querySelector('input'); I.focus({ preventScroll: !i });
        f.onsubmit = e => {
          e.preventDefault(); const bons = [c.r, c.r.replace(/\(.*?\)/g, ''), ...c.r.replace(/\(.*?\)/g, '').split(/[,;/\n]| ou | or /)].map(norm).filter(Boolean), ok = bons.includes(norm(I.value)); if (ok) g++; i++;
          I.disabled = f.querySelector('button').disabled = true; const info = C.querySelector('[role=status]'); info.className = ok ? 'juste' : 'faux';
          info.innerHTML = `<p><b>${ok ? 'Juste.' : 'La réponse attendue :'}</b> ${esc(c.r)}</p><button type="button">${i < l.length ? 'Suivant' : 'Voir mon score'}</button>`;
          info.querySelector('button').onclick = suite; info.querySelector('button').focus();
        };
      })();
    },
    tri() {
      const l = mix(a.items); let i = 0, g = 0; const faits = a.cats.map(() => []);
      (function suite(retour = '') {
        if (i >= l.length) { const t = [...faits]; fin(g, l.length); C.insertAdjacentHTML('beforeend', bacs(t)); return; }
        score(`${i + 1} sur ${l.length}`);
        C.innerHTML = `<p class="q">${esc(l[i][0])}</p><div class="cats">${a.cats.map((c, k) => `<button class="hue${k}" data-k="${k}">${esc(c)}</button>`).join('')}</div><div role="status">${retour}</div>${bacs(faits)}`;
        C.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const [t, k] = l[i], ok = +b.dataset.k === k; if (ok) g++; faits[k].push([t, ok]); i++; suite(`<p class="${ok ? 'juste' : 'faux'}"><b>${ok ? 'Juste.' : 'Non.'}</b> ${esc(t)} : ${esc(a.cats[k])}.</p>`); C.querySelector(`[data-k="${b.dataset.k}"]`)?.focus(); });
      })();
      function bacs(f) { return `<div class="bacs">${a.cats.map((c, k) => `<div class="hue${k}"><b>${esc(c)}</b>${f[k].map(([t, ok]) => `<span>${ok ? '✓' : '✗'} ${esc(t)}</span>`).join('')}</div>`).join('')}</div>`; }
    },
    ordre() {
      let l; do l = mix(a.items); while (l.join() === a.items.join()); const mis = []; let err = 0;
      (function suite(m = '') {
        if (mis.length === a.items.length) { fin(Math.max(0, a.items.length - err), a.items.length, err ? pl(err) : ''); C.insertAdjacentHTML('beforeend', liste()); return; }
        score(`${mis.length} sur ${a.items.length}`);
        C.innerHTML = `<p>${esc(a.desc)} Touche l'étape suivante.</p>${liste()}<div class="ch">${l.filter(x => !mis.includes(x)).map(x => `<button data-o>${esc(x)}</button>`).join('')}</div><div role="status">${m}</div>`;
        C.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { if (b.textContent === a.items[mis.length]) { mis.push(b.textContent); suite(); C.querySelector('[data-o]')?.focus(); } else { err++; b.classList.add('ko'); C.querySelector('[role=status]').innerHTML = '<p class="faux">Pas encore celle-là.</p>'; } });
      })();
      function pl(n) { return `Tout est en place, avec ${n} erreur${n > 1 ? 's' : ''} en chemin.`; }
      function liste() { return `<ol class="mis">${mis.map(x => `<li>${esc(x)}</li>`).join('')}</ol>`; }
    },
    paires() {
      const src = a.paires || (() => { const vus = new Set(); return mix(o.cartes.filter(c => c.r.length <= 70 && c.q.length <= 110 && !vus.has(c.r) && vus.add(c.r))).map(c => [c.q, c.r]); })();
      const l = mix(src).slice(0, 5), G = mix(l.map((x, i) => i)), D = mix(l.map((x, i) => i)); let sel = null, ok = 0, err = 0;
      score('0 sur ' + l.length);
      C.innerHTML = `<p>Touche un élément à gauche, puis son associé à droite.</p><div class="paires"><div>${G.map(i => `<button data-g="${i}" aria-pressed="false">${esc(l[i][0])}</button>`).join('')}</div><div>${D.map(i => `<button data-d="${i}">${esc(l[i][1])}</button>`).join('')}</div></div><div role="status"></div>`;
      C.onclick = e => {
        const b = e.target.closest('[data-g],[data-d]'); if (!b || b.disabled) return; const st = C.querySelector('[role=status]');
        if (b.dataset.g) { C.querySelectorAll('[data-g]').forEach(x => x.setAttribute('aria-pressed', x === b)); sel = b; return; }
        if (!sel) { st.innerHTML = '<p>Choisis d\'abord un élément à gauche.</p>'; return; }
        if (b.dataset.d === sel.dataset.g) { for (const x of [b, sel]) { x.disabled = true; x.classList.add('hue' + ok, 'lie'); } sel.setAttribute('aria-pressed', false); sel = null; ok++; score(`${ok} sur ${l.length}`); st.innerHTML = ''; if (ok === l.length) { C.onclick = null; fin(Math.max(0, l.length - err), l.length); } }
        else { err++; st.innerHTML = '<p class="faux">Pas cette paire.</p>'; b.classList.remove('non'); void b.offsetWidth; b.classList.add('non'); }
      };
    },
    vf() {
      const l = mix(o.qcm); let i = 0, g = 0, t = 60, bon;
      const suite = (m = '') => {
        const q = l[i % l.length]; bon = Math.random() < .5; const rep = bon ? q.choix[q.bonne] : mix(q.choix.filter((_, k) => k !== q.bonne))[0];
        C.innerHTML = `<div class="temps" aria-hidden="true"><i style="width:${t / .6}%"></i></div><small>${esc(q.q)}</small><p class="q">${esc(rep)}</p><div class="row"><button data-v="1">Vrai</button><button class="alt" data-v="0">Faux</button></div><div role="status">${m}</div>`;
        C.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { const ok = (b.dataset.v === '1') === bon; if (ok) g++; i++; const v = b.dataset.v; suite(`<p class="${ok ? 'juste' : 'faux'}"><b>${ok ? 'Juste.' : 'Non.'}</b> ${esc(q.choix[q.bonne])}.</p>`); C.querySelector(`[data-v="${v}"]`).focus(); score(`${g} juste${g > 1 ? 's' : ''}, ${t} s`); });
      };
      suite(); score('60 s');
      chrono = setInterval(() => { if (!B.isConnected || B.hidden) return ferme(); t--; const b = C.querySelector('.temps i'); if (b) b.style.width = t / .6 + '%'; score(`${g} juste${g > 1 ? 's' : ''}, ${t} s`); if (t <= 0) fin(g, Math.max(i, 1), `${i} réponse${i > 1 ? 's' : ''} en une minute.`); }, 1000);
    },
    schema() {
      const mots = mix([...a.cases.map(c => c[3]), ...a.plus]); let sel = null, ok = 0, err = 0; const N = a.cases.length;
      C.innerHTML = `<p>Touche un mot, puis sa case. Il y a ${a.plus.length > 1 ? a.plus.length + ' mots' : 'un mot'} en trop.</p><div class="sch"><div class="dess">${a.svg}${a.cases.map(([x, y, w], i) => `<button class="trou" data-t="${i}" style="left:${x}%;top:${y}%;width:${w}%" aria-label="Case ${i + 1}, vide">${i + 1}</button>`).join('')}</div><div class="banque">${mots.map(m => `<button data-m aria-pressed="false">${esc(m)}</button>`).join('')}</div></div><div role="status"></div>`;
      score('0 sur ' + N); const st = C.querySelector('[role=status]');
      C.onclick = e => {
        const b = e.target.closest('[data-m],[data-t]'); if (!b || b.disabled) return;
        if ('m' in b.dataset) { C.querySelectorAll('[data-m]').forEach(x => x.setAttribute('aria-pressed', x === b)); sel = b; st.innerHTML = ''; return; }
        if (!sel) { st.innerHTML = '<p>Choisis d\'abord un mot.</p>'; return; }
        const c = a.cases[b.dataset.t];
        if (c[3] === sel.textContent) { b.textContent = c[3]; b.setAttribute('aria-label', c[3]); b.classList.add('mis1'); b.disabled = true; sel.remove(); sel = null; ok++; score(`${ok} sur ${N}`); st.innerHTML = '';
          if (ok === N) { C.onclick = null; ferme(); const g = Math.max(0, N - err); o.fini(g, N); st.innerHTML = `<p class="juste"><b>Schéma complet.</b> ${err ? err + ' erreur' + (err > 1 ? 's' : '') + ' en chemin.' : 'Sans faute.'} Redessine-le maintenant de mémoire.</p><button data-j="encore">Recommencer</button>`; C.querySelector('.banque').remove(); st.querySelector('button').focus({ preventScroll: true }); } }
        else { err++; st.innerHTML = '<p class="faux">Pas dans cette case.</p>'; b.classList.remove('non'); void b.offsetWidth; b.classList.add('non'); }
      };
    },
    dictee() {
      const dit = r => r.replace(/\(.*?\)/g, '').split(/[=,;/]| or /)[0].trim(), l = mix(o.cartes.filter(c => { const d = dit(c.r); return d.length > 2 && d.length < 34 && !/…|\.\./.test(d); })).slice(0, 10), Y = window.speechSynthesis; let i = 0, g = 0;
      const voix = () => (Y?.getVoices() || []).filter(v => /^en/i.test(v.lang)).sort((a, b) => /GB/i.test(b.lang) - /GB/i.test(a.lang))[0];
      const parle = (t, v) => { if (!Y) return; Y.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'en-GB'; const x = voix(); if (x) u.voice = x; u.rate = v; Y.speak(u); };
      const muet = () => { const p = C.querySelector('.muet'); if (p) p.hidden = !!voix(); }; if (Y) Y.onvoiceschanged = muet;
      (function suite() {
        if (i >= l.length) return fin(g, l.length); const c = l[i], t = dit(c.r); score(`${i + 1} sur ${l.length}`);
        C.innerHTML = `<div class="row"><button type="button" data-e="1">${i ? 'Réécouter' : 'Écouter'}</button><button type="button" class="alt" data-e=".6">Plus lentement</button><button type="button" class="mini" data-sens>Voir le sens en français</button></div><p class="muet" hidden>Cet appareil n'annonce pas de voix anglaise. Si tu n'entends rien, ajoute une voix anglaise dans ses réglages de synthèse vocale.</p><p class="q sens" hidden>${esc(c.q)}</p><form class="row"><label class="champ">Ce que tu entends<input lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" required></label><button>Valider</button></form><div role="status"></div>`;
        const f = C.querySelector('form'), I = C.querySelector('input'); setTimeout(muet, 700); C.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { parle(t, +b.dataset.e); I.focus(); }); C.querySelector('[data-sens]').onclick = () => C.querySelector('.sens').hidden = false;
        if (i) { I.focus(); parle(t, 1); }
        f.onsubmit = e => { e.preventDefault(); const ok = norm(I.value) === norm(t); if (ok) g++; i++; I.disabled = f.querySelector('button').disabled = true; const s = C.querySelector('[role=status]'); s.className = ok ? 'juste' : 'faux'; s.innerHTML = `<p><b>${ok ? 'Juste.' : 'C\'était :'}</b> ${esc(t)}. En français : ${esc(c.q)}.</p><button type="button">${i < l.length ? 'Suivant' : 'Voir mon score'}</button>`; s.querySelector('button').onclick = suite; s.querySelector('button').focus(); };
      })();
    },
    examen() {
      const F = a.f, vieux = o.notes(), nb = v => v.toLocaleString('fr-FR', { maximumFractionDigits: 1 });
      C.innerHTML = `<p class="q">${F.n} questions, ${F.min} minutes</p><p>${esc(F.dit)}</p><p>Tu peux revenir en arrière et laisser une question sans réponse. La correction arrive à la fin.</p>${vieux.length ? `<p><b>Tes dernières notes :</b> ${vieux.slice(0, 5).map(x => `${nb(x.note)}/20 le ${new Date(x.t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}`).join(', ')}.</p>` : ''}<button data-go>Commencer</button>`;
      C.querySelector('[data-go]').onclick = () => {
        const l = o.tirage(), rep = l.map(() => null), T = Date.now() + F.min * 6e4; let i = 0, sur = false;
        const lit = s => { const z = s.replace(/[\s\u202f]/g, '').replace(/−/g, '-').replace(',', '.').replace(/[^\d./-]/g, '').split('/'); return z[0] === '' ? NaN : z.length === 2 ? z[0] / z[1] : parseFloat(z[0]); };
        const bon = k => l[k].num ? Math.abs(lit(rep[k]) - l[k].rep) <= Math.max(.006, Math.abs(l[k].rep) * .005) : rep[k] === l[k].bon;
        const temps = () => { const s = Math.max(0, Math.round((T - Date.now()) / 1000)), t = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); const e = B.querySelector('.horl'); if (e) e.textContent = t; if (s === 300 || s === 60) score(s / 60 + ' min restante' + (s > 60 ? 's' : '')); if (!s) rend(); };
        const vue = foc => {
          const q = l[i]; C.innerHTML = `<div class="exb"><b class="horl"></b><span>Question ${i + 1} sur ${l.length}</span><button class="alt" data-fin>${sur ? `Rendre avec ${rep.filter(x => x === null).length} sans réponse ?` : 'Rendre la copie'}</button></div><p class="q" tabindex="-1">${esc(q.q)}</p>${q.code ? `<pre>${esc(q.code)}</pre>` : ''}${q.num ? `<label class="champ">Ta réponse${q.u ? ' (' + esc(q.u) + ')' : ''}<input inputmode="text" autocomplete="off" value="${esc(rep[i] ?? '')}"></label>` : `<div class="ch">${q.choix.map((c, k) => `<button data-c="${k}" aria-pressed="${rep[i] === c}">${esc(c)}</button>`).join('')}</div>`}<div class="row pied">${i ? '<button class="alt" data-p>Précédente</button>' : ''}${i < l.length - 1 ? '<button data-n>Suivante</button>' : ''}</div><div class="nums">${l.map((_, k) => `<button data-q="${k}" class="${rep[k] !== null ? 'rep' : ''}" ${k === i ? 'aria-current="true"' : ''} aria-label="Question ${k + 1}${rep[k] !== null ? ', répondue' : ''}">${k + 1}</button>`).join('')}</div>`;
          temps(); if (foc) C.querySelector(foc)?.focus({ preventScroll: true });
          const I = C.querySelector('input'); if (I) { I.oninput = () => { rep[i] = I.value.trim() || null; C.querySelector(`[data-q="${i}"]`).classList.toggle('rep', rep[i] !== null); }; I.onkeydown = e => { if (e.key === 'Enter' && i < l.length - 1) { i++; vue('.q'); } }; }
        };
        C.onclick = e => {
          const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
          if ('fin' in d) { if (sur || !rep.includes(null)) return rend(); sur = true; return vue('[data-fin]'); } sur = false;
          if (d.c) { const c = l[i].choix[d.c]; rep[i] = rep[i] === c ? null : c; vue(`[data-c="${d.c}"]`); } else if ('n' in d) { i++; vue('.q'); } else if ('p' in d) { i--; vue('.q'); } else if (d.q) { i = +d.q; vue('.q'); }
        };
        function rend() {
          ferme(); C.onclick = null; let j = 0, f = 0; const R = l.map((q, k) => { const r = rep[k] === null ? null : bon(k); if (r) j++; else if (r === false) f++; return r; }), pts = j * F.ok + f * F.ko, note = Math.round(Math.max(0, pts) / (l.length * F.ok) * 200) / 10;
          score(''); o.note(note); R.forEach((r, k) => { if (l[k].h) o.retient(l[k], r === true); }); o.fini(note, 20);
          const vaut = q => q.num ? (Math.round(q.rep * 100) / 100).toLocaleString('fr-FR') + (q.u ? ' ' + q.u : '') : q.bon;
          C.innerHTML = `<p class="note20" tabindex="-1"><b>${nb(note)}</b> sur 20</p><p>${j} juste${j > 1 ? 's' : ''}, ${f} fausse${f > 1 ? 's' : ''}, ${l.length - j - f} sans réponse.${F.ko ? ` Les erreurs t'ont coûté ${f} point${f > 1 ? 's' : ''} sur ${l.length * F.ok}.` : ''} ${l.some((q, k) => q.h && R[k] !== true) ? 'Les questions de cours manquées sont dans ton carnet d\'erreurs.' : ''}</p><button data-j="encore">Refaire un examen</button><h3 class="esp">Correction</h3><ol class="corr">${l.map((q, k) => `<li><p><b>${k + 1}. ${esc(q.q)}</b></p>${q.code ? `<pre>${esc(q.code)}</pre>` : ''}<p class="${R[k] ? 'juste' : 'faux'}"><b>${R[k] ? 'Juste :' : R[k] === null ? 'Sans réponse. Il fallait :' : 'Raté. Il fallait :'}</b> ${esc(vaut(q))}${R[k] === false ? ` <span>(tu as mis : ${esc(rep[k])})</span>` : ''}</p>${q.expl ? `<p>${esc(q.expl)}</p>` : ''}</li>`).join('')}</ol>`;
          C.querySelector('.note20').focus({ preventScroll: true }); B.scrollIntoView({ block: 'start', behavior: 'instant' });
        }
        vue('.q'); chrono = setInterval(() => { if (!B.isConnected || !C.isConnected) return ferme(); temps(); }, 1000);
      };
    }
  })[a.t]();
  B.onclick = e => { const j = e.target.dataset?.j; if (j === 'encore') ouvre(B, a, o); if (j === 'fin') { ferme(); o.quitte(); } };
}
return { ouvre, ferme };
})();
