import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../werkzeuge"))
from tonlib import *
import tonlib, numpy as np
init(__file__); tl=tonlib.st['tl']; S=tl['S']; a=lambda i,d=0: S[i]+d; ENDE=S[-1]
def cap(x,n=0,k='t0'): return [c for c in tl['caps'] if c['text']==x][n][k]
# Kirmesorgel im Walzertakt, viel zu schnell. Oben auf dem Huegel geht ihr die Luft aus.
def orgel(m,d=.2,v=1.): t=T(d); f=hz(m)*(1+.004*np.sin(2*np.pi*6.5*t)); ph=2*np.pi*np.cumsum(f*np.ones_like(t))/SR; return fade((np.sin(ph)+.5*np.sin(2*ph)+.28*np.sin(3*ph)+.2*np.sin(4*ph)+.1*np.sin(6*ph)+.02*noise(d)[:len(t)])*v,.008,.03)
def tuba(m,d=.24): t=T(d); f=hz(m); return fade(lp(np.tanh(1.6*np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t)),700)*np.exp(-t*4),.008,.05)
def becken(d=.5): t=T(d); return fade(hp(noise(d),4500)*np.exp(-t*8),.002,.1)
def klirr(f=2600,d=.28): t=T(d); return fade((np.sin(2*np.pi*f*t)+.6*np.sin(2*np.pi*f*1.53*t)+.4*np.sin(2*np.pi*f*2.27*t))*np.exp(-t*16),.001,.03)
def rollen(d): t=T(d); return fade((lp(noise(d),140)*5+.5*bp(noise(d),200,500))*(.65+.35*np.sin(2*np.pi*3.1*t)),.05,.08)
def krach(d=1.): t=T(d); x=lp(noise(d),900)*3*np.exp(-t*5)+bp(noise(d),800,5000)*np.exp(-t*9); return fade(x+sweep(120,38,d,.3)*np.exp(-t*6)*1.5,.001,.2)
def holz(): t=T(.12); f=300+rng.random()*500; return fade((np.sin(2*np.pi*f*t)+.5*bp(noise(.12),600,3000))*np.exp(-t*38),.001,.02)
def sirene(d): t=T(d); f=np.where(np.mod(t,.8)<.4,585,440); return fade(lp(np.sign(np.sin(2*np.pi*np.cumsum(f)/SR)),1600),.05,.1)
def menge(d): t=T(d); x=sum(bp(2*np.mod(np.cumsum(f*(1+.12*np.sin(2*np.pi*r*t+f)))/SR,1)-1,700,2200) for f,r in ((420,2.1),(510,1.7),(610,2.6),(350,1.3),(700,2.9))); return fade(x/5*(.5+.5*np.sin(np.pi*t/d)),.05,.15)
def windg(d): t=T(d); x=noise(d); return fade(bp(x,250,700)*(.6+.4*np.sin(2*np.pi*.6*t)),.15,.2)
MEL=[76,0,79, 84,0,79, 76,79,76, 74,0,0, 74,0,77, 83,0,77, 74,77,74, 72,0,0, 76,0,79, 84,0,88, 86,84,81, 81,0,0, 79,81,79, 77,74,71, 72,0,76, 72,0,0]
BAS=[48,43,48,43,43,50,43,48,48,48,41,41,43,43,48,48]; AK={48:(60,64,67),43:(59,62,67),50:(59,62,67),41:(60,65,69)}
def walzer(t0,t1,q=.135,tr=0,g=1.,mel=True,i=0):
    x=t0
    while x<t1-.04:
        b=BAS[(i//6)%16]; m=MEL[(i//2)%48]
        if i%6==0: musik(tuba(b+tr-12+12*(b<43)),x,.30*g); musik(kick(),x,.3*g)
        if i%6 in (2,4): [musik(orgel(n+tr,.1),x,.032*g) for n in AK[b]]; musik(snap(),x,.09*g)
        if mel and i%2==0 and m: musik(orgel(m+tr,q*1.9),x,.062*g); musik(orgel(m+12+tr,q*1.5),x,.02*g)
        x+=q; i+=1
    return i
n=walzer(0,a(3)); n=walzer(a(3),a(5)-.02,.13,1,1.,True,n); n=walzer(a(5),a(6)-.01,.11,2,1.05,True,n)
walzer(a(7,.1),a(8),.2,-5,.55,False); n=walzer(a(8),a(10)-.02,.125,3,1.,True,n)
# Huegel: Orgel wird langsamer und tiefer
x,i,Q=a(10),0,.13
while x<a(11)-.45:
    k=(x-a(10))/(a(11)-a(10)); m=MEL[i%48]
    if m: musik(orgel(m-7*k*k,Q*1.9),x,.07)
    if i%3==0: musik(tuba(48-7*k*k),x,.3)
    x+=Q; Q*=1.15; i+=1
# oben: nur Wind, dann ein Triumph, dann Stille
t1=cap('ICH BIN UNSCHULDIG!'); walzer(a(14),a(15)-.05,.12,5,.95)
for m in (60,61): musik(orgel(m,.8),a(15,.95),.02)
for k,m in ((.0,55),(.35,54)): musik(orgel(m,.3),a(16,.1+k),.06)
for k,m in enumerate((72,71,69,67,64,60)): musik(marimba(m-12,.6),a(18,.15+k*.42),.11)
[musik(orgel(m,.35),ENDE-.38,.05) for m in (48,60,64,67,72)]

# Geraeusche
effekt(rollen(a(6)),0,.42); effekt(rollen(a(10)-a(7)),a(7),.4); effekt(rollen(a(11)-a(10)-.3)*np.linspace(1,.2,int(SR*(a(11)-a(10)-.3))),a(10),.5)
c1=cap('UND ICH BIN NICHT SCHULD!')-.12
effekt(krach(.5),0,.25); effekt(creak(.6),.2,.18); effekt(menge(1.6),c1,.35); effekt(krach(.9),c1+.35,.5); effekt(whoosh(.5),c1,.6)
effekt(pop(700),a(2,.05),.3); effekt(klirr(3100),a(2,.1),.10)
effekt(creak(.4),a(3,.05),.35); effekt(klirr(2100),a(3,.4),.25); effekt(sturz(.6),a(3,.45),.14); effekt(thud(65,.5),a(3,1.25),.9); effekt(krach(.5),a(3,1.25),.35)
effekt(boing(190,.4),a(4,.2),.18); effekt(menge(a(6)-a(5)),a(5),.12); effekt(whoosh(.6,200,1500),a(6)-.5,.7)
effekt(krach(1.3),a(6),1.5); effekt(thud(50,.8,.8),a(6),1.2); effekt(becken(.9),a(6),.25)
for k in range(16): effekt(holz(),a(6,.1+k*.06+rng.random()*.05),.3*(1-k/22))
effekt(klirr(3400),a(7,.15),.10); effekt(boing(260,.35),a(7,.1),.14); effekt(pop(520),a(7,.5),.2)
effekt(sirene(a(11)-a(8)-.9)*np.linspace(1,.15,int(SR*(a(11)-a(8)-.9))),a(8),.075)
effekt(creak(.9),a(10,1.0),.35); effekt(creak(.6),a(11)-.4,.3); effekt(windg(a(17)-a(10,1.5)),a(10,1.5),.5)
effekt(creak(.4),a(11,.9),.14); effekt(klirr(2800),a(11,1.1),.12)
effekt(creak(.35),a(12,1.5),.3); effekt(creak(.25),a(13)-.05,.5); effekt(holz(),a(13,.2),.6); effekt(holz(),a(13,.27),.6); effekt(thud(85,.45),a(13,.32),1.1); effekt(boing(170,.5),a(13,.34),.3); effekt(pop(600),a(13,.55),.25)
for k in range(5): effekt(step(),a(14,.1+k*.35),.3)
effekt(whoosh(.2),a(15),.3)
k0=cap('VIELLEICHT'); effekt(whoosh(.35,400,1800),k0-.5,.4)
for k in range(9): effekt(klirr(2200+rng.random()*1800,.2),k0-.42+k*.05,.09)
effekt(klirr(3000,.5),k0+.95,.2)
for k in range(9): effekt(klirr(2000+rng.random()*2000),a(17,.02+k*.055),.2+k*.01)
effekt(creak(.5),a(17,.15),.5); effekt(krach(1.4),a(17,.55),1.1); effekt(menge(.9),a(17,1.1),.0); effekt(sturz(.55),a(17,1.17),.16); effekt(thud(50,.8,.9),a(17,1.85),1.4); effekt(krach(1.),a(17,1.85),.9)
for k in range(20): effekt(holz() if k%2 else klirr(1500+rng.random()*2000,.2),a(17,.8+k*.075+rng.random()*.05),.32*(1-k/30))
effekt(windg(ENDE-a(18)),a(18),.3); effekt(klirr(2500,.4),a(18,.3),.1)
effekt(whoosh(.25),ENDE-.72,.5); effekt(thud(75,.45),ENDE-.43,1.3); effekt(krach(.4),ENDE-.43,.4); effekt(klirr(3300,.25),ENDE-.3,.15)
stimmen()
v=tonlib.st['vo']; i0,i1=int(W(a(8,.05))*SR),int(W(a(9)-.01)*SR); x=v[i0:i1].copy(); y=np.tanh(bp(x,500,2700)*9)*.15; v[i0:i1]=y; tonlib._add('vo',lp(y,1800),W(a(8,.05))+.17,.25)   # Megafon
abstand(11); mischen()
