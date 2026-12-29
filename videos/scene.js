// Dessine une vidéo en direct (les dessins animés viennent de dessin.js et de videos/dessins-<matière>.js) : chaque scène apparaît au moment où la voix en parle. Unités en « em » : la scène fait 40 em de large sur écran large, 20 em sur téléphone.
const SCENE = (() => {
  const h = s => String(s ?? '').replace(/\{([^~}]*)~[^}]*\}/g, '$1').replace(/[&<>"]/g, x => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[x]).replace(/ (?=[:;?!»%€=])/g, '\u00a0').replace(/= (?=\d)/g, '=\u00a0');
  const ic = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${(window.ICONES || {})[n] || '<circle cx="12" cy="12" r="9"/>'}</svg>`;
  const el = (i, c, x, tag = 'div', a = '') => `<${tag} class="e ${c}" data-e="${i}" ${a}>${x}</${tag}>`;
  const EMS = s => s.replace(/\^([\d,]+)/g, '<sup>$1</sup>');
  const D = {
    titre: (s, v) => `<div class="orb"><i></i><i></i><i></i>${ic(s.a[0])}</div><div class="tx"><p class="ti0">${h(v.ch)}</p><h1>${h(v.n)}</h1></div>`,
    liste: s => `<div class="vo">${ic(s.a[0])}<h2>${h(s.a[1])}</h2></div><div class="co">${s.e.map(([, x], i) => el(i, 'li', `<span class="pic">${ic(x[0])}</span><div><b>${h(x[1])}</b>${x[2] ? `<p>${h(x[2])}</p>` : ''}</div>`)).join('')}</div>`,
    arret: s => `<div class="vo">${ic(s.a[0])}<h2>${h(s.a[1])}</h2>${s.a[2] ? `<p>${h(s.a[2])}</p>` : ''}</div><div class="co">${s.e.map(([, x], i) => el(i, 'ar', `<i>${h(x[0])}</i><b>${h(x[1])}</b>`)).join('')}</div>`,
    duel: s => { const pair = s.e.every(([, x]) => x[0] && x[1]), c = (x, i, k) => x[k] ? el(i, k ? 'd' : 'g', `<p>${h(x[k])}</p>`) : '', t = k => `<b class="${k ? 'd' : 'g'}">${h(s.a[k + 1])}</b>`; return `<h2>${h(s.a[0])}</h2>` + (pair ? `<div class="gr">${t(0)}${t(1)}${s.e.map(([, x], i) => c(x, i, 0) + c(x, i, 1)).join('')}</div>` : `<div class="gr">${[0, 1].map(k => `<div>${t(k)}${s.e.map(([, x], i) => c(x, i, k)).join('')}</div>`).join('')}</div>`); },
    pyr: s => { const n = s.e.length; return `<h2>${h(s.a[0])}</h2><div class="py">${s.e.map(([, x], i) => { const a = 52 + 48 * i / Math.max(1, n - 1), b = 52 + 48 * Math.max(0, i - .86) / Math.max(1, n - 1); return el(i, 'et', `<span>${h(x[0])}</span>`, 'div', `style="width:${a}%;--p:${(a - (i ? b : a * .86)) / a * 50}%"`); }).join('')}</div>`; },
    frise: s => `<h2>${h(s.a[0])}</h2><div class="fr" style="--n:${s.e.length}">${s.e.map(([, x], i) => el(i, 'ev', `<b>${h(x[0])}</b><u></u><p>${h(x[1])}</p>`)).join('')}</div>`,
    flux: s => `<h2>${h(s.a[0])}</h2><div class="fl">${s.e.map(([, x], i) => el(i, 'ca', `<span class="pic">${ic(x[0])}</span><div><b>${h(x[1])}</b>${x[2] ? `<p>${h(x[2])}</p>` : ''}</div>`)).join('')}</div>`,
    grand: s => `<div class="orb"><i></i><i></i><i></i>${ic(s.a[0])}</div><div class="tx"><p class="ti0">${h(s.a[1])}</p><h1>${h(s.a[2])}</h1></div>`,
    quiz: s => `<div class="qh"><h1>${h(s.a[0])}</h1><svg class="ch" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><circle class="tr" cx="12" cy="12" r="10" pathLength="1"/><path d="M9.6 9.2a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2.9-1.2 1.8M12 16.4v.1"/></svg></div><div class="op">${s.a.slice(1).map((x, i) => `<button data-o="${i}" ${x[0] === '*' ? 'data-ok' : ''}><span>${h(x.replace(/^\*\s*/, ''))}</span></button>`).join('')}</div>`,
    fin: s => `<h2>À retenir</h2><div class="co">${s.e.map(([, x], i) => el(i, 're', `${ic('circle-check')}<b>${h(x.join(' '))}</b>`)).join('')}</div>`,
    calc: s => `<h2>${h(s.a[0])}</h2><div class="ca2">${s.e.map(([, x], i) => el(i, /^=/.test(x[0]) ? 'fo res' : 'fo', EMS(h(x.join(' | '))))).join('')}</div>`,
    table: s => `<h2>${h(s.a[0])}</h2><div class="tb" style="--k:${s.a.length - 1};--l:${s.e.length + 1}"><div class="ro te">${['', ...s.a.slice(1)].slice(s.e[0] && s.e[0][1].length < s.a.length ? 1 : 0).map(x => `<span>${h(x)}</span>`).join('')}</div>${s.e.map(([, x], i) => el(i, 'ro' + (/^total/i.test(x[0]) ? ' tot' : ''), x.map(y => `<span>${h(y)}</span>`).join(''))).join('')}</div>`,
    courbe: s => { const X = t => 6 + 86 * t / 115, Y = t => 50 - 4.1 * Math.exp(.02 * t), P = Array.from({ length: 60 }, (_, i) => 115 * i / 59).map((t, i) => (i ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(t).toFixed(1)).join(''); return `<h2>${h(s.a[0])}</h2><svg class="cb" viewBox="0 0 100 56"><path class="ax" d="M6 2V50H97"/><path class="tr" pathLength="1" d="${P}"/>${[35, 115].map((t, i) => s.e[i] ? `<g class="e pt" data-e="${i}"><path class="ax" stroke-dasharray="1.2 1.4" d="M${X(t)} ${Y(t)}V50"/><circle cx="${X(t)}" cy="${Y(t)}" r="1.8"/><text x="${X(t) + (i ? -3 : 2)}" y="${Y(t) - (i ? 2.4 : 6)}">${h(s.e[i][1][0])}</text></g>` : '').join('')}</svg>`; }
  };
  // Vidéo en dessin animé : le dessin d'un côté, les points du cours de l'autre
  const pt = (i, t, a, b, c = '') => el(i, 'pt ' + c, (t ? `<small>${h(t)}</small>` : '') + `<b>${h(a)}</b>` + (b ? `<p>${h(b)}</p>` : ''));
  const pts = (t, s, f) => `<h2>${h(t)}</h2><div class="pts">${s.e.map(([, x], i) => f(x, i)).join('')}</div>`, LARGE = { calc: 1, table: 1, pyr: 1, courbe: 1 };
  const N = {
    titre: (s, v) => `<div class="gt"><p class="ti0">${h(v.ch)}</p><h1>${h(v.n)}</h1></div>`, grand: s => `<div class="gt"><p class="ti0">${h(s.a[1])}</p><h1>${h(s.a[2])}</h1></div>`,
    liste: s => pts(s.a[1], s, (x, i) => pt(i, '', x[1], x[2])), flux: s => pts(s.a[0], s, (x, i) => pt(i, i + 1, x[1], x[2], 'suite')), frise: s => pts(s.a[0], s, (x, i) => pt(i, x[0], x[1], '', 'date')), arret: s => pts(s.a[1], s, (x, i) => pt(i, x[0], x[1])),
    duel: s => pts(s.a[0], s, (x, i) => [0, 1].map(k => x[k] ? pt(i, s.a[k + 1], x[k], '', k ? 'cd' : 'cg') : '').join('')), fin: s => D.fin(s), quiz: s => D.quiz(s)
  };
  // la ligne de dessin à montrer : scène i, élément n
  function ligne(T, v, i, n, fini) {
    const s = v.s[i], dec = x => String(x || 'vide:').split(':')[0], prec = () => { for (let j = i; j >= 0; j--) for (let m = v.s[j].e.length - 1; m >= -1; m--) { const x = T[m < 0 ? j : j + '.' + m]; if (x && x !== '=') return dec(x); } return 'vide'; };
    if (s.k === 'quiz') return fini ? T[i + '.r'] || prec() + ': f.bras.content.saute@24 ; oui.g@50,18 ; h.leve.content@76' : T[i] || prec() + ': f.pense.doute@24 ; question.g.balance@50,18 ; h.parle@76';
    if (s.k === 'fin') return T[i] || prec() + ': ' + ['f.pointe.content@30 ; h.hanches.content@70', 'f.leve.content@30 ; h.pouce.pointe@70', 'h.parle.content@30 ; f.croise.content@70'][i % 3].replace('.pouce', '');
    if (LARGE[s.k]) return T[i] || dec(prec()) + ': ' + (i % 2 ? 'f' : 'h') + '.pointe.content@44';
    if (n < 0) return T[i] || dec(T[i + '.0']) + ': ' + (i % 2 ? 'f.parle@30 ; h.pense@70' : 'h.parle@30 ; f.pense@70');
    while (n > 0 && T[i + '.' + n] === '=') n--; return T[i + '.' + n] || T[i] || prec() + ': f.parle@30 ; h.parle@70';
  }
  const debut = (T, s, i, n) => { while (n > 0 && T[i + '.' + n] === '=') n--; return n < 0 || LARGE[s.k] || s.k === 'fin' ? s.t : s.e[n][0]; };
  const SOMBRE = { titre: 1, grand: 1, quiz: 1, fin: 1 };
  function cree(boite, v, api) {
    const T = window.DESSIN_OK !== false && window.DESSINS?.[v.mat]?.[v.i], qui = q => window.DESSIN_OK === false ? '<i></i>'.repeat(5) : DESSIN.portrait(q); // v : {n, ch, c:[fond, clair, vif], s, l, o, d}
    boite.innerHTML = `<div class="plateau"><div class="scs"></div><div class="bande"><div class="voix" aria-hidden="true"><span class="vf">${qui('f')}</span><span class="vh">${qui('h')}</span></div><p class="sst"></p></div></div>`;
    const P = boite.firstChild, S = P.querySelector('.scs'), st = P.querySelector('.sst'), V = [...P.querySelectorAll('.voix span')]; let k = -1, d = null, im = '', lg = '', larg = 0, choix = {}, dt = -1, pa = '';
    ['--fo', '--cl', '--vi'].forEach((n, i) => P.style.setProperty(n, v.c[i]));
    const taille = () => { const r = boite.getBoundingClientRect(); if (!r.width) return; const e = r.width < 620 && r.height > r.width * .8, em = e ? Math.min(r.width / 20, r.height / 25) : Math.min(r.width / 40, r.height / 22.5); P.classList.toggle('etroit', e); P.style.fontSize = em + 'px'; larg = r.width; if (d) { ajuste(d); if (T && dt >= 0) image(dt, true); } };
    // réduit le texte d'une scène jusqu'à ce que tout tienne
    const trop = c => { const B = c.getBoundingClientRect(), m = parseFloat(getComputedStyle(c).fontSize) * .45, l = c.querySelector('.gr') ? -1 : m; return [...c.querySelectorAll('h1,h2,p,b,small,.pt,.li,.ar,.ca,.fo,.re,.ro,.ro span,.op button,.et span')].some(y => { const r = y.getBoundingClientRect(); if (!r.width) return false; if (r.right > B.right - l || r.bottom > B.bottom - m || r.left < B.left + l || r.top < B.top + l || (y.clientWidth && y.scrollWidth > y.clientWidth + 2)) return true; if (y.tagName === 'H1') return y.closest('.tx') && !P.classList.contains('etroit') && r.right > B.left + B.width * .62; if (y.parentElement.classList.contains('et')) return r.height > y.parentElement.getBoundingClientRect().height; const v = y.closest('.vo'); return v && r.right > v.getBoundingClientRect().right - m; }); };
    // longue liste : quatre points à la fois, pour garder un texte lisible
    const fen = (x, a) => [...x.querySelectorAll('.pt')].forEach((y, j) => y.classList.toggle('hors', a >= 0 && (j < a || j > a + 3)));
    const longue = x => T && !P.classList.contains('etroit') && x.querySelectorAll('.pt').length > 4 ? x.querySelectorAll('.pt').length - 4 : -1, rang = x => { const L = longue(x), t = dt; if (L < 0) return -1; let n = -1; v.s[k].e.forEach((e, j) => { if (t >= e[0]) n = j; }); let j = -1; x.querySelectorAll('.pt').forEach((y, q) => { if (+y.dataset.e <= n) j = q; }); return Math.max(0, j - 3); };
    const ajuste = x => { let z = SOMBRE[v.s[k]?.k] ? 1.1 : 1.3; x.classList.add('mesure'); x.style.setProperty('--z', z); for (let a = Math.min(0, longue(x)), f = longue(x); a <= f; a++) { fen(x, a); for (let i = 0; i < 20 && trop(x.firstChild); i++) x.style.setProperty('--z', z *= .95); } fen(x, rang(x)); x.classList.remove('mesure'); return z; };
    const ro = new ResizeObserver(taille); ro.observe(boite);
    function scene(i, sec) {
      const s = v.s[i], x = document.createElement('div'); x.className = `sc k-${s.k}${SOMBRE[s.k] ? ' no' : ''}${T ? ' toons' + (LARGE[s.k] ? ' large' : '') + (LARGE[s.k] || s.k === 'quiz' || s.k === 'fin' ? ' reduite' : '') : ''}`; x.innerHTML = T ? `<div class="in">${(N[s.k] || D[s.k])(s, v)}</div><div class="ig"></div>` : `<div class="in">${D[s.k](s, v)}</div>`; im = ''; x.querySelectorAll('.e svg *,.vo svg *,.orb svg *').forEach(p => p.setAttribute('pathLength', 1));
      [...S.children].forEach(y => { if (sec || y !== d) y.remove(); }); const vieux = d; S.append(x); d = x; k = i; ajuste(x); if (!sec) { x.classList.add('entre'); setTimeout(() => vieux?.remove(), 650); }
      x.querySelectorAll('[data-o]').forEach(b => b.onclick = e => { e.stopPropagation(); if (x.classList.contains('rep')) return; choix[i] = +b.dataset.o; b.classList.add('mien'); api.repond?.(s.r); });
      if (choix[i] != null) x.querySelector(`[data-o="${choix[i]}"]`)?.classList.add('mien');
    }
    // le dessin du moment ; --el : temps déjà écoulé depuis son début, pour que tout tombe juste même après un saut
    function image(t, sec) {
      const s = v.s[k]; let n = -1; s.e.forEach((e, j) => { if (t >= e[0]) n = j; }); const fini = s.k === 'quiz' && t >= s.r, x = ligne(T, v, k, n, fini), t0 = fini ? s.r : debut(T, s, k, n), id = x + '|' + t0; if (id === im && !sec) return;
      const g = d.querySelector('.ig'), a = g.lastElementChild, y = document.createElement('div'), dc = x.split(':')[0], r = d.classList.contains('reduite') && P.classList.contains('etroit'); y.className = 'im'; y.dataset.d = dc; y.style.setProperty('--el', Math.max(0, t - t0).toFixed(2) + 's'); y.innerHTML = DESSIN.dessine(x, v.c, r ? 'xMidYMid meet' : 'xMidYMin slice'); im = id;
      if (a && !sec && a.dataset.d !== dc) { y.classList.add('neuf'); setTimeout(() => a.remove(), 600); } else [...g.children].forEach(z => z.remove()); g.append(y);
    }
    function va(t, sec) {
      dt = t;
      let i = 0; while (i + 1 < v.s.length && t >= v.s[i + 1].t) i++;
      if (i !== k) scene(i, sec || k < 0 || calme());
      const s = v.s[i]; let n = -1; s.e.forEach((e, j) => { if (t >= e[0]) n = j; });
      if (T) { image(t, sec); const z = i + '.' + n; if (z !== pa) { pa = z; P.classList.toggle('avant', n < 0); fen(d, rang(d)); if (P.classList.contains('etroit')) { d.querySelectorAll('.e').forEach(e => { e.classList.toggle('act', +e.dataset.e === n); }); ajuste(d); } } }
      d.querySelectorAll('.e').forEach(e => { const j = +e.dataset.e; e.classList.toggle('on', j <= n); e.classList.toggle('act', j === n); });
      if (s.k === 'quiz') { d.classList.toggle('rep', t >= s.r); d.style.setProperty('--dec', Math.max(0, Math.min(1, (t - s.q) / (s.r - s.q)))); d.classList.toggle('pense', t >= s.q && t < s.r); }
      if (s.k === 'courbe') d.style.setProperty('--dec', Math.max(0, Math.min(1, (t - s.t) / Math.max(2, (s.e[1]?.[0] || s.t + 6) - s.t))));
      // sous-titres, mot à mot
      let a = null; for (const l of v.l) { if (l.t[0] - .15 <= t) a = l; else break; } if (a && t > a.f + .7) a = null;
      if (!a) { if (lg) { st.innerHTML = ''; lg = ''; } } else {
        const L = a.p || (a.p = decoupe(a)); let j = 0; while (j + 1 < L.length && t >= a.t[L[j + 1][0]] - .1) j++; const [x, y] = L[j], id = a.t[0] + '/' + j;
        if (lg !== id) { lg = id; st.innerHTML = a.m.slice(x, y).map(m => `<span>${h(m)}</span>`).join(' '); st.classList.toggle('long', st.textContent.length > 74); }
        [...st.children].forEach((e, q) => e.classList.toggle('dit', t >= a.t[x + q] - .06));
      }
      const q = a && t < a.f + .05 ? a.q : ''; const niv = q ? parseInt(v.o[Math.floor(t * 5)] || '0', 36) / 35 : 0;
      V.forEach((e, j) => e.classList.toggle('on', q === (j ? 'H' : 'F')));
      // les bouches : ouvertes selon le son, avec un battement de syllabes
      if (P.dataset.q !== q) P.dataset.q = q; P.style.setProperty('--bo', q ? Math.min(1, .12 + niv * (.35 + .75 * Math.abs(Math.sin(t * 13) * Math.sin(t * 7.3 + 1)))).toFixed(2) : 0);
    }
    const calme = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
    taille(); document.fonts?.ready.then(() => d && ajuste(d));
    return { va, taille, fini() { ro.disconnect(); boite.innerHTML = ''; }, plateau: P, ajuste: () => d && ajuste(d) };
  }
  function decoupe(l) { // morceaux d'environ 60 caractères, coupés de préférence après une ponctuation
    const L = []; let a = 0, n = 0; l.m.forEach((m, i) => { n += m.length + 1; const reste = l.m.slice(i + 1).join(' ').length; if (i + 1 < l.m.length && reste > 12 && ((/[.?!]$/.test(m) && n > 22) || (/,$/.test(m) && n > 42) || n > 66)) { L.push([a, i + 1]); a = i + 1; n = 0; } }); L.push([a, l.m.length]); return L;
  }
  return { cree, ic, h };
})();
