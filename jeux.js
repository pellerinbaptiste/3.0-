// Moteur des exercices interactifs. JEU.ouvre(boîte, atelier, outils) ; outils = { cartes, qcm, fini(score, total) }.
const JEU = (() => {
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’']/g, ' ').replace(/[^a-z0-9 ]/g, ' ').replace(/^(to|the|a|an|le|la|les|l|un|une|des|du|de) /, '').replace(/\s+/g, ' ').trim();
let chrono = 0;
function ferme() { clearInterval(chrono); chrono = 0; }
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
    }
  })[a.t]();
  B.onclick = e => { const j = e.target.dataset?.j; if (j === 'encore') ouvre(B, a, o); if (j === 'fin') { ferme(); o.quitte(); } };
}
return { ouvre, ferme };
})();
