import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../werkzeuge"))
from tonlib import *
import tonlib, numpy as np
init(__file__)

# Navi-Stimme: die Aufnahme klingt wie aus einem kleinen Lautsprecher. Dieselbe Stimme gehoert am Ende dem Zahnarzt.
NAVI={'o1','o2','o3'}; _lesen=tonlib.sf.read
def lesen(p,*a,**k):
    x,sr=_lesen(p,*a,**k)
    if os.path.basename(p)[:-4] in NAVI: x=np.tanh(bp(x,420,3600)*2.2); x=x+.35*np.roll(x,int(.006*sr)); x/=np.abs(x).max()
    return x,sr
tonlib.sf.read=lesen

def motor(d,f0=62,f1=80):
    t=T(d); f=f0+(f1-f0)*t/d+3*np.sin(2*np.pi*5*t); ph=np.cumsum(f)/SR
    return fade(lp(2*np.mod(ph,1)-1+.5*np.sign(np.sin(np.pi*ph*2*.5))+.2*noise(d),420),.05,.08)
def reifen(d=.7,f=1150): t=T(d); return fade((np.sin(2*np.pi*np.cumsum(f-250*t/d+45*np.sin(2*np.pi*31*t))/SR)*.6+.7*bp(noise(d),900,2600))*np.sin(np.pi*t/d)**.5,.02,.1)
def wind(d): t=T(d); return fade(bp(noise(d),350,1100)*(.6+.4*np.sin(2*np.pi*.6*t)),.25,.25)
def gong(m=(76,72),d=.5):
    n=int(.16*SR); x=np.zeros(int(SR*(d+.16)))
    for i,k in enumerate(m): y=np.sin(2*np.pi*hz(k)*T(d))*np.exp(-T(d)*7); x[i*n:i*n+len(y)]+=y[:len(x)-i*n]
    return fade(x)
def funk(d=.12): return fade(bp(noise(d),900,3800),.002,.02)
def bohrer(d): t=T(d); return fade((np.sin(2*np.pi*np.cumsum(2300+500*np.minimum(1,t*5)+20*np.sin(2*np.pi*40*t))/SR)*.4+.2*bp(noise(d),2500,6000)),.08,.1)
def hupe(d=.35): t=T(d); return fade(np.tanh(2*(np.sin(2*np.pi*392*t)+np.sin(2*np.pi*494*t))),.01,.05)

# Musik: Verfolgungsjagd, Schnee, Heimlichkeit, Triumph, Praxis
jagd=[64,67,71,67,74,71,67,71, 62,66,69,66,74,69,66,69]; jb=[40,52,40,52,40,52,40,52, 38,50,38,50,38,50,38,50]
groove(0,7.9,jagd,jb,1.0); groove(7.9,9.7,[76,79,83,79,86,83],[40,52,43,55,45,57],1.1)
groove(9.7,13.9,[76,0,83,0,81,0,79,0,74,0,81,0,79,0,78,0],[40,0,0,52,38,0,0,50],.9)
groove(15.6,17.4,[52,0,55,0,58,0],[28,0,0,0,27,0],.9,False)
for i,m in enumerate([72,76,79,84,88]): musik(marimba(m,.6),17.6+i*.08,.12)
groove(17.95,19.35,[84,79,76,79,84],[48,55,48,55,48],1.0)
groove(21.95,25.7,[60,0,63,0,62,0,59,0],[36,0,0,43,35,0,0,43],.9)
groove(25.8,28.5,[60,0,0,63,0,0,62,0],[36,0,0,0,35,0,0,0],.7,False)
for i,m in enumerate([72,75,78,84]): musik(marimba(m,.8),30.0+i*.07,.11)

# Geraeusche
effekt(motor(7.8,58,72),0,.10); effekt(reifen(.7),0,.22); effekt(reifen(.5,1300),1.35,.12); effekt(hupe(.2),.75,.07); effekt(hupe(.3),2.72,.06)
effekt(whoosh(),2.8,.3); effekt(gong(),2.9,.16); effekt(whoosh(.2),5.82,.25)
effekt(pop(420),6.92,.2); effekt(reifen(.5,1350),7.2,.22); effekt(motor(1.8,75,110),7.9,.12); effekt(reifen(.95,1250),8.05,.30); effekt(whoosh(.6,300,2200),8.3,.3)
effekt(wind(4.2),9.6,.45); effekt(gong((72,67)),9.72,.16); effekt(motor(2.4,48,52),9.7,.10)
for k in range(11): effekt(pop(1500),9.85+k*.19,.035)                      # Zaehneklappern
effekt(motor(1.8,55,130),12.1,.12); effekt(boing(140,.4),13.35,.3); effekt(whoosh(.4,300,2600),13.7,.35)
effekt(motor(.6,130,150),13.9,.12); effekt(thud(90,.3,.8),14.24,.6); effekt(whoosh(.7,300,2400),14.4,.4); effekt(pop(380),14.62,.25)
effekt(thud(52,.6,1.2),14.99,1.3); effekt(boing(120,.5),15.05,.3)
effekt(motor(1.8,55,58),15.6,.06); effekt(creak(.25),15.68,.4); effekt(funk(.1),15.88,.25)
for k in range(3): effekt(pop(620+90*k),17.12+k*.09,.10)
effekt(reifen(.5,1400),17.4,.32); effekt(thud(80,.3,.5),17.62,.5); effekt(gong((79,84)),17.5,.15); effekt(glitzer(.7),18.9,.07)
effekt(whoosh(.35,300,2400),19.32,.45); effekt(thud(50,.9,1.),19.72,1.4); effekt(wahwah(1.0),19.95,.25)
effekt(whoosh(.2),20.45,.4); effekt(boing(260,.4),20.52,.28); effekt(thud(110,.15,.6),20.95,.4)
effekt(creak(.4),21.8,.6); effekt(step(),22.0,.5); effekt(step(),22.18,.5); effekt(funk(),22.24,.35); effekt(funk(.1),23.75,.3); effekt(glitzer(.5),23.8,.05)
effekt(thud(90,.25,.6),24.02,.7); effekt(bohrer(.5),25.55,.07); effekt(whoosh(.2),25.75,.2); effekt(whoosh(.2),26.6,.15); effekt(pop(520),28.05,.12)
effekt(whoosh(.2,600,3000),28.56,.35); effekt(thud(120,.2,.4),28.72,.5); effekt(whoosh(.25),29.5,.3); effekt(thud(60,.5,.6),29.72,.8); effekt(glitzer(.8),29.97,.16); effekt(bohrer(.8),30.15,.07)

stimmen(); mischen()
