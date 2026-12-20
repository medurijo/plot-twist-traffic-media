# run ONCE after tts.py (phrase spans from the 20 ms envelope), before timeline2.py
import json
P='ep127/audio/timings.json';T=json.load(open(P))
F={"hook2":[(3,.04,.86),(3,1.06,2.42),(4,2.64,3.76),(3,3.94,4.58),(8,4.98,6.76),(4,7.02,7.6)],
"wrong1":[(3,.02,1.04),(4,1.28,2.28)],
"wrong2":[(3,.04,.96),(4,1.22,2.26),(8,2.66,4.56),(1,4.76,5.24)],
"wrong3":[(3,.04,.88),(1,1.16,1.36),(3,1.62,2.8),(3,3.06,3.94),(3,4.1,4.76),(2,5.06,5.92),(2,6.3,6.84),(2,6.98,7.26),(1,7.4,7.74)],
"right4":[(7,.06,2.12),(5,2.5,3.54),(3,3.9,4.64),(4,4.8,5.9)],
"right6":[(8,.02,2.04),(4,2.42,3.48),(5,3.78,5.46),(1,5.76,5.98),(1,6.16,6.52)]}
for s in T:
    f=F.get(s['id']); w=s['words']; i=0
    if f:
        assert sum(n for n,_,_ in f)==len(w),(s['id'],len(w))
        for n,a,b in f:
            L=[2+len(x['w'].strip('.,!?:')) for x in w[i:i+n]]; c=a
            for x,l in zip(w[i:i+n],L): x['s']=round(c,3); c+=(b-a)*l/sum(L); x['e']=round(c,3)
            i+=n
json.dump(T,open(P,'w'),indent=1)
