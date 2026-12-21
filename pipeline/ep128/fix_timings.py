# run ONCE after tts.py (phrase spans from the 20 ms envelope), before timeline2.py
import json
P='ep128/audio/timings.json';T=json.load(open(P))
F={"wrong2":[(1,.0,.26),(4,.36,1.54),(6,1.98,3.48),(2,3.7,4.44)],
"wrong1":[(1,.0,.38),(1,.4,.82),(5,0.84,2.94)]}
for s in T:
    f=F.get(s['id']); w=s['words']; i=0
    if f:
        assert sum(n for n,_,_ in f)==len(w),(s['id'],len(w))
        for n,a,b in f:
            L=[2+len(x['w'].strip('.,!?:')) for x in w[i:i+n]]; c=a
            for x,l in zip(w[i:i+n],L): x['s']=round(c,3); c+=(b-a)*l/sum(L); x['e']=round(c,3)
            i+=n
json.dump(T,open(P,'w'),indent=1)
