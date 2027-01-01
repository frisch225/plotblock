import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../werkzeuge"))
from tonlib import *
import tonlib, numpy as np, soundfile as sf
# Fast ohne Worte: Das Schnarchen ist der Takt (P = 1.65 s wie in szene.js), die Musik schleicht darum herum.
init(__file__); tl=tonlib.st['tl']; S=tl['S']; a=lambda i,d=0: S[i]+d; P=1.65
A_,B_,C_,D_,EK,F,G,HK,I,J,K,L,MD,END=S
def cap(x,n=0,k='t0'): return [c for c in tl['caps'] if c['text']==x][n][k]
def zupf(m,d=.35): t=T(d); f=hz(m); return fade(sum(np.sin(2*np.pi*f*k*t)/k*np.exp(-t*(8+5*k)) for k in range(1,7)),.002,.04)
def fagott(m,d=.24): t=T(d); f=hz(m); x=sum(np.sin(2*np.pi*f*k*t)*q for k,q in ((1,.5),(2,1),(3,.8),(4,.45),(5,.3),(6,.15))); return fade(x*np.minimum(1,t/.015)*np.exp(-t*3.5)*.6,.005,.05)
def klar(m,d): t=T(d); f=hz(m)*(1+.004*np.sin(2*np.pi*5*t)); p=2*np.pi*np.cumsum(f)/SR; return fade((np.sin(p)+.33*np.sin(3*p)+.14*np.sin(5*p))*np.minimum(1,t/.03)*.8,.01,.07)
def blech(m,d=.4): t=T(d); f=hz(m); return fade(lp(sum(np.sin(2*np.pi*f*k*t)/k for k in range(1,9)),2400)*np.minimum(1,t/.03)*np.exp(-t*1.2),.005,.1)
def flirr(m,d): t=T(d); return fade(lp(2*np.mod(np.cumsum(hz(m)*(1+.003*np.sin(40*t)))/SR,1)-1,2200)*(.55+.45*np.sin(2*np.pi*11*t)),.05,.1)
def ding(f=880,d=.9): t=T(d); return fade((np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*2.01*f*t))*np.exp(-t*4),.003,.1)
def schnarch(ein=True,d=.7):
    t=T(d); f=(62 if ein else 48)+(18 if ein else -8)*t/d; ph=np.mod(np.cumsum(f*(1+.06*np.sin(2*np.pi*3*t)))/SR,1); p=np.exp(-ph*9)
    x=bp(p-p.mean(),180,1500)*1.6+.35*bp(noise(d),300,1700)*(p+.2)
    if not ein: x=.45*x+.5*bp(noise(d),700,3200)*.5+.22*sweep(620,380,d)*np.sin(np.pi*t/d)
    return fade(x*np.sin(np.pi*np.minimum(1,t/d))**.7,.04,.08)
def scherben(d=.9,n=14):
    x=np.zeros(int(SR*(d+.4)))
    for i in range(n):
        q=fade(np.sin(2*np.pi*(2200+3800*rng.random())*T(.3))*np.exp(-T(.3)*16)); s=int(SR*d*rng.random()**1.5); x[s:s+len(q)]+=q*(.4+.6*rng.random())
    return x
def topf(f=520,d=.5): t=T(d); return fade(sum(np.sin(2*np.pi*f*q*t)*g for q,g in ((1,1),(2.76,.6),(5.4,.35)))*np.exp(-t*8)+.4*hp(noise(d),2500)*np.exp(-t*50))
def zapp(d=.3): t=T(d); return fade(bp(noise(d),1500,9000)*(np.sin(2*np.pi*50*t)>.2)*np.exp(-t*8)+.3*np.sign(np.sin(2*np.pi*100*t))*np.exp(-t*12))
def quietsch(): t=T(.34); f=np.where(t<.13,1250+2600*t,1650-1900*(t-.13)); return fade((np.sin(2*np.pi*np.cumsum(f)/SR)+.5*np.sin(4*np.pi*np.cumsum(f)/SR))*np.where((t>.12)&(t<.155),.1,1),.01,.05)
def kuck(f,d=.26,dumpf=False): t=T(d); x=(np.sin(2*np.pi*f*t)+.25*np.sin(4*np.pi*f*t)+.1*bp(noise(d),900,2500))*np.minimum(1,t/.02)*np.exp(-t*5); return fade(lp(x,420)*1.5 if dumpf else x)
def zug(d):
    t=T(d); h=np.sin(np.pi*t/d)**.5; x=lp(noise(d),160)*5+.5*bp(noise(d),300,1400); k=sum(np.exp(-((t-s)*38)**2) for s in np.arange(.08,d,.17)); return fade(np.tanh(x*h*.8)*.7+.9*bp(noise(d),500,2600)*k*h,.1,.15)
def horn(d=.9): t=T(d); f=1-.07*(t/d); return fade(lp(sum(np.sign(np.sin(2*np.pi*np.cumsum(q*f)/SR)) for q in (311,370,466)),1500)*np.sin(np.pi*t/d)**.5,.04,.1)
def klick(): t=T(.05); return fade(hp(noise(.05),2500)*np.exp(-t*160)+.8*np.sin(2*np.pi*2100*t)*np.exp(-t*120),.0008,.01)
def puste(d=.5): t=T(d); return fade(bp(noise(d),500,1800)*np.sin(np.pi*t/d)**2,.05,.1)
def jubel(d,g0=.3,g1=1): t=T(d); return fade((bp(noise(d),500,2400)*.7+bp(noise(d),900,1500)*(.5+.5*np.sin(2*np.pi*6*t+np.sin(9*t))))*np.linspace(g0,g1,len(t)),.08,.05)
def folge(t0,t1,noten,klang,g,takt):
    x,i=t0,0
    while x<t1-.04:
        m=noten[i%len(noten)]
        if m: [musik(klang(q),x,g) for q in (m if isinstance(m,tuple) else (m,))]
        x+=takt; i+=1
# ---- Schnarchen: folgt sn(t) aus szene.js
wach=[(C_-.05,C_+1.66),(HK+.62,I+.3),(J+.62,J+1.9),(MD,END)]   # hier schlaeft er nicht oder ist still
def schn(t0,g=1.): effekt(schnarch(True,.68),t0+.03,.5*g); effekt(schnarch(False,.78),t0+.78,.34*g)
n=0
while n*P<END:
    t0=n*P; still=any(x-.45<t0<y-.1 for x,y in wach) or I<=t0<J or any(t0<x<t0+.9 for x,y in wach[:2])
    if not still: schn(t0,.45 if t0<B_ or K+.8<t0<cap('GUTE NACHT!')+.4 else .9 if F<t0<G else .7)
    n+=1
effekt(schnarch(True,.5),C_+1.7,.5)
# ---- Musik: Schleichen in d-Moll, Takt = Schnarchen/8
q=P/8
folge(.0,B_-.95,[38,0,45,0,37,0,45,0,36,0,43,0,35,0,41,42],zupf,.24,q); folge(q,B_-.95,[0,(65,69),0,(64,69),0,(63,69),0,(62,68)],zupf,.06,q)
[musik(flirr(m,1.1),B_-.95,g) for m,g in ((74,.035),(75,.035),(80,.025))]
D0=D_+.05; qd=EK-.72-D0; sd=np.pi/8.2
for i,m in enumerate([50,49,53,52,57,56][:int(qd/sd)+1]): musik(fagott(m),D0+i*sd,.16); musik(zupf(m-12),D0+i*sd,.16)
folge(EK+.95,F-.1,[50,0,0,49],fagott,.10,.225)
# Zug: wilde Blaeser
folge(F+.1,F+1.7,[(50,57),(51,58),(53,60),(51,58)],blech,.075,.17)
folge(G+.1,G+.95,[57,58,59,60,61,62,63,64],lambda m:zupf(m,.2),.15,.11); [musik(flirr(m,.8),G+.2,.022) for m in (69,70)]
for t0,ms,d in ((0,(62,66,69),.14),(.15,(62,66,69),.14),(.30,(66,69,74),.75)): [musik(blech(m,d+.1),G+1.47+t0,.07) for m in ms]
# HK: absolute Stille bis zum Klick; danach Paukenschlag
[musik(blech(m,.9),HK+.95,.09) for m in (38,50,56,59,62)]
# Klickspiel: Tango, der nur laeuft, wenn er schlaeft
KS=[.3,.95,1.3,1.85,2.15,2.5,2.62,2.74,2.86]
for x,y in zip(KS[0::2],KS[1::2]+[3.2]): folge(I+x+.06,I+y-.02,[38,(62,65,69),45,(62,65,69)],zupf,.15,.13)
# Pappe: kindlich-stolz
mel=[(74,.16),(78,.16),(81,.32),(79,.16),(78,.16),(76,.16),(78,.16),(81,.3),(74,.3)]; x=J+.1
for m,d in mel: musik(klar(m,d*1.1),x,.07); musik(zupf(m-24),x,.14); x+=d
# Film: Fanfare, dann Schlussakkorde
folge(K,K+.8,[(50,62),(57,69),(62,74),(57,69)],blech,.05,.14)
for t0,ms,d in ((0,(50,57,62,66),.22),(.24,(55,59,62,67),.22),(.48,(57,61,64,69),.25),(.75,(50,57,62,66,74),1.9)): [musik(blech(m,d+.1),K+.86+t0,.05) for m in ms]
e1=cap('GUTE NACHT!')+.2; [musik(klar(m,.33),e1+.05+i*.25,.07) for i,m in enumerate((62,58))]
# Schneckenrennen: Galopp, der immer schneller wird
x=L+.25; i=0; d=.21; G_=[62,69,62,69,64,70,64,70,65,72,65,72,67,74,67,74,69,76,69,76,70,77,70,77]
while x<MD-.12: musik(zupf(G_[i%24]-24 if i%2==0 else G_[i%24]),x,.17); musik(klar(G_[i%24]+12,.09),x,.03); x+=d; d=max(.085,d*.955); i+=1
# ---- Geraeusche
for x in np.arange(.1,B_-.3,1.16): effekt(creak(.5),x,.16)
effekt(zapp(),B_-.95,.5); effekt(creak(.35),B_-.9,.35); effekt(zapp(),B_-.5,.6); effekt(pop(260),B_-.5,.8); effekt(sturz(.5),B_-.2,.16)
effekt(thud(50,.6,1),B_+.3,1.7); effekt(topf(330,.6),B_+.3,.25); effekt(boing(120,.5),B_+.45,.25); effekt(creak(.5),B_+.38,.5)
effekt(thud(42,.8,1.2),B_+1.0,2.0); effekt(scherben(.6,18),B_+.98,.28); [effekt(topf(f,.5),B_+x,.3) for f,x in ((520,1.0),(690,1.12),(430,1.27))]; [effekt(thud(120,.15,.6),B_+.8+.04*i,.5) for i in range(9)]
effekt(topf(780,.9)*np.exp(-T(.9)*1.5),C_+.12,.14)
effekt(schnarch(True,.22),C_+.02,.6); effekt(pop(700),C_+.3,.25); effekt(klick(),C_+1.06,1.1); effekt(puste(.45),C_+1.55,.35)
for i in range(int(qd/sd)): effekt(step(),D0+i*sd,.45); effekt(creak(.22),D0+i*sd,.32)
effekt(quietsch(),EK-.72,.42); effekt(quietsch()[::-1],EK-.3,.10)
effekt(pop(420),EK+.24,.5); effekt(boing(330,.4),EK+.3,.2); effekt(kuck(880),EK+.34,.5); effekt(whoosh(.25),EK+.42,.8); effekt(pop(240),EK+.72,1.2); effekt(thud(90,.25,.5),EK+1.0,.6)
for x in (1.15,1.6,2.05): effekt(kuck(740,.17,True),EK+x,.6); effekt(kuck(590,.2,True),EK+x+.19,.55); effekt(pop(190),EK+x,.4)
effekt(zug(1.95),F,.95); effekt(horn(.95),F+.25,.10)
for x in np.arange(F+.35,F+1.75,.34): effekt(thud(65,.3,.8),x,.9); effekt(scherben(.2,4),x+.05,.10)
effekt(scherben(.3,9),F+1.27,.2); effekt(thud(70,.35,.8),F+1.84,1.0); effekt(grille(),F+2.15,.03)
for x in (.3,.5,.7): effekt(creak(.16),G+x,.25)
effekt(pop(330),G+.96,1.3); effekt(whoosh(.2),G+1.15,.5); effekt(pop(210),G+1.35,.5); effekt(glitzer(.7),G+1.5,.25)
effekt(klick(),HK+.62,1.0); effekt(jubel(.3,1,.6),HK+.66,.12)
effekt(whoosh(.2),HK+.9,.8); effekt(boing(210,.4),HK+1.0,.15); effekt(pop(900),HK+.93,.4)
for i,x in enumerate(KS): effekt(klick(),I+x,1.0)
for x in KS[0::2]: effekt(schnarch(True,.3),I+x+.06,.55)
effekt(whoosh(.3),J+.05,.7); effekt(creak(.2),J+.3,.25); effekt(klick(),J+.62,1.0); effekt(glitzer(.8),J+1.6,.25)
effekt(whoosh(.2),K,.5); effekt(puste(.35),K+.12,.7); effekt(thud(85,.3,.4),K+.15,.7); [effekt(pop(600+200*rng.random()),K+.2+.07*i,.12) for i in range(8)]
[effekt(pop(480+150*rng.random()),e1+.3+.05*i,.22) for i in range(9)]
effekt(klick(),L+.2,1.1); effekt(jubel(MD-L-.35,.15,1.),L+.25,.20); [effekt(boing(260,.25),L+2.3+.21*i,.07) for i in range(3)]
effekt(zapp(.35),MD-.1,1.0); effekt(sweep(900,60,.35,.5)*np.exp(-T(.35)*6),MD-.05,.35); effekt(thud(60,.3),MD-.05,.7)
effekt(grille(),MD+.3,.05); effekt(grille(),MD+.46,.05); effekt(pop(700),END-.62,.45)
for x in (.42,.60,.98,1.16,1.38,1.54): effekt(thud(58,.22,.1),C_+x,.55)
effekt(fade(.5*np.sin(2*np.pi*100*T(1.06))+.3*np.sin(2*np.pi*200*T(1.06)),.03,.01),C_,.05)
# Das Klickspiel zerhackt seinen Satz: je wachem Abschnitt ein Stueck
x,sr=sf.read(tonlib.st['d']+'/aufnahmen/o1.wav'); x=hp(x,80); x=np.tanh(x/np.abs(x).max()*1.3)/np.tanh(1.3); x*=.17/np.sqrt((x[np.abs(x)>.03]**2).mean())
for (p,r_),t0 in zip(((0,.35),(.2,.47),(.5,1.0),(0,.11),(.5,.61)),(0,.97,1.87,2.52,2.76)): tonlib._add('vo',fade(x[int(p*sr):int(r_*sr)],.008,.03),W(I+t0),1.)
stimmen()
for z in tonlib.st['fo']['zeilen']:
    i=int(W(z['start'])*SR); j=i+int(1.0*SR if z['id']!='k1' else 2.9*SR); r=lambda b:np.sqrt((tonlib.st[b][i:j]**2).mean()); print(z['id'],'Stimme zu Geraeusch+Musik (dB):',round(20*np.log10(1.2*r('vo')/np.hypot(.72*r('fx'),.4*r('mus'))),1))
mischen()
