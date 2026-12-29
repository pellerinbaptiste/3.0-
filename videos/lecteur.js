// Vidéo d'un chapitre : lecture, moments clés, texte dit affiché dessous. Les données viennent de videos/<matière>.js
const VIDEO = (() => {
  const T = window.VIDEOS || {}, de = (m, c) => T[m]?.[c], h = s => String(s).replace(/[&<>"]/g, x => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[x]);
  const mn = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0'), min = (m, c) => Math.max(1, Math.round(de(m, c).d / 60));
  const parties = (m, c) => Object.keys(T[m] || {}).filter(k => k.startsWith(c + '-')).length;
  function montre(z, m, c, ouvert, retour) {
    const v = de(m, c), k = m + '/' + c; z.hidden = !v; if (!v) { z.innerHTML = ''; z.dataset.k = ''; return; }
    if (z.dataset.k !== k) {
      z.dataset.k = k; const f = `videos/${m}-${c}`;
      z.innerHTML = `<div class="vcadre"><video playsinline preload="none" poster="${f}.jpg" aria-label="${h('Vidéo : ' + v.t)}"><source src="${f}.mp4" type="video/mp4"></video><button class="vjoue"><i aria-hidden="true"></i>Regarder la vidéo<small>${mn(v.d)}</small></button></div><div class="vcote"><h2>Moments clés</h2><ol>${v.m.map(([t, x]) => `<li><button data-t="${t}"><span>${mn(t)}</span>${h(x)}</button></li>`).join('')}</ol></div><p class="vdit"></p><p class="vnote">${v.c[0][3] ? 'Voix de synthèse : Pocket TTS de Kyutai (CC BY 4.0) et Supertonic' : 'Voix de synthèse (Supertonic)'}. Vidéo faite à partir de ton cours.</p><a class="vlien" href="${h(retour)}">Revoir la vidéo du chapitre</a>`;
      const e = z.querySelector('video'), dit = z.querySelector('.vdit'), go = z.querySelector('.vjoue'), B = [...z.querySelectorAll('[data-t]')];
      const joue = () => e.play().catch(x => { if (x.name !== 'AbortError') dit.textContent = 'La vidéo ne démarre pas. Appuie sur le bouton de lecture de la vidéo, ou recharge la page.'; });
      try { const s = e.addTextTrack('captions', 'Français', 'fr'); v.c.forEach(([a, b, x]) => s.addCue(new VTTCue(a, b, x))); s.mode = 'disabled'; } catch {}
      z.querySelector('.vcadre').onclick = () => { if (e.controls) return; joue(); e.focus(); };
      e.onplay = () => { go.hidden = true; e.controls = true; };
      e.onerror = e.querySelector('source').onerror = () => { dit.textContent = 'La vidéo n\'a pas pu être chargée. Recharge la page pour réessayer.'; };
      e.ontimeupdate = () => { if (e.closest('[hidden]')) return e.pause(); const t = e.currentTime, x = v.c.findLast(q => t >= q[0] - .1); dit.textContent = x && (t > .3) ? x[2] : ''; dit.dataset.v = x?.[3] || ''; const n = v.m.findLastIndex(q => t >= q[0] - .1); B.forEach((b, i) => b.toggleAttribute('aria-current', i === n)); };
      B.forEach(b => b.onclick = () => { const t = +b.dataset.t; if (e.readyState) e.currentTime = t; else e.addEventListener('loadedmetadata', () => { e.currentTime = t; }, { once: true }); joue(); });
    }
    z.classList.toggle('replie', !ouvert); if (!ouvert) z.querySelector('video').pause();
  }
  return { de, min, montre, parties };
})();
