# Réécoute chaque morceau produit (Whisper) et le compare au texte ; mesure la hauteur de voix de chaque tour.
# python controle.py <cache> <whisper small> : ajoute <cache>/controle.json ; les mauvais morceaux partent dans refaire.json (3 essais au plus)
import sys, json, difflib, re, unicodedata, time
from pathlib import Path
import numpy as np, librosa, sherpa_onnx as so
sys.path.insert(0, str(Path(__file__).resolve().parent)); from conversation import *
C, W, BOUCLE = Path(sys.argv[1]), sys.argv[2], len(sys.argv) > 3
asr = so.OfflineRecognizer.from_whisper(encoder=W+'/small-encoder.int8.onnx', decoder=W+'/small-decoder.int8.onnx', tokens=W+'/small-tokens.txt', language='fr', num_threads=1)
def net(x): return re.sub(r'[^a-z0-9 ]', ' ', unicodedata.normalize('NFD', dit(x).lower().replace('œ', 'oe').replace('%', ' pour cent ')).encode('ascii', 'ignore').decode()).split()
def ecoute(w, pas=20):
    I = librosa.effects.split(w, top_db=32, frame_length=2048, hop_length=512); B = []; c = list(I[0])
    for a, b in I[1:]:
        if b - c[0] > 16000*pas: B.append(c); c = [a, b]
        else: c[1] = b
    B.append(c); T = []
    for a, b in B:
        s = asr.create_stream(); s.accept_waveform(16000, np.concatenate([np.zeros(4000, 'float32'), w[max(0, a-1600):b+1600], np.zeros(4000, 'float32')])); asr.decode_stream(s); T.append(s.result.text)
    return ' '.join(T)
def note(k, T, q):
    z = np.load(C/f'{k}.npz'); w = librosa.resample(z['w'].astype('float32')/32768, orig_sr=24000, target_sr=16000, res_type='soxr_hq'); t = [x for x in json.loads(str(z['t'])) if x[0]]
    A = [net(x) for x in T]; mots = [x for a in A for x in a]; best = None
    for pas in (20, 9, 13):  # Whisper saute parfois des phrases : on réécoute découpé autrement avant de conclure
        L = net(ecoute(w, pas)); m = difflib.SequenceMatcher(None, mots, L, autojunk=False); ok = sum(b.size for b in m.get_matching_blocks())
        trou = max([max(j2 - j1, i2 - i1) if o != 'equal' and abs((j2 - j1) - (i2 - i1)) > 3 else 0 for o, i1, i2, j1, j2 in m.get_opcodes()] + [0])
        if best is None or (trou < 6, ok) > (best[1] < 6, best[0]): best = (ok, trou, L)
        if ok/len(mots) >= .86 and trou < 6: break
    ok, trou, L = best
    # hauteur par tour : d'après les temps du modèle
    n, H, d, ton = 0, [], len(w)/16000, []
    for i, x in enumerate(T):
        l = len(x.replace(':', ' ').split()); a = t[min(n, len(t)-1)][1]/12.5; n += l; b = t[n][1]/12.5 if n < len(t) else d
        if b - a > 1.2:
            f = librosa.yin(w[int(a*16000):int(b*16000)], fmin=65, fmax=350, sr=16000, frame_length=1024, hop_length=320); r = librosa.feature.rms(y=w[int(a*16000):int(b*16000)], frame_length=1024, hop_length=320)[0][:len(f)]
            v = f[:len(r)][r > r.max()*.25]; H.append(((q if i % 2 == 0 else 'HF'['HF'.index(q)-1]), round(float(np.median(v)))))
            p = librosa.pyin(w[int(a*16000):int(b*16000)], fmin=65, fmax=400, sr=16000, frame_length=1024, hop_length=320)[0]; p = p[~np.isnan(p)]
            if len(p) > 25: p = 12*np.log2(p/np.median(p)); p = p[abs(p) < 11]; ton.append(np.ptp(np.percentile(p, [5, 95])))
    faux = [h for h in H if (h[0] == 'F' and h[1] < 145) or (h[0] == 'H' and h[1] > 165)]
    return {'juste': round(ok/len(mots), 3), 'trou': trou, 'duree': round(d, 1), 'debit': round(len(mots)/d, 2), 'faux': faux, 'ton': round(float(np.mean(ton)), 1) if ton else 9., 'mots_joues': [len(t), n], 'lu': ' '.join(L)}
if __name__ == '__main__':
    J = C/'controle.json'; R = json.load(open(J)) if J.exists() else {}
    while True:
        neuf = 0
        for nom in open(C/'ordre.txt').read().split():
            f = ICI/f'scripts/{nom}.txt'
            if not f.exists(): continue
            for v in lis(f):
                for u in unites(v):
                    T, q, _ = tours(v, u)
                    for e in range(4):
                        k = cle(v, u, e)
                        if not (C/f'{k}.npz').exists() or k in R: continue
                        R[k] = r = note(k, T, q); neuf += 1; bon = r['juste'] >= .86 and r['trou'] < 6 and not r['faux'] and abs(r['mots_joues'][0]-r['mots_joues'][1]) < 4
                        r['bon'] = bool(bon); json.dump(R, open(J, 'w'), ensure_ascii=False); print(v['id'], u[0], 'essai', e, 'ok' if bon else 'À REFAIRE', {x: r[x] for x in ('juste', 'trou', 'duree', 'debit', 'ton', 'faux', 'mots_joues')}, flush=True)
                        if (not bon and e < 2) or (bon and r['ton'] < 8 and e < 1):  # trop plat : une deuxième prise
                            p = C/'refaire.json'; X = json.load(open(p)) if p.exists() else {}; X[cle(v, u)] = max(X.get(cle(v, u), 0), e+1); json.dump(X, open(p, 'w'))
        if not BOUCLE: break
        if not neuf: time.sleep(20)
