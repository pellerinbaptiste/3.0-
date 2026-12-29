// Dessine une vidéo en direct : chaque scène apparaît au moment où la voix en parle. Unités en « em » : la scène fait 40 em de large sur écran large, 20 em sur téléphone.
const SCENE = (() => {
  const h = s => String(s ?? '').replace(/[&<>"]/g, x => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[x]).replace(/ (?=[:;?!»%€=])/g, '\u00a0').replace(/= (?=\d)/g, '=\u00a0');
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
  const SOMBRE = { titre: 1, grand: 1, quiz: 1, fin: 1 };
  function cree(boite, v, api) { // v : {n, ch, c:[fond, clair, vif], s, l, o, d}
    boite.innerHTML = `<div class="plateau"><div class="scs"></div><div class="bande"><div class="voix" aria-hidden="true"><span class="vf">${'<i></i>'.repeat(5)}</span><span class="vh">${'<i></i>'.repeat(5)}</span></div><p class="sst"></p></div></div>`;
    const P = boite.firstChild, S = P.querySelector('.scs'), st = P.querySelector('.sst'), V = [...P.querySelectorAll('.voix span')]; let k = -1, d = null, lg = '', larg = 0, choix = {};
    ['--fo', '--cl', '--vi'].forEach((n, i) => P.style.setProperty(n, v.c[i]));
    const taille = () => { const r = boite.getBoundingClientRect(); if (!r.width) return; const e = r.width < 620 && r.height > r.width * .8, em = e ? Math.min(r.width / 20, r.height / 25) : Math.min(r.width / 40, r.height / 22.5); P.classList.toggle('etroit', e); P.style.fontSize = em + 'px'; larg = r.width; if (d) ajuste(d); };
    // réduit le texte d'une scène jusqu'à ce que tout tienne
    const trop = c => { const B = c.getBoundingClientRect(), m = parseFloat(getComputedStyle(c).fontSize) * .45, l = c.querySelector('.gr') ? -1 : m; return [...c.querySelectorAll('h1,h2,p,b,.li,.ar,.ca,.fo,.re,.ro,.ro span,.op button,.et span')].some(y => { const r = y.getBoundingClientRect(); if (!r.width) return false; if (r.right > B.right - l || r.bottom > B.bottom - m || r.left < B.left + l || r.top < B.top + l || (y.clientWidth && y.scrollWidth > y.clientWidth + 2)) return true; if (y.tagName === 'H1') return y.closest('.tx') && !P.classList.contains('etroit') && r.right > B.left + B.width * .62; if (y.parentElement.classList.contains('et')) return r.height > y.parentElement.getBoundingClientRect().height; const v = y.closest('.vo'); return v && r.right > v.getBoundingClientRect().right - m; }); };
    const ajuste = x => { let z = SOMBRE[v.s[k]?.k] ? 1.1 : 1.3; x.classList.add('mesure'); x.style.setProperty('--z', z); for (let i = 0; i < 20 && trop(x.firstChild); i++) x.style.setProperty('--z', z *= .95); x.classList.remove('mesure'); return z; };
    const ro = new ResizeObserver(taille); ro.observe(boite);
    function scene(i, sec) {
      const s = v.s[i], x = document.createElement('div'); x.className = `sc k-${s.k}${SOMBRE[s.k] ? ' no' : ''}`; x.innerHTML = `<div class="in">${D[s.k](s, v)}</div>`; x.querySelectorAll('.e svg *,.vo svg *,.orb svg *').forEach(p => p.setAttribute('pathLength', 1));
      [...S.children].forEach(y => { if (sec || y !== d) y.remove(); }); const vieux = d; S.append(x); d = x; k = i; ajuste(x); if (!sec) { x.classList.add('entre'); setTimeout(() => vieux?.remove(), 650); }
      x.querySelectorAll('[data-o]').forEach(b => b.onclick = e => { e.stopPropagation(); if (x.classList.contains('rep')) return; choix[i] = +b.dataset.o; b.classList.add('mien'); api.repond?.(s.r); });
      if (choix[i] != null) x.querySelector(`[data-o="${choix[i]}"]`)?.classList.add('mien');
    }
    function va(t, sec) {
      let i = 0; while (i + 1 < v.s.length && t >= v.s[i + 1].t) i++;
      if (i !== k) scene(i, sec || k < 0 || calme());
      const s = v.s[i]; let n = -1; s.e.forEach((e, j) => { if (t >= e[0]) n = j; });
      d.querySelectorAll('.e').forEach(e => { const j = +e.dataset.e; e.classList.toggle('on', j <= n); e.classList.toggle('act', j === n); });
      if (s.k === 'quiz') { d.classList.toggle('rep', t >= s.r); d.style.setProperty('--dec', Math.max(0, Math.min(1, (t - s.q) / (s.r - s.q)))); d.classList.toggle('pense', t >= s.q && t < s.r); }
      if (s.k === 'courbe') d.style.setProperty('--dec', Math.max(0, Math.min(1, (t - s.t) / Math.max(2, (s.e[1]?.[0] || s.t + 6) - s.t))));
      // sous-titres, mot à mot
      let a = null; for (const l of v.l) { if (l.t[0] - .15 <= t) a = l; else break; } if (a && t > a.f + .7) a = null;
      if (!a) { if (lg) { st.innerHTML = ''; lg = ''; } } else {
        const L = a.p || (a.p = decoupe(a)); let j = 0; while (j + 1 < L.length && t >= a.t[L[j + 1][0]] - .1) j++; const [x, y] = L[j], id = a.t[0] + '/' + j;
        if (lg !== id) { lg = id; st.innerHTML = a.m.slice(x, y).map(m => `<span>${h(m)}</span>`).join(' '); }
        [...st.children].forEach((e, q) => e.classList.toggle('dit', t >= a.t[x + q] - .06));
      }
      const q = a && t < a.f + .05 ? a.q : ''; const niv = q ? parseInt(v.o[Math.floor(t * 5)] || '0', 36) / 35 : 0;
      V.forEach((e, j) => { const on = q === (j ? 'H' : 'F'); e.classList.toggle('on', on); [...e.children].forEach((b, z) => b.style.transform = `scaleY(${on ? .16 + niv * (.45 + .55 * Math.abs(Math.sin(t * (7 + z * 2.3) + z * 1.9))) : .16})`); });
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
