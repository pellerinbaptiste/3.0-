// Écrit videos/<matière>.js (durées, moments clés, texte dit) et copie les vidéos et leur affiche. node liste.js <dossier de travail> <matière>
const fs = require('fs'), { execFileSync } = require('child_process'), [D, m] = process.argv.slice(2), V = { ...require(`./scenarios-${m}.js`), ...(fs.existsSync(`${__dirname}/scenarios-${m}2.js`) ? require(`./scenarios-${m}2.js`) : {}) }, O = {}; // « 2 » : une vidéo par section, à deux voix
for (const id in V) {
  const T = JSON.parse(fs.readFileSync(`${D}/${id}.json`)), M = V[id].s.map((s, i) => [Math.max(0, +(T.s[i][0].t - .35).toFixed(1)), s.k === 'titre' ? 'Introduction' : s.k === 'fin' ? 'À retenir' : s.k === 'quiz' ? (V[id].n === 'Examen' ? s.q.replace(/\.$/, '') : 'Question') : s.k === 'arret' ? `L'arrêt ${s.t}` : s.t]);
  O[id] = { t: V[id].nom, d: Math.round(T.d), m: M, c: T.s.flat().flatMap(b => b.r ? b.r.map(([v, t, f, x]) => [t, f + .1, x, v]) : [[b.t, +(b.f + .3).toFixed(2), b.x]]) };
  if (fs.existsSync(`${D}/${id}.mp4`)) { fs.copyFileSync(`${D}/${id}.mp4`, `${__dirname}/../${m}-${id}.mp4`); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', '3', '-i', `${D}/${id}.mp4`, '-frames:v', '1', '-vf', 'scale=1280:-1', '-q:v', '3', `${__dirname}/../${m}-${id}.jpg`]); }
}
fs.writeFileSync(`${__dirname}/../${m}.js`, `(window.VIDEOS ||= {}).${m} = ${JSON.stringify(O)};\n`); console.log(Object.entries(O).map(([k, v]) => `${k} ${v.d}s ${v.m.length} moments`).join('\n'));
