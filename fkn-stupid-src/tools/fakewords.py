# fake words.json from cfg.LINES (placeholder timing until real TTS)
import json, re, sys, importlib.util
spec = importlib.util.spec_from_file_location('cfg', sys.argv[1]); cfg = importlib.util.module_from_spec(spec); spec.loader.exec_module(cfg)
t = .1; W = []
for l in cfg.LINES:
    for w in l.split():
        d = .26 + .045 * len(re.sub(r'[^a-zA-Z]', '', w)) + (.35 if w.upper() == 'FUCKING' else 0)
        W.append({'text': w, 'start': round(t, 3), 'end': round(t + d, 3), 'type': 'word'}); t += d + (.18 if w[-1] in '.,:!?' else .03)
    t += .45
json.dump({'words': W}, open(sys.argv[2], 'w'))
