// Dessins animés des matières. Chaque fonction reçoit (x, p, t, k) :
// x = contexte canvas sur 600 × 530, p = { a: trait fort, b: trait doux, f: fond }, t = secondes, k = entrée de 0 à 1.
const MOTIFS = (() => {
  const T = Math.PI * 2, S = Math.sin, C = Math.cos;
  const st = (x, w, c) => { x.lineWidth = w; x.strokeStyle = c; x.lineCap = x.lineJoin = 'round'; };
  const rond = (x, a, b, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(a, b, Math.max(0, r), 0, T); x.fill(); };
  const seg = (x, ...q) => { x.beginPath(); for (let i = 0; i < q.length; i += 2) i ? x.lineTo(q[i], q[i + 1]) : x.moveTo(q[i], q[i + 1]); x.stroke(); };
  const courbe = (x, f, n = 90) => { x.beginPath(); for (let i = 0; i <= n; i++) { const [a, b] = f(i / n); i ? x.lineTo(a, b) : x.moveTo(a, b); } x.stroke(); };
  const barre = (x, a, b, w, h, r, c) => { x.fillStyle = c; x.beginPath(); x.roundRect(a, b, w, h, Math.min(r, w / 2, Math.abs(h) / 2)); x.fill(); };
  const dec = (k, i, n) => { const v = Math.max(0, Math.min(1, k * 1.6 - i / n * .6)); return 1 - Math.pow(1 - v, 3); };
  return {
    'culture-economique'(x, p, t, k) { // croissance plate, puis décollage
      const e = 3 + .8 * S(t * .7), h = u => 24 + 420 * Math.pow(u, e);
      for (let i = 0; i < 14; i++) { const v = h(i / 13) * dec(k, i, 14); barre(x, 42 + i * 38, 510 - v, 24, v, 12, i % 3 === 1 ? p.a : p.b); }
      st(x, 8, p.a); courbe(x, u => [54 + 494 * u * k, 474 - h(u * k) * .94]); const u = (t * .16) % 1; rond(x, 54 + 494 * u, 474 - h(u) * .94, 15 * k, p.a);
    },
    droit(x, p, t, k) { // temple dont les colonnes s'éclairent
      const y = 60 + (1 - k) * 40; x.fillStyle = p.a; x.beginPath(); x.moveTo(300, y - 34); x.lineTo(556, y + 84); x.lineTo(44, y + 84); x.closePath(); x.fill();
      rond(x, 300, y + 40, 21 + 3 * S(t * 1.6), p.f); barre(x, 58, y + 98, 484, 16, 8, p.a);
      for (let i = 0; i < 6; i++) { const v = dec(k, i, 6), l = Math.max(0, C(t * .9 - i * .9)); barre(x, 72 + i * 82, 190, 46, 238 * v, 10, p.b); x.save(); x.globalAlpha = l * l; barre(x, 72 + i * 82, 190, 46, 238 * v, 10, p.a); x.restore(); }
      barre(x, 58, 444, 484, 16, 8, p.a); barre(x, 34, 474, 532, 16, 8, p.a);
    },
    gestion(x, p, t, k) { // organigramme parcouru par des décisions
      const N = [[[300, 70]], [[120, 245], [300, 245], [480, 245]], [[60, 430], [156, 430], [252, 430], [348, 430], [444, 430], [540, 430]]], L = [];
      N[1].forEach((n, i) => L.push([N[0][0], n], [n, N[2][i * 2]], [n, N[2][i * 2 + 1]]));
      const z = (a, b, u) => { const m = 90, q = 1 - u; return [q * q * q * a[0] + 3 * q * q * u * a[0] + 3 * q * u * u * b[0] + u * u * u * b[0], q * q * q * a[1] + 3 * q * q * u * (a[1] + m) + 3 * q * u * u * (b[1] - m) + u * u * u * b[1]]; };
      st(x, 7, p.b); L.forEach(([a, b], i) => courbe(x, u => z(a, b, u * dec(k, i, 9)), 24));
      N.forEach((l, i) => l.forEach((n, j) => rond(x, ...n, [54, 38, 27][i] * dec(k, i * 3 + j, 9), i === 1 ? p.b : p.a)));
      if (k > .95) L.forEach(([a, b], i) => { const u = (t * .45 + (i % 3 ? .5 : 0)) % 1; rond(x, ...z(a, b, u), 10 * S(u * Math.PI), p.a); });
      N[1].forEach((n, i) => rond(x, ...n, 15 + 6 * Math.max(0, S(t * 2.8 - i)), p.a));
    },
    comptabilite(x, p, t, k) { // débit et crédit restent égaux
      [[30, 30], [320, 30], [30, 290], [320, 290]].forEach(([a, b], q) => {
        st(x, 10, p.a); seg(x, a, b, a + 250 * k, b); seg(x, a + 125, b, a + 125, b + 210 * k);
        for (let c = 0; c < 2; c++) { let r = 150; const n = c ? 4 : 3; for (let i = 0; i < n; i++) { const l = i === n - 1 ? r : Math.max(16, (r / (n - i)) * (1 + .55 * S(t * 1.1 + i * 2 + q + c * 3))); r -= l; const w = Math.min(100, l * 1.25) * dec(k, i, 5); barre(x, c ? a + 141 : a + 109 - w, b + 26 + i * 43, w, 24, 12, (i + c + q) % 2 ? p.a : p.b); } }
      });
    },
    'enjeux-ethiques'(x, p, t, k) { // points de vue qui se croisent
      x.save(); x.translate(300, 265); x.rotate(t * .12); rond(x, 0, 0, 104 * k, p.b); st(x, 6, p.a);
      const d = (88 + 30 * S(t * .55)) * k; for (let i = 0; i < 10; i++) { const a = i / 10 * T; x.beginPath(); x.arc(C(a) * d, S(a) * d, 116 * k, 0, T); x.stroke(); }
      rond(x, 0, 0, 24 * k, p.a); x.restore();
    },
    'excel-vba'(x, p, t, k) { // une boucle parcourt la feuille
      const g = 66, ox = 36, oy = 34, n = Math.floor(t * 2.2), f = t * 2.2 - n, s = Math.min(1, f * 2.2), e = s * s * (3 - 2 * s), pos = i => [(i % 32) % 8, Math.floor((i % 32) / 8) * 2];
      for (let r = 0; r < 7; r++) for (let c = 0; c < 8; c++) { const i = r * 8 + c, h = (r * 5 + c * 3 + r * c + Math.floor((n + i) / 32)) % 7; barre(x, ox + c * g + 5, oy + r * g + 5, g - 10, g - 10, 12, h < 1 ? p.a : p.b); if (h > 2) { x.globalAlpha = .55; barre(x, ox + c * g + 5, oy + r * g + 5, g - 10, g - 10, 12, p.f); x.globalAlpha = 1; } }
      const a = pos(n), b = pos(n + 1), X = a[0] + (b[0] - a[0]) * e, Y = a[1] + (b[1] - a[1]) * e; st(x, 11, p.a); x.strokeRect(ox + X * g, oy + Y * g, g * k, g * k); barre(x, ox + X * g + g - 11, oy + Y * g + g - 11, 22, 22, 5, p.a);
    },
    macroeconomie(x, p, t, k) { // le circuit tourne
      x.save(); x.translate(300, 265); rond(x, 0, 0, 58 * k, p.b);
      [96, 142, 188, 234].forEach((r, i) => { const a = i * 1.35 + t * (i % 2 ? -.35 : .28), l = 4.7 * dec(k, i, 4), s = i % 2 ? -1 : 1; st(x, i % 2 ? 12 : 24, i % 2 ? p.a : p.b); x.beginPath(); x.arc(0, 0, r, a, a + l); x.stroke(); rond(x, C(s > 0 ? a + l : a) * r, S(s > 0 ? a + l : a) * r, 23 * k, p.a); });
      rond(x, 0, 0, (24 + 4 * S(t * 2)) * k, p.a); x.restore();
    },
    maths(x, p, t, k) { // une sinusoïde et ses voisines
      for (let i = 0; i < 13; i++) { const m = i - 6; st(x, m ? 4.5 : 12, m ? (i % 2 ? p.a : p.b) : p.a); courbe(x, u => [30 + 540 * u * k, 265 + m * 15 * (1 + .7 * S(t * .5)) + (62 + m * 21) * S(u * T * 1.25 + t * .9 + m * .11)]); }
      const u = .5 + .42 * S(t * .5); rond(x, 30 + 540 * u, 265 + 62 * S(u * T * 1.25 + t * .9), 19 * k, p.a);
    },
    microeconomie(x, p, t, k) { // le prix change, l'optimum se déplace (u = xy)
      const X = 60, Y = 490, R = 400, m = 1 + .42 * S(t * .7), A = R / m, B = R, K = A * B / 4;
      [.16, .38, 1, 1.75, 2.8].forEach((c, i) => { const q = K * c; st(x, c === 1 ? 13 : 6, c === 1 ? p.a : p.b); courbe(x, u => { const a = q / 445 + u * k * (500 - q / 445); return [X + a, Y - q / a]; }); });
      st(x, 10, p.a); seg(x, X, 30, X, Y, 575, Y); st(x, 8, p.a); seg(x, X, Y - B * k, X + A * k, Y);
      st(x, 4, p.b); x.setLineDash([4, 13]); seg(x, X, Y - B / 2, X + A / 2, Y - B / 2, X + A / 2, Y); x.setLineDash([]); rond(x, X + A / 2, Y - B / 2, 21 * k, p.a);
    },
    sociologie(x, p, t, k) { // l'individu se déplace, la foule réagit
      const u = 300 + 190 * S(t * .43), v = 265 + 150 * S(t * .61 + 1);
      for (let r = 0; r < 9; r++) for (let c = 0; c < 10; c++) { const a = 38 + c * 58, b = 34 + r * 58, d = Math.hypot(a - u, b - v), q = 1 / (1 + Math.pow(d / 105, 2)), e = dec(k, r + c, 18); rond(x, a + (a - u) / (d + 1) * q * 26, b + (b - v) / (d + 1) * q * 26, (6 + 15 * (1 - q)) * e, (r * 3 + c * 2) % 7 ? p.b : p.a); }
      rond(x, u, v, 33 * k, p.a); st(x, 7, p.a); x.beginPath(); x.arc(u, v, (54 + 5 * S(t * 2.4)) * k, 0, T); x.stroke();
    },
    'enjeux-ecologiques'(x, p, t, k) { // relief et soleil
      rond(x, 430, 120 + 14 * S(t * .5) + (1 - k) * 120, 66, p.a);
      for (let i = 0; i < 13; i++) { st(x, i % 3 ? 7 : 11, i % 3 ? p.b : p.a); courbe(x, u => [30 + 540 * u * dec(k, i, 13), 235 + i * 23 - (150 - i * 9) * Math.exp(-Math.pow((u - .32 - .03 * S(t * .4)) * 4.4, 2)) - (80 - i * 4) * Math.exp(-Math.pow((u - .76 + .03 * S(t * .5)) * 5.2, 2)) + 7 * S(u * 9 + i * .7 + t)]); }
    },
    anglais(x, p, t, k) { // deux voix se répondent
      const q = (a, b, s, c, r) => { x.save(); x.translate(a, b); x.scale(s * k, s * k); x.rotate(r); x.fillStyle = c; x.beginPath(); x.arc(0, 0, 50, 0, T); x.fill(); x.beginPath(); x.moveTo(-50, 0); x.bezierCurveTo(-52, -76, -10, -124, 50, -134); x.lineTo(56, -106); x.bezierCurveTo(16, -92, -4, -70, -2, -40); x.fill(); x.restore(); };
      const v = S(t * 1.1), g = Math.max(0, v) * 24, d = Math.max(0, -v) * 24;
      q(125, 205 - g, 1.45, p.a, 0); q(290, 205 - g * .6, 1.45, v > 0 ? p.a : p.b, 0); q(310, 325 + d * .6, 1.45, v > 0 ? p.b : p.a, Math.PI); q(475, 325 + d, 1.45, p.a, Math.PI);
    },
  };
})();
