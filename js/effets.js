// Effets de la visionneuse : projectiles, impacts et supers, joués sur un mannequin.
const EFFETS = (() => {
const {S, L, C, T, X, Tb, starPts, put, fuse} = ATELIER, {sin, cos, PI, random, max, min} = Math, T2 = PI * 2, {io, seg, bump, cl} = ANIM;
const cache = {}, mesh = (k, f) => { if (!cache[k]) { const l = []; f((...a) => put(l, ...a)); const g = new THREE.Group(); fuse(l, g); cache[k] = g; } return cache[k].clone(); };
const FORMES = { // avancent vers +z
  roche: a => { a(S(.24, .2, .22, .5, .5), ['#a3a9c6', '#5f6688']); a(S(.08, .09, .08, .5, .5), '#ffb52e', [.08, .12, .05], undefined, 1, 'g'); },
  pixel: a => { a(S(.12, .12, .12, .25, .25), '#4affda', undefined, undefined, 1, 'g'); a(S(.07, .07, .07, .25, .25), '#ff5fae', [0, .05, -.22], undefined, 1, 'g'); },
  orbe: a => { a(S(.22, .22, .22), ['#fffbd0', '#ffd23f'], undefined, undefined, 1, 'g'); a(T(.3, .02), '#ffcf4a', undefined, [.5, .4, 0], 1, 'k'); },
  ciment: a => { a(S(.2, .16, .24), ['#d6dbe6', '#8b93a5']); a(S(.1, .09, .1), '#aab1c2', [.05, .04, -.26]); },
  bille: a => a(S(.17, .17, .17), ['#ff8ab8', '#e02a70'], undefined, undefined, 1, 's'),
  boule: a => { a(S(.52, .52, .52), ['#ff8ab8', '#d01a60'], undefined, undefined, 1, 's'); for (let i = 0; i < 6; i++) a(X(starPts(5, .16, .07), .03), '#ffe14d', [cos(i * T2 / 6) * .5, 0, sin(i * T2 / 6) * .5], [0, PI / 2 - i * T2 / 6, 0]); },
  soupe: a => { a(S(.24, .19, .28), ['#ffc05a', '#f06a10'], undefined, undefined, 1, 's'); a(S(.08, .08, .08), '#ff8a2a', [.05, .02, -.36], undefined, 1, 's'); },
  marmite: a => { a(L([[0, -.4], [.4, -.36], [.55, -.05], [.48, .28], [.54, .32], [.5, .36], [.44, .3], [0, .26]]), ['#7a86a8', '#333a55'], undefined, undefined, 1, 'k'); a(S(.44, .05, .44), '#ff8a2a', [0, .29, 0], undefined, 1, 'g'); for (const s of [-1, 1]) a(T(.13, .035), '#c9a24a', [s * .58, .1, 0], [PI / 2, 0, 0], 1, 'k'); },
  petard: a => { a(C(.11, .11, .4), ['#ff5a4a', '#b0142c'], undefined, undefined, 1, 's'); a(C(.116, .116, .08), '#fff3d6'); a(Tb([[0, .2, 0], [.04, .28, 0], [0, .35, 0]], .02), '#e8c088'); a(S(.06, .06, .06), '#ffe24a', [0, .37, 0], undefined, 1, 'g'); },
  fusee: a => { a(C(.2, .2, .7, .04), ['#ff5a4a', '#b0142c'], undefined, undefined, 1, 's'); a(L([[.21, .35], [.12, .55], [0, .72]]), '#ffd23f', undefined, undefined, 1, 's'); for (let i = 0; i < 4; i++) a(X([[.18, -.1], [.42, -.42], [.18, -.34]], .03), '#ffd23f', undefined, [0, i * PI / 2, 0], 1, 's'); a(S(.15, .25, .15), ['#ffe24a', '#ff6a1a'], [0, -.5, 0], undefined, 1, 'g'); },
  glace: a => { a(S(.2, .19, .2), ['#ffd1e3', '#ff86b3'], undefined, undefined, 1, 's'); a(S(.11, .1, .11), '#fff6df', [0, .02, -.26], undefined, 1, 's'); },
  petale: a => a(S(.12, .03, .22), ['#ffb0d0', '#ff4f8b']),
  aiguille: a => { a(Tb([[0, 0, -.5], [0, 0, .1], [0, 0, .6]], .045, .005), '#eef3ff', undefined, undefined, 1, 'k'); a(Tb([[0, 0, -.5], [.1, .1, -.8], [-.08, -.05, -1.1], [.08, .06, -1.5]], .018), '#2fe0c8'); },
  fiole: a => { a(L([[0, -.22], [.17, -.2], [.2, -.05], [.07, .1], [.07, .22], [0, .22]]), ['#c58aff', '#5a1fb0'], undefined, undefined, 1, 's'); a(C(.08, .07, .09), '#c98a4e', [0, .25, 0]); },
  onde: a => { a(T(.34, .05), '#ffd35a', undefined, undefined, 1, 'g'); a(T(.22, .035), '#ff5a8a', [0, 0, -.14], undefined, 1, 'g'); },
  eclair: a => a(Tb([[0, .1, -.55], [.12, -.08, -.3], [-.1, .08, -.02], [.1, -.06, .25], [0, 0, .55]], .055, .02), '#b8fbff', undefined, undefined, 1, 'g'),
  plume: a => { a(S(.1, .02, .34), ['#ffe9c2', '#b9733f']); a(Tb([[0, 0, -.5], [0, .01, .3]], .018), '#6e3d20'); },
  pic: a => { for (const [x, h, z] of [[0, .75, 0], [-.22, .5, -.08], [.22, .55, -.06], [.08, .45, -.3]]) a(Tb([[x, -.3, z], [x * 1.2, h * .3, z + .05], [x * 1.4, h, z + .14]], .14, .01), ['#e8fcff', '#58bdf2'], undefined, undefined, 1, 's'); },
  graine: a => { a(S(.13, .13, .13), ['#8ae04a', '#2e8a34']); for (let i = 0; i < 8; i++) { const u = i * 2.4, y = -.8 + i * .22, r = Math.sqrt(1 - y * y); a(Tb([[cos(u) * r * .1, y * .1, sin(u) * r * .1], [cos(u) * r * .24, y * .24, sin(u) * r * .24]], .035, .004), '#ffe27a'); } },
  brume: a => { for (const [x, y, z, r] of [[0, 0, 0, .24], [.17, -.04, -.08, .17], [-.17, -.03, -.05, .18], [0, .1, -.16, .16]]) a(S(r, r * .85, r), ['#f4ffff', '#9fd0e8']); },
  croix: a => { a(S(.05, .15, .04, .4, .4), '#5fe08a', undefined, undefined, 1, 'g'); a(S(.15, .05, .04, .4, .4), '#5fe08a', undefined, undefined, 1, 'g'); },
};
function creer(scene) {
  const live = [], N = 260, geo = new THREE.IcosahedronGeometry(1, 2), pm = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial(), N), o = new THREE.Object3D(), P = Array.from({length: N}, () => ({l: 0})); let pi = 0; pm.frustumCulled = false; const c0 = new THREE.Color(); for (let i = 0; i < N; i++) { o.scale.setScalar(0); o.updateMatrix(); pm.setMatrixAt(i, o.matrix); pm.setColorAt(i, c0); } scene.add(pm);
  const part = (x, y, z, vx, vy, vz, l, s, c, g = 6) => { const q = P[pi = (pi + 1) % N]; Object.assign(q, {x, y, z, vx, vy, vz, l, m: l, s, g}); pm.setColorAt(pi, c0.set(c).convertSRGBToLinear()); pm.instanceColor.needsUpdate = true; };
  const burst = (x, y, z, cs, n = 16, v = 4, s = .1) => { for (let i = 0; i < n; i++) { const a = random() * T2, b = random() * 2 - .6; part(x, y, z, cos(a) * v * random(), b * v * .8, sin(a) * v * random(), .35 + random() * .4, s * (.6 + random()), cs[i % cs.length]); } };
  const add = (m, d, up, end) => { scene.add(m); live.push({m, d, t: 0, up, end}); up && up(0, m); return m; };
  const flatM = (g, c, op) => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({color: new THREE.Color(c).convertSRGBToLinear(), transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide})); m.own = 1; return m; };
  const RG = new THREE.RingGeometry(.82, 1, 48), DG = new THREE.CircleGeometry(1, 40);
  const ring = (x, y, z, c, R = 1.6, d = .5, vert) => { const m = flatM(RG, c, .9); m.position.set(x, y, z); if (!vert) m.rotation.x = -PI / 2; add(m, d, p => { m.scale.setScalar(.1 + R * (1 - (1 - p) ** 2)); m.material.opacity = .9 * (1 - p); }); };
  const pool = (x, z, c, R, d, bub) => { const m = flatM(DG, c, .7); m.position.set(x, .03, z); m.rotation.x = -PI / 2; let n = 0; add(m, d, p => { m.scale.setScalar(.01 + R * io(cl(p * 6)) * (1 - io(seg(p, .85, 1)))); if (++n % 5 === 0 && p < .85) { const a = random() * T2, r = random() * R * .8; part(x + cos(a) * r, .08, z + sin(a) * r, 0, 1.2, 0, .5, .09, bub, 0); } }); };
  const boom = (x, y, z, cs, R = 1.4) => { burst(x, y, z, cs, 26, 3.2 * R, .13); ring(x, .06, z, cs[0], R * 1.5); const m = flatM(geo, '#ffffff', .9); m.position.set(x, y, z); add(m, .22, p => { m.scale.setScalar(R * (.3 + p * .7)); m.material.opacity = .85 * (1 - p); }); };
  const slash = (x, y, z, c, a, inv) => { const m = flatM(new THREE.RingGeometry(.75, 1.25, 40, 1, -1.2, 2.4), c, .95); m.position.set(x, y, z); m.rotation.set(-PI / 2 + (inv ? .5 : -.5), 0, a); add(m, .28, p => { m.scale.setScalar(.7 + p * .5); m.rotation.z = a + (inv ? 1 : -1) * (1.4 - p * 2.8); m.material.opacity = 1 - p * p; }); };
  const tick = dt => { for (let i = live.length - 1; i >= 0; i--) { const e = live[i]; e.t += dt; const p = min(1, e.t / e.d); e.up && e.up(p, e.m, dt); if (p >= 1) { scene.remove(e.m); if (e.m.own) e.m.material.dispose(); live.splice(i, 1); e.end && e.end(); } }
    for (let i = 0; i < N; i++) { const q = P[i]; if (q.l <= 0) continue; q.l -= dt; q.vy -= q.g * dt; q.x += q.vx * dt; q.y = max(.04, q.y + q.vy * dt); q.z += q.vz * dt; o.position.set(q.x, q.y, q.z); o.scale.setScalar(max(0, q.l / q.m) * q.s); o.updateMatrix(); pm.setMatrixAt(i, o.matrix); } pm.instanceMatrix.needsUpdate = true; };
  const clear = () => { live.splice(0).forEach(e => scene.remove(e.m)); P.forEach(q => q.l = min(q.l, .01)); };
  return {add, part, burst, ring, pool, boom, slash, tick, clear, forme: k => mesh(k, FORMES[k])};
}
return {creer};
})();
