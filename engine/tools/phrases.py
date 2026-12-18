import json,re,subprocess,sys,os,numpy as np,soundfile as sf
wav=sys.argv[1] if len(sys.argv)>1 else 'voices/v1.wav'
a,sr=sf.read(wav); a=a if a.ndim==1 else a.mean(1)
hop=int(sr*.01); e=np.array([np.sqrt(np.mean(a[i:i+hop]**2)) for i in range(0,len(a)-hop,hop)])
thr=max(e)*0.035; act=e>thr
def quiet_runs(t0,t1,minlen=.07):
    i0,i1=int(t0*100),int(t1*100); runs=[];s=None
    for i in range(i0,i1):
        if not act[i]:
            if s is None:s=i
        else:
            if s is not None and (i-s)/100>=minlen: runs.append(((s)/100,i/100))
            s=None
    return runs
def syl(w):
    w=re.sub('[^a-z]','',w.lower()); 
    if not w: return 1
    n=len(re.findall('[aeiouy]+',w)); 
    if w.endswith('e') and n>1 and not w.endswith('le'): n-=1
    return max(1,n)
segs=json.load(open(wav+'.segs.json'))
dur=len(a)/sr; phrases=[]
for text,t0,t1 in segs:
    # trim
    i=int(t0*100); 
    while i<int(t1*100) and not act[i]: i+=1
    j=int(t1*100)-1
    while j>i and not act[j]: j-=1
    s0,s1=i/100,(j+1)/100
    parts=[p.strip() for p in re.split(r'(?<=[.,?!])\s+',text) if p.strip()]
    wts=[sum(syl(w) for w in p.split())+ (2 if p[-1] in '.?!' else 1) for p in parts]
    runs=quiet_runs(s0,s1)
    # expected boundaries
    tot=sum(wts); acc=0; bounds=[]
    for k in range(len(parts)-1):
        acc+=wts[k]; exp=s0+(s1-s0)*acc/tot
        best=None
        for r in runs:
            m=(r[0]+r[1])/2
            if abs(m-exp)<1.0 and (best is None or abs(m-exp)<abs((best[0]+best[1])/2-exp)): best=r
        if best: runs.remove(best); bounds.append(best)
        else: bounds.append((exp,exp))
    bounds.sort()
    _st=[s0]+[b[1] for b in bounds]; _en=[b[0] for b in bounds]+[s1]
    if any((e-b)/max(1,sum(syl(w) for w in p.split()))<.11 for p,b,e in zip(parts,_st,_en)):
        acc=0; bounds=[]
        for k in range(len(parts)-1): acc+=wts[k]; x=s0+(s1-s0)*acc/tot; bounds.append((x,x))
    st=[s0]+[b[1] for b in bounds]; en=[b[0] for b in bounds]+[s1]
    for p,x0,x1 in zip(parts,st,en):
        ws=p.split(); sy=[syl(w) for w in ws]; T=sum(sy); c=x0; words=[]
        for w,s in zip(ws,sy):
            d=(x1-x0)*s/T; words.append({'w':w,'t0':round(c,3),'t1':round(c+d,3)}); c+=d
        phrases.append({'text':p,'t0':round(x0,3),'t1':round(x1,3),'f0':round(x0*30),'f1':round(x1*30),'words':words})
TOTAL=int(dur*30)+18
json.dump({'duration':dur,'frames':TOTAL,'phrases':phrases},open('work/phrases.json','w'))
WRITE_PH=('--no-ph' not in sys.argv)
if WRITE_PH: os.makedirs('web',exist_ok=True); open('web/ph.js','w').write('export const PH = '+json.dumps([[p['f0'],p['f1']] for p in phrases])+';\nexport const TOTAL = %d;\n'%TOTAL)
for i,p in enumerate(phrases): print(i,p['f0'],p['f1'],p['text'])
print('TOTAL',TOTAL)
