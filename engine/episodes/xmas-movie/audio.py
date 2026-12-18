import numpy as np, subprocess, json, wave, sys
SR=44100; FPS=30
def rd(path):
    r=subprocess.run(['ffmpeg','-v','error','-i',path,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout
    return np.frombuffer(r,dtype=np.float32).astype(np.float64)
voice=rd('voices/v1.wav'); N=len(voice); T=N/SR
rng=np.random.default_rng(7)
def gated_rms(x,thr_db=-40):
    w=int(.05*SR); n=len(x)//w; fr=x[:n*w].reshape(n,w); r=np.sqrt((fr**2).mean(1)); m=r>10**(thr_db/20)*max(1e-9,np.abs(x).max()) 
    return np.sqrt((fr[m]**2).mean())
def env(n,a=.005,d=.2,s=0,r=.05):
    t=np.arange(n)/SR; e=np.exp(-t/d); e*=np.minimum(1,t/a); return e
def tone(f,dur,kind='tri',a=.004,d=.25):
    n=int(dur*SR); t=np.arange(n)/SR; ph=2*np.pi*f*t
    w=np.sin(ph)+.3*np.sin(2*ph) if kind=='sin' else (2/np.pi*np.arcsin(np.sin(ph)))
    return w*env(n,a,d)
def noise(dur,lo=None,hi=None):
    n=int(dur*SR); x=rng.standard_normal(n)
    if lo or hi:
        X=np.fft.rfft(x); f=np.fft.rfftfreq(n,1/SR); m=np.ones_like(f)
        if lo: m*=f>=lo
        if hi: m*=f<=hi
        x=np.fft.irfft(X*m,n)
    return x/np.abs(x).max()
def put(buf,x,t,g=1.0):
    i=int(t*SR); 
    if i>=len(buf) or i<0: return
    j=min(len(buf),i+len(x)); buf[i:j]+=x[:j-i]*g
LN=json.load(open('work/lines.json')); LS=[l['t0'] for l in LN]; LE=[l['t1'] for l in LN]
M=np.zeros(N); S=np.zeros(N); AMB=np.zeros(N)
mn=lambda m:440*2**((m-69)/12)
def dec(n,tau): return np.exp(-np.arange(n)/SR/tau)
def bell(f,dur=1.6,g=1):
    n=int(dur*SR); tt=np.arange(n)/SR; x=sum(a*np.sin(2*np.pi*f*r*tt)*np.exp(-tt/(dur*d)) for r,a,d in [(1,1,.5),(2.0,.45,.3),(3.01,.25,.18),(4.2,.15,.1),(5.43,.08,.07)]); return x*np.minimum(1,tt/.002)*g
def celesta(f,dur=1.0,g=1):
    n=int(dur*SR); tt=np.arange(n)/SR; return (np.sin(2*np.pi*f*tt)+.3*np.sin(4*np.pi*f*tt))*np.exp(-tt/(dur*.45))*np.minimum(1,tt/.003)*g
def piano(f,dur=1.2,g=1):
    n=int(dur*SR); tt=np.arange(n)/SR; x=sum(np.sin(2*np.pi*f*h*tt)/h**1.3*np.exp(-tt*(1.2+h*.8)) for h in range(1,6)); return x*np.minimum(1,tt/.004)*g
def pluck(f,dur=.35,g=1):
    n=int(dur*SR); tt=np.arange(n)/SR; x=sum(np.sin(2*np.pi*f*h*tt)/h**1.5 for h in (1,2,3,4)); return x*np.exp(-tt*9)*g
def pad(f,dur,g=1):
    n=int(dur*SR); tt=np.arange(n)/SR; x=sum(np.sin(2*np.pi*f*d*tt+d) for d in (1,1.003,.997,2.001))/4; e=np.minimum(1,tt/.4)*np.minimum(1,(dur-tt)/.5); return x*e*g
def bass(f,dur,g=1):
    n=int(dur*SR); tt=np.arange(n)/SR; return (np.sin(2*np.pi*f*tt)+.3*np.sin(4*np.pi*f*tt))*np.exp(-tt*2.5)*np.minimum(1,tt/.005)*g
def kick(): n=int(.3*SR); tt=np.arange(n)/SR; return np.sin(2*np.pi*np.cumsum(50+120*np.exp(-tt*25))/SR)*np.exp(-tt*9)
NZ=rng.standard_normal(SR*4)
def hp_noise(dur,cut=6000):
    n=int(dur*SR); x=NZ[:n] if n<=len(NZ) else np.resize(NZ,n); y=x-np.convolve(x,np.ones(8)/8,'same') if cut>3000 else x; return y
def sleigh(dur=.12,g=1):
    n=int(dur*SR); tt=np.arange(n)/SR; return hp_noise(dur)*np.exp(-tt*30)*g
def snare(): n=int(.18*SR); tt=np.arange(n)/SR; return (NZ[:n]*.7+np.sin(2*np.pi*190*tt)*.4)*np.exp(-tt*18)
def chordof(note,key):
    pcs={'C':[[0,4,7],[5,9,0],[7,11,2],[9,0,4]],'G':[[7,11,2],[0,4,7],[2,6,9],[4,7,11]]}[key]
    roots={'C':[48,53,55,57],'G':[55,48,50,52]}[key]
    for c,r in zip(pcs,roots):
        if note%12 in c: return c,r
    return pcs[0],roots[0]
JINGLE=[(64,1),(64,1),(64,2),(64,1),(64,1),(64,2),(64,1),(67,1),(60,1.5),(62,.5),(64,4),(65,1),(65,1),(65,1.5),(65,.5),(65,1),(64,1),(64,1),(64,.5),(64,.5),(64,1),(62,1),(62,1),(64,1),(62,2),(67,2)]
SILENT=[(67,1.5),(69,.5),(67,1),(64,3),(67,1.5),(69,.5),(67,1),(64,3),(74,2),(74,1),(71,3),(72,2),(72,1),(67,3),(69,2),(69,1),(72,1.5),(71,.5),(69,1),(67,1.5),(69,.5),(67,1),(64,3),(69,2),(69,1),(72,1.5),(71,.5),(69,1),(67,1.5),(69,.5),(67,1),(64,3),(74,2),(74,1),(77,1.5),(74,.5),(71,1),(72,3),(76,3),(72,1),(67,1),(64,1),(67,1.5),(65,.5),(62,1),(60,6)]
DECK=[(67,1.5),(65,.5),(64,1),(62,1),(60,1),(62,1),(64,1),(60,1),(62,.5),(64,.5),(65,.5),(62,.5),(64,1.5),(62,.5),(60,1),(59,1),(60,4)]
WISH=[(62,1),(67,1),(67,.5),(69,.5),(67,.5),(66,.5),(64,1),(64,1),(64,1),(69,1),(69,.5),(71,.5),(69,.5),(67,.5),(66,1),(62,1),(62,1),(71,1),(71,.5),(72,.5),(71,.5),(69,.5),(67,1),(64,1),(62,.5),(62,.5),(64,1),(69,1),(66,1),(67,3)]
def section(t0,t1,mood):
    buf=np.zeros(int((t1-t0+1.5)*SR)); dur=t1-t0
    def P(x,t,g): put(buf,x,t,g)
    if mood in ('jolly','montage','finale','mall'):
        bpm={'jolly':112,'montage':140,'finale':116,'mall':104}[mood]; b=60/bpm; mel={'finale':WISH}.get(mood,JINGLE); key='G' if mood=='finale' else 'C'; inst=bell if mood!='mall' else celesta
        t=0; i=0; beat=0
        while t<dur:
            n,d=mel[i%len(mel)]; P(inst(mn(n+12),max(.5,d*b*1.6)),t,.5 if mood!='mall' else .55)
            if abs(t/b-round(t/b))<1e-6:
                c,r=chordof(n,key); bb=int(round(t/b))
                P(bass(mn(r-12),b*.95),t,.55)
                if bb%2==1: [P(pluck(mn(48+((p-0)%12)+12),.3),t,.16) for p in c]
            t+=d*b; i+=1
        k=0
        while k*b/2<dur: P(sleigh(.1),k*b/2,.18 if k%2 else .1); k+=1
        if mood in ('montage','finale'):
            k=0
            while k*b<dur: P(kick(),k*b,.35) if k%2==0 else P(snare(),k*b,.18); k+=1
    elif mood=='warm':
        b=60/72; t=0; i=0
        while t<dur:
            n,d=SILENT[i%len(SILENT)]; P(celesta(mn(n+12),d*b*1.8),t,.45)
            if abs(t/(3*b)-round(t/(3*b)))<1e-6:
                c,r=chordof(n,'C'); P(pad(mn(r),3*b+.3),t,.22); P(pad(mn(r+7),3*b+.3),t,.14)
            t+=d*b; i+=1
    elif mood=='sad':
        b=60/64; prog=[(57,[69,72,76]),(53,[65,69,72]),(48,[67,72,76]),(55,[67,71,74])]; k=0
        while k*b<dur:
            r,ch=prog[(k//4)%4]
            if k%4==0: P(pad(mn(r),4*b+.4),k*b,.18); P(piano(mn(r-12),3),k*b,.3)
            P(piano(mn(ch[k%3]),2.0),k*b,.28); k+=1
    elif mood=='tense':
        b=60/100; prog=[50,50,53,49]; k=0
        while k*b<dur:
            r=prog[(k//8)%4]; P(pluck(mn(r),.3),k*b,.45); P(pluck(mn(r+12),.2),k*b+b/2,.25)
            if k%8==0: P(kick(),k*b,.4); P(pad(mn(r+12),8*b+.3),k*b,.12)
            k+=1
    elif mood=='sneaky':
        b=60/116; seq=[57,60,61,62,63,62,60,57]; k=0
        while k*b<dur: P(pluck(mn(seq[k%8]-12),.22),k*b,.42 if k%2==0 else .25); (P(snare(),k*b,.05) if k%4==2 else None); k+=1
    elif mood in ('party','partyM'):
        b=60/124; k=0; prog=[48,48,53,55]
        while k*b<dur:
            r=prog[(k//8)%4]; P(kick(),k*b,.6); P(bass(mn(r-12),b*.9),k*b+b/2,.55)
            if k%2==1: P(snare(),k*b,.25)
            if k%4==0: [P(pluck(mn(p),.3),k*b+b/2,.2) for p in (r+12,r+16,r+19)]
            k+=1
        if mood=='partyM':
            a=.05; y=np.zeros_like(buf); acc=0.
            for j in range(0,len(buf),1): pass
    elif mood=='storm':
        b=60/60; k=0
        while k*b<dur: P(pad(mn(38),4.4),k*b,.25); P(pad(mn(45),4.4),k*b,.15); (P(kick(),k*b,.25) if k%4==0 else None); k+=4
    elif mood=='sing':
        b=60/96; t=0; i=0
        while t<dur:
            n,d=DECK[i%len(DECK)]; det=1+.03*np.sin(i*2.3); P(pluck(mn(n)*det,d*b*1.2),t,.5); P(celesta(mn(n+12)*det,d*b),t,.25); t+=d*b; i+=1
    if mood=='partyM':
        from numpy.fft import rfft,irfft,rfftfreq
        X=rfft(buf); fr=rfftfreq(len(buf),1/SR); buf=irfft(X*(1/(1+(fr/250)**4)),len(buf))*1.6
    n=len(buf); e=np.ones(n); fi=int(.8*SR); e[:fi]=np.linspace(0,1,fi); fo=int(1.2*SR); e[-fo:]=np.linspace(1,0,fo); buf*=e
    put(M,buf,max(0,t0-.3),1.0)
SEC=[(0,'jolly'),(5,'tense'),(10,'sad'),(14,'sneaky'),(20,'mall'),(27,'warm'),(30,'montage'),(35,'sneaky'),(42,'mall'),(43,'partyM'),(44,'party'),(45,'sad'),(49,'mall'),(50,'sad'),(56,'warm'),(64,'sad'),(67,'warm'),(69,'sad'),(71,'warm'),(72,'sing'),(73,'storm'),(91,'warm'),(102,'storm'),(103,'jolly'),(108,'warm'),(114,'finale'),(124,'warm'),(126,'finale')]
for i,(l,m) in enumerate(SEC):
    t0=LS[l]-.2; t1=(LS[SEC[i+1][0]]-.2) if i+1<len(SEC) else T
    if m=='party': t1=LS[45]-.2
    section(t0,t1,m); print('sec',l,m,round(t0,1),round(t1,1))
# ---------- SFX ----------
def whoosh(t,dur=.35,g=.25): n=int(dur*SR); e=np.sin(np.pi*np.arange(n)/n)**2; put(S,noise(dur,400,4000)[:n]*e,t,g)
def ding(t,g=.4):
    for k,f in enumerate([1318,1760]): put(S,tone(f,.6,'sin',.002,.3),t+k*.09,g)
def chaching(t,g=.5):
    put(S,bell(900,.3),t,g*.6)
    for k,f in enumerate([2093,2637,3136]): put(S,tone(f,.6,'sin',.002,.3),t+.1+k*.04,g*.5)
def knock(t,g=.7):
    for k in range(3): n=int(.12*SR); tt=np.arange(n)/SR; put(S,(np.sin(2*np.pi*140*tt)+.5*noise(.12,200,1500)[:n])*np.exp(-tt*40),t+k*.22,g)
def creak(t,g=.3): d=.7; n=int(d*SR); tt=np.arange(n)/SR; fr=300+120*np.sin(2*np.pi*1.3*tt); put(S,np.sign(np.sin(2*np.pi*np.cumsum(fr)/SR))*.3*np.sin(np.pi*tt/d)*(.6+.4*np.sin(2*np.pi*31*tt)),t,g)
def rip(t,g=.4): n=int(.4*SR); put(S,noise(.4,1500,7000)[:n]*(.5+.5*np.sign(np.sin(np.arange(n)/SR*2*np.pi*35)))*np.linspace(1,.2,n),t,g)
def laughs(t0,dur,g=.4):
    t=t0
    while t<t0+dur:
        for v in range(4):
            f=rng.uniform(170,330); n=int(.12*SR); tt=np.arange(n)/SR; x=np.sin(2*np.pi*f*tt)*np.sin(np.pi*tt/.12)*(1+.5*noise(.12,300,3000)[:n]); put(S,x,t+rng.uniform(0,.08),g*rng.uniform(.4,1))
        t+=.16
def sparkle(t,g=.3):
    for k in range(7): put(S,tone(1568*2**(k/5),.35,'sin',.002,.15),t+k*.05,g*(1-k/9))
def magic(t,g=.35):
    for k in range(14): put(S,bell(mn(76+[0,2,4,7,9][k%5]+12*(k//5)),.6),t+k*.045,g*.4)
def boing(t,g=.35): d=.45; n=int(d*SR); tt=np.arange(n)/SR; fr=200+140*np.sin(2*np.pi*11*tt)*np.exp(-tt*5); put(S,np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-tt*4),t,g)
def splat(t,g=.4): n=int(.3*SR); put(S,noise(.3,80,1500)[:n]*np.exp(-np.arange(n)/SR*14),t,g)
def uhoh(t,g=.35):
    for k,f in enumerate([233,196]): d=.45; n=int(d*SR); tt=np.arange(n)/SR; x=sum(np.sin(2*np.pi*f*h*tt)/h for h in range(1,7))*np.minimum(1,tt/.03)*np.exp(-tt*2); put(S,x,t+k*.35,g)
def pops(t0,dur,g=.25):
    t=t0
    while t<t0+dur: n=int(.04*SR); put(S,noise(.04,800,5000)[:n]*np.exp(-np.arange(n)/SR*90),t,g*rng.uniform(.4,1)); t+=rng.uniform(.05,.18)
def hit(t,g=.6): put(S,kick(),t,g); put(S,noise(.9,60,1500)[:int(.9*SR)]*np.exp(-np.arange(int(.9*SR))/SR*4),t,g*.35)
def steps(t0,dur,rate=2.2,g=.18):
    t=t0
    while t<t0+dur: n=int(.14*SR); put(S,noise(.14,300,3000)[:n]*np.exp(-np.arange(n)/SR*25),t,g*rng.uniform(.6,1)); t+=1/rate
def engine(t0,dur,g=.3):
    n=int(dur*SR); tt=np.arange(n)/SR; f=48+18*np.minimum(1,tt/1.5); x=np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*.25+noise(dur,50,500)[:n]*.8; put(S,x*np.minimum(1,tt/.4)*np.minimum(1,(dur-tt)/.6),t0,g)
def skid(t,g=.4): d=1.2; n=int(d*SR); tt=np.arange(n)/SR; fr=900-300*tt; put(S,(np.sin(2*np.pi*np.cumsum(fr)/SR)*.4+noise(d,1500,6000)[:n]*.6)*np.sin(np.pi*tt/d),t,g)
def crash(t,g=.8): hit(t,g); put(S,noise(1.2,200,6000)[:int(1.2*SR)]*np.exp(-np.arange(int(1.2*SR))/SR*3),t,g*.5); [put(S,tone(rng.uniform(2500,5000),.3,'sin',.001,.1),t+.1+k*.05,g*.15) for k in range(8)]
def thunk(t,g=.5): n=int(.25*SR); tt=np.arange(n)/SR; put(S,np.sin(2*np.pi*80*tt)*np.exp(-tt*20),t,g)
def match(t,g=.35): n=int(.5*SR); put(S,noise(.5,1500,7000)[:n]*np.exp(-np.arange(n)/SR*7),t,g)
def scrape(t,g=.25): d=.5; n=int(d*SR); put(S,noise(d,600,5000)[:n]*np.sin(np.pi*np.arange(n)/n),t,g)
def honk(t,f=350,g=.35): d=.45; n=int(d*SR); tt=np.arange(n)/SR; put(S,(np.sign(np.sin(2*np.pi*f*tt))*.5+np.sign(np.sin(2*np.pi*f*1.26*tt))*.5)*np.minimum(1,tt/.02)*np.minimum(1,(d-tt)/.05),t,g)
def cheer(t0,dur,g=.35):
    n=int(dur*SR); tt=np.arange(n)/SR; x=noise(dur,300,3500)[:n]*(.6+.4*np.sin(2*np.pi*.7*tt)); put(S,x*np.minimum(1,tt/.5)*np.minimum(1,(dur-tt)/1.2),t0,g)
    for k in range(int(dur*3)): put(S,tone(rng.uniform(600,1200),.25,'sin',.01,.12),t0+rng.uniform(0,dur*.8),g*.25)
def gasp(t,g=.3): n=int(.4*SR); put(S,noise(.4,600,3000)[:n]*np.sin(np.pi*np.arange(n)/n),t,g)
def newsting(t,g=.5):
    for k,(f,d) in enumerate([(392,.25),(523,.25),(659,.7)]): n=int(d*SR); tt=np.arange(n)/SR; x=sum(np.sin(2*np.pi*f*h*tt)/h for h in range(1,8))*np.minimum(1,tt/.01)*np.exp(-tt*2); put(S,x,t+k*.22,g*.4)
    hit(t+.44,g*.6)
def phone_ring(t0,n=3,g=.3):
    for k in range(n):
        for j in range(8): put(S,tone(1300 if j%2 else 1600,.05,'sin',.002,.01),t0+k*.55+j*.05,g)
def ambience(t0,t1,kind,g):
    dur=max(.1,t1-t0); n=int(dur*SR); tt=np.arange(n)/SR
    if kind=='wind': x=np.resize(noise(6,150,900),n)*(.6+.4*np.sin(2*np.pi*.13*tt+1)*np.sin(2*np.pi*.07*tt))
    elif kind=='storm': x=np.resize(noise(6,100,2500),n)*(.7+.3*np.sin(2*np.pi*.23*tt)*np.sin(2*np.pi*.11*tt+2))
    elif kind=='murmur': x=np.resize(noise(6,250,1800),n)*(.6+.4*np.sin(2*np.pi*1.7*tt)*np.sin(2*np.pi*.9*tt))
    elif kind=='fire': x=np.resize(noise(6,800,6000),n)*.15; [x.__setitem__(slice(i,i+300),x[i:i+300]+noise(.007,1000,8000)[:300]*2) for i in rng.integers(0,max(1,n-400),int(dur*12))]
    elif kind=='birds': x=np.zeros(n); [put(x,tone(rng.uniform(2500,4000),.12,'sin',.005,.05),rng.uniform(0,dur),1) for _ in range(int(dur*1.5))]
    e=np.minimum(1,tt/.6)*np.minimum(1,(dur-tt)/.6); put(AMB,x*e,t0,g)
L_=LS
for a,b,k,g in [(0,2,'wind',.25),(6,10,'wind',.25),(43,44,'wind',.3),(45,49,'wind',.3),(64,65,'wind',.25),(69,70,'wind',.25),(73,74,'storm',.45),(75,79,'storm',.45),(81,91,'storm',.5),(102,103,'storm',.5),(91,102,'storm',.08),(91,102,'fire',.35),(79,81,'storm',.1),(103,128,'birds',.25),(14,20,'murmur',.12),(20,43,'murmur',.18),(49,64,'murmur',.18)]:
    ambience(LS[a]-.2,(LS[b]-.2) if b<len(LS) else T,k,g)
# events
for i in range(1,len(LS)):
    if LS[i]-LE[i-1]>.6: whoosh(LS[i]-.45,.4,.15)
knock(LS[5]+.7); creak(LS[6]-.3); rip(LS[9]+1.1); put(S,kick(),LS[9]+1.6,.2)
gasp(LS[11]+.2,.15); laughs(LS[18],1.6,.45); ding(LS[20]+3.4,.35); magic(LS[24]-.1); for_=[put(S,sleigh(.15),LS[25]+k*.12,.3) for k in range(8)]
ding(LS[30]+2.5,.2); boing(LS[31]+4.3,.35); splat(LS[31]+4.4,.45)
[chaching(LS[34]+(k-5)/30,.4) for k in (45,85,125)]; uhoh(LS[35]+.2); pops(LS[38]+.2,3.0,.3); hit(LS[39],.35); hit(LS[41],.5); sparkle(LS[42]+.8,.3)
steps(LS[43],4.5,2,.16); steps(LS[47]+.6,4.0,1.8,.16); steps(LS[48],6.5,1.6,.14)
chaching(LS[49]+.2,.3); sparkle(LS[49]+.4,.2); gasp(LS[50]+.3,.08)
magic(LS[56]+.1,.4); chaching(LS[56]+.4,.3); sparkle(LS[57]+.2,.3); magic(LS[58]+3.0,.35); sparkle(LS[60]+.3,.25); steps(LS[63]+.3,3.5,3.2,.14)
steps(LS[64],2.8,1.6,.14); gasp(LS[66]-.1,.25); sparkle(LS[67]+2.4,.25)
hit(LS[73],.4); newsting(LS[74]-.3); creak(LS[75]-.3); engine(LS[78],3.0,.3)
thunk(LS[79]+.73,.6); match(LS[79]+2.5,.35); crash(LS[80]+.35,.8); skid(LS[81]+.1,.45); crash(LS[81]+1.8,.7)
creak(LS[82]+.1,.25); steps(LS[82]+.2,1.8,4,.2); [scrape(LS[87]+k*.7,.25) for k in range(6)]; boing(LS[87]+4.5,.3); hit(LS[87]+4.6,.25)
honk_ts=[LS[103]+4.5+k*.55 for k in range(6)]; [honk(tt_, [350,420,300][k%3],.3) for k,tt_ in enumerate(honk_ts)]
creak(LS[104]-.1,.3); cheer(LS[105],5,.35); engine(LS[106],2.6,.25); put(S,kick(),LS[107]+.1,.2); sparkle(LS[111]+.2,.3)
phone_ring(LS[112]+2.2,1,.2); hit(LS[114]+2.6,.55); magic(LS[114]+2.6,.4); cheer(LS[114]+2.7,5,.45); gasp(LS[115],.3); cheer(LS[116],4,.3)
[put(S,sleigh(.15),LS[117]+k*.13,.22) for k in range(20)]; sparkle(LS[119]+.3,.3); chaching(LS[120]+.6,.3); [put(S,sleigh(.15),LS[122]+k*.12,.25) for k in range(12)]
ding(LS[123]+2.3,.25); ding(LS[123]+5.6,.25); sparkle(LS[126]+.1,.35); magic(LS[127]+.2,.3)
# mix
from numpy.lib.stride_tricks import sliding_window_view
w=int(.05*SR); nb=N//w; ve=np.abs(voice[:nb*w]).reshape(nb,w).max(1); ve=np.convolve(ve,np.ones(6)/6,'same'); duck=1-.35*np.clip(ve/(.25*ve.max()),0,1); duck=np.repeat(duck,w); duck=np.concatenate([duck,np.ones(N-len(duck))])
vr=gated_rms(voice); vp=np.abs(voice).max()
M*=(0.5*vr/gated_rms(M)); M*=duck
S*=min(.36*vr/gated_rms(S),.75*vp/np.abs(S).max()); S=np.clip(S,-.8*vp,.8*vp)
AMB*=(.22*vr/gated_rms(AMB))
mix=voice+M+S+AMB
with wave.open('work/mix_raw.wav','wb') as wv: wv.setnchannels(1);wv.setsampwidth(2);wv.setframerate(SR);wv.writeframes((np.clip(mix/np.abs(mix).max()*.95,-1,1)*32767).astype(np.int16).tobytes())
print('ok',T)
