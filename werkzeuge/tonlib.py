"""Tonbaukasten fuer Plotblock: Instrumente, Geraeusche, Stimmen, Mischung.
Benutzung in folgen/<nr>/ton.py:
    from tonlib import *
    init(__file__)              # liest folge.json und tl.json
    groove(0, 5, melodie, bass) # Musik; Zeiten = Szenenzeit
    effekt(thud(), 5.62, 1.0)   # Geraeusch zur Szenenzeit
    schrei(8.75); stimmen(); mischen()
"""
import json, os, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
SR=44100; B=.3   # Achtelnote bei 100 bpm
rng=np.random.default_rng(4); st={}
def init(f):
    d=os.path.dirname(os.path.abspath(f)); tl=json.load(open(d+'/tl.json')); st.update(d=d,tl=tl,fo=json.load(open(d+'/folge.json')),N=int(SR*tl['dur']))
    st.update(mus=np.zeros(st['N']),fx=np.zeros(st['N']),vo=np.zeros(st['N']))
def W(t): return float(np.interp(t,st['tl']['S'],st['tl']['R']))
def _add(b,x,t,g): np.add.at(st[b],(np.arange(len(x))+int(t*SR))%st['N'],x*g)   # Ausklang laeuft am Ende in den Anfang (Loop)
def musik(x,t,g=1.): _add('mus',x,W(t),g)
def effekt(x,t,g=1.): _add('fx',np.nan_to_num(x),W(t),g)
def T(d): return np.arange(int(SR*d))/SR
def bp(x,lo,hi): return sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),x)
def lp(x,f): return sosfilt(butter(2,f,'low',fs=SR,output='sos'),x)
def hp(x,f): return sosfilt(butter(2,f,'high',fs=SR,output='sos'),x)
def noise(d): return rng.standard_normal(int(SR*d))
def sweep(f0,f1,d,curve=1):
    t=T(d); f=f0+(f1-f0)*(t/d)**curve; return np.sin(2*np.pi*np.cumsum(f)/SR)
def fade(x,a=.004,r=.02):
    x=x.copy(); na,nr=int(a*SR),int(r*SR); x[:na]*=np.linspace(0,1,na); x[-nr:]*=np.linspace(1,0,nr); return x
hz=lambda m:440*2**((m-69)/12)

# ---- instruments ----
def marimba(m,d=.45):
    t=T(d); f=hz(m); return fade((np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*4*f*t)*np.exp(-t*30)+.12*np.sin(2*np.pi*2*f*t))*np.exp(-t*9))
def bass(m,d=.3):
    t=T(d); f=hz(m); return fade(lp((np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t)+.2*np.sin(6*np.pi*f*t))*np.exp(-t*7),900))
def shaker(): t=T(.06); return fade(hp(noise(.06),6000)*np.exp(-t*60),.002,.01)
def kick(): t=T(.18); return sweep(130,48,.18,.4)*np.exp(-t*18)
def snap(): t=T(.1); return bp(noise(.1),1400,3800)*np.exp(-t*45)

def groove(t0,t1,mel,bs,g=1.,drums=True):
    t0,t1=W(t0),W(t1); i=0
    while t0+i*B<t1-.02:
        t=t0+i*B; m=mel[i%len(mel)]; b=bs[i%len(bs)]
        if m: _add('mus',marimba(m),t,.20*g)
        if b: _add('mus',bass(b),t,.34*g)
        if drums:
            _add('mus',shaker(),t,.05*g*(1.4 if i%2 else 1))
            if i%4==0: _add('mus',kick(),t,.42*g)
            if i%4==2: _add('mus',snap(),t,.22*g)
        i+=1

# ---- effects ----
def thud(f=70,d=.4,n=.5): t=T(d); return fade(sweep(f*2.2,f*.6,d,.35)*np.exp(-t*9)+n*lp(noise(d),500)*np.exp(-t*20)*3)
def step(): t=T(.07); return fade(sweep(240,120,.07)*np.exp(-t*45)+.4*bp(noise(.07),500,2200)*np.exp(-t*70))
def whoosh(d=.28,lo=500,hi=3000): t=T(d); return bp(noise(d),lo,hi)*np.sin(np.pi*t/d)**2
def creak(d=.65):
    t=T(d); f=150+70*np.sin(2*np.pi*1.3*t)+60*t/d; ph=np.cumsum(f)/SR; p=(np.mod(ph,1)<.09).astype(float)
    return fade(bp(p-p.mean(),600,3500)*np.sin(np.pi*t/d)**.6,.02,.05)
def boing(f0=180,d=.5): t=T(d); return fade(np.sin(2*np.pi*np.cumsum(f0+90*np.sin(2*np.pi*13*t)*np.exp(-t*5)+80*t)/SR)*np.exp(-t*6))
def pop(f=500): t=T(.09); return fade(sweep(f,f*2.2,.09)*np.exp(-t*30))
def grille(): t=T(.13); return fade(np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*38*t)>0)*np.sin(np.pi*t/.13))
def pinsel(d=.15): t=T(d); return bp(noise(d),1500,5200)*np.sin(np.pi*t/d)
def glitzer(d=.8): t=T(d); return fade((np.sin(2*np.pi*1568*t)+.6*np.sin(2*np.pi*2093*t))*np.exp(-t*6))
def sturz(d=1.05): t=T(d); return fade(sweep(1750,420,d,.9)*(.6+.4*np.sin(np.pi*t/d)),.03,.05)
def wahwah(d=1.0): t=T(d); return fade(sweep(180,120,d)*np.exp(-t*2)*.6+sweep(270,180,d)*np.exp(-t*2.4)*.4)
def grollen(d=1.2): t=T(d); return fade(np.sin(2*np.pi*55*t)+.5*np.sin(2*np.pi*58.3*t),.15,.25)

# ---- voices ----
def _start(z): return W(z['start'])
def stimmen():
    """Alle Zeilen aus folge.json einsetzen. "hall": true gibt Kellerhall."""
    for z in st['fo']['zeilen']:
        if z.get('schrei'): schrei(z['start']); continue
        x,sr=sf.read(f"{st['d']}/aufnahmen/{z['id']}.wav"); x=hp(x,80)
        x=np.tanh(x/np.abs(x).max()*1.3)/np.tanh(1.3); x*=.17/np.sqrt((x[np.abs(x)>.03]**2).mean()); s=_start(z)
        if z.get('hall'):
            for d,g in ((.047,.15),(.093,.09),(.151,.05)): _add('vo',lp(x,3000),s+d,g)
        _add('vo',x,s,1.)
def schrei(t0,d=1.08):
    t=T(d); f=560-230*(t/d)+16*np.sin(2*np.pi*8*t); src=2*np.mod(np.cumsum(f)/SR,1)-1+.12*noise(d)
    a=1.0*bp(src,820,1180)+.8*bp(src,1250,1750)+.35*bp(src,2700,3400)+.25*lp(src,700); a=fade(np.tanh(a*2.2)*(1-.75*(t/d)**1.5),.03,.12)
    a*=.15/np.sqrt((a**2).mean()); s=W(t0); _add('vo',a,s,1.); _add('vo',lp(a,1500),s+.11,.35)
def abstand(db=9):
    """Vor mischen() aufrufen: senkt Musik und Geraeusche unter jeder Zeile so weit ab, dass die Stimme mindestens db lauter ist."""
    vo,bg=st['vo']*1.2,st['mus']*.45*.78+st['fx']*.72; g=np.ones(st['N']); r=lambda q: np.sqrt((q**2).mean())+1e-9
    for z in st['fo']['zeilen']:
        if z.get('schrei'): continue
        i=int(_start(z)*SR); j=min(st['N'],i+int(sf.info(f"{st['d']}/aufnahmen/{z['id']}.wav").duration*SR)); a=20*np.log10(r(vo[i:j])/r(bg[i:j]))
        if a<db: g[i:j]=10**((a-db)/20); print(z['id'],f'{a:.1f} dB, Hintergrund abgesenkt',flush=True)
    k=int(.06*SR); g=np.convolve(np.pad(g,k,'edge'),np.ones(2*k+1)/(2*k+1),'valid'); st['mus']*=g; st['fx']*=g
def mischen():
    """Musik wird leiser, sobald gesprochen wird. Schreibt mix.wav (ca. -15 LUFS)."""
    vo,mus,fx=st['vo'],st['mus'],st['fx']
    e=np.convolve(np.abs(vo),np.ones(4410)/4410,'same'); duck=1-.55*np.clip(e/.05,0,1); duck=np.convolve(np.pad(duck,1500,'wrap'),np.ones(3000)/3000,'same')[1500:-1500]
    m=np.tanh((mus*duck*.78+fx*.72+vo*1.2)*1.15); m*=.93/np.abs(m).max()
    w=lambda s:.10*np.roll(mus,int(s*SR))*duck
    x=np.stack([m+w(.011),m+w(.017)],1); x*=.78/np.abs(x).max(); sf.write(st['d']+'/mix.wav',x,SR); print('mix.wav',round(len(x)/SR,2),'s')
