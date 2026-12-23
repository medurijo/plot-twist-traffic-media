# run ONCE after tts.py (phrase spans from the 20 ms envelope), before timeline2.py
import json
P='ep132/audio/timings.json';T=json.load(open(P))
F={"hook2":[(2,.04,.46),(2,.6,1.36),(3,1.66,2.68),(5,2.92,4.32),(5,4.52,5.82),(4,6.14,6.76)],
"wrong1":[(3,.02,1.04),(4,1.26,2.14)],
"wrong2":[(3,.04,.78),(6,.98,2.62),(1,2.88,3.3),(3,3.5,4.46)],
"wrong3":[(4,.02,1.02),(4,1.24,2.46),(5,2.78,4.46),(4,4.76,5.66)],
"right2":[(2,.02,.78),(3,1.04,2.46)],
"right3":[(2,.02,.68),(3,.88,1.94),(5,2.24,3.78)],
"right4":[(4,.02,1.02),(4,1.16,2.0),(1,2.22,2.74)],
"right5":[(3,.04,1.0),(3,1.2,2.2),(3,2.48,3.38)],
"right6":[(6,.02,1.36),(5,1.66,3.36)],
"outro":[(3,.02,1.28),(7,1.56,3.38),(6,3.72,5.04)]}
for s in T:
    f=F.get(s['id']); w=s['words']; i=0
    if f:
        assert sum(n for n,_,_ in f)==len(w),(s['id'],len(w))
        for n,a,b in f:
            L=[2+len(x['w'].strip('.,!?:')) for x in w[i:i+n]]; c=a
            for x,l in zip(w[i:i+n],L): x['s']=round(c,3); c+=(b-a)*l/sum(L); x['e']=round(c,3)
            i+=n
json.dump(T,open(P,'w'),indent=1)
