import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../werkzeuge"))
from tonlib import *
import tonlib, numpy as np
init(__file__); tl=tonlib.st['tl']; S=tl['S']; a=lambda i,d=0: S[i]+d
cap=lambda x: next(c for c in tl['caps'] if c['text']==x)

def zupf(m,d=.5): # gedaempfte Westerngitarre
    t=T(d); f=hz(m); return fade(sum(np.sin(2*np.pi*f*k*t)/k*np.exp(-t*(5+3*k)) for k in range(1,7)),.002,.05)
def pfeifen(m,d=.55): t=T(d); f=hz(m)*(1+.008*np.sin(2*np.pi*6*t)*np.clip(t*4,0,1)); return fade((np.sin(2*np.pi*np.cumsum(f)/SR)+.04*bp(noise(d),1500,4000))*np.exp(-t*1.2),.05,.12)
def celesta(m,d=1.0): t=T(d); f=hz(m); return fade((np.sin(2*np.pi*f*t)+.3*np.sin(2*np.pi*4*f*t)*np.exp(-t*14))*np.exp(-t*4))
def tuba(m,d=.42): t=T(d); f=hz(m); s=2*np.mod(np.cumsum(np.full(len(t),f))/SR,1)-1; return fade(lp(s,520)*np.exp(-t*2.5)*.9,.02,.08)
def krach(d=.8): t=T(d); return fade(lp(noise(d),1500)*np.exp(-t*5)*1.6+bp(noise(d),900,4500)*np.exp(-t*9)*.6+sweep(90,32,d,.4)*np.exp(-t*5),.002,.15)
def federn(): t=T(.4); return fade(np.sin(2*np.pi*np.cumsum(260+150*np.sin(2*np.pi*17*t))/SR)*np.exp(-t*9))
def hupe(d=.22): t=T(d); return fade(np.tanh(3*lp((2*np.mod(392*t,1)-1)+(2*np.mod(494*t,1)-1),2600))*.5,.008,.03)
def motor(d,f0=62,f1=62): t=T(d); f=f0+(f1-f0)*t/d; ph=np.cumsum(f)/SR; return fade(lp(2*np.mod(ph,1)-1+.4*(2*np.mod(ph*1.5,1)-1)+.2*noise(d),340)*(.8+.2*np.sin(2*np.pi*13*t)),.05,.12)
def piep(): t=T(.24); return fade(np.sin(2*np.pi*1180*t),.01,.02)
def klirr(d=.35): t=T(d); return fade(sum(np.sin(2*np.pi*f*t)*np.exp(-t*13) for f in (1830,2470,3390,4310))*.25)
def brutzeln(d): return hp(noise(d),4200)*(rng.random(int(SR*d))>.75)*.5
def wind(d): t=T(d); return fade(bp(noise(d),250,700)*(.6+.4*np.sin(2*np.pi*.4*t+1)),.3,.3)
def gurr(): t=T(.42); return fade(np.sin(2*np.pi*np.cumsum(430+60*np.sin(2*np.pi*24*t))/SR)*np.sin(np.pi*t/.42),.03,.08)
def flattern(): t=T(.36); return bp(noise(.36),500,2600)*(np.sin(2*np.pi*22*t)>0)*np.linspace(1,.6,len(t))
def quietsch(d=.3): t=T(d); return fade(np.sin(2*np.pi*np.cumsum(900+500*t/d+60*np.sin(2*np.pi*31*t))/SR)*np.sin(np.pi*t/d))
def stuecke(t0,t1,noten,klang,g,takt=.3):
    x0,x1=W(t0),W(t1); i=0
    while x0+i*takt<x1-.05:
        m=noten[i%len(noten)]
        if m: tonlib._add('mus',klang(m),x0+i*takt,g)
        i+=1

# Musik: Duell am Parkplatz (Westernritt), Lagerleben, einsamer Winter, Abschlepp-Polka
ritt=[69,0,69,72,74,72,69,67,65,0,65,69,72,69,67,64]; rb=[45,57,45,57,45,57,43,55,41,53,41,53,43,55,40,52]
groove(0,a(3),ritt,rb,1.0); stuecke(0,a(3),[57,64,69,64],zupf,.13,.15)
stuecke(a(3,.45),a(4),[52,0,0,57,0,0,60,0,0,57],tuba,.26); stuecke(a(3,.45),a(4),[0,64,69,0,64,69,0,64,69,0],zupf,.17)
groove(a(4),a(7),[72,0,76,74,72,69,0,67,65,0,69,67,65,64,0,62],[45,0,52,0,45,0,52,0,41,0,48,0,43,0,50,0],.8); stuecke(a(4),a(7),[76,0,0,0,74,0,72,0,69,0,0,0,71,0,0,0],pfeifen,.05)
stuecke(a(8,.1),a(11),[81,0,76,0,72,0,76,0,80,0,76,0,71,0,76,0],celesta,.13); stuecke(a(8,.1),a(11),[45,0,0,0,0,0,0,0,40,0,0,0,0,0,0,0],tuba,.17)
polka=[72,76,79,76,84,79,76,79,74,77,81,77,83,79,77,74]; pb=[36,43,36,43,36,43,36,43,38,45,38,45,43,38,43,47]
groove(a(12,.22),a(14),polka,pb,1.0); stuecke(a(12,.22),a(14),pb,tuba,.2)
stuecke(a(14,.36),a(15),[72,79,84],celesta,.2,.12)

# Geraeusche
for k in (.0,.7,1.4): effekt(quietsch(.28),k+.1,.07); effekt(creak(.4),k+.12,.35)
effekt(whoosh(.25),0,.4); effekt(thud(120,.2,.6),1.05,.5)
for k in np.arange(.15,S[2]-S[1]-.7,.6): effekt(creak(.4),a(1,k),.25)
ab=a(2)-.42; effekt(pop(420),ab,.7); effekt(boing(260,.4),ab,.3); effekt(sturz(.4),ab+.02,.18); effekt(thud(80,.35,.8),a(2)-.05,.8)
effekt(krach(.35),a(2,.15),.55); effekt(klirr(),a(2,.15),.3); effekt(federn(),a(2,.4),.2)
effekt(sturz(.3),a(3)-.08,.2); effekt(krach(.9),a(3,.2),1.15); effekt(thud(55,.5,.8),a(3,.2),1.2); effekt(federn(),a(3,.25),.35); effekt(klirr(),a(3,.36),.3); effekt(boing(200,.4),a(3,.22),.2); effekt(creak(.4),a(3,1.05),.25)
effekt(whoosh(.3),a(4)-.1,.5); effekt(glitzer(.6),a(4),.08)
effekt(brutzeln(S[7]-S[4]-.1),a(4,.05),.10)
i=0
while (i+1)*np.pi/4<S[5]-S[4]: effekt(klirr(.12),a(4,(i+1)*np.pi/4),.14); i+=1
effekt(pop(600),cap('MÖCHTEST DU EIN EI?')['t0']-.1,.35); effekt(grollen(.45)*1.0,cap('JA, BITTE.')['t0']-.42,.3); effekt(glitzer(.7),cap('JA, BITTE.')['t0'],.14)
for k in (.02,.30): effekt(hupe(.2),a(7,k),.55)
effekt(motor(S[8]-S[7]-.4),a(7),.18); effekt(whoosh(.2),cap('HIER IST BESETZT!')['t0']-.1,.4); effekt(whoosh(.2),cap('BESETZT!')['t0']-.1,.4); effekt(motor(.5,70,120),a(8)-.42,.35)
effekt(wind(S[14]-S[8]),a(8),.45)
for k in np.arange(.2,S[12]-S[8],.9): effekt(bp(noise(.12),2500,5000)*(np.sin(2*np.pi*46*T(.12))>0),a(8,k),.05)
effekt(grille(),a(11,.12),.10); effekt(grille(),a(11,.42),.10)
effekt(pop(300),a(11,.62),.12)
effekt(thud(140,.3,.9),a(12,.2),1.0); effekt(klirr(.5),a(12,.2),.6); effekt(krach(.4),a(12,.22),.5); effekt(motor(S[13]-S[12]-.25,60,85),a(12,.25),.3)
for k in np.arange(.3,S[13]-S[12]-.2,.5): effekt(piep(),a(12,k),.07)
effekt(motor(S[14]-S[13],80,95),a(13),.34)
for k in np.arange(.1,S[14]-S[13]-.2,.5): effekt(piep(),a(13,k),.06)
for k in (.0,.75,1.5): effekt(creak(.4),a(13,k),.22) if a(13,k)<a(14)-.4 else None
effekt(flattern(),a(14),.5); effekt(thud(200,.15,.3),a(14,.34),.4)
effekt(gurr(),cap('BESETZT!')['t0']-0 if False else S[-1]-.45,.16)

stimmen(); mischen()
