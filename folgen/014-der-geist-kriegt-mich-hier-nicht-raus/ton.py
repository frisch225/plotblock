import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../werkzeuge"))
from tonlib import *
import tonlib, numpy as np
init(__file__); tl=tonlib.st['tl']; S=tl['S']; a=lambda i,d=0: S[i]+d; Z={z['id']:z for z in tonlib.st['fo']['zeilen']}
cap=lambda x,n=0: [c for c in tl['caps'] if c['text']==x][n]['t0']

def zupf(m,d=.3): t=T(d); f=hz(m); return fade(sum(np.sin(2*np.pi*f*k*t)/k*np.exp(-t*(10+5*k)) for k in range(1,7)),.002,.04)
def theremin(m0,m1,d): t=T(d); f=hz(m0+(m1-m0)*np.clip(t/d*2.2,0,1)**1.5)*(1+.018*np.sin(2*np.pi*6*t)); ph=2*np.pi*np.cumsum(f)/SR; return fade((np.sin(ph)+.25*np.sin(2*ph)+.08*np.sin(3*ph)),.06,.12)
def orgel(m,d): t=T(d); f=hz(m); return fade(sum(g*np.sin(2*np.pi*f*k*t) for k,g in ((.5,.5),(1,1),(2,.6),(3,.25),(4,.3)))*(1+.1*np.sin(2*np.pi*5.5*t)),.02,.1)
def vibra(m,d=.9): t=T(d); f=hz(m); return fade(np.sin(2*np.pi*f*t)*(1+.3*np.sin(2*np.pi*5*t))*np.exp(-t*3)+.2*np.sin(2*np.pi*4*f*t)*np.exp(-t*12),.004,.1)
def staubsauger(d): t=T(d); k=np.clip(t/.25,0,1); ph=2*np.pi*np.cumsum(120+260*k+12*np.sin(2*np.pi*2.6*t))/SR; return fade((.35*np.sin(ph)+.2*np.sin(2*ph)+.12*np.sin(3.02*ph)+.9*bp(noise(d),500,3200))*(.4+.6*k),.02,.12)
def ding(f=880,d=.7): t=T(d); return fade((np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*2.01*f*t))*np.exp(-t*5),.003,.1)
def klingel(): x=np.zeros(int(SR*1.3)); p,q=ding(1319,.8),ding(1047,.9); x[:len(p)]+=p; n=int(.32*SR); x[n:n+len(q)]+=q; return x
def rasseln(d=.5): 
    x=np.zeros(int(SR*d))
    for i in range(int(d*26)):
        f=2200+2600*rng.random(); t=T(.05); y=np.sin(2*np.pi*f*t)*np.exp(-t*70); n=int(rng.random()*(len(x)-len(y))); x[n:n+len(y)]+=y*(.4+.6*rng.random())
    return fade(x)
def krachen(d=.8): t=T(d); x=1.3*lp(noise(d),900)*np.exp(-t*9)+.6*bp(noise(d),900,4500)*np.exp(-t*7)*(rng.random(len(t))>.35)+sweep(150,38,d,.4)*np.exp(-t*6); return fade(x)
def klack(f=1800): t=T(.05); return fade(np.sin(2*np.pi*f*t)*np.exp(-t*90)+.7*bp(noise(.05),1500,6000)*np.exp(-t*100),.001,.01)
def papier(d=.09): t=T(d); return fade(bp(noise(d),2500,8000)*np.sin(np.pi*t/d),.005,.02)
def puffen(d=.5): t=T(d); return fade(bp(noise(d),250,1800)*np.exp(-t*9)+.5*sweep(300,900,d)*np.exp(-t*12),.005,.05)
def stuecke(t0,t1,noten,klang,g,takt=.3):
    x0,x1=W(t0),W(t1); i=0
    while x0+i*takt<x1-.05:
        m=noten[i%len(noten)]
        if m: tonlib._add('mus',klang(m),x0+i*takt,g)
        i+=1
def geistschrei(t0,d=1.08):   # heller, wackelnder Schrei des Geistes
    t=T(d); f=430+120*np.sin(np.pi*t/d)+38*np.sin(2*np.pi*10*t); src=2*np.mod(np.cumsum(f)/SR,1)-1+.12*noise(d)
    x=1.0*bp(src,700,1050)+.8*bp(src,1100,1500)+.35*bp(src,2400,3000)+.4*lp(src,600); x=fade(np.tanh(x*2.2)*(1-.6*(t/d)**2),.03,.12); x*=.15/np.sqrt((x**2).mean()); s=W(t0)
    tonlib._add('vo',x,s,1.)
    for q,g in ((.09,.4),(.19,.22)): tonlib._add('vo',lp(x,1800),s+q,g)

# Musik: Spuk in a-Moll, beim Saugen und bei der Lampe froehlich in C, Stille beim Finanzamt, Bar-Klang, Orgel, Garten
spuk=[69,0,72,0,76,75,76,0,77,0,76,0,74,72,71,0]; sb=[45,0,52,0,45,0,52,0,41,0,48,0,40,0,47,0]
groove(0,a(4),spuk,sb,.95); stuecke(0,a(4),[57,64,60,64],zupf,.10,.15)
musik(theremin(76,88,1.9),0,.045); musik(theremin(81,69,1.5),a(1),.04); musik(theremin(69,86,1.3),a(3),.045)
froh=[72,76,79,76,81,79,76,0,77,81,84,81,79,76,74,0]; fb=[48,0,55,0,48,0,55,0,41,0,48,0,43,0,50,0]
groove(a(4),a(5),froh,fb,.95); groove(a(5),a(6),spuk,sb,.85); musik(theremin(74,86,1.2),a(5),.04); groove(a(6),a(7),froh,fb,.95)
stuecke(a(7),a(8),[57,0,60,0,56,0,59,0],zupf,.2,.2); groove(a(8),a(9),spuk[8:],sb[8:],.4)
for i,m in enumerate((69,70,71,72,73,74)): musik(zupf(m),a(9,.05)+i*.1,.2)
musik(orgel(38,a(11)-a(10)),a(10,.05),.10)
jagd=[81,80,81,84,81,80,77,76]; stuecke(a(11,.4),a(12,.42),jagd,zupf,.25,.1)
bar=[72,0,76,79,0,76,71,0,74,77,0,74]; stuecke(a(13,.02),a(14)-.55,bar,vibra,.17,.2); stuecke(a(13,.02),a(14)-.55,[48,0,0,48,55,0,43,0,0,43,50,0],bass,.30,.2)
for k in np.arange(0,a(14)-a(13)-.6,.2): musik(shaker(),a(13,k),.06)
musik(orgel(38,a(15)-a(14)-.1),a(14,.1),.08); stuecke(a(15),a(16)-.05,bar,vibra,.17,.2); stuecke(a(15),a(16)-.05,[48,0,0,48,55,0],bass,.3,.2)
for i,(m,q) in enumerate(((50,53),(48,51),(46,50),(45,49))):
    for n in (m,q,m+12): musik(orgel(n,(a(17)-a(16))/4),a(16,i*(a(17)-a(16))/4),.05)
stuecke(a(17,.05),a(18)-.3,jagd,zupf,.27,.1)
stuecke(a(18),cap('VOR GAR NICHTS!',1)+.3,[57,0,64,0,60,0,64,0,56,0,64,0],zupf,.24,.17)

# Geraeusche
effekt(whoosh(.5,200,1800),0,.8); effekt(thud(80,.35,.7),0,.7)
for k in np.arange(.35,a(1)-.2,.52): effekt(whoosh(.42,250,1600),k,.6)
effekt(rasseln(.7),a(0,.3),.12); effekt(rasseln(.6),a(1,.1),.16); effekt(thud(65,.5,.6),a(1),.7); effekt(papier(.14),a(2,.02),.6); effekt(creak(.4),a(2,.5),.25)
effekt(sturz(.5)[::-1],a(3),.10); effekt(whoosh(.6,200,2200),a(3,.05),.8); effekt(rasseln(.8),a(3,.2),.15); effekt(creak(.5),a(3,.5),.3)
effekt(klack(),a(4,.02),.5); effekt(staubsauger(a(5)-a(4)),a(4,.02),.15)
effekt(pop(300),a(5,.16),.9); effekt(boing(170,.5),a(5,.2),.45)
effekt(whoosh(.22),a(6,.16),.5); effekt(thud(170,.2,.4),a(6,.4),.7); effekt(klack(2300),a(6)+.62*(a(7)-a(6)),.7); effekt(ding(1568,.7),a(6)+.62*(a(7)-a(6))+.03,.16)
effekt(rasseln(.4),a(7,.2),.1); effekt(ding(1319,.4),a(9,.02),.14); effekt(whoosh(.45,300,3500),a(9,.3),.9); effekt(puffen(),a(10)-.04,.9); effekt(thud(60,.6,.4),a(10),.6)
effekt(thud(55,.5,.3),cap('FINANZAMT.'),.8)
for k in (.1,.24): effekt(pop(800),a(11,k),.14)
for k in np.arange(.02,.42,.075): effekt(step(),a(12,k),.8)
effekt(krachen(),a(12,.42),1.1)
for k in (.7,.82,.95): effekt(thud(190,.12,.5),a(12,k),.25)
effekt(klingel(),a(14)-.62,.20); effekt(creak(.4),a(14,.02),.45)
effekt(thud(55,.5,.3),cap('FINANZAMT.',1),.8); effekt(whoosh(.2),a(15,.02),.35)
for k in np.arange(.25,a(17)-a(16)-.25,.075): effekt(papier(),a(16,k),.32)
effekt(whoosh(.25),a(18)-.56,.8); effekt(krachen(),a(18)-.32,1.1)
for k in np.arange(0,a(20)-a(18)-.6,.42): effekt(grille(),a(18,k),.05)
for k in np.arange(.05,a(20)-a(18)-.1,.09): effekt(klack(2600+300*(int(k*50)%2)),a(18,k),.07)
n=[c for c in tl['caps'] if c['text']=='VOR GAR NICHTS!'][1]['t1']; effekt(whoosh(.25,300,1500),n+.05,.5); effekt(pop(420),n+.3,.5)
for m in (57,60,63,69): musik(orgel(m,.7),n+.45,.06)
tonlib.st['fo']['zeilen']=[z for z in tonlib.st['fo']['zeilen'] if z['id']!='o8']
stimmen(); geistschrei(Z['o8']['start']); mischen()
