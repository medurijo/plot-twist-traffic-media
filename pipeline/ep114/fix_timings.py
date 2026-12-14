import json
P='ep114/audio/timings.json'; T=json.load(open(P)); D={s['id']:s for s in T}
# phrases: (first word index, last word index, start frame, end frame) in 50 ms frames
FIX={
 'hook2':[(0,2,0,18),(3,9,23,64),(10,13,69,89),(14,15,95,107),(16,19,110,122)],
 'wrong3':[(0,1,0,21),(2,6,23,34),(7,7,43,55),(8,8,60,74),(9,10,76,87),(11,16,90,118),(17,20,125,147)],
 'right2':[(0,1,0,14),(2,3,15,30),(4,5,33,50),(6,9,56,78)],
 'right5':[(0,2,0,24),(3,11,31,84),(12,13,91,106)],
}
for seg,ph in FIX.items():
    ws=D[seg]['words']
    for a,b,f0,f1 in ph:
        s0,s1=f0*0.05,f1*0.05; od=[max(0.05,ws[i]['e']-ws[i]['s']) for i in range(a,b+1)]; tot=sum(od); t=s0
        for k,i in enumerate(range(a,b+1)):
            d=(s1-s0)*od[k]/tot; ws[i]['s']=round(t,3); ws[i]['e']=round(t+d,3); t+=d
json.dump(T,open(P,'w'))
