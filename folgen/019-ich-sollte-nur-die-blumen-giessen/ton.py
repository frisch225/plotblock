import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../werkzeuge"))
from tonlib import *
import tonlib, numpy as np
# Musik: Insel-Ukulele (138 bpm), klingt mit steigendem Wasser immer dumpfer, als waere man untergetaucht. Beim Alten nebenan nur Uhr und Bass.
init(__file__); st=tonlib.st; tl=st['tl']; S=tl['S']; _,K2,K3,K4,K5,K6,O1,K7,O2,K8,O3,K9,O4,END=S
def cap(x,k='t0'): return [c for c in tl['caps'] if c['text']==x][0][k]
T1=cap('DER WASSERHAHN')+.12; J1=K4-.36; PL=K4+.5; F=K5-.95; Q=END-1.35; NETT=cap('SEHR NETT.')
def uke(m,d=.4): t=T(d); f=hz(m); return fade(sum(np.sin(2*np.pi*f*k*t+.3*k)/k**1.3*np.exp(-t*(7+3.5*k)) for k in range(1,8)),.002,.04)
def pfeif(m,d): t=T(d); f=hz(m)*(1+.007*np.sin(2*np.pi*5.6*t)*np.minimum(1,t/.2)); return fade((np.sin(2*np.pi*np.cumsum(f)/SR)+.03*bp(noise(d),1800,5000))*np.minimum(1,t/.04),.015,.07)
def blub(f=300,d=.13): t=T(d); return fade(sweep(f,f*2.3,d,1.6)*np.sin(np.pi*t/d)**.7,.004,.02)
def rausch(d,lo=700,hi=4200): t=T(d); return fade(bp(noise(d),lo,hi)*(.75+.25*np.sin(2*np.pi*7*t+2*np.sin(2*np.pi*3*t))),.05,.1)
def platsch(d=.5): t=T(d); return fade(bp(noise(d),500,5200)*np.exp(-t*8)+.8*sweep(260,90,d,.4)*np.exp(-t*14),.003,.06)
def quietsch(d): t=T(d); f=700+220*np.sin(2*np.pi*8*t); return fade(lp(2*np.mod(np.cumsum(f)/SR,1)-1,3200)*np.sin(np.pi*t/d),.02,.04)
def klingel(d=.5): t=T(d); return fade((np.sin(2*np.pi*880*t)+np.sin(2*np.pi*1108*t))*(np.sin(2*np.pi*22*t)>0)*.6,.01,.04)
def tick(f=1900): t=T(.04); return fade(np.sin(2*np.pi*f*t)*np.exp(-t*110)+.4*bp(noise(.04),2500,6000)*np.exp(-t*140),.001,.005)
A=60/138/2
AK=[(60,64,67,72),(60,64,67,72),(65,69,72,77),(60,64,67,72),(62,65,69,74),(67,71,74,77),(60,64,67,72),(67,71,74,77)]; BS=[48,43,41,48,50,43,48,43]
ME=[(76,1),(79,1),(0,1),(79,1),(81,1),(79,1),(76,2),(72,1),(74,1),(76,1),(74,1),(72,3),(0,1),(77,1),(81,1),(0,1),(81,1),(83,1),(81,1),(77,2),(76,1),(74,1),(71,1),(74,1),(72,3),(0,1)]
def takt(t0,t1,g=1.,mel=True,n0=0):
    x,i=t0,n0*8
    while x<t1-.05:
        k=(i//8)%8; q=i%8
        if q in (0,4): musik(bass(BS[k]+(7 if q==4 and BS[k]<46 else 0),.35),x,.33*g)
        if q in (2,3,5,6,7): [musik(uke(m),x+j*.009*(1 if q!=3 else -1),.052*g*(1.25 if q in (2,6) else .8)) for j,m in enumerate(AK[k])]
        musik(shaker(),x,.045*g*(1.5 if q%2 else 1))
        if q in (2,6): musik(snap(),x,.14*g)
        x+=A; i+=1
    if mel:
        x=t0; j=0
        while x<t1-.1:
            m,d=ME[j%len(ME)]
            if m: musik(pfeif(m,min(d*A*.95,t1-x)),x,.06*g)
            x+=d*A; j+=1
takt(0,T1); musik(uke(60,.5),T1+.02,.2)
[musik(uke(m,.6),cap('IST JETZT AB.')+.05,.09) for m in (59,62,65,68)]
x=J1; i=0   # Hektik gegen das Leck
while x<F-.03: musik(bass(45+[0,0,3,0,5,0,6,5][i%8],.2),x,.34); musik(shaker(),x,.08); (musik(snap(),x,.2) if i%2 else None); (musik(uke(69+[0,3,6,3][i%4],.2),x,.12)); x+=A*.62; i+=1
takt(F+.42,K6-.75,.95,n0=2); takt(K6-.6,O1-.62,.95,n0=4)
[musik(pfeif(m,.32),O2+.1+j*.42,.05) for j,m in enumerate((64,63))]
# Bild an der Wand: drei Toene der Erkenntnis
z=cap('EINEN GOLDFISCH.','t1'); [musik(uke(m,.9),z+.1+j*.17,.16) for j,m in enumerate((60,64,67,72))]
[musik(uke(m,.7),K8+.05+j*.012,.07) for j,m in enumerate((57,60,64,69))]
for x,b in ((K8+.05,45),(K8+.9,50),(K8+1.7,43)): musik(bass(b,.5),x,.3)
# Musik wird mit dem Wasser dumpfer
m=st['mus']; ts=np.arange(len(m))/SR; k=np.interp(ts,[W(x) for x in (0,F,K5,K6-.1,O3-.4,O3,Q-.02,Q)],[0,0,.35,.72,.72,.2,.2,0]); st['mus']=m*(1-k)+1.25*lp(lp(m,650),900)*k
# beim Alten: ruhig, dann Schreck; am Ende alles
for j,x in enumerate(np.arange(O3-.25,O4,.5)): musik(tick(1900 if j%2 else 1500),x,.32)
d=Q-K9-.3; musik(fade(lp(2*np.mod(np.cumsum(np.linspace(hz(33),hz(45),int(SR*d)))/SR,1)-1,700)*np.linspace(.1,1,int(SR*d)),.05,.02),K9+.3,.10)
takt(Q+.02,END,1.15,n0=0)

# Geraeusche
sfx=lambda x,a,g=1.: effekt(x,a,g)
sfx(rausch(T1),0,.09)
for x in np.arange(.02,K2,.37): sfx(platsch(.35),x,.33); sfx(blub(240+200*rng.random()),x+.15,.2)
for x in np.arange(K2+.4,K3-.6,.09): sfx(blub(600+500*rng.random(),.07),x,.13)
sfx(whoosh(.35),K3-.6,.6); [sfx(platsch(.3),K3-.55+i*.16,.4) for i in range(3)]
sfx(quietsch(.5),K3+.08,.07); sfx(creak(.45),K3+.05,.35); sfx(pop(420),T1,1.5); sfx(thud(180,.2,.5),T1,.9); sfx(glitzer(.6),T1+.42,.2); sfx(rausch(J1-T1),T1,.10)
sfx(rausch(PL-J1,500,5000)*np.linspace(1,.45,int(SR*(PL-J1))),J1,.42); sfx(thud(70,.4,1),J1,1.3); sfx(whoosh(.4),J1,1.0); sfx(platsch(.6),K4-.06,1.2)
for x in np.arange(K4+.12,PL,.13): sfx(platsch(.2),x,.18)
sfx(thud(120,.25,.6),PL,1.0); sfx(rausch(F-PL,3500,8000),PL,.12); sfx(quietsch(F-PL-.1),PL+.05,.045)
sfx(pop(300),F,1.6); sfx(thud(55,.5,1),F,1.5); sfx(boing(150,.5),F+.4,.4); sfx(rausch(K6-.6-F),F,.16); sfx(platsch(.6),F+.45,1.0); [sfx(thud(200,.12,.5),F+.12+i*.11,.7) for i in range(3)]
for x in np.arange(F+.5,K5-.1,.1): sfx(blub(180+(x-F)*330),x,.28)
J0=K5-.5; sfx(platsch(.4),J0+.05,.8); sfx(boing(320,.5),J0+.08,.3); sfx(platsch(.6),K5+.26,1.0)
sfx(blub(420,.16),NETT-.22,.5); sfx(rausch(.6,1500,6500),NETT+.2,.3)
for x in np.arange(K6-.75,K6-.05,.09): sfx(blub(220+(x-K6+.75)*420),x,.3)
sfx(thud(110,.25,.6),K6-.12,1.0); sfx(boing(120,.35),K6-.1,.3); sfx(rausch(O1-.5-K6),K6,.05)
for a in (O1-.52,O1-.24): sfx(klingel(.2),a,.22)
sfx(rausch(O3-.5-O1,400,1200),O1,.03)
for x in (O1+1.1,O1+1.75,K7+.35,O2+.3,K8+.8): sfx(blub(330+150*rng.random()),x,.32)
sfx(whoosh(.5),z-.05,.35); sfx(glitzer(.9),z+.55,.22); sfx(whoosh(.8,250,1500),O3-.65,.8)
[sfx(thud(90,.2,.6),K9+.35+i*.3,.7+.2*i) for i in range(3)]; sfx(rausch(Q-K9-.3,1200,5500)*np.linspace(.2,1,int(SR*(Q-K9-.3))),K9+.3,.2); sfx(creak(.7),O4+.3,.5)
sfx(thud(45,.8,1.2),Q,1.4); sfx(rausch(END-Q-.05,300,4500),Q,.32); sfx(platsch(.8),Q+.05,.9); [sfx(thud(130+80*rng.random(),.18,.6),Q+.08+i*.07,.9) for i in range(9)]; sfx(platsch(.7),Q+.55,1.0); sfx(boing(140,.5),Q+.4,.3)
# Stimmen: der Alte erst durchs Telefon, Kubi zuletzt durch die Wand
import soundfile as sf
for q in st['fo']['zeilen']:
    x,sr=sf.read(f"{st['d']}/aufnahmen/{q['id']}.wav"); x=hp(x,80); i=q['id']
    if i in ('o1','o2'): x=np.tanh(bp(x,380,3300)*3/np.abs(x).max())
    if i=='k9': x=lp(x,1100)+.3*x*0+.25*bp(x,1100,2600)
    x=np.tanh(x/np.abs(x).max()*1.3)/np.tanh(1.3); x*=(.15 if i=='k9' else .17)/np.sqrt((x[np.abs(x)>.03]**2).mean()); tonlib._add('vo',x,W(q['start']),1.)
st["mus"]*=.85; mischen()
