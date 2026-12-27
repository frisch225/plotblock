import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../werkzeuge"))
from tonlib import *
import tonlib, numpy as np, soundfile as sf
init(__file__); st=tonlib.st; tl=st['tl']; P=dict(zip(tl['namen'],tl['R'])); ENDE=dict(zip(tl['namen'],tl['R'][1:])); a=lambda n,d=0: P[n]+d; w=lambda k,d=0: tl['worte'][k]+d; D=lambda n: ENDE[n]-P[n]; DUR=tl['dur']

# ---- Instrumente ----
def tuba(m,d=.2): t=T(d+.06); f=hz(m)*(1-.03*np.exp(-t*60)); ph=np.cumsum(f)/SR; s=2*np.mod(ph,1)-1; return fade((lp(s,420)+.5*np.sin(2*np.pi*ph))*np.minimum(1,(d+.06-t)/.06),.012,.03)
def akk(ms,d=.11): # Akkordeon, kurz
    t=T(d); s=0
    for m in ms:
        for v in (.996,1.004): s=s+2*np.mod(hz(m)*v*t,1)-1
    return fade(bp(s,300,2600)/len(ms),.008,.03)
def klar(m,d=.2): # Klarinette
    t=T(d); f=hz(m)*(1+.005*np.sin(2*np.pi*5.5*t)*np.clip(t*5-.6,0,1)); ph=2*np.pi*np.cumsum(f)/SR; s=np.sin(ph)+.42*np.sin(3*ph)+.18*np.sin(5*ph)+.07*np.sin(7*ph); return fade(s*(1-.25*t/d)+.02*noise(d),.014,.035)
def pizz(m,d=.3): t=T(d); f=hz(m); return fade((np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t)*np.exp(-t*8)+.25*np.sin(6*np.pi*f*t)*np.exp(-t*14))*np.exp(-t*12))
def besen(): t=T(.07); return fade(bp(noise(.07),2500,8000)*np.exp(-t*45),.002,.02)
def mus(x,t,g): tonlib._add('mus',x,t,g)

# ---- Eigene Polka in F ----
MEL=[72,0,69,72, 77,0,0,76, 74,0,72,69, 72,0,0,0, 70,0,67,70, 76,0,0,74, 72,0,70,67, 69,0,0,0,
     72,0,69,72, 77,0,0,79, 81,0,77,74, 79,77,74,0, 72,0,69,65, 67,0,64,67, 65,0,72,0, 65,0,0,0]
F_,C7,BB,F7=(41,36,(60,65,69)),(36,43,(58,64,67)),(34,41,(58,62,65)),(41,36,(60,63,69))
HAR=[F_,F_,F_,F_,C7,C7,C7,F_,F_,F7,BB,BB,F_,C7,F_,F_]
def polka(t0,t1,bpm=123,g=1.,melodie=True,okt=0,start=0,schlag=True):
    e=60/bpm/2; i=start*4; t=t0
    while t<t1-e*.6:
        b,q,ch=HAR[(i//4)%16]; k=i%4; m=MEL[i%64]
        if k in(0,2): mus(tuba(b if k==0 else q,e*.75),t,.30*g)
        else: mus(akk(ch,e*.5),t,.10*g)
        if schlag: mus(besen(),t,(.05 if k%2 else .025)*g)
        if melodie and m:
            n=1
            while n<3 and MEL[(i+n)%64]==0: n+=1
            d=min(e*n*.82,t1-t); mus(klar(m+okt,d),t,.115*g); mus(pizz(m+okt),t,.10*g)
        t+=e; i+=1
def folge(t0,noten,takt,klang,g):
    for i,m in enumerate(noten):
        if m: mus(klang(m),t0+i*takt,g)

polka(0,a('faden')-.02)
folge(a('faden',.25),[53,0,56,0,55,0,54,0],.26,pizz,.24)
folge(a('hoch',.05),[59,60,62,63,65,66,68,69,71,72],max(.08,(D('hoch')-.1)/10),pizz,.24)
stopp=P['ich']+max(1,D('ich')-.45)
t0=a('los'); polka(t0,stopp,178,1.05,okt=0)
folge(a('arbeit',.05),[65,0,64,0,63,0,60,0,0],.29,lambda m:klar(m,.42),.13); folge(a('arbeit',.05),[41,0,40,0,39,0,36,0],.29,lambda m:tuba(m,.42),.24)
folge(a('weg',.1),[56,0,55,0,53,0,0,0],.33,lambda m:klar(m,.5),.13); folge(a('weg',.1),[32,0,36,0,29,0,0,0],.33,lambda m:tuba(m,.45),.24)
polka(a('piept'),DUR-.02,g=.92)

# ---- Geraeusche ----
def surren(d,f0=150,f1=170,g=1.): # Elektromotor
    t=T(d); f=np.linspace(f0,f1,len(t)); ph=np.cumsum(f)/SR; s=2*np.mod(ph,1)-1; return fade((lp(s,900)*.5+.25*np.sin(2*np.pi*ph*6.02)+.25*bp(noise(d),900,3200))*(.85+.15*np.sin(2*np.pi*23*t))*g,.06,.09)
def rascheln(d=.5): t=T(d); return fade(bp(noise(d),1800,7500)*(.4+.6*(rng.random(len(t))>.55))*np.exp(-t*4),.005,.1)
def krach(d=.6): t=T(d); return fade(lp(noise(d),1700)*np.exp(-t*7)*1.5+bp(noise(d),900,5200)*np.exp(-t*8)*.8+sweep(110,40,d,.4)*np.exp(-t*8),.002,.12)
def schredder(d=.45): t=T(d); return fade(bp(noise(d),1200,6500)*(np.sin(2*np.pi*34*t)>-.2)*np.exp(-t*3),.004,.08)
def happs(): t=T(.16); return fade(lp(noise(.16),900)*np.exp(-t*30)*2.4+sweep(190,80,.16)*np.exp(-t*22),.002,.03)
def vogel(f=3200,n=3): return np.concatenate([np.r_[fade(sweep(f*(1+.12*(i%2)),f*1.25,.07)*np.sin(np.pi*T(.07)/.07)),np.zeros(int(.05*SR))] for i in range(n)])
def ribbel(d): t=T(d); return fade(bp(noise(d),1500,5200)*(np.sin(2*np.pi*np.cumsum(np.linspace(26,48,len(t)))/SR)>.2)*.8,.02,.06)
def piep(f=1760,d=.12): t=T(d); return fade(np.sin(2*np.pi*f*t)+.2*np.sin(4*np.pi*f*t),.004,.015)
def ding(f=1318): t=T(.6); return fade((np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*8))*np.exp(-t*7))
def tick(): t=T(.03); return fade(bp(noise(.03),1800,5000)*np.exp(-t*170),.001,.005)
def knurr(d=.55): t=T(d); s=2*np.mod(np.cumsum(66+6*np.sin(2*np.pi*3*t))/SR,1)-1; return fade(lp(s,480)*(.5+.5*np.sin(2*np.pi*27*t)),.05,.12)
def quietsch(d=.28): t=T(d); return fade(np.sin(2*np.pi*np.cumsum(1500-700*t/d+80*np.sin(2*np.pi*37*t))/SR)*np.exp(-t*4)+.4*bp(noise(d),1500,4000)*np.exp(-t*9),.004,.05)

for i,n in enumerate(tl['namen'][1:]):
    if n not in('grr','grr2','hoch','aermel','auch','arme'): effekt(whoosh(.16,700,3000),max(0,P[n]-.07),.10)
for n in('augen','augen2'): effekt(knurr(),a(n),.30)
for t,f in((a('luft',.15),3100),(a('ruhe',.2),3600),(a('mehr',.5),3300),(a('liste',1.2),3800),(a('pulli',.4),3000)): effekt(vogel(f),t,.05)
effekt(thud(110,.25,.4),a('luft',.12),.45); effekt(creak(.4),a('ruhe',.05),.16)
for i in range(3): effekt(pop(520+110*i),w(f'b2:{i}'),.30); effekt(ding(1047*(1,1.122,1.26)[i]),w(f'b2:{i}',.1),.06)
effekt(glitzer(.8),w('c1:2',.1),.08); effekt(pop(480),w('c1:2',.1),.25)
for n,v in(('strickt',11),('arbeit',17.6)):
    t=.1
    while t<D(n)-.08: effekt(tick(),a(n,t),.45); effekt(tick(),a(n,t+.06),.25); t+=np.pi/v
for i in range(3): effekt(pop(420+90*i),a('strickt',i*D('strickt')/3.2),.28)
effekt(ding(1568),w('d1:4'),.10); effekt(boing(260,.35),a('kubi',.15),.10)
s0=w('d2:3',-.05); effekt(whoosh(.16),s0,.35); effekt(happs(),s0+.15,.9); effekt(thud(150,.2,.6),s0+.15,.6); effekt(piep(1320),s0+.3,.10); effekt(piep(1760),s0+.42,.10)
effekt(surren(D('kann'),150,165),a('kann'),.13)
for i in range(3): effekt(pop(560+90*i),w('e1:0',.05+i*(D('kann')-.1)/3),.25)
effekt(surren(D('stur'),165,190),a('stur'),.16); effekt(pop(420),w('e1:3',.1),.25); effekt(wahwah(.5),w('e1:5'),.22)
effekt(rascheln(.45),a('hecke',.05),.35); effekt(krach(.7),a('hecke',.42),.95); effekt(rascheln(.8),a('hecke',.45),.6); effekt(thud(80,.3,.6),a('hecke',.85),.6); effekt(surren(max(.3,D('hecke')-.45),190,160),a('hecke',.45),.17)
effekt(surren(D('zeitung'),160,175),a('zeitung'),.16); effekt(schredder(.55),a('zeitung',.05+D('zeitung')*.52),.55); effekt(rascheln(.7),a('zeitung',.1+D('zeitung')*.6),.35)
s1=w('f2:3',-.02); effekt(surren(D('schuh'),170,170),a('schuh'),.15); effekt(boing(210,.35),s1-.2,.14); effekt(happs(),s1,1.2); effekt(schredder(.3),s1+.05,.35); effekt(thud(90,.25,.5),s1+.22,.5); effekt(pop(700),s1+.4,.2)
effekt(surren(.5,140,90),a('faden'),.10); effekt(creak(.5),a('faden',.5),.10); effekt(boing(420,.4),w('g1:3',-.02),.16); effekt(ding(988),w('g1:3',.05),.05)
effekt(pop(350),w('g2:2',-.05),.35); effekt(sweep(300,900,.35)*np.linspace(0,1,int(.35*SR)),a('los')-.36,.10)
effekt(quietsch(.3),a('los',.02),.22); effekt(surren(D('los'),170,300),a('los'),.22); effekt(boing(150,.4),a('los',.42),.16)
effekt(ribbel(D('aermel')),a('aermel'),.38); effekt(surren(D('aermel'),260,280),a('aermel'),.08)
for n,z,f in(('baum',1,1),('zwerg',2,1.12)):
    effekt(surren(D(n),240,300),a(n),.20); effekt(ribbel(D(n)),a(n),.14); effekt(pop(500*f),a(n,.05),.35)
    for k in range(z): effekt(whoosh(.3,400,2600),a(n,(k+.35)*D(n)/z),.35)
R=stopp-P['ich']; effekt(surren(R,280,420),a('ich'),.22); effekt(ribbel(R),a('ich'),.2)
for k in range(7): effekt(pizz(65+(0,2,4,5,7,9,12)[k],.3),a('ich',k*R/7),.4); effekt(whoosh(.2,500,3200),a('ich',(k+.4)*R/7),.35)
effekt(quietsch(.32),stopp-.03,.30); effekt(thud(70,.35,.7),stopp,.9)
tk=a('weg',.1)
while tk<ENDE['weg']-.5: effekt(tick(),tk,.6); tk+=.08
effekt(ding(880),ENDE['weg']-.45,.12)
q=w('k1:1')
for k in range(3): effekt(piep(1760),q+k*.385,.12)
effekt(ding(1568),w('k1:4',.05),.10); effekt(glitzer(.6),w('k1:4',.1),.06)
effekt(thud(160,.15,.3),a('auch',.02),.3)
effekt(rascheln(.4),a('zaun',.03),.35); effekt(boing(240,.35),a('zaun',.05),.12)
effekt(pop(300),a('zeige',.6),.25); effekt(piep(1760),a('zeige',.85),.06)
t=a('arme',.1)
while t<ENDE['arme']-.65: effekt(creak(.18),t,.28); t+=.2
effekt(sweep(420,180,.5)*np.exp(-T(.5)*3),ENDE['arme']-.52,.10)
effekt(creak(.35),a('hilde'),.35); effekt(thud(180,.12,.4),a('hilde',.2),.4); effekt(glitzer(.5),a('hilde',.3),.05)

for z in tl['zeilen']:
    x,sr=sf.read(f"{st['d']}/aufnahmen/{z['id']}.wav"); x=hp(x,80); x=np.tanh(x/np.abs(x).max()*1.3)/np.tanh(1.3); x*=.18/np.sqrt((x[np.abs(x)>.03]**2).mean()); tonlib._add('vo',x,z['start'],1.)
    if z['id'] in('l1','m1'):
        for d_,g_ in((.05,.14),(.11,.08)): tonlib._add('vo',lp(x,2800),z['start']+d_,g_)
mischen()
