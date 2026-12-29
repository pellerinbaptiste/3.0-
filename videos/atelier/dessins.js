// Dessins des vidéos. « node dessins.js liste droit d1 » : ce que dit chaque passage ; « node dessins.js monte » : scripts/dessins-<matière>*.txt -> videos/dessins-<matière>.js, avec contrôle.
const fs = require('fs'), V = __dirname + '/..', [, , act, mat, ...chap] = process.argv; global.window = { VIDEOS: {} }; global.VIDEOS = window.VIDEOS;
const D = eval(fs.readFileSync(V + '/dessin.js', 'utf8') + ';DESSIN'), charge = m => { eval(fs.readFileSync(`${V}/${m}.js`, 'utf8')); return Object.entries(window.VIDEOS[m]).flatMap(([c, x]) => x.v.map(v => [c, v])); };
const LARGE = { calc: 1, table: 1, pyr: 1, courbe: 1, fin: 1, quiz: 1 };
if (act === 'liste') for (const [c, v] of charge(mat)) {
  if (chap.length && !chap.includes(c) && !chap.includes(v.i)) continue; const L = [`# ${v.i} ${v.n}`], E = [];
  v.s.forEach((s, i) => { E.push([s.t, `${i} [${s.k}] ${s.k === 'quiz' ? s.a[0] : s.a.join(' | ')}`]); if (!LARGE[s.k]) s.e.forEach((e, j) => E.push([e[0], `  ${i}.${j} ${e[1].join(' | ')}`])); });
  v.l.forEach(l => { let t = l[2] / 100; const m = l[1].split(' '), ec = l[3].split(' ').map(Number); let a = [], t0 = t; m.forEach((x, k) => { a.push([t, x]); t += (ec[k] || 0) / 100; }); E.push([t0, null, a]); });
  const M = []; E.forEach(e => e[2] ? e[2].forEach(x => M.push([x[0], 0, x[1]])) : M.push([e[0] - .01, 1, e[1]])); M.sort((a, b) => a[0] - b[0] || b[1] - a[1]); let o = ''; for (const x of M) o += x[1] ? '\n' + x[2] + ' » ' : x[2] + ' '; console.log(L[0] + o);
}
if (act === 'monte') {
  const F = fs.readdirSync(__dirname + '/scripts').filter(f => /^dessins-.*\.txt$/.test(f)), O = {}; let faux = 0;
  for (const f of F) { const m = f.match(/^dessins-([a-z]+)/)[1]; O[m] ||= {}; let v = null; fs.readFileSync(__dirname + '/scripts/' + f, 'utf8').split('\n').forEach((l, n) => { l = l.trim(); if (!l) return; if (l[0] === '#') { v = O[m][l.slice(1).trim().split(' ')[0]] = {}; return; } const x = l.match(/^(\d+(?:\.(?:\d+|r))?) (.+)$/); if (!x) { faux++; return console.log(f, n + 1, 'ligne illisible :', l.slice(0, 80)); } if (v[x[1]]) { faux++; console.log(f, n + 1, 'doublon', x[1]); } v[x[1]] = x[2]; if (x[2] !== '=') for (const e of D.erreurs(x[2])) { faux++; console.log(f, n + 1, e); } }); }
  for (const m in O) { let nb = 0; for (const [, v] of charge(m)) { const T = O[m][v.i]; if (!T) { console.log(m, v.i, 'sans dessin'); continue; } const cle = new Set(); v.s.forEach((s, i) => { cle.add('' + i); cle.add(i + '.r'); s.e.forEach((_, j) => cle.add(i + '.' + j)); if (s.k === 'titre' || s.k === 'grand') { if (!T[i]) { faux++; console.log(v.i, 'manque', i); } } else if (!LARGE[s.k]) s.e.forEach((_, j) => { if (!T[i + '.' + j]) { faux++; console.log(v.i, 'manque', i + '.' + j); } }); }); for (const k in T) { nb++; if (!cle.has(k)) { faux++; console.log(v.i, 'en trop', k); } } }
    fs.writeFileSync(`${V}/dessins-${m}.js`, `(window.DESSINS ||= {}).${m} = ` + JSON.stringify(O[m]) + ';\n'); console.log(m, nb, 'dessins', Math.round(fs.statSync(`${V}/dessins-${m}.js`).size / 1024), 'Ko'); }
  console.log(faux, 'erreurs');
}
