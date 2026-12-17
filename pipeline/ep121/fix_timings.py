# run ONCE after tts.py (hand-aligned phrase spans, then silence pads), before timeline2.py
import json,numpy as np
from scipy.io import wavfile
P='ep121/audio/timings.json';T=json.load(open(P))
F={"hook1":[(2,.0,.88),(2,1.16,2.12),(7,2.4,4.32)],"hook2":[(3,.04,.8),(4,1.08,2.24),(1,2.48,2.8),(8,3.2,5.08),(4,5.24,5.92)],"wrong1":[(1,0,.7),(3,1.04,1.88)],
"wrong2":[(7,0,2.0),(5,2.16,3.16),(2,3.4,3.96),(1,4.36,4.89),(2,4.92,5.48)],"wrong3":[(3,.04,1.04),(4,1.24,2.84)],"right2":[(1,.04,.68),(2,.74,1.48),(2,1.72,2.48)],
"right3":[(5,.04,1.52),(1,1.76,2.2),(1,2.36,2.88),(6,3.12,4.68)],"right4":[(5,.04,1.12),(2,1.4,2.12),(3,2.24,2.92),(3,3.04,3.52)],"right5":[(7,.04,2.2),(3,2.48,3.52)],
"right6":[(4,0,1.08),(4,1.14,2.04),(1,2.32,2.88),(4,3.12,4.16)],"outro":[(3,0,1.32),(8,1.6,3.84),(7,4.2,5.76),(6,6.24,7.6)]}
PAD={"wrong2":[(3.28,.3),(4.16,.45),(4.905,.45)],"right4":[(1.26,.3),(2.18,.45),(2.98,.4)],"right3":[(2.28,.15),(3.0,.15)],"right6":[(2.18,.35)]}
for s in T:
    f=F.get(s['id']); w=s['words']; i=0
    if f:
        assert sum(n for n,_,_ in f)==len(w),(s['id'],len(w))
        for n,a,b in f:
            L=[2+len(x['w'].strip('.,!?:')) for x in w[i:i+n]]; c=a
            for x,l in zip(w[i:i+n],L): x['s']=round(c,3); c+=(b-a)*l/sum(L); x['e']=round(c,3)
            i+=n
    if s['id'] in PAD:
        fn=f"ep121/audio/{s['id']}.wav"; sr,a=wavfile.read(fn)
        for at,d in sorted(PAD[s['id']],reverse=True):
            k=int(at*sr); a=np.concatenate([a[:k],np.zeros(int(d*sr),a.dtype),a[k:]])
            for x in w:
                if x['s']>=at-.03: x['s']=round(x['s']+d,3); x['e']=round(x['e']+d,3)
            s['dur']=round(s['dur']+d,3)
        wavfile.write(fn,sr,a)
json.dump(T,open(P,'w'),indent=1)
