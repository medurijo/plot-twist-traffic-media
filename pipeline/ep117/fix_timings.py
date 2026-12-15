"""ep117: hand timings + silence pads (rerun after any TTS run, before timeline2). usage: python3 ep117/fix_timings.py"""
import json, numpy as np
from scipy.io import wavfile
D = '/home/claude/fahrschule/ep117/audio/'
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
pad('quiz', [(0.34, 0.2), (1.32, 0.12), (2.34, 0.18)])
setw('quiz', [0.0, 0.54, 0.83, 1.22, 1.72, 1.9, 2.04, 2.34, 2.84, 3.13, 3.4])
pad('right2', [(0.63, 0.2)])
setw('right2', [0.0, 0.32, 0.88, 1.48])
pad('right3', [(1.3, 0.25)])
setw('right3', [0.0, 0.18, 0.34, 0.9, 1.62, 2.0])
setw('wrong2', [0.0, 0.42, 0.68, 0.8, 1.2, 2.04, 2.27, 2.55, 2.78])
json.dump(tim, open(D + 'timings.json', 'w'), indent=1); print('fixed')
