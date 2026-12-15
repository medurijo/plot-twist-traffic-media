"""ep116: hand timings + silence pads (rerun after any TTS run, before timeline2). usage: python3 ep116/fix_timings.py"""
import json, numpy as np
from scipy.io import wavfile
D = '/home/claude/fahrschule/ep116/audio/'
tim = json.load(open(D + 'timings.json')); byid = {s['id']: s for s in tim}
def pad(seg, at_list):  # insert silence (t, dur) at the local 10 ms energy minimum near t
    sr, a = wavfile.read(D + seg + '.wav'); a = a.astype(np.float32); h = int(sr * 0.01)
    e = np.array([np.sqrt(np.mean(a[i:i + h] ** 2)) for i in range(0, len(a) - h, h)])
    for t, d in sorted(at_list, reverse=True):
        i0, i1 = max(0, int((t - 0.06) / 0.01)), int((t + 0.06) / 0.01); k = i0 + int(np.argmin(e[i0:i1])); cut = k * h
        a = np.concatenate([a[:cut], np.zeros(int(sr * d), np.float32), a[cut:]])
    wavfile.write(D + seg + '.wav', sr, a.astype(np.float32)); byid[seg]['dur'] = len(a) / sr
def setw(seg, times):
    ws = byid[seg]['words']; assert len(ws) == len(times), (seg, len(ws), len(times))
    for i, w in enumerate(ws): w['s'] = times[i]; w['e'] = times[i + 1] - 0.02 if i + 1 < len(times) else byid[seg]['dur'] - 0.05
pad('quiz', [(0.66, 0.22), (1.87, 0.22)])
setw('quiz', [0.0, 0.22, 0.45, 1.12, 1.42, 1.67, 1.8, 2.34, 2.86, 3.14, 3.26, 3.44, 3.64])
pad('right2', [(1.78, 0.15), (2.08, 0.18), (2.43, 0.18)])
setw('right2', [0.05, 0.37, 0.52, 0.75, 0.95, 1.52, 1.97, 2.45, 2.98])
setw('wrong2', [0.0, 0.28, 0.42, 0.8, 1.35, 2.15, 2.28, 2.42, 2.85, 3.2, 3.35])
setw('wrong3', [0.0, 0.3, 0.62, 0.85, 1.35, 1.55, 2.1, 2.2, 2.65, 2.85, 3.05, 3.35])
setw('hook1', [0.05, 0.3, 0.55, 1.3, 1.65, 2.3, 2.45, 2.62, 2.95, 3.1, 3.3, 3.6])
setw('right5', [0.0, 0.12, 0.38, 0.7, 0.9, 1.15, 1.35, 1.95])
json.dump(tim, open(D + 'timings.json', 'w'), indent=1); print('fixed')
