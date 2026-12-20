# run ONCE after tts.py (phrase spans from the 50 ms envelope), before timeline2.py
import json
P='ep126/audio/timings.json';T=json.load(open(P))
F={"wrong2":[(1,0,.2),(2,.25,.9),(4,1.1,2.2),(2,2.35,2.95),(9,3.35,5.95)],
"wrong3":[(5,.05,1.5),(1,1.75,2.25),(7,2.5,4.25),(1,4.6,5.2),(5,5.35,6.65),(5,6.95,8.4)],
"right6":[(6,.05,1.6),(4,1.85,2.7),(3,3.0,3.75),(3,4.0,4.85)]}
for s in T:
    f=F.get(s['id']); w=s['words']; i=0
    if f:
        assert sum(n for n,_,_ in f)==len(w),(s['id'],len(w))
        for n,a,b in f:
            L=[2+len(x['w'].strip('.,!?:')) for x in w[i:i+n]]; c=a
            for x,l in zip(w[i:i+n],L): x['s']=round(c,3); c+=(b-a)*l/sum(L); x['e']=round(c,3)
            i+=n
json.dump(T,open(P,'w'),indent=1)
