# run from fahrschule/ after tts.py, before timeline2.py (absolute values, safe to re-run)
import json
T=json.load(open('ep118/audio/timings.json')); D={s['id']:s for s in T}
def seg(i,a,b,t0,t1):
    w=D[i]['words'][a:b]; n=[len(x['w'])+1 for x in w]; c=t0
    for x,k in zip(w,n): d=(t1-t0)*k/sum(n); x['s']=round(c,3); x['e']=round(c+d,3); c+=d
seg('wrong1',0,1,0,.55); seg('wrong1',1,3,.6,1.36); seg('wrong1',3,6,1.5,2.3)
seg('right3',4,5,1.78,2.15); seg('right3',5,7,2.2,2.92); seg('right3',7,8,3.08,3.3); seg('right3',8,9,3.36,3.6); seg('right3',9,11,3.68,4.5)
json.dump(T,open('ep118/audio/timings.json','w'),indent=1)
