import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../werkzeuge"))
from tonlib import *
import tonlib, numpy as np
init(__file__); tl=tonlib.st['tl']; S=tl['S']; a=lambda i,d=0: S[i]+d
def cap(x,k='t0'): return [c for c in tl['caps'] if c['text']==x][-1][k]
# Klaenge
def zupf(m,d=.35): t=T(d); f=hz(m); return fade(sum(np.sin(2*np.pi*f*k*t)/k*np.exp(-t*(8+5*k)) for k in range(1,7)),.002,.04)
def streich(m,d): t=T(d); v=1+.004*np.sin(2*np.pi*5.2*t); x=sum(2*np.mod(np.cumsum(hz(m)*q*v)/SR,1)-1 for q in (.997,1,1.004)); return fade(lp(x,1700)*np.minimum(1,t/min(.4,.25*d)),.02,min(.3,d*.4))
def stak(m,d=.13): t=T(d); return fade(lp(sum(2*np.mod(np.cumsum(hz(m)*q*np.ones(len(t)))/SR,1)-1 for q in (.997,1.003)),2400)*np.exp(-t*14),.003,.03)
def horn(m,d=.4): t=T(d); f=hz(m); return fade(lp(sum(np.sin(2*np.pi*f*k*t)/k for k in range(1,9)),2300)*np.minimum(1,t/.02)*np.exp(-t*1.6),.004,.08)
def pfeif(m,d): t=T(d); f=hz(m)*(1+.01*np.sin(2*np.pi*6*t)); return fade((np.sin(2*np.pi*np.cumsum(f)/SR)+.05*bp(noise(d),1500,5000))*np.minimum(1,t/.04),.02,.06)
def pauke(m=36,d=.7): t=T(d); return fade(sweep(hz(m)*1.15,hz(m),d,.3)*np.exp(-t*5)+.3*lp(noise(d),300)*np.exp(-t*25))
def vogel(f=3200): t=T(.32); return fade(np.sin(2*np.pi*np.cumsum(f+500*np.sin(2*np.pi*9*t)-900*t)/SR)*np.sin(np.pi*t/.32)*(np.sin(2*np.pi*9*t)>-.5),.01,.03)
def raschel(d=.3): t=T(d); return fade(hp(noise(d),2500)*(.4+.6*(np.sin(2*np.pi*31*t)>0))*np.sin(np.pi*t/d),.005,.02)
def muh(d=1.0,f0=150): t=T(d); f=f0*(1+.18*np.sin(np.pi*np.minimum(1,t/d*1.2)))*(1+.012*np.sin(2*np.pi*6*t)); s=2*np.mod(np.cumsum(f)/SR,1)-1; k=t/d; x=(1-k)*bp(s,180,420)+np.minimum(1,k*2)*bp(s,350,900)+.25*bp(s,1000,1600); return fade(x*np.sin(np.pi*np.minimum(1,t/d*1.05))**.5,.04,.12)
def wind(d,lo=250,hi=1100):
    t=T(d); n=noise(d); g=.55+.3*np.sin(2*np.pi*.7*t+rng.random()*6)+.15*np.sin(2*np.pi*1.9*t); p=bp(n,560,700)*(.5+.5*np.sin(2*np.pi*.45*t+1))*1.6
    return fade(bp(n,lo,hi)*g+p,.03,.08)
def regen(d): return fade(hp(noise(d),4500),.03,.08)
def donner(d=1.6): t=T(d); return fade(lp(noise(d),170)*np.exp(-t*2.4)*4*(.6+.4*np.sin(2*np.pi*7*t)**2)+lp(noise(d),900)*np.exp(-t*18),.004,.3)
def knarz(d): return creak(d)
def reissen(d=.6): t=T(d); return fade(bp(noise(d),700,5200)*((rng.random(len(t))>.0)*(.35+.65*(np.sin(2*np.pi*(26+30*t/d)*t)>.2)))*np.sin(np.pi*t/d)**.5,.005,.05)
def folge(t0,t1,noten,klang,g,takt):
    x,i=t0,0
    while x<t1-.05:
        m=noten[i%len(noten)]
        if m: [musik(klang(q),x,g) for q in (m if isinstance(m,tuple) else (m,))]
        x+=takt; i+=1
def flaeche(t0,t1,ms,g=.03): [musik(streich(m,t1-t0+.12),t0,g) for m in ms]
# ---- Nachrichtenmusik ----
N=.15
def news(t0,t1,g=1.):
    folge(t0,t1,[62,62,69,62,65,62,69,72, 60,60,67,60,64,60,67,72],stak,.10*g,N); folge(t0,t1,[38,0,0,38,0,0,38,0, 36,0,0,36,0,0,36,0],lambda m:bass(m,.28),.34*g,N); folge(t0,t1,[1,0,0,0],lambda m:kick(),.4*g,N); folge(t0,t1,[0,0,1,0],lambda m:shaker(),.07*g,N)
[musik(horn(m,.5),0,.08) for m in (62,69,74)]; [musik(horn(m,.9),.3,.07) for m in (65,69,77)]; news(0,a(1))
def buero(t0,t1): folge(t0,t1,[57,0,64,0,60,0,64,0],lambda m:zupf(m,.3),.10,N); folge(t0,t1,[45,0,0,0,40,0,0,0],lambda m:bass(m,.3),.2,N)
buero(a(1),a(2)); news(a(2),a(3)); buero(a(3),a(4)); news(a(4),a(5),1.05); [musik(horn(m,.7),a(4),.07) for m in (60,67,72)]; buero(a(5),a(6))
w0=cap('DAS IST NUR'); w0=[c for c in tl['caps'] if c['text']=='DAS IST NUR'][0]['t0']; e0=cap('EIN BISSCHEN WIND!','t1')
news(a(6),w0); x=w0; q=.15; m=50
while x<a(7)-.03: musik(stak(m,.12),x,.13); musik(stak(m+12,.12),x,.08); x+=q; q=max(.075,q*.94); m+=1
d7=a(8)-a(7); [musik(streich(m,d7),a(7),.05) for m in (50,56,62,68)]; musik(pauke(33),a(7),.9)
# Auge des Sturms: alles still, Zupfen und Pfeifen
z=a(8,.62); folge(z,a(9)-.05,[60,67,72,67,64,72,76,72, 65,72,77,72,67,74,79,74],lambda m:zupf(m,.4),.12,.17); folge(z,a(9)-.05,[48,0,0,0,52,0,0,0,53,0,0,0,55,0,0,0],lambda m:bass(m,.4),.22,.17)
tt=z+.05
for m,d in ((79,.34),(84,.34),(83,.17),(81,.17),(79,.34),(76,.51),(77,.34),(79,.51),(84,.6)):
    if tt+d<a(9): musik(pfeif(m,d),tt,.045)
    tt+=d
buero(a(9),a(10)); e6=cap('WELCHES AUGE?','t1'); folge(a(10),e6+.1,[60,67,72,67,64,72],lambda m:zupf(m,.4),.10,.17)
zz=e6-.05; [musik(streich(m,a(11)-zz),zz,.055) for m in (38,45,50,53,57)]; [musik(horn(m,.8),zz+.12,.09) for m in (38,50,57,62)]; [musik(horn(m,1.0),zz+.72,.09) for m in (37,49,56,61)]; [musik(pauke(31),zz+k,.8) for k in (.12,.42,.72,1.02)]
e7=cap('WIE LANGE!','t1'); x=a(11,.05); q=.3
while x<e7: musik(streich(38,.16),x,.09); musik(streich(39,.16),x+q/2,.08); x+=q; q=max(.16,q*.93)
folge(a(12,1.35),a(13)-.02,[57,0,64,0],lambda m:zupf(m,.3),.10,N)
z=a(13,.05); folge(z,a(14)-.02,[60,67,72,67,64,72,76,72],lambda m:zupf(m,.4),.13,.17); [musik(pfeif(m,.3),z+.7+k*.17,.04) for k,m in enumerate((79,81,84))]
e=a(15); news(a(14,.55),e-.62,1.05); [musik(horn(m,.45),a(14,.55),.07) for m in (62,69,74)]; [musik(horn(m,.6),e-.55,.09) for m in (50,62,69,74,77)]; musik(pauke(38),e-.55,.9)

# ---- Wetter ----
def wetter(t0,t1,g): effekt(wind(t1-t0+.05),t0,g); effekt(regen(t1-t0+.05),t0,g*.09)
for i,g in ((0,.40),(1,.09),(2,.42),(3,.09),(4,.44),(5,.09)): wetter(a(i),a(i+1),g)
wetter(a(6),a(7),.5); effekt(wind(d7,300,1500),a(7),.75); effekt(wind(e7-a(11)+.4,250,1000)*np.linspace(.03,1,int(SR*(e7-a(11)+.4)))**1.5,a(11),.6); wetter(a(14,.1),e,.5)
for x,g in ((.02,.55),(a(2,.75),.3),(a(4,.6),.45),(a(6,1.0),.4),(a(14,.3),.6)): effekt(donner(),x,g)
# ---- Geraeusche ----
effekt(whoosh(.5),1.2,.7); effekt(raschel(.4),1.35,.25); effekt(whoosh(.6,300,1800),2.7,.8); effekt(raschel(.6),2.7,.4)
effekt(lp(muh(.7,170),1500),a(1,1.25),.12); effekt(muh(1.05),a(2,.02),.8); effekt(whoosh(.7,250,1600),a(2,.05),.9); effekt(pinsel(.2),a(3,.05),.12)
effekt(whoosh(1.0,120,900),a(4),1.3); effekt(knarz(.7),a(4,.1),.4); effekt(grollen(1.0),a(4,.05),.25)
effekt(whoosh(.3),w0+.1,.8); effekt(pop(420),w0+.15,.4); effekt(knarz(max(.5,e0-w0)),w0,.4); effekt(thud(70,.4,.8),e0-.1,1.2); effekt(whoosh(.5),e0,1.2); effekt(raschel(.3),w0+.4,.3)
effekt(whoosh(.5,300,2500),a(7,.1),.8); effekt(whoosh(.5,300,2500),a(7,.6),.9); effekt(muh(.8,190),a(7,.35),.28)
effekt(thud(110,.3,.6),a(8,.16),1.0); effekt(sturz(.3)*.5,a(8,.05),.1); effekt(thud(65,.4,.9),a(8,.36),1.3); effekt(boing(170,.5),a(8,.4),.25); effekt(pop(620),cap('HA!')+.04,.5)
for i in range(8): effekt(vogel(2800+900*rng.random()),a(8,.55+i*.36+.1*rng.random()),.05)
effekt(pinsel(.2),a(9,.1),.12); [effekt(vogel(3000),a(10,.1+k),.04) for k in (0,.45)]
effekt(wind(a(11)-zz,120,600)*np.linspace(.1,1,int(SR*(a(11)-zz))),zz,.9); effekt(muh(.6,200),zz+.75,.1)
effekt(whoosh(.55,250,2500),e7-.12,1.5); effekt(raschel(.4),e7-.1,.5); effekt(boing(260,.4),e7-.05,.15)
effekt(sturz(.3),a(12,0),.08); effekt(thud(55,.6,1.2),a(12,.3),1.8); effekt(reissen(.35),a(12,.18),.6); effekt(knarz(.4),a(12,.4),.3); [effekt(thud(200+90*rng.random(),.12,.5),a(12,.55+i*.06),.5) for i in range(6)]
effekt(thud(50,.5,1),a(12,1.02),1.5); effekt(muh(.6,150),a(12,1.08),.3); effekt(boing(120,.4),a(12,1.05),.2); effekt(pop(700),a(13,.95),.4); effekt(glitzer(.7),a(13,.97),.12)
effekt(reissen(.6),a(14,.0),1.0); effekt(knarz(.5),a(14),.5); effekt(whoosh(.7,200,2200),a(14,.1),1.5); effekt(muh(.6,180),a(14,.3),.35); effekt(whoosh(.5),a(14,.4),.9)
effekt(whoosh(.3),e-.75,.5); effekt(boing(320,.45),e-.45,.5); effekt(thud(150,.2,.4),e-.45,1.1)
stimmen(); mischen()
