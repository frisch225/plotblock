import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../werkzeuge"))
from tonlib import *
import tonlib, numpy as np
init(__file__); tl=tonlib.st['tl']; S=tl['S']; a=lambda i,d=0: S[i]+d
cap=lambda x: next(c for c in tl['caps'] if c['text']==x)['t0']

def zupf(m,d=.3): t=T(d); f=hz(m); return fade(sum(np.sin(2*np.pi*f*k*t)/k*np.exp(-t*(10+5*k)) for k in range(1,7)),.002,.04)
def blech(m,d=.28): t=T(d); f=hz(m); return fade(lp(sum(np.sin(2*np.pi*f*k*t)/k for k in range(1,9)),2200)*np.exp(-t*5),.01,.05)
def streicher(m,d): t=T(d); f=hz(m); return fade(lp(sum(2*np.mod(f*q*t,1)-1 for q in (.997,1,1.004)),1800)*(.55+.45*np.sin(2*np.pi*13*t)),.05,.1)
def vibra(m,d=.9): t=T(d); f=hz(m); return fade(np.sin(2*np.pi*f*t)*(1+.3*np.sin(2*np.pi*5*t))*np.exp(-t*3)+.2*np.sin(2*np.pi*4*f*t)*np.exp(-t*12),.004,.1)
def duese(d,f0,f1): t=T(d); return fade(bp(noise(d),180,900)*.8+.10*sweep(f0,f1,d)+.06*sweep(f0*1.51,f1*1.51,d),.05,.08)
def wind(d): t=T(d); return fade(bp(noise(d),300,1100)*(.65+.35*np.sin(2*np.pi*.9*t+1)),.06,.08)
def brummen(d): t=T(d); return fade(lp(noise(d),260)*1.6+.12*np.sin(2*np.pi*92*t),.05,.08)
def klopf(): t=T(.09); return fade(sweep(420,210,.09)*np.exp(-t*48)+.5*bp(noise(.09),900,3000)*np.exp(-t*80),.001,.02)
def ding(f=880,d=.7): t=T(d); return fade((np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*2.01*f*t))*np.exp(-t*5),.003,.1)
def tut(d=.16): t=T(d); return fade(np.sign(np.sin(2*np.pi*880*t))*.5+np.sin(2*np.pi*1100*t)*.4,.01,.02)
def papier(d=.09): t=T(d); return fade(bp(noise(d),2500,8000)*np.sin(np.pi*t/d),.005,.02)
def gack(f0=430,d=.13,hoch=1.35):   # ein Gackerlaut: Tonhoehe schnellt hoch, zwei Formanten
    t=T(d); k=t/d; f=f0*(1+(hoch-1)*np.sin(np.pi*k)**.8); src=2*np.mod(np.cumsum(f)/SR,1)-1+.15*noise(d)
    return fade((bp(src,900,1500)+.7*bp(src,2200,3200)+.4*lp(src,800))*np.sin(np.pi*k)**.5,.008,.03)
def schluerf(d): t=T(d); return fade(bp(noise(d),900,3000)*(.5+.5*np.sin(2*np.pi*21*t))*np.linspace(.4,1,len(t)),.05,.03)
def stuecke(t0,t1,noten,klang,g,takt=.3):
    x0,x1=W(t0),W(t1); i=0
    while x0+i*takt<x1-.05:
        m=noten[i%len(noten)]
        if m: tonlib._add('mus',klang(m),x0+i*takt,g)
        i+=1

# Musik: Verfolgung in d-Moll; Abheben einen Ton hoeher; Stille nach "Ich bin der Pilot"; Sturzflug dicht; Bossa in der ersten Klasse; Tusch
jagd=[74,0,77,74,81,79,77,76,74,0,77,74,82,81,79,77]; jb=[38,38,45,38,38,38,45,38,34,34,41,34,33,33,40,33]
groove(0,a(4),jagd,jb,.95); stuecke(0,a(4),[62,69,62,69,65,69,62,69],zupf,.13,.15)
groove(a(4),a(8),[x+2 if x else 0 for x in jagd],[x+2 for x in jb],.95); stuecke(a(4),a(8),[64,71,64,71,67,71,64,71],zupf,.13,.15)
for i,m in enumerate((64,68,71,76)): musik(blech(m,.4),a(4,.62)+i*.07,.12)
for m in (62,68,71): musik(blech(m,.9),cap('DER PILOT!')+.02,.10)
musik(streicher(50,a(10)-a(9)-.1),a(9,.1),.05)
for m,q in ((69,0),(68,.3),(67,.6),(66,.9)): musik(blech(m-12,.3),a(10,.03+q),.14)
groove(a(11),a(16),[81,80,81,84,81,80,77,76],[38,39,38,39,41,40,39,38],1.0); stuecke(a(11),a(16),[62,63,62,65,62,63,62,68],zupf,.15,.15); musik(streicher(86,a(16)-a(11)),a(11),.022)
bossa=[72,0,76,79,0,76,71,0,74,77,0,74]; stuecke(a(16),a(18),bossa,vibra,.17,.2); stuecke(a(16),a(18),[48,0,0,48,55,0,43,0,0,43,50,0],bass,.30,.2)
for k in np.arange(0,a(18)-a(16)-.05,.2): musik(shaker(),a(16,k),.06)
for i,m in enumerate((67,72,76,79,84)): musik(blech(m,.22 if i<4 else .7),a(18,1.05)+i*.12,.13)

# Triebwerk, Wind, Kabinenbrummen
effekt(duese(a(4)-a(0)+.5,150,300),0,.34); effekt(duese(a(5)-a(4)-.4,300,620),a(4,.4),.5)
for i in (5,7,8,9): effekt(brummen(a(i+1)-a(i)),a(i),.45)
effekt(wind(a(7)-a(6)),a(6),.6); effekt(wind(a(16)-a(11)),a(11),.55); effekt(duese(a(16)-a(11),620,980),a(11),.30)
effekt(brummen(a(18)-a(16)),a(16),.3)
# Geraeusche
for i in (0,2):
    for k in np.arange(.05,a(i+1)-a(i)-.03,.15): effekt(step(),a(i,k),.6)
effekt(whoosh(.25),0,.5); effekt(pop(420),a(1,.12),.4)
g=a(3,.42); effekt(gack(430,.10),g+.62,.32); effekt(gack(470,.16,1.6),g+.75,.38)
effekt(whoosh(.22),a(4)-.26,.6); effekt(thud(95,.35,.9),a(4)-.05,1.0)
effekt(boing(200,.45),a(4,.1),.35); effekt(whoosh(.3),a(4,.15),.5); effekt(thud(110,.35,.7),a(4,.62),.95); effekt(whoosh(.9,200,1600),a(4,.8),.7)
for k in np.arange(.02,cap('BESETZT!')-a(5),.131): effekt(klopf(),a(5,k),.75)
effekt(whoosh(.16),cap('BESETZT!')-.04,.6); effekt(thud(150,.25,.9),cap('BESETZT!')+.14,.8)
effekt(whoosh(.18),a(7),.6); effekt(pop(500),a(7,.12),.35)
m=cap('DER PILOT!')-.1; effekt(whoosh(.2),m-.2,.5); effekt(thud(130,.22,.4),m,.7)
for k in (.32,.48): effekt(pop(700),a(9,k),.16)
effekt(gack(400,.12),cap('UND WER FLIEGT')+.55,.22)
for k in np.arange(.05,a(11)-a(10)-.1,.31): effekt(tut(),a(10,k),.22)
effekt(creak(.5),a(10,.1),.35); effekt(creak(.5),a(10,.7),.35)
for k in np.arange(.2,a(16)-a(11),.62): effekt(tut(.12),a(11,k),.045)
effekt(sturz(1.2),a(11),.12); effekt(thud(80,.4,.6),a(11),.7)
for k in np.arange(0,a(16)-a(13)-.1,.085): effekt(papier(),a(13,k),.35 if a(13,k)<a(14) else .15)
effekt(pop(600),a(14,.22),.45)
for k in np.arange(.02,.34,.12): effekt(step(),a(16,k),.6)
effekt(ding(1046),a(16,.02),.14); effekt(ding(784),a(16,.2),.12)
effekt(schluerf(.4),a(18)-.42,.45)
effekt(brummen(1.9),a(18),.3); effekt(gack(400,.1),a(18,.36),.4); effekt(gack(450,.24,1.7),a(18,.5),.75); effekt(creak(.3),a(18,.93),.35); effekt(whoosh(.9,300,2200),a(18,1.0),.8)
stimmen(); mischen()
