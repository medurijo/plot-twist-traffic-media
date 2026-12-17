# run ONCE after tts.py (hand-aligned phrases + silence pads), before timeline2.py
import json,numpy as np
from scipy.io import wavfile
P='ep120/audio/timings.json';T=json.load(open(P))
F={"right5":[(4,0,.95),(4,1.05,2.2),(3,2.5,3.2)],"right6":[(2,0,.4),(1,.6,.8),(1,.95,1.12),(1,1.25,1.85),(5,2.0,3.15),(4,3.3,4.25),(4,4.55,5.5)]}
PAD={"right6":[(.5,.3),(.87,.3),(1.18,.45),(1.94,.35),(3.22,.2),(4.4,.35)],"wrong2":[(1.28,.25)]}
for s in T:
    f=F.get(s['id']); w=s['words']; i=0
    if f:
        assert sum(n for n,_,_ in f)==len(w),(s['id'],len(w))
        for n,a,b in f:
            L=[2+len(x['w'].strip('.,!?:')) for x in w[i:i+n]]; c=a
            for x,l in zip(w[i:i+n],L): x['s']=round(c,3); c+=(b-a)*l/sum(L); x['e']=round(c,3)
            i+=n
    if s['id'] in PAD:
        fn=f"ep120/audio/{s['id']}.wav"; sr,a=wavfile.read(fn)
        for at,d in sorted(PAD[s['id']],reverse=True):
            k=int(at*sr); a=np.concatenate([a[:k],np.zeros(int(d*sr),a.dtype),a[k:]])
            for x in w:
                if x['s']>=at-.03: x['s']=round(x['s']+d,3); x['e']=round(x['e']+d,3)
            s['dur']=round(s['dur']+d,3)
        wavfile.write(fn,sr,a)
json.dump(T,open(P,'w'),indent=1)
