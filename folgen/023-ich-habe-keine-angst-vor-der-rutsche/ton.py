import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../werkzeuge"))
from tonlib import *
import tonlib, numpy as np
init(__file__); tl=tonlib.st['tl']; S=tl['S']; a=lambda i,d=0: S[i]+d; ENDE=S[-1]
def cap(x,n=0,k='t0'): return [c for c in tl['caps'] if c['text']==x][n][k]
# Katastrophenfilm: Streicher, Pauken, Blech. Freibad: Ukulele, Marimba, Pfeifen.
def streich(m,d=.16): t=T(d); f=hz(m); x=sum(2*np.mod(f*q*t,1)-1 for q in (1,1.006,.995))/3; return fade(lp(x,2600)*np.exp(-t*5),.006,.04)
def flaeche(m,d): t=T(d); f=hz(m); x=sum(2*np.mod(f*q*t+q,1)-1 for q in (1,1.005,.994))/3; return fade(lp(x,1300)*(1+.2*np.sin(2*np.pi*5*t)),min(.15,d*.3),min(.25,d*.4))
def blech(m,d=.7): t=T(d); f=hz(m)*(1-.02*np.exp(-t*25)); x=2*np.mod(np.cumsum(f*np.ones_like(t))/SR,1)-1; return fade(lp(np.tanh(x*2.2),1700)*np.minimum(1,t/.04)*np.exp(-t*1.6),.01,.1)
def pauke(f=62,d=.7): t=T(d); return fade(sweep(f*1.5,f,d,.3)*np.exp(-t*6)+.25*lp(noise(d),350)*np.exp(-t*18)*3)
def uke(m,d=.35): t=T(d); f=hz(m); return fade(sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(6+4*k))/k for k in (1,2,3,4,5)),.002,.05)
def pfeif(m,d=.28): t=T(d); f=hz(m)*(1+.01*np.sin(2*np.pi*6*t)); return fade(np.sin(2*np.pi*np.cumsum(f)/SR)+.04*noise(d),.03,.06)
def windg(d): t=T(d); x=noise(d); return fade((bp(x,250,700)*(.6+.4*np.sin(2*np.pi*.7*t))+.5*bp(x,900,1500)*(.5+.5*np.sin(2*np.pi*.43*t+1))**2),.05,.06)
def adlerruf(d=.55): t=T(d); f=2300-900*(t/d)+120*np.sin(2*np.pi*28*t); return fade(bp(np.sin(2*np.pi*np.cumsum(f)/SR)+.3*noise(d),1200,4200)*np.sin(np.pi*(t/d)**.6),.01,.1)
def flatter(d=.5): t=T(d); return fade(bp(noise(d),200,1600)*(.5+.5*np.sin(2*np.pi*9*t))**2,.02,.05)
def quak(d=.17,f=520): t=T(d); return fade(bp(np.sign(np.sin(2*np.pi*np.cumsum(f*(1+.25*np.sin(np.pi*t/d)))/SR)),700,2600)*np.sin(np.pi*t/d),.005,.03)
def quietsch(d=.22,f=900): t=T(d); return fade(bp(2*np.mod(np.cumsum(f*(1+.35*t/d)+60*np.sin(2*np.pi*35*t))/SR,1)-1,900,4200)*np.sin(np.pi*t/d),.01,.03)
def platsch(d=.8): t=T(d); return fade(bp(noise(d),300,4500)*np.exp(-t*7)+.8*sweep(260,70,d,.3)*np.exp(-t*12),.002,.2)
def plaetscher(d): t=T(d); return fade(bp(noise(d),500,1600)*(.35+.3*np.sin(2*np.pi*.9*t)+.25*np.sin(2*np.pi*2.3*t)),.05,.08)
def vogel(): t=T(.16); return fade(np.sin(2*np.pi*np.cumsum(3100+700*np.sin(2*np.pi*14*t))/SR)*np.sin(np.pi*t/.16))
def flug(d): t=T(d); return fade((lp(noise(d),300)*2+.25*np.sin(2*np.pi*190*t))*np.sin(np.pi*t/d)**2,.05,.05)
def sirr(d=.9): t=T(d); return fade(sum(np.sin(2*np.pi*f*t) for f in (2093,2637,3136))*np.exp(-t*4)/3,.002,.1)
def epos(t0,t1,akk,q=.15,g=1.):
    x,i=t0,0
    while x<t1-.05:
        m=akk[int((x-t0)/1.2)%len(akk)]; musik(streich(m[i%len(m)]+12),x,.13*g*(1.5 if i%4==0 else 1)); musik(streich(m[0]-12,.2),x,.12*g)
        if i%8 in (0,3,6): musik(pauke(),x,.4*g)
        x+=q; i+=1
def sonnig(t0,t1,g=1.,mel=True,q=.2):
    A=[(60,64,67,72),(65,69,72,77),(67,71,74,79),(60,64,67,72)]; L=[79,0,76,79,84,0,81,0,81,0,79,77,76,0,0,0]; x,i=t0,0
    while x<t1-.05:
        m=A[(i//8)%4]
        if i%8 in (0,3,4,6): [musik(uke(n),x+j*.012,.055*g) for j,n in enumerate(m)]
        if i%4==0: musik(bass(m[0]-12),x,.28*g)
        if i%4==2: musik(snap(),x,.1*g)
        musik(shaker(),x,.04*g)
        if mel and L[i%16]: musik(pfeif(L[i%16],.19),x,.05*g)
        x+=q; i+=1
D=[(50,57,62,65),(46,53,58,62),(53,60,65,69),(48,55,60,64)]
# 0-8 Einbildung
epos(0,a(4)-.02,D); [musik(blech(m,1.1),0,.12) for m in (38,50,57,62)]; [musik(blech(m,1.0),a(1),.11) for m in (34,46,58,62)]; [musik(blech(m,.9),a(3),.10) for m in (41,53,60,65)]
musik(flaeche(74,a(2)),0,.03); musik(uke(67),a(4,.1),.09); musik(uke(64),a(4,.45),.09)   # Kind: kurz ganz klein
epos(a(5),a(7)-.02,[D[0],D[1]],.12,1.1); [musik(blech(m,.9),a(5),.13) for m in (38,50,56,62)]; [musik(blech(m,1.2),a(6,.6),.13) for m in (37,49,55,61)]
for k in np.arange(a(7),a(8)-.1,.5): musik(pauke(50),k,.4)
musik(flaeche(62,a(8)-a(7)),a(7),.05); musik(flaeche(63,a(8)-a(7)),a(7),.04)
epos(a(8),a(9)-.02,[D[1],D[3]],.15,1.); [musik(blech(m,1.9),a(8),.13) for m in (34,46,53,58,65)]
musik(flaeche(86,a(10)-a(9)),a(9),.05)
# 10-14 Freibad
sonnig(a(11),a(15)-.06,1.)
# 15 Hoellenfahrt, 16 in echt
epos(a(15),a(16)-.01,[D[0]],.1,1.35); [musik(blech(m,1.1),a(15),.15) for m in (38,50,57,62,69)]
# 17-18 Triumph, 19 Stille, 20 Epos zurueck, 21 klein, 22 Schluss
sonnig(a(17),a(18,.95),1.,True,.17)
musik(flaeche(74,a(20)-a(19,.4)),a(19,.4),.05); musik(flaeche(75,a(20)-a(19,.7)),a(19,.7),.045)
[musik(blech(m,1.0),a(20),.14) for m in (38,50,57,62,66)]; epos(a(20),a(21)-.02,[(50,57,62,66)],.1,1.2)
for k,m in ((.05,62),(1.0,61),(1.5,62)): musik(uke(m,.6),a(21,k),.1)
sonnig(a(22,-.02),ENDE-.35,1.1,False,.15); [musik(blech(m,.8),a(22),.1) for m in (50,57,62,66,74)]; [musik(uke(m,.5),ENDE-.3,.1) for m in (60,64,67,72,84)]

# Geraeusche
effekt(windg(a(4)),0,.55); effekt(windg(a(10)-a(5)),a(5),.55); effekt(windg(a(16)-a(15)),a(15),1.1)
for k in np.arange(.1,a(2),.37): effekt(quietsch(.1,700),k,.07)
effekt(thud(60,.5),0,.9); effekt(whoosh(.5,300,2000),a(1,-.1),.8); effekt(flug(2.0),a(3),.5)
for k in (.02,.27): effekt(step(),a(2,k),.35)
effekt(pop(700),a(4),.35)
effekt(adlerruf(),a(5,.05),.32); effekt(flatter(.7),a(5),1.2); effekt(thud(85,.35,1.),a(6),1.1); effekt(whoosh(.35),a(6,.05),.9); effekt(flatter(.6),a(6,.1),1.); effekt(sturz(.5),a(6,.2),.16); effekt(thud(110,.25,.8),a(6,.6),.9); effekt(creak(.5),a(6,.72),.2)
effekt(creak(.6),a(7,.3),.14); effekt(whoosh(.9,200,1500),a(8),.8); effekt(flug(1.9),a(8,.2),.7)
# Schnitt in die Wirklichkeit
effekt(pop(300),a(10),.5)
effekt(plaetscher(a(15)-a(10)),a(10),.10); effekt(plaetscher(a(20)-a(16)),a(16),.10); effekt(plaetscher(ENDE-a(20)),a(20),.08)
effekt(quak(),a(10,.72),.5); effekt(quak(.15,560),a(10,.95),.45); effekt(vogel(),a(10,1.2),.07); effekt(vogel(),a(12,.4),.05)
for k in (.1,.35): effekt(pop(260),a(11)+1.0+k*.8,.3)
effekt(boing(210,.3),a(13),.12); effekt(creak(.4),a(14,.1),.1)
for k in np.arange(a(16,.05),a(17)-.45,.27): effekt(quietsch(.2,800+rng.random()*250),k,.42)
effekt(whoosh(.25),a(17)-.42,.6); effekt(platsch(.7),a(17)-.15,.9)
for k in np.arange(0,1.0,.35): effekt(platsch(.3),a(17,.3+k),.22)
effekt(quietsch(.14,1100),a(18,1.0),.25); effekt(whoosh(.45,600,5000),a(18,1.08),1.0); effekt(sturz(.5),a(18,1.15),.13)
effekt(adlerruf(.7)*np.linspace(.4,1,int(SR*.7)),a(19,.5),.07); effekt(windg(a(20)-a(19,.35)),a(19,.35),.3); effekt(grollen(.8),a(20)-.75,.35)
effekt(whoosh(.4,500,5000),a(20)-.05,1.1); effekt(platsch(.9),a(20,.32),1.2); effekt(thud(60,.4),a(20,.32),.8); effekt(sirr(),a(20,.4),.14)
effekt(sirr(.6),a(21,.1),.05); effekt(quietsch(.12,1500),a(21,.55),.10); effekt(adlerruf(.35),cap('DA IST EIN ADLER.',0,'t1'),.16); effekt(flatter(.5),cap('DA IST EIN ADLER.'),.35)
effekt(flatter(1.3),a(22),.7); effekt(pop(420),a(22,.62),.7); effekt(whoosh(.5),a(22,.65),.6); effekt(quak(),ENDE-.28,.35)
# Schrei auf der Rutsche: gross in Kubis Kopf, derselbe in echt
schrei(a(15,.02),1.2); schrei(a(16,.0),.95); schrei(a(16,.86),.72)
stimmen()
v=tonlib.st['vo']
# Megafon fuer o1
i0,i1=int(W(cap('RUTSCHEN ODER'))*SR),int((W(cap('RUNTERKOMMEN!',0,'t1')))*SR); x=v[i0:i1].copy(); y=np.tanh(bp(x,500,2600)*9)*.16; v[i0:i1]=y
for d_,g in ((.19,.35),(.38,.18)): tonlib._add('vo',lp(y,1800),W(cap('RUTSCHEN ODER'))+d_,g)
abstand(13); mischen()
