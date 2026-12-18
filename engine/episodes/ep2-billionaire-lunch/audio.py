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

import json
PH=json.load(open('work/phrases.json'))['phrases']; P=[round(p['t0']*30) for p in PH]; PE=[round(p['t1']*30) for p in PH]
rng=np.random.default_rng(3)
f2t=lambda f:f/FPS
S=np.zeros(N); M=np.zeros(N)
mn=lambda m:440*2**((m-69)/12)
def dec(n,tau): return np.exp(-np.arange(n)/SR/tau)
def hit(f,dur=.5):
    n=int(dur*SR); tt=np.arange(n)/SR; fr=f*(1+2*np.exp(-tt*30)); return np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-tt/(dur/4))
def pluck(f,dur=.35,g=1):
    n=int(dur*SR); tt=np.arange(n)/SR; x=sum(np.sin(2*np.pi*f*h*tt)/h**1.5 for h in (1,2,3,4)); return x*np.exp(-tt*9)*g
def whoosh(t,dur=.3,g=.3): n=int(dur*SR); e=np.sin(np.pi*np.arange(n)/n)**2; put(S,noise(dur,500,5000)[:n]*e,t,g)
def ding(t,g=.4):
    for k,f in enumerate([1318,1760]): put(S,tone(f,.5,'sin',.002,.25),t+k*.09,g)
def chaching(t,g=.5):
    put(S,hit(900,.15),t,g); 
    for k,f in enumerate([2093,2637,3136]): put(S,tone(f,.6,'sin',.002,.3),t+.1+k*.04,g*.5)
def laughs(t0,dur,g=.4):
    t=t0
    while t<t0+dur:
        for v in range(3):
            f=rng.uniform(180,320); n=int(.12*SR); tt=np.arange(n)/SR; x=np.sin(2*np.pi*f*tt)*np.sin(np.pi*tt/.12)*(1+.5*noise(.12,300,3000)[:n]); put(S,x,t+rng.uniform(0,.08),g*rng.uniform(.4,1))
        t+=.16
def scratch(t,g=.5):
    d=.45; n=int(d*SR); tt=np.arange(n)/SR; fr=1200*np.abs(np.sin(2*np.pi*3*tt))+150; x=np.sin(2*np.pi*np.cumsum(fr)/SR)*.6+noise(d,800,5000)[:n]*.5; put(S,x*np.exp(-tt*2),t,g)
def rip(t,g=.5): put(S,noise(.35,1500,7000)[:int(.35*SR)]*(.5+.5*np.sign(np.sin(np.arange(int(.35*SR))/SR*2*np.pi*40))),t,g)
def engine(t0,dur,g=.35):
    n=int(dur*SR); tt=np.arange(n)/SR; f=55+20*np.minimum(1,tt/1.5)*(1-np.maximum(0,tt-dur+.8)/.8); x=np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*.3+noise(dur,60,600)[:n]; put(S,x*np.minimum(1,tt/.3)*np.minimum(1,(dur-tt)/.4),t0,g)
def stinger(t,g=.6): put(S,hit(60,1.0),t,g); put(S,noise(.8,100,2000)[:int(.8*SR)]*dec(int(.8*SR),.2),t,g*.4)
def gasp(t,g=.3): put(S,noise(.35,600,3000)[:int(.35*SR)]*np.sin(np.pi*np.arange(int(.35*SR))/int(.35*SR)),t,g)
def boing(t,g=.35):
    d=.4; n=int(d*SR); tt=np.arange(n)/SR; fr=200+120*np.sin(2*np.pi*12*tt)*np.exp(-tt*5); put(S,np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-tt*4),t,g)
for c in [76,181,321,427,468,528,578,651,685,735,830,861,924,980,1019,1090,1217,1264,1350,1426,1474,1545,1614]: whoosh(f2t(c)-.1,.22,.18)
stinger(f2t(78),.45); ding(f2t(214),.3); boing(f2t(276),.25)
def growl(t,g=.35):
    d=.9; n=int(d*SR); tt=np.arange(n)/SR; fr=70+25*np.sin(2*np.pi*3*tt); x=np.sin(2*np.pi*np.cumsum(fr)/SR)*(1+.6*np.sin(2*np.pi*11*tt)); put(S,x*np.sin(np.pi*tt/d),t,g)
growl(f2t(436),.45); growl(f2t(700),.4)
for i in range(3): put(S,tone(1568+i*200,.25,'sin',.002,.15),f2t(495)+i*.07,.2)
ding(f2t(560),.25); put(S,tone(1000,.15,'sin',.002,.05),f2t(580),.25)
laughs(f2t(651),1.2,.45)
engine(f2t(738),3.0,.35)
put(S,hit(400,.2),f2t(832),.35); stinger(f2t(861),.5); gasp(f2t(865),.35)
chaching(f2t(990),.4); chaching(f2t(1100),.5); chaching(f2t(1170),.45)
for i in range(10): put(S,noise(.05,2000,6000)[:int(.05*SR)],f2t(1170)+i*.08,.12)
for k in range(4):
    for j in range(6): put(S,tone(1300 if j%2 else 1600,.05,'sin',.002,.01),f2t(1217)+k*.5+j*.05,.22)
stinger(f2t(1300),.5); gasp(f2t(1352),.3); scratch(f2t(1474),.45); boing(f2t(1516),.3); ding(f2t(1548),.3); ding(f2t(1616),.3)
# music: playful plucks; mood sections
sect=[(0,'fun'),(321,'sad'),(528,'sneaky'),(651,'fun'),(685,'sad'),(735,'tense'),(924,'win'),(1217,'sneaky'),(1350,'tense'),(1426,'win'),(1474,'fun')]
def mood(t):
    m='fun'
    for f,mm in sect:
        if t>=f2t(f): m=mm
    return m
prog={'fun':[(60,[72,76,79]),(65,[77,81,84]),(67,[79,83,86]),(60,[72,76,79])],'sad':[(57,[69,72,76]),(53,[65,69,72]),(55,[67,71,74]),(52,[64,67,71])],'sneaky':[(57,[69,72,75]),(57,[69,72,76]),(53,[65,68,72]),(52,[64,68,71])],'tense':[(57,[69,72,76]),(58,[70,73,77]),(57,[69,72,76]),(56,[68,72,75])],'win':[(60,[72,76,79]),(67,[79,83,86]),(69,[81,84,88]),(65,[77,81,84])]}
bpm=120; beat=60/bpm; b=0
while b*beat<T-.3:
    t=b*beat; m=mood(t); st=b%4; root,ch=prog[m][(b//4)%4]
    if m in('fun','win'):
        put(M,pluck(mn(root-12),.3),t,.5 if st in(0,2) else .3)
        put(M,pluck(mn(ch[(b*2)%3]),.25),t,.35); put(M,pluck(mn(ch[(b*2+1)%3]),.25),t+beat/2,.3)
        if st in(1,3): put(M,noise(.06,2000,8000)[:int(.06*SR)]*dec(int(.06*SR),.02),t,.25)
        if m=='win' and st==0: put(M,tone(mn(ch[2]+12),beat*1.8,'sin',.01,.6),t,.12)
    elif m=='sad':
        if st in(0,2): put(M,tone(mn(ch[(b//2)%3]),beat*1.9,'sin',.03,.8),t,.18)
        put(M,tone(mn(root-12),beat*.9,'sin',.03,.5),t,.15)
    elif m=='sneaky':
        put(M,pluck(mn(ch[b%3]-12),.2),t,.35 if st%2==0 else .2)
    elif m=='tense':
        put(M,pluck(mn(root-12),.25),t,.45); put(M,pluck(mn(root-12),.25),t+beat/2,.3)
        if st==0: put(M,hit(55,.4),t,.5)
    b+=1
fade=int(.8*SR); M[-fade:]*=np.linspace(1,0,fade)
vr=gated_rms(voice); vp=np.abs(voice).max()
M*=(0.45*vr/gated_rms(M)); S*=min(.38*vr/gated_rms(S),.7*vp/np.abs(S).max()); S=np.clip(S,-.7*vp,.7*vp)
mix=voice+M+S
with wave.open('work/mix_raw.wav','wb') as w: w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(mix,-1,1)*32767).astype(np.int16).tobytes())
print('ok',T)
