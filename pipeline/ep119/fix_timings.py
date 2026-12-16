# hand-aligned phrase spans (run after tts.py, before timeline2.py; idempotent)
import json
P='ep119/audio/timings.json';T=json.load(open(P))
F={"hook1":[(5,.04,1.76),(4,2.1,2.84),(5,3.32,4.58)],"hook2":[(1,.04,.24),(1,.32,.62),(4,.75,2.12),(5,2.62,3.94),(5,4.2,5.44),(4,5.72,6.32)],
"wrong1":[(2,.02,1.04),(2,1.28,2.0)],"wrong2":[(5,.04,1.36),(1,1.62,1.96),(5,2.34,3.6),(3,3.92,4.5)],"wrong3":[(9,.04,2.38),(4,2.76,3.8),(1,4.06,4.36)],
"right2":[(1,.04,.3),(1,.4,.92),(3,1.26,2.14),(4,2.4,3.8)],"right3":[(6,.04,1.8),(3,2.12,2.94)],"right4":[(3,.02,1.18)],
"right5":[(9,.02,2.44),(8,2.8,4.66),(3,5.14,6.46)],"right6":[(4,.02,1.46),(3,1.76,2.74)],"outro":[(3,.04,1.26),(6,1.52,3.3),(3,3.7,4.62),(6,4.94,6.18)]}
for s in T:
    f=F.get(s['id']); w=s['words']; i=0
    if not f: continue
    assert sum(n for n,_,_ in f)==len(w),(s['id'],len(w))
    for n,a,b in f:
        L=[2+len(x['w'].strip('.,!?:')) for x in w[i:i+n]]; c=a
        for x,l in zip(w[i:i+n],L): x['s']=round(c,3); c+=(b-a)*l/sum(L); x['e']=round(c,3)
        i+=n
json.dump(T,open(P,'w'),indent=1)
