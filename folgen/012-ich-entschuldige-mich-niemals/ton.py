import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../werkzeuge"))
from tonlib import *
import tonlib, numpy as np
init(__file__); tl=tonlib.st['tl']; S=tl['S']; a=lambda i,d=0: S[i]+d
cap=lambda x: next(c for c in tl['caps'] if c['text']==x)

def pizz(m,d=.4): t=T(d); f=hz(m); return fade(sum(np.sin(2*np.pi*f*k*t)/k*np.exp(-t*(9+4*k)) for k in range(1,6)),.002,.04)
def jodelhorn(m,d=.9): t=T(d); f=hz(m)*(1+.006*np.sin(2*np.pi*5.5*t)); return fade(lp(sum(np.sin(2*np.pi*np.cumsum(f)*k/SR)/k**1.4 for k in range(1,7)),1400)*np.sin(np.pi*t/d)**.4,.05,.2)
def tuba(m,d=.42): t=T(d); f=hz(m); return fade(lp(2*np.mod(np.cumsum(np.full(len(t),f))/SR,1)-1,520)*np.exp(-t*2.5)*.9,.02,.08)
def streicher(m,d): t=T(d); f=hz(m); return fade(lp(sum(2*np.mod(f*q*t,1)-1 for q in (.997,1,1.004)),1800)*(.55+.45*np.sin(2*np.pi*13*t)),.05,.1)
def meckern(d=.6,f0=330):
    t=T(d); f=f0*(1-.12*t/d); tr=.5+.5*np.sign(np.sin(2*np.pi*15*t)); src=2*np.mod(np.cumsum(f*(1+.03*tr))/SR,1)-1
    return fade((bp(src,600,1100)+.8*bp(src,1700,2500))*(.35+.65*lp(tr,60))*np.sin(np.pi*t/d)**.3,.03,.1)
def kau(d=.09): t=T(d); return fade(bp(noise(d),500,2600)*np.exp(-t*38),.004,.02)
def ping(): t=T(.3); return fade((np.sin(2*np.pi*np.cumsum(720+500*np.exp(-t*18))/SR)+.4*np.sin(2*np.pi*1900*t))*np.exp(-t*14))
def riss(): t=T(.45); return fade(bp(noise(.45),700,5200)*np.exp(-t*14)*1.6+sweep(420,120,.45,.4)*np.exp(-t*9),.002,.1)
def wind(d): t=T(d); return fade(bp(noise(d),250,700)*(.6+.4*np.sin(2*np.pi*.45*t+1)),.3,.3)
def schluerf(d): t=T(d); return fade(bp(noise(d),900,3000)*(.5+.5*np.sin(2*np.pi*21*t))*np.linspace(.4,1,len(t))+.4*sweep(300,900,d,1.5)*np.linspace(.1,.5,len(t)),.05,.03)
def ruelps(d=.42): t=T(d); f=105+35*np.sin(np.pi*t/d); src=2*np.mod(np.cumsum(f*(1+.12*np.sin(2*np.pi*33*t)))/SR,1)-1; return fade(lp(src,900)*np.sin(np.pi*t/d)**.5,.02,.08)
def adler(d=.9): t=T(d); return fade(np.sin(2*np.pi*np.cumsum(2700-900*t/d+60*np.sin(2*np.pi*28*t))/SR)*np.sin(np.pi*t/d)**.7,.05,.2)
def stuecke(t0,t1,noten,klang,g,takt=.3):
    x0,x1=W(t0),W(t1); i=0
    while x0+i*takt<x1-.05:
        m=noten[i%len(noten)]
        if m: tonlib._add('mus',klang(m),x0+i*takt,g)
        i+=1

# Musik: Hetzjagd in Moll, sobald er abrutscht dichter; Triumph-Polka; Stille mit Wind; Alphorn am Schluss
angst=[69,72,76,72,69,72,77,72,68,71,76,71,68,71,74,71]; ab_=[45,0,45,52,45,0,45,53,40,0,40,52,40,0,44,52]
groove(0,a(4),angst,ab_,.95); stuecke(0,a(4),[57,64,57,64,57,65,57,65],pizz,.13,.15)
groove(a(4),a(11),[x+2 if x else 0 for x in angst],[x+2 for x in [45,45,52,45,45,45,53,45,40,40,52,40,40,40,44,52]],.95); stuecke(a(4),a(11),[59,66,59,66,59,67,59,67],pizz,.14,.15)
musik(streicher(71,S[11]-S[8]),a(8),.028); musik(streicher(77,S[11]-S[8]),a(8),.022)
stuecke(a(12,.15),a(13),[60,0,64,0,67,0,64,0],pizz,.3)
groove(a(13),a(14,.42),[72,76,79,76,84,79,76,79],[36,43,36,43,36,43,36,43],1.1); stuecke(a(13),a(14,.42),[36,43],tuba,.22)
stuecke(a(16),a(16,1.4),[60,0,64,67,0],jodelhorn,.10,.3)
stuecke(cap('WO IST EIGENTLICH')['t0'],cap('DAS SEIL?')['t1'],[48,0,47,0,45,0,44,0],pizz,.4)

# Geraeusche
effekt(whoosh(.25),0,.4); effekt(creak(.5),.1,.4); effekt(creak(.5),.8,.3)
effekt(wind(S[4]),0,.3); effekt(adler(),a(1,.1),.05)
effekt(creak(.4),a(2,.2),.3); effekt(creak(.4),a(2,1.0),.25)
lt=cap('EINE HAND LOS!')['t0']; effekt(whoosh(.2),lt,.5); effekt(pop(420),lt+.1,.5)
effekt(sturz(.3),a(4)-.02,.25); effekt(whoosh(.3,300,2000),a(4),.7); effekt(thud(75,.4,.6),a(4,.24),1.0); effekt(creak(.6),a(4,.26),.55); effekt(boing(170,.5),a(4,.24),.25)
for k in np.arange(.1,S[6]-S[5]-.1,.143*2): effekt(kau(),a(5,k),.4)
effekt(meckern(.35,350),a(6)-.32,.35)
effekt(whoosh(.2),a(6,.05),.3)
for k in np.arange(.1,(S[8]-S[7])*.55,.2): effekt(step(),a(7,k),.45)
for k in np.arange((S[8]-S[7])*.72,S[8]-S[7],.143): effekt(kau(),a(7,k),.5)
for k in np.arange(0,S[10]-S[8],.143): effekt(kau(),a(8,k),.55 if a(8,k)<S[9] else .25)
for i in range(5):
    if .12+i*.22<S[9]-S[8]: effekt(ping(),a(8,.12+i*.22),.35)
effekt(ping(),a(9,.5),.2); effekt(ping(),a(9,1.1),.2); effekt(creak(.5),a(10,.1),.4); effekt(ping(),a(10,.9),.3)
effekt(riss(),a(11)-.02,1.1); effekt(thud(110,.3,.8),a(11,.26),1.0); effekt(boing(230,.35),a(11,.27),.2)
effekt(pop(300),a(12,.2),.35); effekt(step(),a(12,.95),.5); effekt(step(),a(12,1.3),.5)
for k in range(1,9):
    q=k*np.pi/8.2
    if q<S[14]-S[13]+.4: effekt(thud(150,.12,.5),a(13,q),.35)
effekt(glitzer(.7),a(13,.05),.2)
effekt(whoosh(1.1,200,1400),a(14,.25),.7); effekt(wind(S[16]-S[14]-.3),a(14,.3),.8); effekt(wahwah(1.0),a(14,1.25),.55); effekt(adler(1.0),a(14,1.35),.07)
for i in range(3): effekt(step(),a(14,.75+i*.13),.35)
effekt(sturz(1.0),a(14,.95),.05)
for k in np.arange(.05,S[16]-S[15]-.1,.09): effekt(pop(260),a(15,k),.035)
effekt(pop(500),cap('WO IST EIGENTLICH')['t0']-.1,.3)
e=cap('DAS SEIL?')['t1']; effekt(schluerf(.6),e-.18,.4); effekt(pop(700),e+.42,.6); effekt(ruelps(),e+.56,.6); effekt(meckern(.3,340),e+1.0,.3)
effekt(wind(1.0),a(16),.2)

stimmen(); mischen()
