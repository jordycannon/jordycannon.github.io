import numpy as np, soundfile as sf, sys
sr=44100; dur=float(sys.argv[1]); out=sys.argv[2]; key=float(sys.argv[3])
t=np.arange(int(sr*dur))/sr
def n2f(n): return 440*2**((n-69+key)/12)
prog=[[57,60,64,67],[53,57,60,64],[48,52,55,59],[55,59,62,66]]  # Am9-ish, Fmaj7, Cmaj7, G
bar=60/88*4
y=np.zeros_like(t)
rng=np.random.default_rng(1)
for bi in range(int(dur/bar)+1):
    ch=prog[bi%4]; s=int(bi*bar*sr); e=min(len(t),int((bi+1)*bar*sr+sr*1.5))
    tt=t[s:e]-bi*bar
    env=np.minimum(1,tt/0.8)*np.exp(-np.maximum(0,tt-bar)*2.5)
    for n in ch:
        f=n2f(n)
        for d in (-0.08,0.08):
            y[s:e]+=0.05*env*np.sin(2*np.pi*f*(1+d/100)*tt+rng.random()*6)
    # soft sub
    y[s:e]+=0.06*env*np.sin(2*np.pi*n2f(ch[0]-12)*tt)
    # pluck arpeggio 8ths
    step=bar/8
    for k in range(8):
        n=ch[[0,2,1,3,2,1,3,2][k]]+12; ps=int((bi*bar+k*step)*sr)
        if ps>=len(t):break
        L=min(len(t)-ps,int(sr*0.9)); tp=np.arange(L)/sr
        y[ps:ps+L]+=0.045*np.exp(-tp*6)*(np.sin(2*np.pi*n2f(n)*tp)+0.3*np.sin(4*np.pi*n2f(n)*tp))
# simple lowpass smoothing
k=np.ones(6)/6; y=np.convolve(y,k,'same')
fade=np.minimum(1,np.minimum(t/1.0,(dur-t)/1.5))
y*=fade; y/=np.abs(y).max()*1.2
# stereo with tiny delay
st=np.stack([y,np.roll(y,int(sr*0.012))],1)
sf.write(out,st,sr)
