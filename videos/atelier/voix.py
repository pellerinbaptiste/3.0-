# Fabrique la voix : un fichier audio par vidéo et les durées de chaque temps. Usage : python voix.py modele.onnx sortie/ d1 d2…
import sys, json, re, subprocess, wave, os
import numpy as np
from piper import PiperVoice
from piper.config import SynthesisConfig
M, S, ids = sys.argv[1], sys.argv[2], sys.argv[3:]
ici = os.path.dirname(os.path.abspath(__file__))
V = json.loads(subprocess.check_output(['node', '-e', f"console.log(JSON.stringify(require('{ici}/scenarios-droit.js')))"]))
v = PiperVoice.load(M); sr = v.config.sample_rate; cfg = SynthesisConfig(length_scale=1.09, noise_scale=.6, noise_w_scale=.7)
def dit(x): return re.sub(r'\{[^~}]*~([^}]*)\}', r'\1', x)
def lu(x): return re.sub(r'\{([^~}]*)~[^}]*\}', r'\1', x)
def son(x):
    a = np.concatenate([np.concatenate([c.audio_float_array, np.zeros(int(sr*.22), 'float32')]) for c in v.synthesize(dit(x), cfg)])
    k = np.flatnonzero(np.abs(a) > .008); return a[max(0, k[0]-int(sr*.03)):k[-1]+int(sr*.08)]
for i in ids:
    t, P, T = .5, [np.zeros(int(sr*.5), 'float32')], []
    for s in V[i]['s']:
        bs = []
        for j, b in enumerate(s['b']):
            x = b if isinstance(b, str) else b[0]; a = son(x); pause = 3.2 if s['k'] == 'quiz' and j == 0 else (.95 if b is s['b'][-1] else .38)
            n = len(a) + int(sr*pause); bs.append({'t': round(t, 3), 'f': round(t + len(a)/sr, 3), 'x': lu(x)}); P += [a, np.zeros(int(sr*pause), 'float32')]; t += n/sr
        T.append(bs)
    P.append(np.zeros(int(sr*.6), 'float32')); a = np.concatenate(P); a = a/np.abs(a).max()*.9
    with wave.open(f'{S}/{i}.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((a*32767).astype('<i2').tobytes())
    json.dump({'d': round(len(a)/sr, 3), 's': T}, open(f'{S}/{i}.json', 'w'), ensure_ascii=False); print(i, round(len(a)/sr), 's', flush=True)
