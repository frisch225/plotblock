import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../werkzeuge"))
from tonlib import *
import tonlib, numpy as np
init(__file__); tl=tonlib.st['tl']; S=tl['S']; a=lambda i,d=0: S[i]+d
def cap(x,k='t0'): return [c for c in tl['caps'] if c['text']==x][0][k]
# Klaenge: Naturfilm-Orchester
def zupf(m,d=.35): t=T(d); f=hz(m); return fade(sum(np.sin(2*np.pi*f*k*t)/k*np.exp(-t*(8+5*k)) for k in range(1,7)),.002,.04)
def streich(m,d): t=T(d); v=1+.004*np.sin(2*np.pi*5.2*t); x=sum(2*np.mod(np.cumsum(hz(m)*q*v)/SR,1)-1 for q in (.997,1,1.004)); return fade(lp(x,1500)*np.minimum(1,t/(.25*min(d,1.6))),.03,min(.35,d*.4))
def floete(m,d): t=T(d); f=hz(m)*(1+.006*np.sin(2*np.pi*5.5*t)*np.minimum(1,t/.25)); p=2*np.pi*np.cumsum(f)/SR; return fade((np.sin(p)+.22*np.sin(2*p)+.08*np.sin(3*p)+.03*bp(noise(d),2000,6000))*np.minimum(1,t/.05),.02,.08)
def horn(m,d=.4): t=T(d); f=hz(m); return fade(lp(sum(np.sin(2*np.pi*f*k*t)/k for k in range(1,8)),1800)*np.minimum(1,t/.03)*np.exp(-t*1.4),.005,.08)
def pauke(m=36,d=.7): t=T(d); return fade(sweep(hz(m)*1.15,hz(m),d,.3)*np.exp(-t*5)+.3*lp(noise(d),300)*np.exp(-t*25))
def ding(f=880,d=.9): t=T(d); return fade((np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*2.01*f*t))*np.exp(-t*4),.003,.1)
def raschel(d=.12): t=T(d); return fade(hp(noise(d),2500)*(.4+.6*(np.sin(2*np.pi*31*t+rng.random()*6)>0))*np.sin(np.pi*t/d),.005,.02)
def vogel(f=3200): t=T(.32); return fade(np.sin(2*np.pi*np.cumsum(f+500*np.sin(2*np.pi*9*t)-900*t)/SR)*np.sin(np.pi*t/.32)*(np.sin(2*np.pi*9*t)>-.5),.01,.03)
def fauch(d=.5): t=T(d); return fade(bp(noise(d),2200,7500)*np.minimum(1,t/.04)*np.exp(-t*4),.01,.08)
def quietsch(d=.5): t=T(d); f=520+260*np.sin(2*np.pi*7*t)+300*t/d; return fade(lp(2*np.mod(np.cumsum(f)/SR,1)-1,2600)*np.sin(np.pi*t/d),.02,.05)
def surr(d): t=T(d); return fade(.5*bp(noise(d),900,2600)*(.6+.4*np.sin(2*np.pi*24*t)),.02,.05)
def folge(t0,t1,noten,klang,g,takt):
    x,e,i=t0,t1,0
    while x<e-.04:
        m=noten[i%len(noten)]
        if m: [musik(klang(q),x,g) for q in (m if isinstance(m,tuple) else (m,))]
        x+=takt; i+=1
def flaeche(t0,t1,ms,g=.03): [musik(streich(m,W(t1)-W(t0)+.15),t0,g) for m in ms]
def mel(t0,ns,g=.07,kl=floete):
    for m,d in ns:
        if m: musik(kl(m,d*1.05),t0,g)
        t0+=d
A=.26
# 0-2: froehliches Naturfilm-Thema in F, eilig
flaeche(0,a(2),(53,60,65,69)); folge(0,a(2),[41,(60,65),48,(60,65),41,(60,69),48,(62,65)],zupf,.13,A/1.0)
mel(.26,[(72,A),(77,A),(81,A*1.5),(79,A*.5),(77,A),(74,A),(77,A*2),(72,A),(74,A),(76,A),(77,A*3),(79,A),(81,A)],.065)
# 2-4: stecken
folge(a(2,.05),a(3),[0,53,0,52,0,51],zupf,.2,.2); folge(a(3),a(4),[48,49,50,51,52,53],zupf,.17,.13); flaeche(a(4),a(5),(48,54,60,66),.035)
musik(horn(65,.5),a(5,.44),.1); [musik(horn(m,.7),a(5,.44),.07) for m in (60,69,72)]
# 6-7: Gefahr. Tiefe Streicher, langsam schneller
x=a(6); q=.42
while x<a(8)-.1: musik(streich(40,.2),x,.1); musik(streich(41,.2),x+q/2,.09); x+=q; q=max(.24,q*.9)
flaeche(a(6),a(8),(64,65),.012)
flaeche(a(8),a(9),(40,46,52,58),.045); musik(pauke(33),a(8),.8); [musik(pauke(33,.4),a(8,.5+i*.22),.4) for i in range(5)]
# 9: muehsam, Fahrstuhlmusik-Hauch beim Aufzug
z=cap('DER AUFZUG'); folge(a(9),z-.1,[41,0,43,0,45,0,46,0],zupf,.22,.17); [musik(zupf(m,.5),z+.1+i*.13,.1) for i,m in enumerate((69,72,76,79))]; folge(z+.7,a(10),[(65,69),0,(65,70),0],zupf,.11,.2); folge(z+.05,a(10),[41,0,0,48,0,0],zupf,.14,.2)
# 10-11: Abschied der Orange
flaeche(a(10),a(11),(50,57,62,65),.035); mel(a(10,.05),[(77,.42),(76,.2),(74,.42),(69,.42),(70,.42),(69,.6)],.075); folge(a(11),a(12),[74,72,70,69,67,65,64,62],zupf,.17,.11)
# 12: Triumph
for t0,ms,d in ((0,(53,60,65,69),.3),(.3,(53,60,65,69),.15),(.45,(55,62,67,71),.3),(.75,(57,65,69,72),.9)): [musik(horn(m,d+.1),a(12,.02)+t0,.075) for m in ms]
[musik(pauke(41),a(12,.02)+x,.6) for x in (0,.45,.75)]; folge(cap('EINMAL GEGANGEN!'),a(13)-.05,[41,41,48,41],lambda m:pauke(m,.25),.35,.13)
# 13-16: Schluessel
folge(a(13),a(13,1.9),[65,0,67,0,69,0,70,0],zupf,.16,.13); flaeche(a(16),a(17),(50,53,57),.035); mel(a(16,.1),[(69,.4),(68,.4),(65,.8)],.05)
# 17-18: Abfahrt, Galopp
musik(pauke(36),a(17),.9); [musik(horn(m,.45),a(17,.02),.08) for m in (53,57,60,65)]
folge(a(18),a(19)-.05,[(41,65),60,(48,65),(41,69),60,(48,72)],zupf,.2,.11); mel(a(18,.05),[(77,.11),(77,.11),(79,.22),(81,.11),(81,.11),(82,.22),(84,.22),(81,.22),(82,.22),(79,.22),(81,.22),(84,.44)],.055)
# 19-20: Ausklang mit Thema
flaeche(a(20),a(21),(53,60,65,69)); folge(a(20),a(21)-.7,[41,0,(60,65),0,48,0,(60,65),0],zupf,.12,A/2); e=a(21)
mel(a(20,.1),[(72,A),(77,A),(81,A*1.5),(79,A*.5),(77,A*2)],.05); [musik(zupf(m,.6),e-.5,.12) for m in (53,65,69,72)]

# Geraeusche
for i in range(9): x=.1+i*.31+.1*rng.random(); (effekt(vogel(2800+900*rng.random()),x,.035) if x<a(1)+.4 else 0)
for x in (a(20,.3),a(20,1.1),a(20,2.2)): effekt(vogel(3000+600*rng.random()),x,.035)
for k in np.arange(.05,a(2)-.1,np.pi/13.5): effekt(step(),k,.55); effekt(raschel(),k+.05,.3)
effekt(thud(80,.4,.8),a(2),1.2); effekt(creak(.4),a(2,.1),.35); effekt(raschel(.3),a(2,.02),.5); effekt(quietsch(.4),a(2,.55),.05)
for k in np.arange(0,a(4)-a(3)-.1,.15): effekt(raschel(.1),a(3,k),.35)
effekt(creak(.5),a(3,.1),.4); effekt(creak(a(5)-a(4)),a(4),.28); effekt(quietsch(a(5)-a(4)),a(4),.035)
effekt(pop(330),a(5),1.4); effekt(whoosh(.4),a(5),1.0); effekt(thud(60,.5,1),a(5,.42),1.4); effekt(raschel(.5),a(5,.42),.7); effekt(boing(150,.5),a(5,.5),.2)
effekt(grille(),a(6),.02); effekt(ding(1320,.4),a(6,.05),.06)
effekt(fauch(),a(8,.02),.5); effekt(whoosh(.25),a(8),.9); effekt(raschel(1.1),a(8,.1),.4)
for k in np.arange(.05,a(10)-a(9)-.1,np.pi/7.5): effekt(thud(95,.2,.6),a(9,k),.6); effekt(raschel(),a(9,k+.06),.25)
effekt(ding(1046,.9),z-.2,.22); effekt(surr(.5),z-.12,.2)
effekt(surr(.4),a(10,.1),.08); x=a(10,.55); 
while x<a(11)-.05: effekt(thud(210,.12,.3),x,.6); effekt(pop(300),x,.2); x+=.27
x=a(11,.19)
while x<a(12)-.05: effekt(thud(210,.12,.3),x,.35); effekt(pop(300),x,.12); x+=.24
effekt(thud(80,.35,.8),a(12),1.0); effekt(raschel(.3),a(12),.6)
for k in np.arange(cap('EINMAL GEGANGEN!'),a(13)-.05,np.pi/30): effekt(thud(120,.1,.4),k,.35)
for k in np.arange(.15,a(14)-a(13),.17): effekt(raschel(.11),a(13,k),.4)
for k in (.45,.85,1.25,1.65): effekt(pop(480),a(13,k),.22)
effekt(whoosh(.3),a(14),.4); [effekt(grille(),cap('DER LIEGT IM AUTO.')-.3+k,.05) for k in (0,.16)]
effekt(glitzer(.8),a(15,.03),.3); effekt(ding(2093,.6),a(15,.05),.12)
effekt(sturz(.9),a(16,.1),.04); effekt(whoosh(.25),a(17),.8); effekt(raschel(.4),a(17,.1),.7)
d=a(19)-a(18); effekt(whoosh(.4),a(18,.1),.8); effekt(sweep(700,1250,d-.4)*np.minimum(1,T(d-.4)*3)*.5,a(18,.35),.07)
for k in np.arange(.25*d,.72*d,.065): effekt(thud(140,.09,.7),a(18,k),.5)
effekt(surr(d*.4),a(18,.62*d),.6); effekt(boing(260,.4),a(18,.72*d),.25)
effekt(thud(60,.5,1),a(19),1.5); effekt(raschel(.5),a(19),.7); effekt(creak(.4),a(19,.1),.4)
n=cap('NICHT KLUG.')-.1
for k,g in ((.32,1.),(.85,.6),(1.3,.4)): effekt(thud(200,.14,.4),n+k,g); effekt(pop(320),n+k,.3*g)
stimmen(); mischen()
