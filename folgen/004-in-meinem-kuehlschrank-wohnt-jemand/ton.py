import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../werkzeuge"))
from tonlib import *
import numpy as np
init(__file__)

def klang(f=900,d=.6): t=T(d); return fade(sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t*(5+3*i)) for i,(k,a) in enumerate([(1,1),(2.76,.6),(5.4,.35),(8.9,.2)])))
def bimmel(d=.7):
    t=T(d); x=np.zeros(len(t)); n=int(.075*SR)
    for i in range(0,len(t)-2000,n): y=np.sin(2*np.pi*2350*t[:len(t)-i])*np.exp(-t[:len(t)-i]*16)+.5*np.sin(2*np.pi*3170*t[:len(t)-i])*np.exp(-t[:len(t)-i]*20); x[i:]+=y
    return fade(x)
def tick(f=1900): t=T(.04); return fade(np.sin(2*np.pi*f*t)*np.exp(-t*130)+.3*bp(noise(.04),1800,5000)*np.exp(-t*200),.001,.01)
def schnarchen(d=.8): t=T(d); return fade(bp(noise(d),160,900)*(.5+.5*np.sign(np.sin(2*np.pi*27*t)))*np.sin(np.pi*t/d),.05,.1)
def brummen(d): t=T(d); return fade(np.sin(2*np.pi*50*t)+.5*np.sin(2*np.pi*100*t)+.2*np.sin(2*np.pi*150*t),.1,.1)
def drucker(d=.55): t=T(d); return fade(bp(noise(d),900,4200)*(np.sin(2*np.pi*24*t)>0),.01,.03)
def grillen(d=.9): t=T(d); return fade(np.sin(2*np.pi*4400*t)*np.clip(np.sin(2*np.pi*22*t),0,1)*(np.mod(t,.45)<.26),.02,.05)
def schmatz(): return fade(bp(noise(.07),500,1900)*np.exp(-T(.07)*40),.004,.02)
def kessel(d=1.1): t=T(d); return fade(np.sin(2*np.pi*np.cumsum(900+1500*np.minimum(1,t/d*1.2)+30*np.sin(2*np.pi*22*t))/SR)*np.minimum(1,t*2)+.35*bp(noise(d),2500,7000)*np.minimum(1,t*2),.05,.06)

# Musik: Kampf, Schleichen, Entdeckung, Verhoer, Triumph, Senf
groove(0,2.35,[64,67,70,67,75,70,67,70],[40,52,40,52,39,51,39,51],1.0)
groove(2.35,5.0,[64,0,67,0,70,0,69,0],[40,0,0,52,39,0,0,51],.9)
groove(5.0,7.3,[64,67,71,76,74,71,67,71],[40,52,40,52,38,50,38,50],1.05)
groove(7.35,9.1,[76,0,0,71,0,0],[40,0,0,0,0,0],.55,False)
groove(11.75,12.6,[60,61],[36,0],.6,False)
groove(14.1,16.2,[76,79,83,79,86,83,79,83],[40,52,40,52,38,50,38,50],1.0)
groove(18.7,21.6,[60,0,63,0,62,0,59,0],[36,0,0,43,35,0,0,43],.9)
groove(21.6,24.55,[72,76,79,76,77,81,79,76],[48,0,55,0,53,0,55,0],.9)
groove(26.1,29.05,[79,83,86,83,88,86,83,86],[43,55,43,55,48,55,50,55],1.0)
for i,m in enumerate([72,75,78,84]): musik(marimba(m,.8),12.68+i*.07,.13)
for i,m in enumerate([67,66,63,60]): musik(marimba(m-12,.7),29.12+i*.16,.16)

# Geraeusche
effekt(brummen(2.3),0,.05); effekt(whoosh(.2),0,.25)
for k in range(5): effekt(creak(.28),.12+k*.36,.35)
effekt(whoosh(.35,400,3200),1.9,.5); effekt(pop(380),1.95,.3); effekt(thud(80,.35,.8),2.36,1.1); effekt(boing(150,.4),2.45,.18)
effekt(creak(.35),3.35,.4); effekt(whoosh(.3),3.65,.2); effekt(thud(170,.18,.5),4.19,.6); effekt(boing(300,.35),4.21,.2); effekt(thud(80,.35,.8),4.86,.9)
effekt(whoosh(.2),5.02,.3); effekt(klang(620,.8),5.27,.30); effekt(whoosh(.18),6.2,.15); effekt(whoosh(.18),6.7,.15)
for k in range(14): effekt(tick(1900 if k%2 else 1500),7.42+k*.118,.16)
effekt(schnarchen(),7.55,.5); effekt(schnarchen(.7),8.4,.45)
effekt(bimmel(.72),9.15,.16); effekt(creak(.3),9.2,.4); effekt(boing(260,.3),9.36,.2)
effekt(creak(.2),9.9,.4); effekt(whoosh(.5,300,2600),9.92,.5); effekt(thud(50,.6,1.2),10.4,1.4); effekt(klang(480,.9),10.42,.28)
for k,(z,f) in enumerate([(10.82,160),(10.92,130),(11.02,420),(11.12,460)]): effekt(thud(f,.14,.6) if k<2 else pop(f),z,.5 if k<2 else .22)
effekt(klang(1400,.4),11.35,.05); effekt(brummen(2.3),11.7,.05); effekt(creak(.45),12.6,.7); effekt(glitzer(.6),12.72,.08)
effekt(whoosh(.25),14.08,.45); effekt(thud(100,.2,.6),14.12,.6); effekt(pop(420),15.0,.12)
effekt(whoosh(.2),16.18,.3); effekt(wahwah(.7),16.95,.16)
effekt(whoosh(.6,250,1800),18.65,.45); effekt(thud(60,.4,.5),19.3,.4)
effekt(whoosh(.2),21.58,.25); effekt(pop(620),22.0,.12); effekt(boing(240,.35),22.4,.12)
effekt(drucker(.55),24.8,.30); effekt(grillen(.8),25.3,.10)
effekt(whoosh(.2),26.05,.3); effekt(whoosh(.2),27.95,.25); effekt(pop(500),28.25,.25)
for k in range(4): effekt(schmatz(),28.68+k*.12,.7)
effekt(wahwah(1.0),29.1,.22); effekt(klang(1250,.5),29.55,.06); effekt(kessel(1.3),30.95,.13)
for k in range(5): effekt(klang(700,.25),31.35+k*.17,.10)

stimmen(); mischen()
