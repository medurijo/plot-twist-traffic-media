# ep133: hand-fixed word timings from the 20/50 ms envelope (absolute values -> safe to rerun). Run after tts.py, before timeline2.py.
import json, os
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'audio/timings.json')
T = json.load(open(P)); seg = {s['id']: s for s in T}
FIX = {
  's1': [(0.0, 0.6), (0.64, 0.74), (0.74, 0.86), (0.86, 1.2), (1.2, 1.62), (1.95, 2.18), (2.18, 2.38), (2.38, 2.48), (2.48, 2.58), (2.58, 2.84), (2.84, 3.41)],
  's7': [(0, 0.33), (0.33, 0.58), (0.58, 0.76), (0.76, 0.88), (0.88, 1.13), (1.13, 1.36), (1.36, 1.7), (1.95, 2.45), (2.5, 2.95)],
}
for k, v in FIX.items():
  for w, (a, b) in zip(seg[k]['words'], v): w['s'], w['e'] = a, b
json.dump(T, open(P, 'w'), indent=1)
print('fixed s1, s7')
