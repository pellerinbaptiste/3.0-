# Assemble les morceaux en vidéos : son dans videos/a/<id>.mp3, scènes et temps dans videos/<matière>.js
# python montage.py <cache> <matière> [chapitre…]
import sys, json, re, subprocess, os, unicodedata
from pathlib import Path
import numpy as np, librosa
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, str(Path(__file__).resolve().parent)); from conversation import *
C, MAT = Path(sys.argv[1]), sys.argv[2]; V = ICI.parent; SR = 24000
P = {**{f'droit-d{i+1}': c for i, c in enumerate(['#1d3fbb #e6ecff #ffd43b', '#0b6b5e #dff5ef #ffb347', '#8c1d40 #ffe8ee #ffd166', '#123a8f #e3ebff #ffcc00', '#a63a12 #ffece2 #ffe066', '#4b2a9b #eee8ff #7df0c0', '#0f5c84 #e0f2fb #ff9f6b', '#1f5e2e #e4f6e6 #ffd43b', '#1b1d29 #eceef7 #ff6b8b'])},
     **{f'gestion-g{i+1}': c for i, c in enumerate(['#8f1637 #ffe9ee #ffc857', '#14506b #e1f1f7 #ffb86b', '#7a2a8c #f7e8fb #ffd447', '#b03a1a #ffebe3 #8ff0d0', '#1c3f94 #e6ecff #6ff2c4', '#0e6655 #dff5ee #ffd166', '#9c2b52 #ffe7ef #a6ecff', '#2c4a1e #eaf5e2 #ffbe3d', '#34267d #ebe9ff #ff9d7a'])},
     **{f'macroeconomie-d{i+2}': c for i, c in enumerate(['#2b34b0 #e8eaff #ffd23f', '#0c6170 #def3f6 #ffb454', '#6b2391 #f3e7fb #8df2b0', '#a13415 #ffebe3 #ffe06b', '#1a5a35 #e2f5e8 #ffc94d'])}, 'macroeconomie-x-23': '#23263a #eceef7 #ffd23f', 'microeconomie-m1': '#4b2a9b #eee8ff #ffcf4a', **{f'{m}-veille': '#1a1b3a #e9eaf8 #ffd866' for m in ('droit', 'gestion', 'macroeconomie')}}
MOTS_VIDES = set('avec dans pour plus moins sans entre leur leurs elle elles nous vous sont etre fait comme tout tous toute toutes chaque deux trois quatre'.split())
def net(x): return [w for w in re.sub(r'[^a-z0-9 ]', ' ', unicodedata.normalize('NFD', x.lower().replace('œ', 'oe')).encode('ascii', 'ignore').decode()).split()]
def compte(x): return len(x.replace('’', "'").replace(':', ' ').replace('(', '').replace(')', '').split())
def morceau(v, u, R):
    """meilleur essai d'une unité : son, temps de chaque mot"""
    L = [(R[k]['bon'], R[k]['ton'] >= 8, R[k]['juste'], -R[k]['trou'], k) for k in (cle(v, u, e) for e in range(4)) if k in R and (C/f'{k}.npz').exists()]
    if not L: return None
    z = np.load(C/f'{max(L)[-1]}.npz'); return z['w'].astype('float32')/32768, [x[1]/12.5 for x in json.loads(str(z['t'])) if x[0]]
def serre(w, F=()):
    """règle les silences sans toucher à la voix : nets aux fins de phrase (F : [(instant, change de voix)]), courts ailleurs ; renvoie aussi la correspondance des temps"""
    I = librosa.effects.split(w, top_db=40, frame_length=1024, hop_length=120); o, A, B, n, m = [], [0.], [0.], 0, int(.012*SR); p = None; pris = set()
    for a, b in I:
        if p is not None:
            g = a-p; k = int(min(g, .2*SR + max(0, g-.2*SR)*.35)); j = next((j for j, (t, _) in enumerate(F) if j not in pris and g > .08*SR and p/SR-.15 <= t <= a/SR+.15), None)
            if j is not None: pris.add(j); k = int(min(max(g, (.42 if F[j][1] else .55)*SR), (.6 if F[j][1] else .8)*SR))
            vide = max(0, k-g); x, y = w[p:p+min(k, g)//2].copy(), w[a-(min(k, g)-min(k, g)//2):a].copy()
            if k != g and len(x) > m and len(y) > m: x[-m:] *= np.linspace(1, 0, m); y[:m] *= np.linspace(0, 1, m)
            o += [x, np.zeros(vide, 'float32'), y]; n += len(x)+vide+len(y)
        A.append(a/SR); B.append(n/SR); o.append(w[a:b]); n += b-a; A.append(b/SR); B.append(n/SR); p = b
    return np.concatenate(o), lambda t: float(np.interp(t, A, B))
def niveau(w):
    e = librosa.feature.rms(y=w, frame_length=2048, hop_length=512)[0]; e = e[e > e.max()*.12]; return float(np.sqrt((e**2).mean())) if len(e) else 0
def monte(v, R, ch):
    W, n = [np.zeros(int(.35*SR), 'float32')], .35; deb, fin, mt = {}, {}, {}; quiz = {}
    U = unites(v); M = [morceau(v, u, R) for u in U]
    if None in M: return None
    for u, (w, t) in zip(U, M):
        T, q0, pos = tours(v, u); tot = sum(compte(x) for x in T); t = (t + [len(w)/SR]*tot)[:tot] + [len(w)/SR]
        MM = [(y, i, j == len(x)-1) for i, x in enumerate([z.replace('’', "'").replace(':', ' ').replace('(', '').replace(')', '').split() for z in T]) for j, y in enumerate(x)]
        w, f = serre(w, [(t[i+1], b) for i, (y, _, b) in enumerate(MM[:-1]) if y[-1] in '.?!…' and len(y) > 2]); t = [f(x) for x in t]
        # même niveau pour les deux voix : un gain par voix, changé dans le silence entre deux répliques
        B = [0]; c = 0
        for x in T: c += compte(x); B.append(c)
        coup = [0] + [int(max(0, t[B[i]]-.06)*SR) for i in range(1, len(T))] + [len(w)]
        g = {q: niveau(np.concatenate([w[coup[i]:coup[i+1]] for i in range(len(T)) if (i % 2 == 0) == (q == 0)] or [np.zeros(4096)])) for q in (0, 1)}
        gain = np.ones(len(w), 'float32')
        for i in range(len(T)): gain[coup[i]:coup[i+1]] = np.clip(.11/max(g[i % 2], 1e-3), .4, 3)
        k = int(.02*SR); gain = np.convolve(np.pad(gain, k, mode='edge'), np.ones(2*k+1)/(2*k+1), 'valid').astype('float32'); w = w*gain
        prem = v['l'][u[0]]
        if W and u[0]: 
            p = 3.4 if prem[3] else .5 if prem[2] != v['l'][u[0]-1][2] else .3
            if prem[3]: quiz[prem[2]] = (n + .1, n + p - .1)
            W.append(np.zeros(int(p*SR), 'float32')); n += p
        for j, i in enumerate(u):
            a, b = pos[j], pos[j+1] if j+1 < len(u) else tot; m = [y for y in re.findall(r'(?:[^\s{]|\{[^}]*\})+', v['l'][i][1])]; aff, tps, c = [], [], a
            assert sum(compte(dit(y)) for y in m) == b-a or re.search(r'\d,\d|%', v['l'][i][1]), (v['id'], v['l'][i][1])
            for y in m:
                x = n + t[min(c, tot-1)]
                for z in lu(y).split(): aff.append(z); tps.append(x)
                c += compte(dit(y))
            mt[i] = (aff, tps); deb[i] = tps[0]; fin[i] = n + (t[b]-.05 if b < tot else len(w)/SR)
        W.append(w); n += len(w)/SR
    W.append(np.zeros(int(.6*SR), 'float32')); w = np.concatenate(W); d = len(w)/SR
    S = []; dern = -1
    for si, s in enumerate(v['s']):
        li = [i for i, l in enumerate(v['l']) if l[2] == si]
        if not li: continue
        t0 = 0 if not S else max(deb[li[0]]-.35, 0); E = []; par = {}
        for i, x in s['e']: par.setdefault(min(max(i, li[0]), li[-1]), []).append(x)
        for i, X in par.items():
            mots = [(''.join(net(a))[:5], b) for a, b in zip(*mt[i])]; prec = deb[i]-.01
            for j, x in enumerate(X):
                cles = [c[:5] for c in net(' '.join(y for y in x if y not in (s['a'][:1])))[0:14] if len(c) > 3 and c not in MOTS_VIDES] if s['k'] in ('liste', 'flux', 'frise', 'pyr', 'arret', 'duel', 'fin', 'table', 'calc') else []
                ts = next((b for a, b in mots if a and a in cles and b >= prec), None); part = deb[i] + (fin[i]-deb[i])*j/len(X)
                x0 = ts-.25 if ts is not None and (len(X) == 1 or ts <= part + (fin[i]-deb[i])/len(X)) else part + .1
                x0 = max(x0, prec + (.45 if j else 0), t0+.5); E.append([round(x0, 2), x]); prec = x0
        E.sort(key=lambda e: e[0]); r = {'k': s['k'], 'a': s['a'], 't': round(t0, 2), 'e': E}
        if s['k'] == 'quiz':
            if si in quiz: r['q'], r['r'] = (round(x, 2) for x in quiz[si])
            else: r['q'], r['r'] = round(fin[li[0]], 2), round(fin[li[0]]+.2, 2)
        S.append(r)
    h = SR//5; o = [float(np.sqrt((w[i:i+h]**2).mean())) for i in range(0, len(w), h)]; mx = np.percentile(o, 97); lv = ''.join('0123456789abcdefghijklmnopqrstuvwxyz'[int(min(35, 35*x/mx))] for x in o)
    L = [{'q': l[0], 'm': mt[i][0], 't': [round(x, 2) for x in mt[i][1]], 'f': round(fin[i], 2)} for i, l in enumerate(v['l'])]
    f = V/'a'/f'{MAT}-{v["id"]}.mp3'; f.parent.mkdir(exist_ok=True); pic = np.abs(w).max(); w = np.tanh(w*1.25/1.0)/1.0 if pic > .8 else w*1.25
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'loudnorm=I=-16:TP=-1.5:LRA=11:linear=true', '-ar', str(SR), '-c:a', 'libmp3lame', '-b:a', '64k', '-metadata', f'title={v["nom"]}', str(f)], input=w.astype('float32').tobytes(), check=True)
    return {'i': v['id'], 'n': v['nom'], 'd': round(d, 1), 's': S, 'l': L, 'o': lv}
if __name__ == '__main__':
    R = json.load(open(C/'controle.json')); J = V/f'{MAT}.json'; O = json.load(open(J)) if J.exists() else {}
    for nom in open(C/'ordre.txt').read().split():
        m, ch = nom.split('-', 1)
        if m != MAT or (sys.argv[3:] and ch not in sys.argv[3:]): continue
        L = lis(ICI/f'scripts/{nom}.txt'); O.setdefault(ch, {'c': P[nom].split(), 'v': []})
        with ThreadPoolExecutor(3) as ex: X = list(ex.map(lambda v: monte(v, R, ch), L))
        O[ch] = {'c': P[nom].split(), 'v': [x for x in X if x]}; print(nom, f"{len(O[ch]['v'])}/{len(L)} vidéos", f"{sum(x['d'] for x in O[ch]['v'])/60:.1f} min", flush=True)
    json.dump(O, open(J, 'w'), ensure_ascii=False)
    # temps des mots en centièmes, par écarts, pour un fichier plus léger
    def leger(v): return {**v, 'l': [[l['q'], ' '.join(l['m']), round(l['t'][0]*100), ' '.join(str(round((b-a)*100)) for a, b in zip(l['t'], l['t'][1:])), round(l['f']*100)] for l in v['l']]}
    (V/f'{MAT}.js').write_text(f'(window.VIDEOS ||= {{}}).{MAT} = ' + json.dumps({k: {**c, 'v': [leger(v) for v in c['v']]} for k, c in O.items() if c['v']}, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print(MAT, round((V/f'{MAT}.js').stat().st_size/1024), 'Ko')
