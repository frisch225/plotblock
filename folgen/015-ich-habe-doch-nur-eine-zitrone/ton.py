import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../werkzeuge"))
from tonlib import *
import tonlib, numpy as np
init(__file__); tl=tonlib.st['tl']; S=tl['S']; a=lambda i,d=0: S[i]+d; Z={z['id']:z for z in tonlib.st['fo']['zeilen']}
cap=lambda x,n=0: [c for c in tl['caps'] if c['text']==x][n]['t0']

def zupf(m,d=.3): t=T(d); f=hz(m); return fade(sum(np.sin(2*np.pi*f*k*t)/k*np.exp(-t*(10+5*k)) for k in range(1,7)),.002,.04)
def vibra(m,d=.9): t=T(d); f=hz(m); return fade(np.sin(2*np.pi*f*t)*(1+.3*np.sin(2*np.pi*5*t))*np.exp(-t*3)+.2*np.sin(2*np.pi*4*f*t)*np.exp(-t*12),.004,.1)
def orgel(m,d): t=T(d); f=hz(m); return fade(sum(g*np.sin(2*np.pi*f*k*t) for k,g in ((.5,.5),(1,1),(2,.6),(3,.25),(4,.3)))*(1+.1*np.sin(2*np.pi*5.5*t)),.02,.1)
def chor(m,d): t=T(d); f=hz(m)*(1+.006*np.sin(2*np.pi*5.2*t)); ph=2*np.pi*np.cumsum(f)/SR; return fade((np.sin(ph)+.5*np.sin(2*ph)+.12*np.sin(3*ph)+.5*np.sin(1.004*ph))*(1-np.exp(-t*9)),.05,.2)
def blech(m,d=.28): t=T(d); f=hz(m); return fade(lp(sum(np.sin(2*np.pi*f*k*t)/k**.8 for k in range(1,9)),3200)*np.minimum(1,t/.02)*np.exp(-t*2.2),.005,.05)
def piep(f=1975,d=.11): t=T(d); return fade(np.sin(2*np.pi*f*t)+.25*np.sin(4*np.pi*f*t),.003,.01)
def ding(f=880,d=.7): t=T(d); return fade((np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*2.01*f*t))*np.exp(-t*5),.003,.1)
def klack(f=1800): t=T(.05); return fade(np.sin(2*np.pi*f*t)*np.exp(-t*90)+.7*bp(noise(.05),1500,6000)*np.exp(-t*100),.001,.01)
def rappel(d=.5):
    x=np.zeros(int(SR*d))
    for i in range(int(d*30)):
        f=1500+2600*rng.random(); t=T(.05); y=np.sin(2*np.pi*f*t)*np.exp(-t*70); n=int(rng.random()*(len(x)-len(y))); x[n:n+len(y)]+=y*(.4+.6*rng.random())
    return fade(x)
def motor(d,f=70): t=T(d); return fade(lp(np.sign(np.sin(2*np.pi*f*t))*.4+.5*noise(d),420)*(1+.3*np.sin(2*np.pi*9*t)),.05,.08)
def aus(d=.7): t=T(d); return fade(sweep(420,40,d,.6)*np.exp(-t*3)+.3*lp(noise(d),400)*np.exp(-t*8))
def stuecke(t0,t1,noten,klang,g,takt=.3):
    x0,x1=W(t0),W(t1); i=0
    while x0+i*takt<x1-.05:
        m=noten[i%len(noten)]
        if m: tonlib._add('mus',klang(m),x0+i*takt,g)
        i+=1

# Musik: Kassen-Gerangel in G, Warteschleife, Chor fuer die Zitrone, Fanfare, Stille, Licht aus
mel=[79,0,79,78,79,0,74,0,76,0,76,74,76,0,71,0]; bs=[43,0,50,0,43,0,50,0,48,0,43,0,50,0,38,0]
groove(0,a(3),mel,bs,1.0); stuecke(0,a(3),[67,71,74,71],zupf,.10,.15)
stuecke(a(3),a(4),[55,0,0,62,0,0,54,0,0,62,0,0],zupf,.22,.1)
groove(a(4),a(5),mel[8:]+mel[:8],bs[8:]+bs[:8],1.05); stuecke(a(5),a(6),[55,0,54,0,53,0,52,0],zupf,.2,.2); groove(a(6),a(8),mel,bs,1.0)
bossa=[76,0,79,83,0,81,79,0,74,0,78,81]; stuecke(a(8),a(9),bossa,vibra,.15,.2); stuecke(a(8),a(9),[48,0,0,55,48,0,43,0,0,50,43,0],bass,.28,.2)
c=cap('OH NEIN!')
for i,m in enumerate((67,71,74,79)): musik(blech(m,c-a(9)-.06*i),a(9,.02)+.06*i,.09)
for m in (43,49,55,58,61): musik(orgel(m,.9),c-.02,.055)
stuecke(c+.7,a(10)-.05,[61,60,59,58],zupf,.22,.16)
for m in (67,71,74,79,83): musik(chor(m,a(12)-a(11)+.1),a(11,.02),.045)
stuecke(a(12),a(13),[55,0,58,0,59,0,62,0],zupf,.24,.14); stuecke(a(13),a(14)-.1,[55,0,58,0,59,0,62,0],zupf,.24,.17)
for i,m in enumerate((67,67,67,72,0,71,72,76)):
    if m:
        for q in (0,4,7): musik(blech(m+q-(q==4 and m==71)),a(14,.02)+i*.12,.075)
groove(a(14,.3),a(15),[84,83,84,79,84,83,84,88],[48,55,48,55],.8)
stuecke(a(15),a(16),bossa,vibra,.10,.2); stuecke(a(17),a(18),bossa[4:],vibra,.08,.2)
musik(zupf(55,.5),a(16,.08),.22); musik(zupf(51,.5),a(16,.32),.22)
groove(a(18),a(19),mel,bs,1.0)
stuecke(a(20,.05),a(21)-.8,[64,0,0,67,0,0,71,0],vibra,.13,.15)
e=[q for q in tl['caps'] if q['text']=='WAR ERSTER!'][0]['t1']; musik(zupf(43,.6),a(21)-.18,.3); musik(zupf(79,.4),a(21)-.18,.16)

# Geraeusche
effekt(whoosh(.35,300,2400),0,.7); effekt(rappel(.9),0,.16); effekt(rappel(.8),1.0,.13)
for i in range(6): effekt(thud(120+25*(i%3),.16,.6),.75+i*.24,.5)
for k in np.arange(.3,2.1,.42): effekt(creak(.3),k,.12)
effekt(thud(70,.35,.7),a(1),.8); effekt(rappel(.5),a(1,.05),.15); effekt(boing(170,.45),a(1,.9),.2)
effekt(creak(.6),a(2,.1),.25); effekt(whoosh(.5,300,1500),a(2,.3),.4)
k=0
while a(3,.36+k*.62)<a(4)-.05: effekt(pop(620),a(3,.22+k*.62),.4); effekt(piep(),a(3,.5+k*.62),.13); k+=1
effekt(whoosh(.3),a(4,.02),.8); effekt(thud(85,.35,.6),a(4,.28),1.0); effekt(motor(a(5)-a(4)-.3),a(4,.3),.35)
effekt(piep(1975,.2),a(5,.02),.24); effekt(thud(200,.12,.5),a(5,.13),.5); effekt(boing(200,.4),a(6,.02),.25)
q=a(7)+.45*(a(8)-a(7)); effekt(klack(900),q-.1,.8); effekt(motor(a(8)-q,120),q,.5); effekt(sturz(.9),q+.1,.12); effekt(whoosh(.5,300,2600),a(8)-.45,.7)
for k in np.arange(.02,a(9)-a(8)-.05,.13): effekt(klack(2600),a(8,k),.14)
for k in (.45,1.07): effekt(piep(),a(8,k),.08)
for k in (.12,.38): effekt(thud(110,.15,.5),a(9,k),.4)
effekt(thud(55,.6,.4),c,.9); effekt(boing(150,.5),c+.02,.25)
effekt(ding(988,.5),a(10)-.02,.12); effekt(ding(784,.6),a(10,.16),.12); effekt(grille(),a(10,.75),.06); effekt(grille(),a(10,1.05),.06)
effekt(glitzer(1.0),a(11,.02),.16); effekt(whoosh(.25),a(12,.02),.6); effekt(pop(480),a(12,.2),.4)
effekt(whoosh(.25),a(13,.1),.5); effekt(pop(700),a(13,.42),.6)
for k in np.arange(0,.7,.1): effekt(step(),a(14)-.75+k,.6)
effekt(pop(420),a(14),1.0); effekt(noise(.06)*.5,a(14),.4); effekt(glitzer(.8),a(14,.1),.2)
for k in range(4): effekt(thud(130,.14,.4),a(14,.37+k*.37),.4)
for k in (.1,.75): effekt(klack(1400),a(15,k),.2)
for k in (0,.63,1.26): effekt(pop(560),a(16,.06+k),.22)
effekt(whoosh(.3),a(18,.02),.7); effekt(thud(120,.2,.6),a(18,.26),.7); effekt(rappel(.5),a(18,.05),.15)
effekt(whoosh(.2),a(19,.38),.6); effekt(thud(75,.35,.8),a(19,.6),1.2); effekt(klack(700),cap('FEIERABEND.')+.32,1.1); effekt(aus(),cap('FEIERABEND.')+.32,.5)
effekt(klack(1100),e+.02,.6); effekt(pinsel(.2),e+.02,.7); effekt(boing(230,.45),e+.16,.35)
z=Z['c2']; x,sr=sf.read(f"{tonlib.st['d']}/aufnahmen/c2.wav"); x=np.tanh(bp(x/np.abs(x).max(),450,3200)*3); x*=.16/np.sqrt((x[np.abs(x)>.03]**2).mean())
for g,k in ((1,0),(.28,.09),(.14,.18)): tonlib._add('vo',x,W(z['start'])+k,g)   # Durchsage aus dem Lautsprecher
tonlib.st['fo']['zeilen']=[q for q in tonlib.st['fo']['zeilen'] if q['id']!='c2']
stimmen(); mischen()
