# run once after tts.py, before timeline2 (sets absolute word starts by index; idempotent)
import json
P='ep124/audio/timings.json'; T=json.load(open(P)); D={d['id']:d for d in T}
fix={'wrong1':{2:0.95,3:1.65,4:1.85,5:2.0,6:2.1},'right5':{4:1.75,5:1.88,6:2.2,7:2.5,8:2.9,9:3.05,10:3.2,11:3.4}}
for seg,m in fix.items():
    ws=D[seg]['words']
    for i,s in m.items(): ws[i]['s']=s
    for i in range(len(ws)): ws[i]['e']=ws[i+1]['s'] if i+1<len(ws) else max(ws[i]['e'],ws[i]['s']+0.2)
json.dump(T,open(P,'w'))
