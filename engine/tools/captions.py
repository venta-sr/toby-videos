import json
d=json.load(open('work/phrases.json'));ch=[]
def split(ws):
    n=len(ws)
    if n<=7: return [ws]
    k=-(-n//6); sz=-(-n//k); return [ws[i:i+sz] for i in range(0,n,sz)]
units=[]
for p in d['phrases']:
    for c in split(p['words']): units.append(c)
# merge short (<3 words)
out=[]
for u in units:
    if out and (len(u)<3 or len(out[-1])<3) and len(out[-1])+len(u)<=7 and u[0]['t0']-out[-1][-1]['t1']<.2: out[-1]=out[-1]+u
    else: out.append(u)
def ts(t):
    h=int(t//3600);m=int(t%3600//60);s=t%60;return f"{h:02d}:{m:02d}:{int(s):02d},{int(round((s-int(s))*1000)):03d}"
lines=[];caps=[]
for i,u in enumerate(out):
    a=u[0]['t0']; b=out[i+1][0]['t0'] if i+1<len(out) and out[i+1][0]['t0']-u[-1]['t1']<.35 else u[-1]['t1']+.12
    b=min(b,d['duration']); txt=' '.join(w['w'] for w in u)
    if len(u)>4: 
        h=len(u)//2+len(u)%2; txt=' '.join(w['w'] for w in u[:h])+'\n'+' '.join(w['w'] for w in u[h:])
    lines.append(f"{i+1}\n{ts(a)} --> {ts(b)}\n{txt}\n"); caps.append((a,b,txt))
open('captions.srt','w').write('\n'.join(lines)); json.dump(caps,open('work/caps.json','w'))
print(len(out),'captions',min(len(u) for u in out),max(len(u) for u in out))
