// Rendu : node rendu.js <dossier de travail> <id> [apercu]. Le dossier contient <id>.wav, <id>.json, fonts/ et icones/
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const [D, id, ap] = process.argv.slice(2), V = { ...require('./scenarios-droit.js'), ...require('./scenarios-droit2.js') }[id], T = JSON.parse(fs.readFileSync(`${D}/${id}.json`));
V.p = id.split('-')[1]; // partie du chapitre, pour les vidéos par section
(async () => {
  const IC = {}; for (const f of fs.readdirSync(D + '/icones')) IC[f.slice(0, -4)] = fs.readFileSync(`${D}/icones/${f}`, 'utf8').replace(/<!--.*?-->/gs, '').replace(/ (class|width|height|stroke-width)="[^"]*"/g, (m, a, o, s) => o < s.indexOf('>', s.indexOf('<svg')) ? '' : m);
  const h = `${D}/${id}.html`; fs.writeFileSync(h, fs.readFileSync(__dirname + '/scene.html', 'utf8').replaceAll('FONTS', 'file://' + D + '/fonts'));
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: ap ? .5 : 1.5 }); p.on('pageerror', e => { console.log('ERREUR', e.message); process.exit(1); });
  await p.goto('file://' + h); await p.evaluate(([v, t, i]) => init(v, t, i), [V, T, IC]); await p.evaluate(() => document.fonts.ready); await p.evaluate(() => Promise.all(['T', 'B'].map(f => document.fonts.load('700 30px ' + f))));
  const bs = T.s.flat(), F = `${D}/im_${id}`; fs.rmSync(F, { recursive: true, force: true }); fs.mkdirSync(F);
  if (ap) { console.log(id, await p.evaluate(() => { render(0); return deborde(); })); let n = 0; for (const s of T.s) { const t = V.s[n].k === 'quiz' ? s[1].t + 1.2 : s.at(-1).f + .3; await p.evaluate(x => render(x), t); await p.screenshot({ path: `${F}/${String(n++).padStart(2, '0')}.jpg`, type: 'jpeg' }); } return b.close(); }
  // Images : 30 par seconde pendant les animations, une seule pendant les pauses
  const N = Math.ceil(T.d * 30), an = new Uint8Array(N + 1); for (const s of T.s) { const z = (a, c, k = 1) => { for (let i = Math.max(0, Math.floor(a * 30)); i <= Math.min(N, c * 30); i++) if (i % k === 0) an[i] = 1; }; for (const x of s) z(x.t - .4, x.t + 1.35); z(s.at(-1).f, s.at(-1).f + .5); if (V.s[T.s.indexOf(s)].k === 'quiz') z(s[0].f, s[1].t, 2); }
  an[0] = 1; const L = []; for (let i = 0; i < N; i++) if (an[i]) L.push(i); let txt = '';
  for (let q = 0; q < L.length; q++) { const f = `${F}/${L[q]}.jpg`; await p.evaluate(x => render(x), L[q] / 30); await p.screenshot({ path: f, type: 'jpeg', quality: 93 }); txt += `file '${f}'\nduration ${(((L[q + 1] ?? N) - L[q]) / 30).toFixed(5)}\n`; }
  txt += `file '${F}/${L.at(-1)}.jpg'\n`; fs.writeFileSync(F + '.txt', txt); await b.close();
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', F + '.txt', '-i', `${D}/${id}.wav`, '-r', '30', '-c:v', 'libx264', '-preset', 'medium', '-crf', '23', '-tune', 'animation', '-pix_fmt', 'yuv420p', '-g', '150', '-af', 'loudnorm=I=-16:TP=-1.5', '-ar', '44100', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', '-t', String(T.d), `${D}/${id}.mp4`]);
  console.log(id, L.length, 'images', (fs.statSync(`${D}/${id}.mp4`).size / 1e6).toFixed(1), 'Mo'); fs.rmSync(F, { recursive: true });
})();
