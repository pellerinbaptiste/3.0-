# Fabrique la voix des vidéos à deux (scenarios-droit2.js) : un fichier audio par vidéo et les durées de chaque temps et réplique.
# Voix A : Pocket TTS (Kyutai, CC BY 4.0), modèle français. Voix B : Supertonic 3 (voix 5), sans accent dans les répliques courtes. HF_HUB_DISABLE_XET=1 si les gros fichiers ne passent pas.
# Usage : python dialogue.py <dossier Supertonic 3> <dossier Whisper> <modèle Piper français, pour la phonétique> <sortie> d1 d2…
# Chaque phrase est dite plusieurs fois ; la prise la mieux comprise par la transcription est gardée.
import sys, json, re, subprocess, wave, os, difflib, hashlib
import numpy as np, sherpa_onnx as so, torch, zlib
from pocket_tts import TTSModel
from scipy.signal import resample_poly
from num2words import num2words
from piper import PiperVoice
ST, W, P, S, ids = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5:]
VOIX, PRISES = {'A': 'estelle', 'B': 'supertonic-5'}, 5
ici = os.path.dirname(os.path.abspath(__file__))
V = json.loads(subprocess.check_output(['node', '-e', f"console.log(JSON.stringify(require('{ici}/scenarios-droit2.js')))"]))
torch.set_num_threads(1); tts = TTSModel.load_model(language='french_24l'); ETAT = tts.get_state_for_audio_prompt(VOIX['A']); sr = tts.sample_rate
f = lambda n: f'{ST}/{n}'
st = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(num_threads=1, supertonic=so.OfflineTtsSupertonicModelConfig(f('duration_predictor.int8.onnx'), f('text_encoder.int8.onnx'), f('vector_estimator.int8.onnx'), f('vocoder.int8.onnx'), f('tts.json'), f('unicode_indexer.bin'), f('voice.bin')))))
g = so.GenerationConfig(); g.sid = 5; g.speed = 1.05; g.num_steps = 14; g.extra = {'lang': 'fr'}
def voixB(x): o = st.generate(x, g); return resample_poly(np.array(o.samples, 'float32'), sr, o.sample_rate).astype('float32')
asr = so.OfflineRecognizer.from_whisper(encoder=W+'/small-encoder.int8.onnx', decoder=W+'/small-decoder.int8.onnx', tokens=W+'/small-tokens.txt', language='fr', num_threads=1)
esp = PiperVoice.load(P)
mots = lambda x: re.sub(r'\d+', lambda m: num2words(int(m[0]), lang='fr'), x)  # dates en toutes lettres, sinon la voix bafouille
def dit(x): return mots(re.sub(r'\{[^~}]*~([^}]*)\}', r'\1', x))
def lu(x): return re.sub(r'\{([^~}]*)~[^}]*\}', r'\1', x)
def sons(x): return re.sub(r"[^a-zɑɛɔəøœʁʃʒɲŋɥ̃]", '', ''.join(sum(esp.phonemize(mots(x)), [])).lower())
def prise(v, x):
    a = voixB(x) if v == 'B' else tts.generate_audio(ETAT, x, copy_state=True).numpy().astype('float32'); a = a/np.abs(a).max()*.9
    k = np.flatnonzero(np.abs(a) > .02); a = a[max(0, k[0]-int(sr*.05)):k[-1]+int(sr*.12)]
    n = int(sr*.02); a[:n] *= np.linspace(0, 1, n); a[-n:] *= np.linspace(1, 0, n); return a*.09/np.sqrt(np.mean(a**2))
def son(v, x):
    x = dit(x); ref = sons(x); best = None
    c = f"{S}/prises/{hashlib.sha1(f'{VOIX[v]}|{x}'.encode()).hexdigest()[:16]}.npz"  # prises déjà faites
    if os.path.exists(c): z = np.load(c); return float(z['n']), z['a'], str(z['h'])
    for k in range(PRISES):
        torch.manual_seed(zlib.crc32(x.encode()) + k); a = prise(v, x); z = np.zeros(sr//4, 'float32')
        s = asr.create_stream(); s.set_option("max_tokens_per_second", "14"); s.accept_waveform(sr, np.concatenate([z, a, z])); asr.decode_stream(s); h = s.result.text.strip()
        n = difflib.SequenceMatcher(None, ref, sons(h), autojunk=False).ratio()
        if best is None or n > best[0]: best = (n, a, h)
        if n >= .985: break
    np.savez(c, n=best[0], a=best[1], h=best[2]); return best
def coupe(x):  # morceaux d'une trentaine de mots, aux fins de phrase
    R = []
    for p in re.split(r'(?<=[.!?…]) (?=[A-ZÀÉÊÔ])', x):
        if R and len((R[-1] + ' ' + p).split()) <= 32: R[-1] += ' ' + p
        else: R.append(p)
    return R
os.makedirs(S + '/prises', exist_ok=True)
for i in ids:
    z = lambda d: np.zeros(int(sr*d), 'float32'); A, R, J = [z(.5)], [], open(f'{S}/{i}.prises', 'w'); t = .5; al = np.random.default_rng(zlib.crc32(i.encode()))
    def met(a):
        global t
        A.append(a); t += len(a)/sr
    for s in V[i]['s']:
        bs = []
        for j, b in enumerate(s['b']):
            c = {'t': round(t, 3), 'r': []}; L = re.split(r' / (?=[AB]: )', b if isinstance(b, str) else b[0])
            for q, l in enumerate(L):
                if q: met(z(al.uniform(.1, .28)))  # on se répond vite
                for m, x in enumerate(coupe(l[3:])):
                    if m: met(z(.24))
                    n, a, h = son(l[0], x); print(f'{n:.3f} | {l[0]} | {lu(x)} | {h}', file=J, flush=True); d = t; met(a); c['r'].append([l[0], round(d, 3), round(t, 3), lu(x)])
            c['f'] = round(t, 3); c['x'] = ' '.join(r[3] for r in c['r']); bs.append(c); met(z(3.2 if s['k'] == 'quiz' and j == 0 else .6 if b is s['b'][-1] else .3))
        R.append(bs)
    a = np.concatenate(A + [z(.6)]); a = a/np.abs(a).max()*.95
    with wave.open(f'{S}/{i}.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((a*32767).astype('<i2').tobytes())
    json.dump({'d': round(len(a)/sr, 3), 's': R}, open(f'{S}/{i}.json', 'w'), ensure_ascii=False); print(i, round(len(a)/sr), 's', flush=True)
