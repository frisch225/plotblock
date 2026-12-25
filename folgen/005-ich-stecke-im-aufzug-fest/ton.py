import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../werkzeuge"))
from tonlib import *
import numpy as np
init(__file__)

def ding(m=(88,84),d=.8):
    n=int(.2*SR); x=np.zeros(int(SR*(d+.2)))
    for i,k in enumerate(m): t=T(d); y=(np.sin(2*np.pi*hz(k)*t)+.3*np.sin(2*np.pi*hz(k)*2.76*t)*np.exp(-t*9))*np.exp(-t*5); x[i*n:i*n+len(y)]+=y[:len(x)-i*n]
    return fade(x)
def tuerlauf(d=.45): t=T(d); return fade((bp(noise(d),300,1500)*.5+.3*np.sin(2*np.pi*(120+60*t/d)*t))*np.sin(np.pi*t/d)**.6,.02,.05)
def blech(f=210,d=.7): t=T(d); return fade(sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t*(6+3*i)) for i,(k,a) in enumerate([(1,1),(1.51,.7),(2.33,.5),(3.77,.35)]))+.4*bp(noise(d),1200,5000)*np.exp(-t*22))
def summen(d,f=100): t=T(d); return fade(np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*2*f*t),.15,.15)
def funke(d=.4): t=T(d); return fade(hp(noise(d),2500)*(rng.random(len(t))>.6)*(np.sin(2*np.pi*31*t)>-.2)*np.exp(-t*5))
def alarm(d=.5,f=620): t=T(d); return fade(np.tanh(1.5*np.sin(2*np.pi*(f-140*(t/d))*t)),.02,.08)
def quietsch(d=.5): t=T(d); return fade(np.sin(2*np.pi*np.cumsum(520+500*(t/d)**2+40*np.sin(2*np.pi*23*t))/SR)*np.sin(np.pi*t/d)**.5,.02,.03)
def plopp(): t=T(.22); return fade(sweep(160,900,.22,.6)*np.exp(-t*14)+.4*noise(.22)*np.exp(-t*60))
def knusper(): return fade(bp(noise(.09),1200,6500)*np.exp(-T(.09)*32)*(rng.random(int(SR*.09))>.35),.002,.02)
def moewe(): t=T(.4); return fade(np.sin(2*np.pi*np.cumsum(1500-700*t/.4+60*np.sin(2*np.pi*14*t))/SR)*np.sin(np.pi*t/.4))

# Musik: Panik, Aufzugmusik, Heldenmut, Urlaub, Anspannung, Stille, Triumph, Rest
groove(0,2.65,[64,67,70,67,75,70,67,70],[40,52,40,52,39,51,39,51],1.0)
groove(2.65,5.0,[64,67,70,67,75,70,67,70],[40,52,40,52,39,51,39,51],.8)
groove(5.6,8.35,[67,71,74,71,78,74,71,74],[43,55,43,55,42,54,42,54],1.0)
groove(8.4,10.85,[72,0,76,0,79,0,77,76],[48,0,0,55,53,0,0,55],.6)                   # Aufzugmusik
groove(10.85,12.4,[67,72,76,79,84,79],[48,55,48,55,48,55],1.1)
groove(12.4,14.95,[60,0,63,0,62,0,59,0],[36,0,0,43,35,0,0,43],.8)
groove(15.05,20.15,[76,79,84,79,81,84,88,84,77,81,84,81,79,83,86,83],[48,0,55,48,53,0,48,53,50,0,57,50,55,0,50,55],.95)
groove(20.2,22.1,[64,65,67,68,70,71],[40,41,43,44,46,47],1.0)
groove(27.2,29.25,[79,83,86,83,88,86,83,86],[43,55,43,55,48,55,50,55],1.0)
groove(29.35,32.2,[60,0,0,63,0,0,62,0],[36,0,0,0,35,0,0,0],.7,False)
for i,m in enumerate([67,66,63,60]): musik(marimba(m-12,.7),26.0+i*.2,.12)

# Geraeusche
for k in range(6): effekt(blech(150,.35),.04+k*.483,.16); effekt(thud(85,.25,.8),.04+k*.483,.5)
effekt(summen(2.6),0,.04); effekt(blech(150,.3),2.95,.10); effekt(blech(150,.3),3.4,.08)
effekt(ding(),3.1,.17); effekt(tuerlauf(),3.2,.5)
for k in range(5): effekt(step(),3.6+k*.24,.45)
effekt(whoosh(.2),5.58,.4)
for k in range(8): effekt(whoosh(.12,700,2600),5.85+k*.3,.12)
effekt(pop(420),9.15,.12); effekt(tuerlauf(.6),10.1,.45); effekt(thud(110,.2,.4),10.7,.4)
effekt(whoosh(.2),10.95,.35); effekt(snap(),11.18,.5); effekt(whoosh(.25),11.4,.35); effekt(thud(80,.25,.6),11.7,.6); effekt(glitzer(.7),11.75,.08)
effekt(pop(600),12.7,.15); 
for k in range(4): effekt(knusper(),13.3+k*.4,.35)
effekt(ding((84,88)),14.98,.17); effekt(tuerlauf(),15.05,.5); effekt(glitzer(1.0),15.35,.10); effekt(moewe(),16.45,.05); effekt(moewe(),18.55,.05)
effekt(whoosh(.25),16.84,.45); effekt(thud(80,.2,.5),17.05,.4); effekt(tuerlauf(.55),19.65,.45); effekt(thud(110,.2,.4),20.13,.4)
effekt(quietsch(.5),20.9,.05); effekt(quietsch(.65),21.5,.09); effekt(creak(.6),21.6,.5); effekt(plopp(),22.12,.9); effekt(whoosh(.25),22.15,.5)
effekt(blech(120,1.0),22.56,.55); effekt(thud(55,.5,1.2),22.56,1.2); effekt(funke(.3),22.5,.15); effekt(pop(900),23.0,.05)
effekt(funke(.4),24.22,.3); effekt(sweep(700,70,.45)*np.exp(-T(.45)*3),24.25,.12)
effekt(thud(42,.8,1.3),24.72,1.6); effekt(grollen(1.0),24.75,.25); effekt(blech(95,.9),24.8,.25)
for k in range(8): effekt(alarm(.4),25.15+k*.95,.022)
effekt(boing(200,.35),27.3,.12); effekt(glitzer(.6),27.35,.09); effekt(whoosh(.2),29.3,.2)
effekt(whoosh(.18),29.6,.35)
for k in range(5): effekt(knusper(),30.02+k*.13,.8)
effekt(boing(150,.4),30.22,.2); effekt(wahwah(.9),31.9,.0)

stimmen(); mischen()
