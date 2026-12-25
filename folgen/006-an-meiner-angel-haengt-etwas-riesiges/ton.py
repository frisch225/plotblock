import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../werkzeuge"))
from tonlib import *
import tonlib, numpy as np
init(__file__); S=tonlib.st['tl']['S']; a=lambda i,d=0: S[i]+d   # Zeit ab Szene i

def platsch(d=.7,f=900): t=T(d); return fade((lp(noise(d),f*2.5)*np.exp(-t*7)*1.6+bp(noise(d),1500,6000)*np.exp(-t*11)*.6)*np.minimum(1,t*60),.002,.05)
def plaetschern(d): t=T(d); return fade(bp(noise(d),500,2600)*(.55+.45*np.sin(2*np.pi*3.1*t+np.sin(7*t)))*.5,.15,.2)
def rolle(d): t=T(d); return fade(hp(noise(d),2500)*(np.mod(t*28,1)<.18)*.8,.01,.04)       # Schnur surrt von der Rolle
def spannen(d,f0=240,f1=420): t=T(d); return fade(np.sin(2*np.pi*np.cumsum(f0+(f1-f0)*t/d+18*np.sin(2*np.pi*9*t))/SR)*(.6+.4*np.sin(2*np.pi*11*t)),.05,.05)
def blubb(f=300): t=T(.13); return fade(sweep(f,f*2.4,.13,.7)*np.exp(-t*16))
def plopp(): t=T(.45); return fade(sweep(110,760,.45,.5)*np.exp(-t*9)+.4*lp(noise(.45),1200)*np.exp(-t*20))
def gummi(d=.6): t=T(d); return fade(sweep(150,62,d,.4)*np.exp(-t*7)+.5*np.sin(2*np.pi*233*t)*np.exp(-t*16)+.5*lp(noise(d),700)*np.exp(-t*18))
def gurgel(d): t=T(d); f=170+90*np.sin(2*np.pi*3.4*t)+60*np.sin(2*np.pi*8.3*t)+70*t/d; x=np.sin(2*np.pi*np.cumsum(f)/SR)*(.5+.5*np.sin(2*np.pi*13*t))**2; return fade(x+.7*bp(noise(d),300,1500)*(.6+.4*np.sin(2*np.pi*2.2*t)),.2,.15)
def metall(f=900,d=.35): t=T(d); return fade(sum(g*np.sin(2*np.pi*f*k*t)*np.exp(-t*(9+5*i)) for i,(k,g) in enumerate([(1,1),(2.41,.6),(3.9,.4)])))
def quak(): t=T(.16); f=620-160*t/.16; s=2*np.mod(np.cumsum(f)/SR,1)-1; return fade(bp(s,700,2400)*np.sin(np.pi*t/.16)**.5)
def schrubb(): return fade(bp(noise(.16),1200,4200)*np.sin(np.pi*T(.16)/.16))
def zwitsch(): t=T(.12); return fade(np.sin(2*np.pi*np.cumsum(3100+900*np.sin(2*np.pi*17*t))/SR)*np.sin(np.pi*t/.12))

# Musik: Seemannslied, wird enger, taucht ab, wirbelt, faellt um, Badewannenwalzer
see=[69,0,72,76,74,72,69,0,67,0,71,74,72,71,67,0]; seeb=[45,0,52,45,50,0,45,52,43,0,50,43,48,0,43,50]
groove(a(0),a(1),[69,72,76,81,76,72,74,71],[45,57,45,57,45,57,43,55],1.05)
groove(a(1),a(3),see,seeb,.8)
groove(a(3),a(4),[70,73,76,79,82,79,76,73],[46,58,46,58,45,57,45,57],1.05)
groove(a(4),a(5),[69,0,72,0,71,0,68,0],[45,0,0,52,44,0,0,52],.75)
groove(a(5),a(5,1.2),[76,79,82,85],[40,52,40,52],1.05)
groove(a(6),a(7),[69,69,72,72,74,74,76,76],[45,57,45,57,47,59,48,60],1.1)
for i,m in enumerate([57,64,60,64,57,65]): musik(lp(marimba(m,.8),900),a(7,.05)+i*.27,.3)     # unter Wasser gedaempft
groove(a(9),a(11),[81,79,77,76,74,72,71,69,81,80,79,78,77,76,75,74],[45,57,44,56,43,55,42,54],1.1)
groove(a(12,.1),a(12,2.0),[64,0,0,60,0,0,57,0],[33,0,0,0,33,0,0,0],.7,False)
groove(a(12,2.0),a(13),[72,76,79,84],[48,55,48,55],.8,False)
groove(a(13),a(14,-.75),[84,0,88,91,0,88,86,0],[48,55,55,48,55,55,43,50],.75,False)

# Geraeusche
effekt(plaetschern(a(1)),0,.22); effekt(rolle(1.5),.02,.22); effekt(platsch(),.0,.5); effekt(spannen(1.6),.2,.045); effekt(platsch(.5),1.0,.4); effekt(platsch(.5),1.75,.35)
effekt(plaetschern(a(3)-a(1)),a(1),.12); effekt(boing(260,.4),a(1,.12),.16); effekt(glitzer(.8),a(1,.45),.10)
for k in (0,.15,.9): effekt(zwitsch(),a(1,.9+k),.04)
effekt(spannen(1.3),a(2),.04); effekt(platsch(.4),a(2,.2),.25); effekt(wahwah(.5),a(3,-.5),.14)
effekt(creak(.8),a(3,.1),.5); effekt(platsch(.8),a(3,.7),.5); effekt(platsch(.8),a(3,1.4),.6); effekt(spannen(a(4)-a(3),300,560),a(3),.05); effekt(rolle(1.),a(3,.5),.2)
effekt(plaetschern(a(5)-a(4)),a(4),.12); effekt(platsch(.4),a(4,.5),.15); effekt(platsch(.4),a(4,1.4),.15); effekt(metall(1100,.5),a(4,.8),.08)
effekt(platsch(1.),a(5,.3),.6); effekt(sturz(.7),a(5,.8),.07); effekt(platsch(1.1,600),a(5,1.6),.8)
for k in range(5): effekt(blubb(260+60*k),a(5,1.8+k*.13),.25)
for k in range(2): effekt(creak(.45),a(6,.2+k*.75),.45); effekt(platsch(.45),a(6,.4+k*.75),.35)
effekt(spannen(a(7)-a(6),330,700),a(6),.05)
effekt(lp(noise(a(8)-a(7)),260)*.8,a(7),.25)
for k in range(int((a(8)-a(7))/.17)): effekt(blubb(200+170*rng.random()),a(7,.05+k*.17),.17)
for k in range(3): effekt(lp(thud(75,.25,.6),500),a(7,.2+k*.5),.7)
effekt(plopp(),a(8,-.42),1.3); effekt(whoosh(.4),a(8,-.4),.4)
effekt(sturz(.42),a(8),.06); effekt(gummi(),a(8,.42),1.3); effekt(platsch(.9),a(8,.02),.5); effekt(boing(120,.5),a(8,.5),.2)
effekt(gurgel(a(9)-a(8)-1.6),a(8,1.6),.12); effekt(plaetschern(1.3),a(9,-1.3),.2)
effekt(gurgel(a(11)-a(9)),a(9),.32); effekt(plaetschern(a(11)-a(9)),a(9),.4)
for k in range(3): effekt(platsch(.4),a(10,.25+k*.45),.3)
effekt(whoosh(.9,300,1500),a(9,.4),.3); effekt(whoosh(.8,300,1700),a(10,.3),.35)
effekt(gurgel(.7),a(11),.4); effekt(plopp(),a(11,.72),.9)
for k in range(4): effekt(metall(820+40*k,.2),a(11,.65+k*.16),.10)
for k in range(3): effekt(metall(1250,.15),a(11,1.35+k*.13),.07)
effekt(sturz(.5),a(11,1.85),.07); effekt(blubb(170),a(11,2.3),.4)
for k in range(5): effekt(blubb(240+30*k),a(12,.1+k*.52),.13); effekt(step(),a(12,.26+k*.52),.18)
effekt(boing(200,.4),a(12,2.02),.12)
effekt(creak(.4),a(13,.02),.5); effekt(thud(110,.2,.4),a(13,.28),.4); effekt(quak(),a(13,.5),.16)
for k in range(4): effekt(schrubb(),a(13,.1+k*.24),.3)
effekt(quak(),a(14,-.7),.2); effekt(thud(80,.3,.6),a(14,-.7),.7); effekt(boing(170,.5),a(14,-.62),.2)

stimmen(); mischen()
