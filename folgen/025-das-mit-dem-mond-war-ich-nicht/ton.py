import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../werkzeuge"))
from tonlib import *
import tonlib, numpy as np, soundfile as sf
from scipy.signal import resample
init(__file__); st=tonlib.st; tl=st['tl']; P=dict(zip(tl['namen'],tl['R'])); Q=dict(zip(tl['namen'],tl['R'][1:])); a=lambda n,d=0: P[n]+d; w=lambda k,d=0: tl['worte'][k]+d; ENDE=tl['dur']
zs={z['id']:z['start'] for z in tl['zeilen']}
for z in st['fo']['zeilen']: z['start']=zs[z['id']]
AUF=.62; LOS=w('k4:ende')+.1
# ---- Instrumente ----
def dose(m,d=1.1): t=T(d); f=hz(m); return fade((np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*3.01*f*t)*np.exp(-t*9)+.16*np.sin(2*np.pi*5.4*f*t)*np.exp(-t*22))*np.exp(-t*4.2),.001,.1)
def pizz(m,d=.3): t=T(d); f=hz(m); return fade((np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t)*np.exp(-t*8)+.25*np.sin(6*np.pi*f*t)*np.exp(-t*14))*np.exp(-t*12))
def fagott(m,d=.24): t=T(d); f=hz(m)*(1-.02*np.exp(-t*50)); ph=np.cumsum(f*np.ones_like(t))/SR; return fade(lp(2*np.mod(ph,1)-1,750)*np.exp(-t*3),.012,.05)
def krach(d=1.): t=T(d); x=lp(noise(d),900)*3*np.exp(-t*5)+bp(noise(d),800,5000)*np.exp(-t*9); return fade(x+sweep(120,38,d,.3)*np.exp(-t*6)*1.5,.001,.2)
def zapp(d=.35): t=T(d); return fade(bp(np.sign(np.sin(2*np.pi*95*t))*(.4+.6*rng.random(len(t))),700,6000)*np.exp(-t*9),.001,.03)
def summ(d): t=T(d); return fade(lp(np.sign(np.sin(2*np.pi*100*t))+.5*np.sin(2*np.pi*200*t),1400),.01,.03)
def schimmer(d): t=T(d); return fade(sum(np.sin(2*np.pi*f*t)*(.5+.5*np.sin(2*np.pi*r*t+f)) for f,r in ((1046,.7),(1318,.9),(1568,1.3),(2093,1.7)))/4,.08,.15)
def windg(d): t=T(d); return fade(bp(noise(d),250,700)*(.6+.4*np.sin(2*np.pi*.6*t)),.15,.2)
def grillen(d):
    x=np.zeros(int(SR*d)); t0=.1
    while t0<d-.3:
        for q in range(3): g=grille(); i=int((t0+q*.06)*SR); x[i:i+len(g)]+=g[:len(x)-i]
        t0+=.55+.25*rng.random()
    return x
mus=lambda x,t,g: tonlib._add('mus',x,t,g)
# ---- Schleichmusik in d-Moll: je weiter zurueck, desto ruhiger ----
MEL=[74,0,77,76, 74,0,69,0, 70,0,74,72, 69,0,0,65, 67,0,70,69, 67,0,64,0, 65,69,74,0, 73,0,69,0]
BAS=[(50,57),(50,57),(46,53),(41,48),(43,50),(45,52),(50,57),(45,52)]
def schleich(t0,t1,bpm,g=1.,mel=True,tr=0,i=0,schlag=True):
    e=30/bpm; t=t0
    while t<t1-e*.5:
        b=BAS[(i//4)%8]; m=MEL[i%32]
        if i%2==0: mus(fagott(b[(i//2)%2]+tr-12,e*1.5),t,.26*g); mus(pizz(b[(i//2)%2]+tr),t,.10*g)
        else: mus(pizz(b[0]+tr+12),t,.10*g); mus(pizz(b[0]+tr+15),t,.07*g)
        if mel and m: mus(pizz(m+tr,.35),t,.19*g); mus(marimba(m+12+tr,.3),t,.05*g)
        if schlag: mus(shaker(),t,.05*g*(1.4 if i%2 else 1)); 
        if schlag and i%4==0: mus(kick(),t,.3*g)
        if schlag and i%4==2: mus(snap(),t,.14*g)
        t+=e; i+=1
    return i
n=schleich(AUF+.05,a('R1')-.02,172); schleich(a('B'),LOS-.05,150,.95,True,-2,0); schleich(a('C'),a('R3')-.02,132,.9,True,-4,8)
# Wiegenlied auf der Spieldose (eigene Melodie), nach dem Aus wird sie langsamer und verstimmt
WL=[69,72,76,74,72,69, 67,71,74,72,71,67, 65,69,72,71,69,65, 64,68,71,72,71,68]
t,i=a('D2',.3),0
while t<a('E')-.1:
    mus(dose(WL[i%24]+3),t,.13)
    if i%3==0: mus(dose(WL[i%24]-9,1.4),t,.10)
    t+=.235; i+=1
t,k=a('E',.1),0
while t<ENDE-.75: mus(dose(WL[i%24]+3-.16*k,1.2),t,.085); t+=.33*1.07**k; i+=1; k+=1
mus(pizz(50,.5),ENDE-.42,.35); mus(pizz(38,.6),ENDE-.42,.4)
# ---- Geraeusche ----
fx=lambda x,t,g=1.: tonlib._add('fx',np.nan_to_num(x),t,g)
fx(sweep(1900,300,AUF,.8)*np.linspace(.3,1,int(SR*AUF)),0,.16); fx(krach(1.1),AUF,1.2); fx(thud(46,.9,.8),AUF,1.3)
for k in range(16): fx(step(),AUF+.35+k*.05+rng.random()*.04,.22*(1-k/18))
fx(grillen(a('A3')-1.4),1.4,.035); fx(pop(620),a('A2',.03),.2); fx(whoosh(.2),a('A3',.1),.35); fx(creak(.35),a('A3',.5),.2)
fx(pop(300),a('A4'),.35); fx(boing(150,.45),a('A4',.03),.25)
fx(windg(a('R2')-a('B')),a('B'),.4)
for k in range(5): fx(creak(.3),a('B',.12+k*.42),.3)
fx(pop(500),a('B2',.02),.2)
fx(creak(.9),a('B3',.2),.35); fx(creak(.7),LOS-.65,.5)
fx(pop(900),LOS,.9); fx(zapp(.5),LOS,.7); fx(thud(90,.3),LOS,.7); fx(sweep(1500,350,.6,.9),LOS+.05,.16)
fx(schimmer(a('R3')-a('C')),a('C'),.035); wz=w('k5:4'); fx(whoosh(.35),wz-.2,.6); fx(thud(120,.2,.9),wz+.5,.35)
fx(pop(560),a('C2',.06),.35); fx(creak(.25),a('C2',.12),.2)
for k in range(4): fx(grille(),a('C2',.3+k*.22),.03)
fx(whoosh(.18),w('k6:1')-.05,.4)
d0,d1=a('D'),a('D2')
k=d0+.05
while k<d1-.1: fx(thud(52,.16,.05),k,.55); fx(thud(48,.16,.05),k+.17,.4); k+=.62
fx(windg(d1-d0),d0,.16)
fx(pop(760),a('D2',.12),.6); fx(glitzer(1.2),a('D2',.14),.35); fx(schimmer(a('E')-a('D2')-.1),a('D2',.1),.05)
for k in range(5): fx(pop(700+90*k),a('D3',.1+k*.27),.12)
fx(boing(210,.35),w('k8:ende')+.14,.25)
fx(summ(.5),a('E'),.16); fx(zapp(.2),a('E',.08),.4); fx(zapp(.15),a('E',.26),.4); fx(sweep(520,55,.55,.5)*np.linspace(1,.2,int(SR*.55)),a('E',.4),.4)
fx(grillen(ENDE-a('E',.9)),a('E',.9),.03); fx(whoosh(.25),w('m3:4')-.1,.4); fx(pop(420),w('m3:4')+.12,.4); fx(zapp(.12),w('m3:ende')+.15,.25)
# ---- Stimmen: Mond mit Nachhall, Ansage mittig und trocken ----
stimmen()
for z in st['fo']['zeilen']:
    if z['wer']=='m':
        x,sr=sf.read(f"{st['d']}/aufnahmen/{z['id']}.wav"); x=x/np.sqrt((x[np.abs(x)>.03]**2).mean())*.17
        for d_,g_ in ((.03,.3),(.11,.22),(.19,.14),(.29,.08)): tonlib._add('vo',lp(x,3200),z['start']+d_,g_)
# ---- Zurueckspulen: die eigene Szene rueckwaerts und schneller ----
for r,(x0,x1) in dict(R1=('A','A4'),R2=('B','B3'),R3=('C','C3')).items():
    i,j=int(P[x0]*SR),int(Q[x1]*SR); q=(st['vo'][i:j]+.5*st['fx'][i:j])[::-1]; L=Q[r]-P[r]; y=bp(resample(q,int(SR*L)),350,7000); fx(fade(y/np.abs(y).max(),.02,.05),P[r],.30)
    fx(fade(sweep(500,2600,L,1.5)*(.5+.5*np.sin(2*np.pi*27*T(L))),.03,.05),P[r],.055); fx(thud(110,.15,.9),P[r],.6); fx(thud(90,.18,.9),Q[r]-.05,.6)
abstand(10)
fx(thud(46,.9,.8),AUF,1.0); fx(krach(.45),AUF,.35)   # Aufschlag bleibt trotz Absenkung spuerbar
mischen()
