# run ONCE after tts.py (phrase spans from the 50 ms envelope), before timeline2.py
import json
P='ep130/audio/timings.json';T=json.load(open(P))
F={"hook2":[(2,.05,.55),(3,.75,1.75),(4,2.05,2.95),(5,3.2,4.75),(4,5.0,5.65)],
"wrong2":[(1,.05,.85),(3,.9,1.4),(1,1.65,1.95),(1,2.25,2.7),(7,2.9,4.4)],
"wrong3":[(3,.05,.85),(3,1.2,2.6),(2,2.8,3.4),(1,3.6,4.1),(4,4.2,5.15),(2,5.35,5.85),(1,5.9,6.2),(1,6.35,6.6)]}
for s in T:
    f=F.get(s['id']); w=s['words']; i=0
    if f:
        assert sum(n for n,_,_ in f)==len(w),(s['id'],len(w))
        for n,a,b in f:
            L=[2+len(x['w'].strip('.,!?:')) for x in w[i:i+n]]; c=a
            for x,l in zip(w[i:i+n],L): x['s']=round(c,3); c+=(b-a)*l/sum(L); x['e']=round(c,3)
            i+=n
json.dump(T,open(P,'w'),indent=1)
