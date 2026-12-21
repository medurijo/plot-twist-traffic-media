# run ONCE after tts.py (phrase spans from the 20 ms envelope), before timeline2.py
import json
P='ep129/audio/timings.json';T=json.load(open(P))
F={"hook2":[(3,.04,.94),(6,1.26,3.04),(2,3.32,4.12),(3,4.3,5.22),(3,5.52,6.26),(4,6.44,7.08)],
"wrong3":[(4,.02,1.32),(1,1.56,1.86),(6,2.22,3.76),(5,4.12,5.38),(7,5.7,7.56)],
"right3":[(4,.04,1.22),(1,1.5,1.7),(8,2.08,4.28)],
"right6":[(4,.04,1.4),(5,1.68,2.74),(2,2.96,3.7),(1,3.9,4.68)]}
for s in T:
    f=F.get(s['id']); w=s['words']; i=0
    if f:
        assert sum(n for n,_,_ in f)==len(w),(s['id'],len(w))
        for n,a,b in f:
            L=[2+len(x['w'].strip('.,!?:')) for x in w[i:i+n]]; c=a
            for x,l in zip(w[i:i+n],L): x['s']=round(c,3); c+=(b-a)*l/sum(L); x['e']=round(c,3)
            i+=n
json.dump(T,open(P,'w'),indent=1)
