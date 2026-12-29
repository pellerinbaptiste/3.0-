# Joue les conversations des scripts (videos/atelier/scripts/<matière>-<chapitre>.txt). Tourne tant que <cache>/STOP n'existe pas.
# Voix : Kyutai TTS 1.6B (CC BY 4.0), deux voix françaises de cml-tts (CC BY 4.0). python conversation.py <modèle> <cache> <taille du lot> <ordre des scripts…>
import sys, re, json, hashlib, os, time, glob
from pathlib import Path
from num2words import num2words
ICI = Path(__file__).resolve().parent
FEMME, HOMME = '10087_11650_000028-0002_enhanced.wav', '5790_4893_000052-0001_enhanced.wav'
PAUSE, TEMP, CFG = .3, .9, 2.5  # pause ajoutée aux points (s), liberté du ton, poids du texte et de la voix
def dit(x):
    x = re.sub(r'\{[^~}]*~([^}]*)\}', r'\1', x)
    x = re.sub(r'(\d+),(\d+)', lambda m: num2words(int(m[1]), lang='fr') + ' virgule ' + num2words(int(m[2]), lang='fr'), x).replace('%', 'pour cent')
    return re.sub(r'\s+', ' ', re.sub(r'\d+', lambda m: num2words(int(m[0]), lang='fr'), x)).strip()
def lu(x): return re.sub(r'\{([^~}]*)~[^}]*\}', r'\1', x)
def lis(f):
    """script -> [{id, nom, s:[{k, a:[...], e:[(ligne, élément)]}], l:[(voix, texte, scène, pause avant)]}]"""
    V = []
    for n, r in enumerate(open(f, encoding='utf8').read().split('\n')):
        r = r.strip()
        if not r: continue
        if r[0] == '#': i, nom = r[1:].split('|', 1); V.append({'id': i.strip(), 'nom': nom.strip(), 's': [], 'l': []}); coupe = False; continue
        v = V[-1]
        if r[0] == '@': k, _, a = r[1:].partition(' '); v['s'].append({'k': k, 'a': [x.strip() for x in a.split('|')] if a else [], 'e': [], 'd': len(v['l'])})
        elif r[0] == '+': v['s'][-1]['e'].append([max(v['s'][-1]['d'], len(v['l']) - 1), [x.strip() for x in r[1:].split('|')]])
        elif r == '?': coupe = True
        elif r[:2] in ('F:', 'H:'): v['l'].append([r[0], r[2:].strip(), len(v['s']) - 1, coupe]); coupe = False
        else: raise SystemExit(f'{f}:{n+1} ligne inconnue : {r}')
    return V
def unites(v):
    """groupes de lignes consécutives joués d'un seul tenant (environ 100 à 150 mots)"""
    U, c, n = [], [], 0
    for i, (_, x, s, coupe) in enumerate(v['l']):
        m = len(dit(x).split()); neuve = c and s != v['l'][i-1][2]
        if c and (coupe or n + m > 165 or (neuve and n > 85)): U.append(c); c, n = [], 0
        c.append(i); n += m
    if c:
        if U and n < 30 and not v['l'][c[0]][3]: U[-1] += c
        else: U.append(c)
    return U
def tours(v, u):
    """répliques fusionnées par voix ; renvoie (textes, première voix, position en mots de chaque ligne)"""
    T, P, n = [], [], 0
    for i in u:
        q, x = v['l'][i][0], dit(v['l'][i][1]); P.append(n)
        n += len([w for w in x.replace('’', "'").replace(':', ' ').replace('(', '').replace(')', '').split()])
        if T and T[-1][0] == q: T[-1][1] += ' ' + x
        else: T.append([q, x])
    return [t[1] for t in T], T[0][0], P
def joue(x):
    """texte envoyé à la voix (mêmes mots) : vraie pause à chaque fin de phrase, petites réactions exclamées"""
    x = re.sub(r'\s*:\s+', ', ', x)
    x = re.sub(r"(^|[.?!] )((?:Ah |Bah |Ben |Mais )*(?:[Oo]ui|[Nn]on|[Vv]oilà|[Ee]xactement|[Dd]'accord|[Bb]ravo|[Pp]iège|[Ff]aux|[Tt]out à fait|[Cc]arrément))\.(?= |$)", r'\1\2!', x)
    return re.sub(r'(?<=[^\s.][^\s.])([.?!…]+) (?=\S)', rf'\1 <break time="{PAUSE}s"/> ', x)
def cle(v, u, essai=0): t, q, _ = tours(v, u); return hashlib.sha1(json.dumps([q, t, essai, FEMME, HOMME, PAUSE, TEMP, CFG]).encode()).hexdigest()[:16]
if __name__ == '__main__':
    import torch, numpy as np
    from moshi.models.loaders import CheckpointInfo
    from moshi.models.tts import TTSModel
    M, C, N = Path(sys.argv[1]), Path(sys.argv[2]), int(sys.argv[3]); C.mkdir(exist_ok=True); torch.set_num_threads(4)
    ck = CheckpointInfo.from_hf_repo('kyutai/tts-1.6b-en_fr', M/'dsm.safetensors', M/'tokenizer-e351c8d8-checkpoint125.safetensors', M/'tokenizer_spm_8k_en_fr_audio.model', M/'config.json')
    m = TTSModel.from_checkpoint_info(ck, n_q=32, temp=TEMP, cfg_coef=2., device='cpu', dtype=torch.bfloat16, padding_bonus=.3); m.cfg_coef = 1.
    vo = lambda q: M/f'v/{FEMME if q == "F" else HOMME}.1e68beda@240.safetensors'
    while not (C/'STOP').exists():
        A = []  # à faire, dans l'ordre demandé ; refaire.json : clés à rejouer (essai suivant)
        ref = json.load(open(C/'refaire.json')) if (C/'refaire.json').exists() else {}
        for nom in open(C/'ordre.txt').read().split():
            f = ICI/f'scripts/{nom}.txt'
            if not f.exists(): continue
            try: L = lis(f)
            except BaseException as e: print('SCRIPT', nom, e, flush=True); continue
            for v in L:
                for u in unites(v):
                    k = cle(v, u)
                    for e in range(ref.get(k, 0) + 1):
                        kk = cle(v, u, e)
                        if not (C/f'{kk}.npz').exists() and kk not in [a[0] for a in A]: t, q, _ = tours(v, u); A.append((kk, t, q, sum(len(x.split()) for x in t), v['id'], e))
            if len(A) >= N * 3: break
        if not A: time.sleep(5); continue
        d = A[0]; A.sort(key=lambda a: a[3])  # longueurs proches ensemble, autour du plus ancien en attente
        j = max(0, min(A.index(d) - N//2, len(A) - N)); B = A[j:j+N]; t0 = time.time(); torch.manual_seed(int(B[0][0][:6], 16))
        with torch.no_grad():
            r = m.generate([m.prepare_script([joue(x) for x in b[1]], padding_between=0) for b in B], [m.make_condition_attributes([vo(b[2]), vo('H' if b[2] == 'F' else 'F')], CFG) for b in B], cfg_is_no_prefix=False, cfg_is_no_text=False)
            W = []
            with m.mimi.streaming(len(B)):
                for f in r.frames[m.delay_steps:]: W.append(m.mimi.decode(f[:, 1:]))
        W = torch.cat(W, -1); S = 0
        for i, b in enumerate(B):
            w = W[i, 0].clamp(-1, 1).float().numpy(); E = r.end_steps[i]; w = w[:int(24000*(E + 4)/12.5)] if E is not None else w; S += len(w)/24000
            np.savez(C/f'{b[0]}.tmp.npz', w=(w*32767).astype('int16'), t=json.dumps(r.all_transcripts[i])); os.replace(C/f'{b[0]}.tmp.npz', C/f'{b[0]}.npz')
        print(time.strftime('%H:%M:%S'), sorted({b[4] for b in B}), len(B), 'unités', f'{S:.0f}s audio en {time.time()-t0:.0f}s, reste {len(A)-len(B)}+', flush=True)
