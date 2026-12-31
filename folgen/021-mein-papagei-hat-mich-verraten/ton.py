import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../werkzeuge"))
from tonlib import *
import tonlib, numpy as np
init(__file__); tl=tonlib.st['tl']; S=tl['S']; a=lambda i,d=0: S[i]+d
def cap(x,n=0,k='t0'): return [c for c in tl['caps'] if c['text']==x][n][k]
# Krimi-Jazz: gezupfter Bass, Besen, Vibrafon, gestopfte Trompete
def kbass(m,d=.5): t=T(d); f=hz(m)*(1+.02*np.exp(-t*40)); p=2*np.pi*np.cumsum(f)/SR; return fade((np.sin(p)+.5*np.sin(2*p)*np.exp(-t*6)+.25*np.sin(3*p)*np.exp(-t*10))*np.exp(-t*4.5)+.15*bp(noise(d),700,2500)*np.exp(-t*90),.003,.06)
def vib(m,d=1.1): t=T(d); f=hz(m); return fade((np.sin(2*np.pi*f*t)+.25*np.sin(8*np.pi*f*t)*np.exp(-t*14))*np.exp(-t*2.6)*(1+.25*np.sin(2*np.pi*5.5*t)),.003,.1)
def tromp(m,d=.4): t=T(d); f=hz(m)*(1-.03*np.exp(-t*25)+.008*np.sin(2*np.pi*5.6*t)*np.minimum(1,t/.25)); x=2*np.mod(np.cumsum(f)/SR,1)-1; return fade(bp(np.tanh(x*2),700,2600)*np.minimum(1,t/.03),.01,min(.08,d*.4))
def besen(d=.16): t=T(d); return fade(hp(noise(d),3500)*np.sin(np.pi*t/d)**.7,.01,.03)
def ride(): t=T(.35); return fade(hp(noise(.35),7000)*np.exp(-t*14)+.2*np.sin(2*np.pi*5200*t)*np.exp(-t*18),.002,.05)
def harfe(m,d=1.2): t=T(d); f=hz(m); return fade((np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t)*np.exp(-t*5))*np.exp(-t*3),.003,.1)
def orgel(m,d): t=T(d); f=hz(m); return fade(sum(np.sin(2*np.pi*f*k*t*(1+.0015*k))/k for k in (1,2,3,4,6)),min(.03,d*.2),min(.12,d*.4))
def donner(d=1.3): t=T(d); return fade(lp(noise(d),240)*np.exp(-t*2.4)*3+hp(noise(d),1500)*np.exp(-t*22)*.6,.002,.3)
def scher(): t=T(.09); return fade(bp(noise(.09),2500,8000)*np.exp(-t*45)+.5*np.sin(2*np.pi*3300*t)*np.exp(-t*50),.002,.01)
def kraechz(d=.3): t=T(d); f=900+300*np.sin(2*np.pi*3*t/d)+80*np.sign(np.sin(2*np.pi*43*t)); return fade(bp(2*np.mod(np.cumsum(f)/SR,1)-1+.4*noise(d),900,3800)*np.sin(np.pi*t/d),.01,.03)
def flatter(d=.6): t=T(d); return fade(bp(noise(d),300,2200)*(.5+.5*np.sin(2*np.pi*17*t))**2,.02,.05)
def schlag(): t=T(.35); return fade(sweep(190,60,.35,.4)*np.exp(-t*13)+.9*bp(noise(.35),200,1800)*np.exp(-t*38)+.12*np.sin(2*np.pi*2100*t)*np.exp(-t*20))
def ding(f=1320,d=.7): t=T(d); return fade((np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*2.01*f*t))*np.exp(-t*5),.003,.1)
def swing(t0,t1,bs,g=1.,q=.36):
    """Laufender Bass mit Besen, q = Viertel"""
    x,i=t0,0
    while x<t1-.08:
        musik(kbass(bs[i%len(bs)]),x,.34*g); musik(ride(),x,.05*g)
        if i%2: musik(besen(),x,.10*g); musik(snap(),x,.06*g)
        if x+q*.66<t1-.05: musik(ride(),x+q*.66,.035*g)
        x+=q; i+=1
def akk(ms,t,g=.06,kl=vib,d=1.1): [musik(kl(m,d),t,g) for m in ms]
def lick(t0,ns,g=.06,kl=tromp):
    for m,d in ns:
        if m: musik(kl(m,d*1.05),t0,g)
        t0+=d
D=[38,41,45,44,43,41,40,37]
# 0-3 Verhoer
swing(0,a(4)-.02,D); akk((62,65,69,72),.0,.05); akk((61,64,67,70),a(1),.05); lick(a(2),[(69,.18),(68,.18),(65,.36)],.045); akk((60,63,66,69),cap('GEKLAUT?'),.06); akk((74,77),a(3),.05)
# 4 Engel: Harfe
for i,m in enumerate((60,64,67,72,76,79,84,88,91)): musik(harfe(m),a(4,i*.07),.085)
for i,m in enumerate((72,76,79,84,88)): musik(harfe(m),a(4,.85+i*.09),.07)
akk((60,64,67,72),a(4),.02,orgel,a(5)-a(4))
# 5 Boesewicht: Orgel
akk((38,50,57,62,65),a(5),.045,orgel,.75); akk((37,49,56,61,64),a(5,.8),.045,orgel,a(6)-a(5)-.8); lick(a(5,.05),[(81,.09),(80,.09),(81,.5)],.03,orgel)
# 6-10 weiter im Verhoer
swing(a(6),a(8)-.02,D[2:]+D[:2],1.,.3); akk((62,65,69,74),a(6),.05); lick(a(7),[(74,.12),(77,.12),(74,.12),(77,.12),(80,.3)],.045,vib)
swing(a(8),a(11)-.05,D,.9,.36); akk((60,65,69),a(8),.045); akk((61,64,70),a(9),.045); lick(a(10,.05),[(65,.2),(64,.2),(62,.5)],.045)
# 11-13 Spannung bis zur Erkenntnis, Puls wird schneller
for k in np.arange(cap('MOMENT MAL.'),a(12)-.1,.36): musik(kbass(38),k,.24)
x=a(12); q=.34; i=0
while x<a(13)-.1: musik(kbass(38+i),x,.26); musik(vib(74+i,.5),x+q/2,.05); x+=q; q=max(.17,q*.86); i+=1
akk((50,56,62,68,74),a(13,.02),.055,tromp,.7); musik(kick(),a(13,.02),.8)
# 14 Wahrheit
for i in range(7):
    x=a(14,i*.137)
    if x<a(15)-.65: musik(vib(62+[0,3,6,9,6,3,0][i],.4),x,.06)
musik(tromp(56,.5),a(15)-.58,.07); musik(tromp(50,.5),a(15)-.58,.06)
# 15 Triumph kippt
for t0,ms,d in ((0,(65,69,72,77),.22),(.24,(65,69,72,77),.12),(.38,(67,71,74,79),.6)): akk(ms,a(15)+t0,.045,tromp,d)
swing(a(15),a(16)-.55,[41,45,48,50],1.,.26); lick(a(16)-.5,[(65,.14),(64,.14),(63,.3)],.05)
# 16 Tuerkises, 17-19 Finale
for k in (0,.36,.72,1.08): musik(kbass(38+int(k*4)),a(16,k),.28)
akk((61,64,67,70),a(16),.045); e=S[-1]
swing(a(17,.25),e,D,1.1,.27); akk((62,66,69,74),a(17,.25),.05); lick(a(18),[(77,.13),(80,.13),(77,.13),(80,.13),(83,.13),(80,.13),(83,.4)],.05,vib); akk((62,65,69,74),a(19),.05); lick(a(19,.3),[(69,.13),(72,.13),(74,.4)],.045)

# Geraeusche
for t0 in (.12,cap('HAT MICH VERRATEN!')): effekt(schlag(),t0,1.3); effekt(ding(2600,.25),t0+.02,.05)
for x in np.arange(.3,a(4),1.21): effekt(creak(.4),x,.05)
effekt(whoosh(.2),a(1),.5); effekt(whoosh(.3),cap('DEN HALBEN BART')-.14,.8); effekt(thud(55,.5,.4),cap('DEN HALBEN BART')+.04,.8)
effekt(pop(420),a(3),.6); effekt(glitzer(1.2),a(4,.05),.28); effekt(glitzer(.8),a(4,.8),.18)
effekt(donner(),a(5,.03),1.4); effekt(donner(.8),a(6)-.5,.8)
for k in np.arange(a(5,.35),a(6)-.05,np.pi/6): effekt(scher(),k,.8)
effekt(thud(70,.3),a(6),.7); effekt(flatter(.45),a(7),.55); effekt(kraechz(.18),a(7)-.05,.07)
for k in np.arange(a(8,.05),a(9)-.1,.14): effekt(pinsel(.1),k,.16)
effekt(kraechz(.2),cap('KUBI IST DUMM!')-.12,.09); effekt(flatter(.4),cap('KUBI IST DUMM!'),.5); effekt(boing(200,.35),a(10)-.15,.16)
effekt(flatter(.65),a(11),1.0); effekt(kraechz(.35),a(11,.05),.09); effekt(whoosh(.5,800,4000),a(11,.05),.4); effekt(pop(300),a(11,.75),.35)
effekt(whoosh(a(13)-a(12)-.1,200,1200),a(12),.35); effekt(pop(260),a(13,.4),.8)
for k in np.arange(a(14,.05),a(15)-.66,np.pi/14): effekt(scher(),k,.9)
effekt(grille(),a(14,.02),.05); effekt(pop(600),a(15)-.62,.7); effekt(kraechz(.14),a(15)-.45,.08)
effekt(thud(80,.35,.8),a(15,.02),1.1); effekt(whoosh(.35),cap('ICH HATTE RECHT!')+.3,.6); effekt(glitzer(.9),a(16)-.5,.4); effekt(ding(2093,.6),a(16)-.48,.14)
effekt(ding(1568,.5),cap('DAS TÜRKISE DA?'),.12); effekt(boing(150,.5),a(17)-.35,.14)
effekt(whoosh(.25),a(17,.2),.8); effekt(thud(60,.4),a(17,.3),.8)
effekt(flatter(a(19)-a(18)),a(18),.8); effekt(kraechz(.2),a(18)-.08,.09)
for t0 in (a(19,.1),cap('ER LÜGT!',1)+.02): effekt(schlag(),t0,1.3)
stimmen(); mischen()
