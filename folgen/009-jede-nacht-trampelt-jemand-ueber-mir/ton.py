import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../werkzeuge"))
from tonlib import *
import tonlib, numpy as np
init(__file__); tl=tonlib.st['tl']; S=tl['S']; a=lambda i,d=0: S[i]+d
cap=lambda x: next(c for c in tl['caps'] if c['text']==x)
e47,e48,eeben,e1=cap('47!')['t1']-.16,cap('48!')['t1']-.16,cap('EBEN.')['t1']-.1,cap('EIN ELEFANT.')['t1']+.02

def celesta(m,d=.9): t=T(d); f=hz(m); return fade((np.sin(2*np.pi*f*t)+.3*np.sin(2*np.pi*4*f*t)*np.exp(-t*14))*np.exp(-t*5))
def pizz(m,d=.35): t=T(d); f=hz(m); return fade((np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t)*np.exp(-t*8)+.25*np.sin(6*np.pi*f*t)*np.exp(-t*14))*np.exp(-t*11))
def tuba(m,d=.42): t=T(d); f=hz(m); s=2*np.mod(np.cumsum(np.full(len(t),f))/SR,1)-1; return fade(lp(s,520)*np.exp(-t*2.5)*.9,.02,.08)
def fagott(m,d=.26): t=T(d); f=hz(m)*(1+.004*np.sin(2*np.pi*6*t)); s=np.sign(np.sin(2*np.pi*np.cumsum(f)/SR)); return fade(bp(s,180,1400)*.5*np.exp(-t*3),.012,.05)
def rumms(k=1.): d=.55; t=T(d); return fade(sweep(120,42,d,.35)*np.exp(-t*8)*1.2+lp(noise(d),420)*np.exp(-t*16)*2.2+bp(noise(d),700,2200)*np.exp(-t*32)*.5,.001,.08)*k
def riesel(d=.5): t=T(d); return hp(noise(d),3500)*np.exp(-t*7)*.35*(rng.random(len(t))>.6)
def klirr(): t=T(.4); return fade(sum(np.sin(2*np.pi*f*t)*np.exp(-t*12) for f in (2300,3170,4210))*.3)
def feder(): t=T(.3); return fade(np.sin(2*np.pi*np.cumsum(300+160*np.sin(2*np.pi*19*t))/SR)*np.exp(-t*10))
def klopf(): t=T(.14); return fade(sweep(260,140,.14)*np.exp(-t*30)+.6*bp(noise(.14),500,1600)*np.exp(-t*45),.001,.02)
def maeh(f0=330,d=.6):
    t=T(d); f=f0*(1-.12*t/d); src=2*np.mod(np.cumsum(f)/SR,1)-1+.15*noise(d); src=src*(.62+.38*np.sin(2*np.pi*11*t))
    x=bp(src,650,1000)+.8*bp(src,1500,2100)+.3*bp(src,2500,3200); return fade(x/np.abs(x).max()*np.sin(np.pi*np.clip(t/d,0,1))**.45,.02,.08)
def troete(d=.9):
    t=T(d); f=330+260*np.sin(np.pi*np.clip(t/d*1.15,0,1))+22*np.sin(2*np.pi*27*t); s=2*np.mod(np.cumsum(f)/SR,1)-1+.25*noise(d); x=np.tanh(2.4*bp(s,500,3000)); return fade(x/np.abs(x).max()*(1-.5*t/d),.04,.18)
def krach(d=1.0): t=T(d); return fade(lp(noise(d),1500)*np.exp(-t*4.5)*1.6+bp(noise(d),900,4500)*np.exp(-t*7)*.7+sweep(90,32,d,.4)*np.exp(-t*4),.002,.15)
def grille2(): return grille()
def stuecke(t0,t1,noten,klang,g,takt=.3):
    x0,x1=W(t0),W(t1); i=0
    while x0+i*takt<x1-.05:
        m=noten[i%len(noten)]
        if m: tonlib._add('mus',klang(m),x0+i*takt,g)
        i+=1

# Musik: schleichendes Nachtmotiv, das jedes Mal vom Rumms gestoert wird; auf dem Dach ein Schaf-Marsch, am Ende Schlaflied und Tuba
schl=[69,0,72,0,76,75,72,0,68,0,71,0,74,73,71,0]; schb=[45,0,0,52,45,0,52,0,44,0,0,52,44,0,40,0]
groove(a(0,.05),a(1),[69,72,76,75,72,69,68,71],schb,.9)
stuecke(a(1),a(2),[57,0,58,0,59,0,60,0],pizz,.32)
groove(a(2),a(3,-.35),[76,76,75,75,76,76,79,78],[45,57,45,57,44,56,43,55],.7)
groove(a(3,.15),a(4),[81,80,79,78,77,76,75,74],[45,57,44,56,43,55,42,54],.7)
stuecke(a(4),a(5),schl,pizz,.24); stuecke(a(4),a(5),schb,tuba,.2)
stuecke(a(5),eeben-.1,schl[8:]+schl[:8],pizz,.24); stuecke(a(5),eeben-.1,schb,tuba,.2)
stuecke(a(6),a(7),[64,67,70,73,76,79],pizz,.26,.18)
marsch=[72,0,76,72,79,0,76,0,74,0,77,74,81,79,77,0]; mb=[36,0,43,0,36,0,43,0,38,0,45,0,43,0,47,0]
groove(a(7),a(8),marsch,mb,1.0); stuecke(a(8),a(9),marsch,fagott,.13); stuecke(a(8),a(9),mb,tuba,.24)
stuecke(a(9),a(10,-.1),marsch,pizz,.2); stuecke(a(9),a(10,-.1),mb,tuba,.2)
groove(a(10,.05),a(11),[84,79,76,79,81,77,74,77],mb,.9)
wiege=[76,0,79,76,0,79,76,79,84,83,81,81,79,0,0,0]
stuecke(a(12),e1-.12,wiege,celesta,.15,.33)
stuecke(e1+.55,a(14),[28,0,31,0,34,0],tuba,.26,.25)
stuecke(a(15,.1),a(16,-.95),[60,0,59,0,58,0,57,0],tuba,.26); stuecke(a(15,.1),a(16,-.95),[0,72,0,71,0,70,0,69],pizz,.2)

# Geraeusche
for k,b in enumerate((0,.7,1.4,2.1)):
    g=(.8,.42,.42,.8)[k]; effekt(rumms(),b,g); effekt(riesel(),b+.05,.6*g); effekt(klirr(),b+.03,.25); effekt(feder(),b+.14,.14)
for b in (e47,e48): effekt(rumms(1.1),b,1.0); effekt(riesel(),b+.05,.6); effekt(feder(),b+.12,.12)
n=0
while a(2)+.1+n*.4189<a(3)-.42: effekt(klopf(),a(2)+.1+n*.4189,.4); n+=1
effekt(rumms(1.3),a(3)-.3,1.1); effekt(riesel(.3),a(3)-.25,.6)
effekt(krach(.3),a(3,.04),.35); effekt(thud(110,.3,.8),a(3,.14),.9); effekt(creak(.4),a(3,.2),.2)
for k in range(4): effekt(step(),a(3,.12+k*.11),.5)
for k in range(2): effekt(klopf(),a(4,.1+k*.4189),.7)
effekt(rumms(1.2),eeben,1.1); effekt(riesel(),eeben+.05,.7)
effekt(creak(.35),a(6,0),.4); effekt(thud(120,.25,.6),a(6,.27),.6); effekt(pop(420),a(6,.05),.25); effekt(pop(520),a(6,.13),.25); effekt(maeh(300,.4),a(6,.5),.16); effekt(boing(330,.45),a(6,.52),.14)
# Schafspruenge: Absprung und Landung passend zu u=(t*.52+i/6)%1
for sh in (7,8,9,10):
    g=1. if sh==7 else .32
    for i in range(6):
        for m in range(0,22):
            for u,kl in ((.33,'ab'),(.70,'an')):
                tt=(m+u-i/6)/.52
                if a(sh)<=tt<a(sh+1)-.05: effekt(boing(210+25*i,.35) if kl=='ab' else rumms(),tt,(.16 if kl=='ab' else .5)*g)
effekt(maeh(360,.5),a(7,.15),.2); effekt(maeh(280,.55),a(8)-.55,.18); effekt(maeh(420,.35),a(9,.1),.08)
effekt(pop(600),a(10,.05),.3); effekt(whoosh(.22),a(10,.02),.3)
for k in (.1,.5,.9): effekt(grille(),a(11,k),.06)
effekt(maeh(250,.35),a(11,.42),.12)
for k in np.arange(.1,S[13]-S[12]-.2,.45): effekt(grille(),a(12,k),.03)
for k in (.2,1.5): effekt(lp(noise(.8)*np.sin(np.pi*T(.8)/.8)**2,500),a(12,k),.35)
effekt(rumms(1.6),e1,1.3); effekt(krach(.6),e1+.01,.5); effekt(riesel(.6),e1+.06,.9); effekt(klirr(),e1+.03,.4)
effekt(creak(.5),a(14,0),.6); effekt(krach(.9),a(14,.5),1.0); effekt(troete(.9),a(14,.55),.34); effekt(rumms(1.4),a(14,.8),1.2); effekt(krach(1.1),a(14,1.0),1.1); effekt(rumms(1.8),a(14,1.32),1.5); effekt(klirr(),a(14,1.35),.4)
for k in range(5): effekt(klopf(),a(14,1.5+k*.12),.35*(1-k/6)); 
effekt(riesel(.7),a(15,0),.5); effekt(klirr(),a(15,.15),.12)
effekt(sturz(.95),a(16)-.95,.26); effekt(sweep(60,110,.7)*np.linspace(0,1,int(.7*SR)),a(16)-.7,.3)

stimmen(); mischen()
