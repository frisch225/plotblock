import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../werkzeuge"))
from tonlib import *
import tonlib, numpy as np
init(__file__); tl=tonlib.st['tl']; S=tl['S']; a=lambda i,d=0: S[i]+d
nies=next(c['t0'] for c in tl['caps'] if c['text']=='HATSCHI!'); danke=next(c['t0'] for c in tl['caps'] if c['text']=='DANKE!')

def stein(d=.5,f=300): t=T(d); return fade(bp(noise(d),f,f*7)*np.exp(-t*14)*1.5+sweep(f*.8,f*.3,d,.4)*np.exp(-t*12)*.8+sum(.3*np.sin(2*np.pi*f*k*t)*np.exp(-t*30) for k in (3.1,4.7,7.3)),.001,.05)
def poff(d=.5): t=T(d); return fade(lp(noise(d),1100)*np.exp(-t*9)*2+.5*bp(noise(d),1200,4500)*np.exp(-t*13),.004,.08)
def cello(m,d=.5): t=T(d); f=hz(m)*(1+.004*np.sin(2*np.pi*5.5*t)); s=2*np.mod(np.cumsum(f)/SR,1)-1; return fade(lp(s,1300)*.6,.05,.12)
def pizz(m,d=.35): t=T(d); f=hz(m); return fade((np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t)*np.exp(-t*8)+.25*np.sin(6*np.pi*f*t)*np.exp(-t*14))*np.exp(-t*11))
def cembalo(m,d=.5): t=T(d); f=hz(m); return fade(sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(6+1.6*k))/k**.7 for k in (1,2,3,4,5,6))*.4)
def spieluhr(m,d=1.1): t=T(d); f=hz(m); return fade((np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*3*f*t)*np.exp(-t*8))*np.exp(-t*4))
def klick(): t=T(.09); return fade(bp(noise(.09),1500,6000)*np.exp(-t*90)*2+np.sin(2*np.pi*420*t)*np.exp(-t*60),.001,.02)
def fluester(d=.18): return bp(noise(d),2500,7500)*np.sin(np.pi*T(d)/d)*.7
def nieser(): return np.concatenate([fluester(.05),poff(.55)*1.4])
def kasse(): t=T(.8); return fade(sum(g*np.sin(2*np.pi*f*t)*np.exp(-t*7) for f,g in ((2093,.6),(2637,.6),(3136,.5))))
def schluessel(): t=T(.25); return fade(sum(np.sin(2*np.pi*f*t)*np.exp(-np.maximum(0,t-o)*40)*(t>o) for f,o in ((4100,0),(5200,.05),(3700,.1),(4800,.15)))*.4)
def stuecke(t0,t1,noten,klang,g,takt=.3,frei=0):
    x0,x1=W(t0),W(t1); i=0
    while x0+i*takt<x1-.05:
        m=noten[i%len(noten)]
        if m: tonlib._add('mus',klang(m),x0+i*takt,g)
        i+=1
# Musik: vornehmes Cembalo-Menuett, das bei Gefahr kippt; nachts Spieluhr
panik=[69,72,71,74,72,76,75,78]; panikb=[45,57,45,57,44,56,43,55]
menu=[72,76,79,76,74,77,81,77,71,74,79,74,72,76,79,84]; menub=[48,0,55,0,50,0,57,0,43,0,55,0,48,0,52,0]
groove(a(0,.65),a(2),panik,panikb,1.0); stuecke(a(0,.65),a(2),[57,0,56,0,57,0,59,0],lambda m:cello(m,.32),.16,.3)
stuecke(a(2,.8),a(3),[60,64,67,72,76,79,84],cembalo,.2,.15)
stuecke(a(3),a(4),menu,cembalo,.16); stuecke(a(3),a(4),menub,pizz,.3)
stuecke(a(4),nies-.4,[72,73,74,75,76,77,78,79,80],pizz,.26,.15)
stuecke(danke-.05,danke+.6,[72,79],cembalo,.2)
stuecke(a(7),a(8,-.45),menu,cembalo,.13); stuecke(a(7),a(8,-.45),menub,pizz,.25)
nacht=[76,0,83,0,81,0,78,0,76,0,79,0,74,0,75,0]; stuecke(a(8),a(9,-.2),nacht,spieluhr,.15); stuecke(a(8),a(9),[40,0,0,0,43,0,0,0],lambda m:cello(m,1.0),.14)
stuecke(a(9),a(10),[64,0,0,65],spieluhr,.13); 
groove(a(10),a(11),[76,79,83,79,74,78,81,78],[40,52,47,52,43,55,50,55],1.0)
stuecke(a(11),a(12),[64,0,63,0,64,0,63,0],pizz,.3); stuecke(a(11),a(12),[40],lambda m:cello(m,.32),.12)
stuecke(a(12,.35),a(13),menu,cembalo,.14); stuecke(a(12,.35),a(13),menub,pizz,.25)
groove(a(13),a(14),[69,69,72,69,74,69,75,74],[45,57,45,57,43,55,44,56],1.0)
stuecke(a(14),a(14,1.0),[60,0,59,0],pizz,.28)
stuecke(a(15,.42),a(16),[72,76,79,84,79,84,88,0],cembalo,.22,.17)

# Geraeusche
effekt(whoosh(.6,250,1600),.05,.5); effekt(creak(.5),0,.4)
effekt(stein(.9,170),a(0,.6),1.4); effekt(thud(55,.6,.9),a(0,.62),1.3); effekt(poff(.7),a(0,.64),.5)
for k in range(9): effekt(stein(.16,420+90*(k%4)),a(0,.75+k*.09+.05*rng.random()),.5*(1-k/11))
for k in range(3): effekt(stein(.12,300),a(0,1.05+k*.2),.4-.1*k)
d1=S[2]-S[1]
for k in range(int((d1-.8)/.185)): effekt(step(),a(1,.03+k*.185),.35)
for k in range(int(d1/.5)): effekt(lp(thud(80,.3,.4),900),a(1,.12+k*.5),.45+.12*k); effekt(schluessel(),a(1,.2+k*.5),.10+.03*k)
effekt(whoosh(.35),a(2,-.72),.5); effekt(stein(.35,500),a(2,-.41),.8); effekt(stein(.3,640),a(2,-.33),.6)
for k in range(3): effekt(stein(.12,700+80*k),a(2,-.24+k*.08),.3)
effekt(boing(230,.4),a(2,.05),.18); effekt(thud(90,.25,.5),a(2,.42),.7); effekt(poff(.7),a(2,.8),.8); effekt(glitzer(.7),a(2,.95),.08)
for k in range(3): effekt(step(),a(3,.05+k*.2),.45); 
effekt(schluessel(),a(3,.15),.14)
for k in range(int((nies-.35-S[4])/.17)): effekt(pinsel(.15),a(4,.02+k*.17),.35)
effekt(sweep(300,900,.36)*np.linspace(0,1,int(.36*SR))*.5,nies-.42,.10)
effekt(nieser(),nies+.02,.9); effekt(whoosh(.5,300,2500),nies+.05,.5)
effekt(grille(),a(5,.05),.0); effekt(glitzer(.5),danke-.03,.08)
effekt(wahwah(.5),danke+.62,.22); effekt(stein(.15,600),danke+.62,.35)
for k in range(2): effekt(step(),danke+1.05+k*.17,.35)
effekt(schluessel(),a(7,.1),.12); effekt(klick(),a(8,-.42),1.1); effekt(sweep(420,60,.4)*np.exp(-T(.4)*5),a(8,-.42),.18)
for k in (.2,.55,.9,1.25,1.6): effekt(grille(),a(8,k),.03)
effekt(boing(260,.35),a(8,.12),.14); effekt(lp(stein(.6,120),700),a(8,.8),.5)
effekt(fluester(.22),a(9,.0),.5); effekt(stein(.3,180),a(9,.03),.4); effekt(boing(330,.45),a(10,-.75),.2)
for k in range(5): effekt(pop(420+90*k),a(10,.05+k*.13),.18)
effekt(klick(),a(12,.3),1.1); effekt(stein(.2,500),a(12,.36),.5); effekt(stein(.2,420),a(12,.42),.4)
effekt(whoosh(.3),a(13,.05),.3); effekt(thud(85,.3,.6),a(13,.4),.8); effekt(poff(.4),a(13,.4),.35)
for k in range(int((S[14]-S[13]-.5)/.262)): effekt(step(),a(13,.55+k*.262),.5)
effekt(pinsel(.35),a(14,.75),.6); effekt(whoosh(.35,900,4000),a(14,.75),.25); effekt(kasse(),a(14,1.1),.12)
effekt(whoosh(.3),a(15,0),.4); effekt(thud(85,.3,.6),a(15,.3),.8); effekt(poff(.6),a(15,.42),.7)
effekt(stein(.2,500),a(15,.98),.4); effekt(thud(140,.15,.4),a(15,.98),.6); effekt(boing(200,.5),a(15,1.05),.16)

stimmen(); mischen()
