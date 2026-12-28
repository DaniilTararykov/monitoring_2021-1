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
# ---------------- music (bossa-ish lounge) ----------------
BPM=96; beat=60/BPM; bar=4*beat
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
chords=[ # (name, bass root, voicing)
 ('Dm9',38,[53,57,60,64]),('G13',43,[53,59,64,65]),('Cmaj9',36,[52,55,59,62]),('A7b13',45,[55,61,65,67]),
 ('Dm9',38,[53,57,60,64]),('G13',43,[53,59,64,65]),('Cmaj9',36,[52,55,59,62]),('Cmaj9',36,[52,55,59,62,66]),
 ('Cmaj9',36,[52,55,59,62,66]),('Cmaj9',36,[52,55,59,62,66])]
M=np.zeros(N)
for b,(nm,root,v) in enumerate(chords):
    t0=b*bar+0.05
    if t0>=DUR: break
    # comp: bossa pattern hits at 0, 1.5, 2.5(+ half), 3.5 beats (approx)
    for hit,bt in enumerate([0,1.5,2.5,3.5] if b<7 else [0]):
        for k,m in enumerate(v):
            add(M,rhodes(midi(m),1.6 if b>=7 else 0.9, 0.5 if hit else 0.7),t0+bt*beat+k*0.012,0.16)
    # bass
    if b<7:
        add(M,bass(midi(root),beat*1.4),t0,0.55)
        add(M,bass(midi(root+7),beat*1.2),t0+2.5*beat,0.45)
    else:
        add(M,bass(midi(root),bar*1.2),t0,0.6)
# shaker / brush
for b in range(int(DUR/bar)+1):
    for e in range(8):
        tt=b*bar+e*beat/2+(0.04*beat if e%2 else 0)
        if tt<DUR-1.0 and tt>0.3:
            n=int(0.07*SR); s=bp(noise(n),5000,12000)*np.exp(-np.arange(n)/SR/0.025)
            add(M,s,tt,0.05 if e%2==0 else 0.085)
    for e in (1,3):  # soft rim click on 2 and 4
        tt=b*bar+e*beat
        if 0.3<tt<DUR-1.0: add(M,ring([1800,2700],[0.02,0.015],0.08),tt,0.05)
# charm shimmer on the crab close-ups (t=13.3 / 14.8)  -- pentatonic bells
for k,(tt,m) in enumerate([(13.3,86),(13.55,89),(13.8,93),(14.1,91),(14.8,93),(15.0,96),(15.3,98)]):
    add(M,bell(midi(m),1.5),tt,0.07)
# final bell/ring at the last shot
for k,m in enumerate([79,83,86,91]): add(M,bell(midi(m),3.0),21.6+k*0.09,0.06)
M=reverb(M,1.3,0.3)
fo=np.clip((DUR-t)/0.9,0,1); fi=np.clip(t/0.6,0,1); M*=fo*fi
M/=np.max(np.abs(M))+1e-9; M*=0.5
# ---------------- sfx / ambience ----------------
S=np.zeros(N)
# room tone + murmur
rt=bp(noise(N),80,1800); rt/=np.std(rt); S+=rt*0.020
mur=bp(noise(N),220,1100)
am=np.zeros(N)
for fr,ph in ((3.1,0.0),(5.2,1.3),(4.0,2.2)):
    am+=np.clip(np.sin(2*np.pi*fr*t+ph+2*np.sin(2*np.pi*0.23*t)),0,None)
am=am/am.max(); mur=mur/np.std(mur)*am*0.028*(0.6+0.4*np.sin(2*np.pi*0.11*t+1)**2)
S+=mur
# clinks of distant glasses
for tt in (1.7,4.4,10.6,17.2,19.3):
    add(S,ring([2700,4100,6200],[0.12,0.07,0.04],0.4),tt,0.018)
def glass_place(tt,g=1.0):
    n=int(0.28*SR); sl=bp(noise(n),1500,6000)*np.hanning(n)*0.25
    add(S,sl,tt-0.22,0.10*g)
    add(S,bp(noise(int(0.01*SR)),800,6000)*np.hanning(int(0.01*SR)),tt,0.32*g)
    add(S,ring([380,2350,3900,5600],[0.05,0.18,0.12,0.06],0.6,[0.6,0.5,0.35,0.2]),tt,0.32*g)
def plate_place(tt):
    n=int(0.6*SR); sl=bp(noise(n),900,5000)*np.hanning(n)*0.3
    add(S,sl,tt-0.7,0.10)
    add(S,ring([115,230],[0.07,0.05],0.25),tt,0.55)
    add(S,ring([1650,3250,4800],[0.16,0.10,0.05],0.6,[0.5,0.4,0.25]),tt,0.26)
def tink(tt,g=1.0,f=4800):
    add(S,ring([f,f*1.51,f*2.13],[0.07,0.05,0.03],0.3),tt,0.12*g)
def rustle(a,b,g=1.0):
    n=int((b-a)*SR); x=bp(noise(n),1800,7000)*np.hanning(n)*(0.5+0.5*np.sin(2*np.pi*7*np.arange(n)/SR)**2)
    add(S,x,a,0.07*g)
rustle(0.9,2.3)                       # greeting hug (cloth)
rustle(11.2,12.2,0.5)                  # plate slide in
glass_place(7.45); glass_place(8.55,0.8)   # cocktails set down
plate_place(13.05)
for tt,g in ((15.05,1.0),(15.28,0.8),(15.62,0.9),(15.9,0.6)): tink(tt,g,rng.choice([4300,5200,6100]))
for tt,g in ((16.5,0.5),(16.78,0.4),(17.9,0.5)): tink(tt,g,6800)  # earrings
# cheers
add(S,bp(noise(int(0.006*SR)),1000,9000)*np.hanning(int(0.006*SR)),20.22,0.5)
add(S,ring([2150,3420,5250,7300],[0.9,0.6,0.35,0.2],1.6,[0.7,0.6,0.4,0.2]),20.22,0.34)
add(S,ring([1980,3180,4900],[0.5,0.3,0.2],1.0),20.47,0.16)
glass_place(23.2,0.35)
S=reverb(S,0.6,0.12)
S*=np.clip((DUR-t)/0.7,0,1)
# ---------------- mix ----------------
mix=M*0.9+S*1.0
mix=np.tanh(mix*1.5)/np.tanh(1.5)
mix/=np.max(np.abs(mix))/0.89
# stereo: slight width
L=mix.copy(); R=np.roll(mix,int(0.0006*SR))
st=np.stack([L,R],1); pcm=(st*32767).astype('<i2')
with wave.open(sys.argv[2] if len(sys.argv)>2 else 'mix.wav','wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok',DUR)
