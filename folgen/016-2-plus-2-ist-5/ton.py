import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../werkzeuge"))
from tonlib import *
import tonlib, numpy as np
init(__file__); tl=tonlib.st['tl']; S=tl['S']; a=lambda i,d=0: S[i]+d
def cap(x,k='t0'): return [c for c in tl['caps'] if c['text']==x][0][k]

def zupf(m,d=.3): t=T(d); f=hz(m); return fade(sum(np.sin(2*np.pi*f*k*t)/k*np.exp(-t*(10+5*k)) for k in range(1,7)),.002,.04)
def orgel(m,d): t=T(d); f=hz(m); return fade(sum(g*np.sin(2*np.pi*f*k*t) for k,g in ((.5,.5),(1,1),(2,.6),(3,.25),(4,.3)))*(1+.1*np.sin(2*np.pi*5.5*t)),.02,.1)
def blech(m,d=.28): t=T(d); f=hz(m); return fade(lp(sum(np.sin(2*np.pi*f*k*t)/k**.8 for k in range(1,9)),3200)*np.minimum(1,t/.02)*np.exp(-t*2.2),.005,.05)
def ding(f=880,d=.7): t=T(d); return fade((np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*2.01*f*t))*np.exp(-t*5),.003,.1)
def klack(f=1800): t=T(.05); return fade(np.sin(2*np.pi*f*t)*np.exp(-t*90)+.7*bp(noise(.05),1500,6000)*np.exp(-t*100),.001,.01)
def buzzer(d=.55): t=T(d); return fade(lp(np.sign(np.sin(2*np.pi*98*t))+np.sign(np.sin(2*np.pi*104*t)),1700)*.5,.004,.06)
def telefon(d=.7): t=T(d); return fade((np.sin(2*np.pi*1050*t)+np.sin(2*np.pi*1320*t))*(np.sin(2*np.pi*22*t)>-.2)*.5,.01,.05)
def menge(d,hoch=1.): # Publikum: gefiltertes Rauschen mit Stimmen-Anteil
    t=T(d); x=bp(noise(d),500*hoch,2400*hoch)*.7; 
    for i in range(14): f=(180+320*rng.random())*hoch; x+=.12*lp(2*np.mod(np.cumsum(f*(1+.05*np.sin(2*np.pi*(3+3*rng.random())*t+i)))/SR,1)-1,1800)
    return fade(x*np.minimum(1,t/.12)*np.minimum(1,(d-t)/(.45*d)),.02,.05)
def klatschen(d):
    x=np.zeros(int(SR*d)); c=bp(noise(.03),900,3800)*np.exp(-T(.03)*110)
    for i in range(int(d*95)): n=int(rng.random()*(len(x)-len(c))); x[n:n+len(c)]+=c*(.3+.7*rng.random())
    return fade(x*np.linspace(1,.4,len(x)),.03,.1)
def oha(d=.8): t=T(d); f=np.interp(t,[0,.25,d],[330,300,190]); ph=np.cumsum(f)/SR; return fade(bp(sum(2*np.mod(ph*k,1)-1 for k in (.75,1,1.26,1.5)),350,1500),.06,.2)
def schnarch(d=.7): t=T(d); return fade(lp(np.sign(np.sin(2*np.pi*46*t))*.5+.7*noise(d),700)*np.sin(np.pi*t/d)**1.5,.03,.05)
def stuecke(t0,t1,noten,klang,g,takt=.3):
    x0,x1=W(t0),W(t1); i=0
    while x0+i*takt<x1-.05:
        m=noten[i%len(noten)]
        if m: tonlib._add('mus',klang(m),x0+i*takt,g)
        i+=1
# Musik: Quizshow in C mit Blaeser-Stichen
mel=[72,0,76,79,0,76,81,0,79,0,76,72,74,0,71,0]; bs=[36,0,43,36,41,0,43,0,36,0,43,36,38,0,43,0]
stich=lambda t,ms,g=.08,d=.3: [musik(blech(m,d),t,g) for m in ms]
groove(0,a(1),mel,bs,1.05); [stich(x,(67,72,76),.05,.2) for x in np.arange(0,a(1)-.2,.6)]
stich(a(1,.02),(48,54,57,60),.07,.5); stuecke(a(1,.6),a(2),[48,51,54,51],zupf,.22,.15)
groove(a(2,.3),a(3),mel[8:]+mel[:8],bs,1.0)
stuecke(a(3),a(4),[43,0,0,0],zupf,.25,.15)
groove(a(4),a(5),mel,bs,.95); groove(a(5),a(6),mel[8:]+mel[:8],bs,1.0); groove(a(6),a(7),[m and m+2 for m in mel],[b+2 if b else 0 for b in bs],1.05)
stuecke(a(7,.5),a(8),[60,0,64,0,63,0,64,0],zupf,.16,.2)
stich(a(8,.02),(55,58,61,64),.07,.5); stuecke(a(9),a(10),[55,0,54,0,53,0,52,0],zupf,.2,.22)
n1=cap('NA GUT!'); stuecke(a(10,.2),n1-.1,[48,0,0,55,0,0,51,0,0,50,0,0],zupf,.2,.14)
for i,m in enumerate((67,67,67,72,0,72,74,76)):
    if m: [musik(blech(m+q-(q==4 and m==74)),a(11,.02)+i*.12,.07) for q in (0,4,7)]
groove(a(11,.6),a(12),[84,83,84,79,84,83,84,88],[48,55,48,55],.8); groove(a(12),a(13),mel,bs,.85)
stuecke(a(13),cap('DA FEHLT')-.05,[60,0,62,0,64,0,65,0],zupf,.2,.2)
stuecke(a(14),a(15),[48,0,55,0,54,0,55,0],zupf,.24,.2); groove(a(15),a(16),mel,bs,1.05)
stich(a(16,.02),(48,54,57,60),.07,.5); stuecke(a(16,.6),cap('UND TSCHÜSS!'),[48,51,54,57],zupf,.24,.1)
groove(a(17),a(18)-.65,mel,bs,.7); [stich(a(18)-.5+x,m,.09,q) for x,m,q in ((0,(67,71,74),.16),(.2,(72,76,79,84),.3))]

# Geraeusche
for k in np.arange(.02,a(1)-.1,np.pi/11): effekt(thud(150,.14,.7),k,.55); effekt(klack(900),k,.35)
effekt(ding(1318,.5),.02,.12); effekt(menge(1.6),0,.08)
effekt(buzzer(),a(1,.01),.28); effekt(oha(),a(1,.25),.1); effekt(whoosh(.25),a(1),.5); effekt(klack(700),a(2)-.1,1.0)
effekt(creak(.25),a(2),.3); effekt(thud(65,.4,.8),a(2,.12),1.1); effekt(boing(150,.5),a(2,.18),.3); effekt(oha(.7),a(2,.15),.1)
for k in np.arange(.5,a(3)-a(2)-.1,.2): effekt(creak(.16),a(2,k),.12)
for x in ('EINS!','ZWEI!','DREI!','VIER!'): effekt(thud(130,.2,.6),cap(x)+.11,.8)
m5=cap('MACHT FÜNF!'); effekt(whoosh(.3),m5-.25,.6); effekt(thud(130,.2,.6),m5,.8); effekt(ding(1568,.5),m5+.02,.12); effekt(oha(.6),m5+.1,.07)
for k in np.arange(0,a(6)-a(5)-.1,np.pi/9): effekt(thud(110,.12,.5),a(5,.17+k),.3)
effekt(whoosh(.25),a(6,.02),.6); effekt(pop(520),a(6,.2),.5)
h=cap('JA, HALLO?'); effekt(telefon(max(.3,h-a(7)-.15)),a(7,.02),.17); effekt(klack(1100),h-.12,.6)
effekt(thud(70,.3,.6),a(8),.8); effekt(klack(1300),cap('FALSCH VERBUNDEN.','t1')-.2,.7)
for i in range(3): effekt(klack(1500),a(10,i*.28+.01),.7); effekt(ding(660+110*i,.3),a(10,i*.28+.01),.08)
for k in np.arange(.3,a(11)-a(10)-.7,1.15): effekt(schnarch(),a(10,k),.16)
effekt(whoosh(.2),n1-.05,.6)
effekt(menge(a(12)-a(11)+.4,1.25),a(11),.16); effekt(klatschen(a(12)-a(11)+.5),a(11),.35); effekt(pop(420),a(11),1.0); effekt(glitzer(.8),a(11,.1),.18)
for x in (cap('ZWEI KOFFER.')+.11,cap('UND NOCH ZWEI.')+.21): effekt(thud(90,.3,.8),x,1.0); effekt(klack(1700),x+.02,.4)
for x in ('EINS, ZWEI,','DREI, VIER.'): effekt(pop(600),cap(x),.3); effekt(pop(700),(cap(x)+cap(x,'t1'))/2,.3)
effekt(boing(200,.4),cap('DA FEHLT')-.05,.25)
effekt(ding(1760,.4),a(14)+.9*(a(15)-a(14)),.07)
f=cap('UND TSCHÜSS!')+.28; effekt(buzzer(),a(16,.01),.28); effekt(klack(700),f-.03,1.0); effekt(thud(65,.4,.8),f+.05,1.1); effekt(oha(.9),f+.1,.11); effekt(sturz(.95),f+.42,.16); effekt(thud(48,.5,.9),f+1.35,.9)
effekt(whoosh(.3),a(17,.02),.5); effekt(thud(120,.2,.5),a(17,.28),.5); effekt(glitzer(1.0),a(17,.25),.15); effekt(klatschen(1.6),a(17,.3),.14)
stimmen(); mischen()
