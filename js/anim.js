// Animation des squelettes : pose de base + course + attaque + super.
const ANIM = (() => {
const {sin, cos, PI, max, min, abs} = Math, cl = (v, a = 0, b = 1) => max(a, min(b, v)), io = v => v * v * (3 - 2 * v), seg = (p, a, b) => cl((p - a) / (b - a)), bump = (p, a, b) => sin(seg(p, a, b) * PI);
// poses de bras : [épaule x,y,z ; coude x]
const J = ['sL', 'sR', 'eL', 'eR', 'chest', 'head', 'lL', 'lR', 'kL', 'kR', 'hips'];
const DUR = {punch: .42, shoot: .62, throw: .45, stab: .45, swing: .5, cast: .5, claw: .45, charge: .7, beam: .9, dash: .9, raise: .9, guard: .7, roll: .85, saut: .95, slam: .9};
function pose(P, k, p, u) { // k : type, p : 0..1 ; modifie P (rotations)
  const w = io(seg(p, 0, .16)) * (1 - io(seg(p, .78, 1))), hit = io(seg(p, .16, .34));
  switch (k) {
    case 'punch': { const a = bump(p, 0, .55), b = bump(p, .4, 1); P.sR[0] += -1.5 * a; P.eR[0] += .9 * a; P.sL[0] += -1.5 * b; P.eL[0] += .9 * b; P.chest[1] += .6 * a - .6 * b; P.chest[0] += .15 * w; break; }
    case 'shoot': { const r = .12 * sin(p * 40) * w; P.sR[0] += (-1.35 - P.sR[0]) * w + r; P.sR[2] += (-.05 - P.sR[2]) * w; P.eR[0] += (-.12 - P.eR[0]) * w; P.sL[0] += (-1.1 - P.sL[0]) * w; P.sL[2] += (-.35 - P.sL[2]) * w; P.eL[0] += (-.6 - P.eL[0]) * w; P.chest[1] += .12 * w; P.y -= .03 * abs(r) * 5; break; }
    case 'throw': { const a = io(seg(p, 0, .3)), b = io(seg(p, .3, .5)), e = 1 - io(seg(p, .7, 1)); P.sR[0] += (-2.9 * a + 2.2 * b) * e; P.eR[0] += (-.5 * a + .5 * b) * e; P.chest[1] += (-.5 * a + 1 * b) * e; P.chest[0] += (-.15 * a + .45 * b) * e; P.sL[0] -= .8 * a * e * (1 - b); break; }
    case 'stab': { const b = abs(sin(p * PI * 3)) * w; P.sR[0] += (-1.45 - P.sR[0]) * w; P.eR[0] += (-1.1 + 1.05 * b - P.eR[0]) * w; P.chest[1] += (.2 + .3 * b) * w; P.z += .16 * b; P.sL[0] += .6 * w; P.sL[2] += .5 * w; P.lR[0] -= .4 * w; P.lL[0] += .4 * w; break; }
    case 'swing': { const a = p < .5 ? io(seg(p, .06, .42)) : 1 - io(seg(p, .52, .88)); P.sR[0] += (-1.4 - P.sR[0]) * w; P.sR[2] += (-.4 - P.sR[2]) * w; P.eR[0] += (-.2 - P.eR[0]) * w; P.chest[1] += (-1.1 + 2.2 * a) * w; P.sL[2] += .7 * w; P.head[1] -= (-1.1 + 2.2 * a) * w * .7; break; }
    case 'cast': P.sR[0] += (-1.7 + .5 * hit - P.sR[0]) * w; P.eR[0] += (-.7 + .6 * hit - P.eR[0]) * w; P.sL[0] += .5 * w; P.sL[2] += .4 * w; P.chest[1] += (-.35 + .8 * hit) * w; P.y += .06 * w; break;
    case 'claw': { const a = bump(p, 0, .55), b = bump(p, .4, 1); P.sR[0] += -2.1 * a; P.sR[2] += .5 * a; P.eR[0] += .8 * a; P.sL[0] += -2.1 * b; P.sL[2] -= .5 * b; P.eL[0] += .8 * b; P.chest[1] += .7 * a - .7 * b; P.chest[0] += .25 * w; P.z += .15 * w; break; }
    case 'charge': P.hips[0] += .75 * w; P.head[0] -= .5 * w; P.sL[0] += .9 * w; P.sR[0] += .9 * w; P.sL[2] += .4 * w; P.sR[2] -= .4 * w; break;
    case 'dash': P.hips[0] += .55 * w; P.sR[0] += (-1.6 - P.sR[0]) * w; P.eR[0] += (0 - P.eR[0]) * w; P.sL[0] += 1.2 * w; P.head[0] -= .4 * w; P.lR[0] -= .8 * w; P.lL[0] += .8 * w; break;
    case 'beam': P.sR[0] += (-1.4 - P.sR[0]) * w; P.eR[0] += (-.05 - P.eR[0]) * w; P.sL[0] += (-1.3 - P.sL[0]) * w; P.sL[2] += (-.45 - P.sL[2]) * w; P.eL[0] += (-.3 - P.eL[0]) * w; P.chest[0] -= .15 * w; P.z -= .08 * w; P.lR[0] += .35 * w; P.lL[0] -= .35 * w; P.x += sin(p * 160) * .015 * w; break;
    case 'raise': P.sR[0] += (-2.9 - P.sR[0]) * w; P.sL[0] += (-2.9 - P.sL[0]) * w; P.sR[2] -= .25 * w; P.sL[2] += .25 * w; P.eR[0] += (-.15 - P.eR[0]) * w; P.eL[0] += (-.15 - P.eL[0]) * w; P.head[0] -= .3 * w; P.chest[0] -= .12 * w; P.y += .22 * bump(p, .1, .5); break;
    case 'guard': P.sL[0] += (-1.45 - P.sL[0]) * w; P.eL[0] += (-.5 - P.eL[0]) * w; P.chest[1] -= .5 * w; P.y -= .06 * w; P.head[1] += .4 * w; break;
    case 'slam': { const a = io(seg(p, 0, .25)), b = io(seg(p, .28, .4)); P.sR[0] += (-2.9 * a + 1.9 * b) * (1 - io(seg(p, .8, 1))); P.sL[0] += (-2.9 * a + 1.9 * b) * (1 - io(seg(p, .8, 1))); P.hips[0] += .55 * b * (1 - io(seg(p, .8, 1))); P.y -= .12 * b * (1 - io(seg(p, .8, 1))); break; }
    case 'roll': P.sL[0] -= 1.7 * w; P.sR[0] -= 1.7 * w; P.head[0] += .6 * w; P.lL[0] -= 1.3 * w; P.lR[0] -= 1.3 * w; P.roll = p * PI * 6 * (w > .1 ? 1 : 0); P.y -= .1 * w; break;
    case 'saut': P.sL[2] += 1.2 * w; P.sR[2] -= 1.2 * w; P.lL[0] += .5 * w; P.lR[0] -= .5 * w; P.hips[0] += .5 * bump(p, .5, .95); P.flap = 1; break;
  }
}
// le poignet s'oriente pour que la lame passe juste au-dessus de l'épaule, vers l'arrière et l'extérieur
const Vv = () => new THREE.Vector3(), Qq = () => new THREE.Quaternion(), surEpaule = R => { const B = R.b, o = R.o, qB = Qq().copy(B.sR.quaternion).multiply(B.eR.quaternion), main = Vv().set(0, -o.fo - .08, 0).applyQuaternion(B.eR.quaternion).add(B.eR.position).applyQuaternion(B.sR.quaternion).add(B.sR.position);
  const d = R.tenue === 2 ? Vv().set(-.1, 1, .06).normalize() : Vv().set(-o.sx - .035, o.sy + .118, -.02).sub(main).normalize(), inv = qB.clone().invert(); d.applyQuaternion(inv); B.hR.quaternion.setFromUnitVectors(Vv().set(0, 0, 1), d); B.aR.rotation.set(-PI / 2, 0, 0); };
// ---------- foulée ----------
// Une jambe sur un cycle : 0 = le pied se pose devant, T0 = il quitte le sol derrière, puis il revient par l'avant genou plié.
// [phase, cuisse, genou, cheville]
const T0 = .42, FOU = [[0, -.62, .22, .28], [.1, -.42, .46, -.03], [.22, -.02, .4, -.36], [.33, .32, .34, -.42], [T0, .56, .4, .2], [.52, .5, .95, .55], [.64, .02, 1.6, .4], [.76, -.6, 1.62, .1], [.87, -.86, 1.02, -.02], [.95, -.74, .42, .16]];
const courbe = (f, c) => { f -= Math.floor(f); const n = FOU.length; let i = n - 1; while (FOU[i][0] > f) i--; const g = k => { const q = FOU[(k + n) % n]; return [q[0] + (k < 0 ? -1 : k >= n ? 1 : 0), q[c]]; }, [a, b, d, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)], h = d[0] - b[0], u = (f - b[0]) / h, m1 = (d[1] - a[1]) / (d[0] - a[0]) * h, m2 = (e[1] - b[1]) / (e[0] - b[0]) * h, u2 = u * u, u3 = u2 * u; return b[1] * (2 * u3 - 3 * u2 + 1) + m1 * (u3 - 2 * u2 + u) + d[1] * (3 * u2 - 2 * u3) + m2 * (u3 - u2); };
// hauteur du bassin qui garde le pied d'appui exactement au sol, plus un petit envol entre deux appuis ; longueur parcourue par appui
function preparer(R) { const o = R.o, th = o.th, sh = R.b.fL ? -R.b.fL.position.y : o.hip - th, so = o.hip - th - sh, pied = f => { const a = courbe(f, 1), b = a + courbe(f, 2), c = b + courbe(f, 3), y = -th * cos(a) - sh * cos(b), z = -th * sin(a) - sh * sin(b), pt = (h, v) => [y - so * cos(c) - h * sin(c), z - so * sin(c) + h * cos(c)]; return [pt(-.08), pt(.17)]; };
  const N = 48, H = []; for (let i = 0; i < N; i++) { const f = i / N * .5; let q = f < T0 ? -min(...pied(f).map(p => p[0])) : null; H.push(q); } const k0 = H.findIndex(v => v === null), a = H[k0 - 1], b = H[0]; for (let i = k0; i < N; i++) { const u = (i - k0 + 1) / (N - k0 + 1); H[i] = a + (b - a) * io(u) + .045 * sin(u * PI); } const L = H.map((v, i) => { let s = 0; for (let k = -3; k <= 3; k++) s += H[(i + k + N) % N]; return s / 7; });
  const milieu = f => { const [q, w] = pied(f); return (q[1] + w[1]) / 2; }; return {H: L, pas: milieu(.04) - milieu(.36), dur: .32}; }
function foulee(R, u, P, t, r) { const F = R.fou || (R.fou = {...preparer(R), ph: 0, t, lacet: R.b.root.rotation.y, pen: 0}), dt = max(0, min(.05, t - F.t)), E = R.b.root.scale.y || 1; F.t = t; // cadence calée sur la vitesse : le pied posé ne glisse pas
  F.ph += dt * max(1.15, min(2.6, 2.45 * r * F.dur / (F.pas * E))); const ph = F.ph, w = io(cl(r * 1.25)), amp = .55 + .45 * cl(r), M = (a, b) => a + (b - a) * w;
  const pose = (f, l, k, p, s) => { P[l][0] = M(P[l][0], courbe(f, 1) * amp); P[l][2] = M(P[l][2], s * .015); P[k][0] = M(P[k][0], courbe(f, 2) * (.3 + .7 * amp)); P[p] = [M(0, courbe(f, 3)), 0, 0]; }; pose(ph, 'lL', 'kL', 'fL', 1); pose(ph + .5, 'lR', 'kR', 'fR', -1);
  const c = cos(ph * 2 * PI), s = sin(ph * 2 * PI), N = F.H.length, x = ((ph * 2) % 1) * N, i = Math.floor(x), y = F.H[i % N] + (F.H[(i + 1) % N] - F.H[i % N]) * (x - i); P.y = M(P.y, y - R.o.hip) * 1;
  // le bassin suit la jambe avant, les épaules partent à l'opposé, la tête reste stable
  const lac = R.b.root.rotation.y, d = Math.atan2(sin(lac - F.lacet), cos(lac - F.lacet)); F.lacet = lac; if (dt > 0) F.pen += (cl(-d / dt * .05, -.3, .3) - F.pen) * min(1, dt * 9); const pen = F.pen * w;
  P.hips[1] -= .17 * c * w; P.hips[2] += .06 * s * w + pen; P.chest[1] += .42 * c * w; P.chest[0] += (.2 + .035 * cos(ph * 4 * PI + .6)) * w; P.chest[2] -= .09 * s * w; P.head[0] -= (.13 + .035 * cos(ph * 4 * PI + .3)) * w; P.head[1] -= .25 * c * w; P.head[2] -= pen * .7 - .03 * s * w;
  P.lL[1] += .17 * c * w; P.lR[1] += .17 * c * w; // les pieds restent dans l'axe de la course
  // bras : opposés aux jambes, coude plus fermé devant, plus ouvert derrière ; le bras armé bouge moins
  P.sL[0] = M(P.sL[0], .22 + .82 * c); P.sL[2] = M(P.sL[2], .2 - .06 * c); P.sL[1] = M(P.sL[1], -.2 + .15 * c); P.eL[0] = M(P.eL[0], -1.35 + .42 * c); P.sR[0] = M(P.sR[0], .05 - .42 * c); P.sR[2] = M(P.sR[2], -.24); P.eR[0] = M(P.eR[0], -1.12 - .2 * c); R.stable = (.42 * c - .12) * w; } // le poignet compense : la lame reste calme
// Tissus et cheveux souples : chaque pan est un pendule amorti accroché au corps, il traîne, dépasse et revient.
// [os, longueur, raideur, frein, angle maxi, libre vers l'avant, jambe qui le pousse, prise au vent de la course]
const Y0 = new THREE.Vector3(0, -1, 0);
function souplesse(R, t, r) { const B = R.b, S = R.etat || (R.etat = R.souple.map(([n]) => ({q0: B[n].quaternion.clone(), p: Vv(), v: Vv(), neuf: 1}))), dt = max(0, min(.05, t - (R.tS ?? t))), saut = abs(t - (R.tS ?? t)) > .4; R.tS = t; const a = Vv(), c = Vv(), d = Vv(), e = Vv(), sc = Vv(), qp = Qq(), qx = Qq();
  R.souple.forEach(([n, L, k, f, m, av, j, vent = .28], i) => { const o = B[n], s = S[i]; o.parent.updateWorldMatrix(true, false); o.parent.matrixWorld.decompose(a, qp, sc); a.copy(o.position).applyMatrix4(o.parent.matrixWorld); const l = L * sc.y; qp.multiply(s.q0); d.copy(Y0); const leve = r * vent * (1 + .3 * sin(t * 12 + i * 1.3)) + (j ? max(0, B[j].rotation.x) * .85 : 0) + .05 * sin(t * 1.9 + i); d.set(.035 * sin(t * 1.4 + i * 1.7), -1, -leve).normalize(); c.copy(d).applyQuaternion(qp).multiplyScalar(l).add(a);
    if (s.neuf || saut || s.p.distanceTo(c) > l * 5) { s.p.copy(c); s.v.set(0, 0, 0); s.neuf = 0; } for (let u = 0; u < 2; u++) { const h = dt / 2; s.v.addScaledVector(e.copy(c).sub(s.p), k * h).multiplyScalar(Math.exp(-f * h)); s.p.addScaledVector(s.v, h); }
    e.copy(s.p).sub(a).normalize(); qx.copy(qp).invert(); e.applyQuaternion(qx); if (!av) e.z = min(e.z, d.z * .5 + .04); e.normalize(); const an = e.angleTo(Y0); if (an > m) e.lerp(Y0, 1 - m / an).normalize(); o.quaternion.copy(s.q0).multiply(qx.setFromUnitVectors(Y0, e)); }); }
// u : {rig, ch, run 0..1, t, act:{k,p}|null, joie, ko}
function apply(R, u) {
  const t = u.t, r = u.run, f = t * 13, b = sin(t * 2.7), P = {x: 0, y: b * .008 * (1 - r), z: 0, roll: 0, flap: 0};
  P.sL = [-.12 + b * .04, 0, .3]; P.sR = [-.38 + b * .04, 0, -.26]; P.eL = [-.55, 0, 0]; P.eR = [-1, 0, 0]; P.chest = [0, .08 + b * .02, 0]; P.head = [b * .02, sin(t * .9) * .1 * (1 - r), sin(t * 1.3) * .025]; P.lL = [-.06, 0, .07]; P.lR = [.04, 0, -.07]; P.kL = [.04, 0, 0]; P.kR = [.04, 0, 0]; P.hips = [0, 0, 0];
  if (R.foulee) { P.fL = P.fR = null; if (r > .01) foulee(R, u, P, t, r); else { R.fou = null; R.stable = 0; } } else if (r > .01) { const s = sin(f); P.lL[0] += s * .95 * r; P.lR[0] -= s * .95 * r; P.kL[0] += max(0, -cos(f)) * 1.1 * r; P.kR[0] += max(0, cos(f)) * 1.1 * r; P.sL[0] -= s * .7 * r; P.sR[0] += s * .35 * r; P.eL[0] -= .4 * r; P.hips[0] += .16 * r; P.hips[2] += s * .05 * r; P.chest[1] += s * .16 * r; P.y += abs(cos(f)) * .07 * r; }
  if (u.joie) { const j = abs(sin(t * 5)); P.sL[0] = -2.8; P.sR[0] = -2.6; P.eL[0] = P.eR[0] = -.3 - j * .4; P.y += j * .22; P.kL[0] += .4 * (1 - j); P.kR[0] += .4 * (1 - j); P.lL[0] -= .25 * (1 - j); P.lR[0] -= .25 * (1 - j); }
  if (u.fier) { P.sR = [-.3, -1.05, -.45]; P.eR = [-1.7, 0, 0]; /*TENUE*/ P.sL = R.moule ? [.32, 0, .82] : [-.15, 0, .62]; P.eL = R.moule ? [-.75, 0, -1.55] : [-1.35, 0, -1.1]; P.chest[1] -= .14; P.head[1] += .08; P.lL[2] = .2; P.lR[2] = -.12; P.lL[1] = .3; P.lR[1] = -.2; P.hips[2] = .045; P.chest[2] = -.09; P.head[2] += .06; }
  const epaule = u.fier && R.tenue && !u.act; if (epaule) { if (R.tenue === 2) { P.sR = [-.55, 0, -.5]; P.eR = [-1.25, 0, 0]; } else { P.sR = [-.35, .62, -.5]; P.eR = [-2.05, 0, 0]; } } if (u.fier && R.pistolet && !u.act) { P.sR = [-.15, -1.1, -.42]; P.eR = [-2.1, 0, 0]; } if (u.fier && R.bouclier) { P.sL = [-.1, -.75, .5]; P.eL = [-.75, 0, 0]; } // arme posée sur l'épaule, lame dans le dos
  if (R.pistolet && !u.fier && !u.joie) { P.sR[0] = P.sR[0] * .6 + .1; P.eR[0] = P.eR[0] * .5 - 1.35; } // canon relevé, prêt à tirer
  if (u.act) pose(P, u.act.k, u.act.p, u);
  if (u.ko) { P.hips[0] = .3; P.head[0] = .4 + sin(t * 9) * .1; P.sL[0] = P.sR[0] = .1; P.head[2] = sin(t * 7) * .2; }
  const B = R.b; for (const n of J) B[n].rotation.set(P[n][0], P[n][1], P[n][2]); if (B.fL) for (const n of ['fL', 'fR']) B[n].rotation.x = P[n] ? P[n][0] : -(P['l' + n[1]][0] + P['k' + n[1]][0]);
  if (R.tenue) { // arme serrée dans le poing : la lame part côté pouce, le poignet la ramène vers l'avant pour piquer
    let k = 0; if (u.act) { const p = u.act.p, w = io(seg(p, 0, .16)) * (1 - io(seg(p, .78, 1))); k = w * ({stab: 1, dash: 1, shoot: 1, beam: 1, swing: .75, cast: .5}[u.act.k] || .1); }
    if (epaule) surEpaule(R);  else { B.aR.rotation.set((R.tenue === 2 && !k ? -1.75 : -1.3) + .35 * k, 0, 0); B.hR.rotation.set(.3 + .6 * k + (u.act ? 0 : R.stable || 0), 0, 0); } }
  B.hips.position.set(P.x, R.o.hip + P.y + (u.fly ? .14 + sin(t * 3) * .05 : 0), P.z); B.hips.rotation.x += P.roll;
  if (B.wL) { const v = P.flap || u.fly ? sin(t * (P.flap ? 22 : 30)) * (P.flap ? .7 : .35) : sin(t * 2.2) * .1 + r * sin(t * 12) * .25; B.wL.rotation.set(0, -v - .15, 0); B.wR.rotation.set(0, v + .15, 0); }
  if (R.souple) souplesse(R, t, r);
  if (B.pend) B.pend.rotation.z = sin(t * (r > .3 || u.act ? 9 : 4)) * .42;
}
return {apply, DUR, io, seg, bump, cl};
})();
