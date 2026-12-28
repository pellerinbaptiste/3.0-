# Fabrique la voix : un fichier audio par vidéo et les durées de chaque temps.
# Usage : python voix.py <dossier Supertonic 3> <dossier Whisper> <modèle Piper français, pour la phonétique> <sortie> d1 d2…
# Chaque phrase est dite plusieurs fois ; la prise la mieux comprise par la transcription est gardée.
import sys, json, re, subprocess, wave, os, difflib, hashlib
import numpy as np, sherpa_onnx as so
from num2words import num2words
from piper import PiperVoice
T, W, P, S, ids = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5:]
VOIX, PRISES = 2, 6
ici = os.path.dirname(os.path.abspath(__file__))
V = json.loads(subprocess.check_output(['node', '-e', f"console.log(JSON.stringify(require('{ici}/scenarios-droit.js')))"]))
f = lambda n: f'{T}/{n}'
tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(num_threads=1, supertonic=so.OfflineTtsSupertonicModelConfig(f('duration_predictor.int8.onnx'), f('text_encoder.int8.onnx'), f('vector_estimator.int8.onnx'), f('vocoder.int8.onnx'), f('tts.json'), f('unicode_indexer.bin'), f('voice.bin')))))
asr = so.OfflineRecognizer.from_whisper(encoder=W+'/small-encoder.int8.onnx', decoder=W+'/small-decoder.int8.onnx', tokens=W+'/small-tokens.txt', language='fr', num_threads=1)
esp = PiperVoice.load(P); g = so.GenerationConfig(); g.sid = VOIX; g.speed = 1.0; g.num_steps = 14; g.extra = {'lang': 'fr'}
mots = lambda x: re.sub(r'\d+', lambda m: num2words(int(m[0]), lang='fr'), x)  # dates en toutes lettres, sinon la voix bafouille
def dit(x): return mots(re.sub(r'\{[^~}]*~([^}]*)\}', r'\1', x))
def lu(x): return re.sub(r'\{([^~}]*)~[^}]*\}', r'\1', x)
def sons(x): return re.sub(r"[^a-zɑɛɔəøœʁʃʒɲŋɥ̃]", '', ''.join(sum(esp.phonemize(mots(x)), [])).lower())
def prise(x):
    o = tts.generate(x, g); a = np.array(o.samples, 'float32'); sr = o.sample_rate; a = a/np.abs(a).max()*.9
    k = np.flatnonzero(np.abs(a) > .012); a = a[max(0, k[0]-int(sr*.04)):k[-1]+int(sr*.1)]
    n = int(sr*.02); a[:n] *= np.linspace(0, 1, n); a[-n:] *= np.linspace(1, 0, n); a *= .09/np.sqrt(np.mean(a**2)); return a, sr
def son(x):
    x = dit(x); ref = sons(x); best = None
    c = f"{S}/prises/{hashlib.sha1(f'{VOIX}|{x}'.encode()).hexdigest()[:16]}.npz"  # prises déjà faites
    if os.path.exists(c): z = np.load(c); return float(z['n']), z['a'], int(z['sr']), str(z['h'])
    for _ in range(PRISES):
        a, sr = prise(x); s = asr.create_stream(); s.set_option("max_tokens_per_second", "14"); s.accept_waveform(sr, np.concatenate([np.zeros(sr//4, 'float32'), a, np.zeros(sr//4, 'float32')])); asr.decode_stream(s); h = s.result.text.strip()
        n = difflib.SequenceMatcher(None, ref, sons(h), autojunk=False).ratio()
        if best is None or n > best[0]: best = (n, a, sr, h)
        if n >= .994: break
    np.savez(c, n=best[0], a=best[1], sr=best[2], h=best[3]); return best
os.makedirs(S + '/prises', exist_ok=True)
for i in ids:
    sr = tts.sample_rate; t, A, R, J = .5, [np.zeros(int(sr*.5), 'float32')], [], open(f'{S}/{i}.prises', 'w')
    for s in V[i]['s']:
        bs = []
        for j, b in enumerate(s['b']):
            x = b if isinstance(b, str) else b[0]; n, a, _, h = son(x); print(f'{n:.3f} | {lu(x)} | {h}', file=J, flush=True)
            pause = 3.2 if s['k'] == 'quiz' and j == 0 else (.9 if b is s['b'][-1] else .36)
            m = len(a) + int(sr*pause); bs.append({'t': round(t, 3), 'f': round(t + len(a)/sr, 3), 'x': lu(x)}); A += [a, np.zeros(int(sr*pause), 'float32')]; t += m/sr
        R.append(bs)
    A.append(np.zeros(int(sr*.6), 'float32')); a = np.concatenate(A); a = a/np.abs(a).max()*.95
    with wave.open(f'{S}/{i}.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((a*32767).astype('<i2').tobytes())
    json.dump({'d': round(len(a)/sr, 3), 's': R}, open(f'{S}/{i}.json', 'w'), ensure_ascii=False); print(i, round(len(a)/sr), 's', flush=True)
