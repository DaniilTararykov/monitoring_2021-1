import numpy as np, wave, sys
SR=44100; DUR=float(sys.argv[1]) if len(sys.argv)>1 else 24.1
N=int(SR*DUR); rng=np.random.default_rng(7)
t=np.arange(N)/SR
def env(n,a,d):
    x=np.arange(n)/SR; return np.minimum(x/a,1)*np.exp(-x/d)
def add(buf,sig,at,gain=1.0):
    i=int(at*SR); 
    if i>=len(buf): return
    j=min(len(buf),i+len(sig)); buf[i:j]+=sig[:j-i]*gain
def bp(x,lo,hi):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); X[(f<lo)|(f>hi)]=0; return np.fft.irfft(X,len(x))
def noise(n): return rng.standard_normal(n)
def ring(freqs,decays,dur,amps=None):
    n=int(dur*SR); x=np.arange(n)/SR; y=np.zeros(n)
    for k,(f,d) in enumerate(zip(freqs,decays)):
        a=1.0 if amps is None else amps[k]; y+=a*np.sin(2*np.pi*f*x+rng.uniform(0,6.28))*np.exp(-x/d)
    return y
def reverb(x,tail=1.1,mix=0.25):
    n=int(tail*SR); ir=noise(n)*np.exp(-np.arange(n)/SR/(tail/4.5)); ir=bp(ir,200,7000)
    ir/=np.sqrt((ir**2).sum()); 
    from numpy.fft import rfft,irfft
    L=len(x)+n; y=irfft(rfft(x,L)*rfft(ir,L),L)[:len(x)]
    return (1-mix)*x+mix*y*1.8
BPM=108; beat=60/BPM; bar=3*beat
def midi(m): return 440*2**((m-69)/12)
def rhodes(f,dur,vel=1.0):
    n=int(dur*SR); x=np.arange(n)/SR
    mod=np.sin(2*np.pi*f*x)*np.exp(-x/0.35)*1.6
    y=np.sin(2*np.pi*f*x+mod)+0.25*np.sin(2*np.pi*2*f*x+0.5*mod)*np.exp(-x/0.5)
    trem=1+0.08*np.sin(2*np.pi*4.5*x)
    return y*trem*np.minimum(x/0.004,1)*np.exp(-x/1.1)*vel
def bass(f,dur):
    n=int(dur*SR); x=np.arange(n)/SR
    y=np.sin(2*np.pi*f*x)+0.45*np.sin(2*np.pi*2*f*x)*np.exp(-x/0.25)+0.15*np.sin(2*np.pi*3*f*x)*np.exp(-x/0.12)
    return y*np.minimum(x/0.006,1)*np.exp(-x/0.55)
def bell(f,dur):
    n=int(dur*SR); x=np.arange(n)/SR
    y=np.sin(2*np.pi*f*x)*np.exp(-x/0.7)+0.5*np.sin(2*np.pi*f*2.76*x)*np.exp(-x/0.35)+0.3*np.sin(2*np.pi*f*5.4*x)*np.exp(-x/0.15)
    return y*np.minimum(x/0.002,1)

import wave as _w
V='/tmp/claude-0/-home-user-monitoring-2021-1/3cf1f191-8f98-5570-937d-f9b94f309134/scratchpad/tts/'
def loadv(name,gain=1.0,lo=130,hi=7500):
    with _w.open(V+name+'.wav') as w:
        sr=w.getframerate(); x=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(float)/32768
    x=np.interp(np.arange(0,len(x)*SR/sr)/(SR/sr),np.arange(len(x)),x)
    x=bp(x,lo,hi); x/= (np.max(np.abs(x))+1e-9)
    x=reverb(np.concatenate([x,np.zeros(int(0.5*SR))]),0.5,0.14)
    return x*gain
# ---- vintage Italian café waltz: musette accordion + mandolin + upright bass + brushes ----
def musette(f,dur,vel=1.0):
    n=int(dur*SR); x=np.arange(n)/SR; y=np.zeros(n)
    for det in (-9,0,9):
        ff=f*2**(det/1200)
        y+=np.sign(np.sin(2*np.pi*ff*x))*0.5+0.6*np.sin(2*np.pi*ff*x)
    y=bp(y,150,3400)
    e=np.minimum(x/0.012,1)*np.minimum((dur-x)/0.03,1).clip(0,1)
    return y*e*vel*(1+0.05*np.sin(2*np.pi*5.5*x))
def mandolin(f,dur=0.5):
    n=int(dur*SR); x=np.arange(n)/SR
    trem=0.55+0.45*np.sin(2*np.pi*13*x)**2
    y=(np.sin(2*np.pi*f*x)+0.5*np.sin(2*np.pi*2*f*x)*np.exp(-x/0.2)+0.25*np.sin(2*np.pi*3*f*x)*np.exp(-x/0.1))
    return y*trem*np.minimum(x/0.002,1)*np.exp(-x/0.28)
def upright(f,dur):
    n=int(dur*SR); x=np.arange(n)/SR
    y=np.sin(2*np.pi*f*x)+0.5*np.sin(2*np.pi*2*f*x)*np.exp(-x/0.18)+0.3*np.sin(2*np.pi*3*f*x)*np.exp(-x/0.07)
    return y*np.minimum(x/0.004,1)*np.exp(-x/0.4)
prog=[ # (root midi bass, chord stab notes, melody [(beat,midi)])
 (38,[62,65,69],[(0,69),(1,74),(2,77)]),            # Dm
 (38,[62,65,69],[(0,76),(1,74),(2,69)]),
 (33,[61,64,67],[(0,73),(1,76),(2,79)]),            # A7
 (33,[61,64,67],[(0,77),(1,76),(2,73)]),
 (38,[62,65,69],[(0,74),(1,77),(2,81)]),
 (43,[62,67,70],[(0,79),(1,77),(2,70)]),            # Gm
 (33,[61,64,67],[(0,69),(1,73),(2,76)]),
 (38,[62,65,69],[(0,74),(1.5,76),(2,77)]),
 (43,[62,67,70],[(0,79),(1,82),(2,79)]),
 (33,[61,64,67],[(0,81),(1,79),(2,76)]),
 (33,[61,64,67],[(0,73),(1,76),(2,79)]),
 (38,[62,66,69],[(0,74)]),                           # D major, final
 (38,[62,66,69],[(0,74)]),
]
M=np.zeros(N); FINAL=11
for b,(root,stab,mel) in enumerate(prog):
    t0=b*bar+0.04
    if t0>=DUR: break
    if b<FINAL:
        add(M,upright(midi(root),beat*0.9),t0,0.7)
        for k in (1,2):
            for m in stab: add(M,musette(midi(m),beat*0.38,0.8),t0+k*beat,0.16)
        for bt,m in mel:
            for rep in range(3): add(M,mandolin(midi(m),0.4),t0+bt*beat+rep*0.07,0.22 if rep==0 else 0.10)
        for k in (1,2):
            n=int(0.09*SR); add(M,bp(noise(n),3500,9500)*np.hanning(n),t0+k*beat,0.06)
    else:
        for m in stab+[74]: add(M,musette(midi(m),2.6,1.0),t0,0.16)
        add(M,upright(midi(root),2.2),t0,0.7)
        for rep in range(5): add(M,mandolin(midi(74 if rep<3 else 78),0.6),t0+rep*0.06,0.18)
        break
# vinyl: crackle + hiss; tape wow/flutter; band-limit; mild saturation
crk=np.zeros(N)
for _ in range(int(DUR*14)):
    i=rng.integers(0,N-200); crk[i:i+rng.integers(8,60)]+=rng.standard_normal()*rng.uniform(0.2,1.0)
M=M+bp(crk,1500,9000)*0.015+bp(noise(N),4000,12000)*0.0025
pos=t+0.0040*np.sin(2*np.pi*0.7*t)+0.0016*np.sin(2*np.pi*6.1*t)
M=np.interp(pos*SR,np.arange(N),M)
M=bp(M,170,6800); M=np.tanh(M*1.8)/1.8
M=reverb(M,0.9,0.22)
M*=np.clip((DUR-t)/1.0,0,1)*np.clip(t/0.4,0,1)
M/=np.max(np.abs(M))+1e-9; M*=0.5
# ---------------- sound design ----------------
S=np.zeros(N); VO=np.zeros(N)
rt=bp(noise(N),80,1800); rt/=np.std(rt); S+=rt*0.020
mur=bp(noise(N),220,1100); am=np.zeros(N)
for fr,ph in ((3.1,0.0),(5.2,1.3),(4.0,2.2)): am+=np.clip(np.sin(2*np.pi*fr*t+ph+2*np.sin(2*np.pi*0.23*t)),0,None)
am=am/am.max(); S+=mur/np.std(mur)*am*0.028*(0.6+0.4*np.sin(2*np.pi*0.11*t+1)**2)
for tt in (1.7,4.4,10.6,17.2,19.3,24.0): add(S,ring([2700,4100,6200],[0.12,0.07,0.04],0.4),tt,0.018)
def glass_place(tt,g=1.0):
    n=int(0.28*SR); add(S,bp(noise(n),1500,6000)*np.hanning(n)*0.25,tt-0.22,0.10*g)
    add(S,bp(noise(int(0.01*SR)),800,6000)*np.hanning(int(0.01*SR)),tt,0.32*g)
    add(S,ring([380,2350,3900,5600],[0.05,0.18,0.12,0.06],0.6,[0.6,0.5,0.35,0.2]),tt,0.32*g)
def plate_place(tt):
    n=int(0.6*SR); add(S,bp(noise(n),900,5000)*np.hanning(n)*0.3,tt-0.7,0.10)
    add(S,ring([115,230],[0.07,0.05],0.25),tt,0.55); add(S,ring([1650,3250,4800],[0.16,0.10,0.05],0.6,[0.5,0.4,0.25]),tt,0.26)
def tink(tt,g=1.0,f=4800): add(S,ring([f,f*1.51,f*2.13],[0.07,0.05,0.03],0.3),tt,0.12*g)
def rustle(a,b,g=1.0):
    n=int((b-a)*SR); x=bp(noise(n),1800,7000)*np.hanning(n)*(0.5+0.5*np.sin(2*np.pi*7*np.arange(n)/SR)**2); add(S,x,a,0.07*g)
def heel(tt,g=1.0):
    n=int(0.012*SR); add(S,bp(noise(n),2200,6500)*np.hanning(n),tt,0.55*g)
    add(S,ring([170,340],[0.045,0.03],0.2),tt,0.35*g)
def kiss(tt,g=1.0):
    n=int(0.05*SR); x=bp(noise(n),700,3200)*np.hanning(n)*np.linspace(0.4,1,n); add(S,x,tt,0.30*g)
    add(S,ring([210,420],[0.05,0.03],0.12),tt-0.06,0.12*g)
    m=int(0.012*SR); add(S,bp(noise(m),1500,5000)*np.hanning(m),tt+0.04,0.38*g)  # lip pop
def shaker(a,b,g=1.0):
    ts=a
    while ts<b:
        n=int(rng.uniform(0.012,0.03)*SR); add(S,bp(noise(n),2500,9000)*np.hanning(n),ts,rng.uniform(0.12,0.3)*g)
        ts+=rng.uniform(0.018,0.045)
    add(S,ring([1100,2300],[0.5,0.3],b-a+0.3)*np.concatenate([np.hanning(int((b-a+0.3)*SR))]),a,0.015*g)
def pour(a,b,g=1.0):
    n=int((b-a)*SR); x=bp(noise(n),500,3200)*np.hanning(n)*(0.7+0.3*np.sin(2*np.pi*9*np.arange(n)/SR)); add(S,x,a,0.10*g)
    for k in range(7):
        tb=a+rng.uniform(0,b-a-0.05); f=rng.uniform(800,2200); m=int(0.05*SR); xx=np.arange(m)/SR
        add(S,np.sin(2*np.pi*(f+f*4*xx)*xx)*np.exp(-xx/0.012),tb,0.05*g)
# --- timeline (cuts on the beat): greet 0-1.67, order+serve 1.67-5.0, close 5.0-7.22, plate wide 7.22-8.89, plate close 8.89-11.11,
# crabs 11.11-12.22, earrings 12.22-13.89, fingers 13.89-15.0, toast 15.0-18.33, hero 18.33-20.56
rustle(0.2,1.5,1.0); kiss(0.72,1.0); kiss(1.17,0.85)
shaker(3.4,4.5,1.0); pour(4.45,4.9,0.8)
glass_place(6.85)
rustle(8.3,9.8,0.5); plate_place(10.95)
for tt,g in ((11.3,1.0),(11.58,0.8),(11.85,0.9)): tink(tt,g,rng.choice([4300,5200,6100]))
for tt,g in ((12.95,0.5),(13.25,0.4)): tink(tt,g,6800)
for tt,g in ((14.0,1.0),(14.3,0.8),(14.58,0.9),(14.85,0.6)): tink(tt,g,rng.choice([4300,5200,6100]))
add(S,bp(noise(int(0.006*SR)),1000,9000)*np.hanning(int(0.006*SR)),16.9,0.5)
add(S,ring([2150,3420,5250,7300],[0.9,0.6,0.35,0.2],1.6,[0.7,0.6,0.4,0.2]),16.9,0.34)
add(S,ring([1980,3180,4900],[0.5,0.3,0.2],1.0),17.15,0.16)
glass_place(19.7,0.35)
S=reverb(S,0.6,0.12); S*=np.clip((DUR-t)/0.8,0,1)
# voices
voices=[('i_hi',0.05,0.8),('i_order',2.2,0.85),('i_bar',3.85,0.7),('i_thanks',6.55,0.6),('i_ear',12.3,0.65),('i_cheers',16.2,0.8)]
duck=np.ones(N)
for nm,at,g in voices:
    x=loadv(nm,g,170,6500); add(VO,x,at,1.0)
    i=int(at*SR); j=min(N,i+int((len(x)/SR-0.35)*SR)); 
    duck[max(0,i-int(0.1*SR)):j]=0.62
duck=np.convolve(duck,np.ones(int(0.12*SR))/int(0.12*SR),'same')
mix=M*duck*0.95+S*1.0+VO*0.6
mix=np.tanh(mix*1.5)/np.tanh(1.5); mix/=np.max(np.abs(mix))/0.89
st=np.stack([mix,np.roll(mix,int(0.0006*SR))],1); pcm=(st*32767).astype('<i2')
with wave.open(sys.argv[2],'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok',DUR)
