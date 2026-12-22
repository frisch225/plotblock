import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../werkzeuge"))
from tonlib import *
import numpy as np
init(__file__)

# Musik
up=[72,0,76,79,0,76,74,0, 71,0,74,77,0,74,72,67]; ub=[48,0,55,0,48,0,55,0, 43,0,50,0,43,0,50,0]
groove(0,5.4,up,ub);
for i,m in enumerate([72,73,74,75,76,77]): musik(marimba(m+0,.2),5.02+i*.075,.12)
groove(6.6,8.05,[60,0,0,63,0],[36,0,0,39,0],.7,False)
sneak=[57,0,60,0,63,62,0,0, 56,0,59,0,62,60,0,0]; sb=[33,0,0,40,0,0,39,0, 32,0,0,39,0,0,38,0]
groove(10.75,18.85,sneak,sb,.85)
groove(19.05,20.55,[72,76,79,84,79],[48,0,55,0,48],1.)
groove(20.75,23.55,[60,63,67,63,60,63,68,63],[36,36,43,36,36,36,44,43],.95)
for i,m in enumerate([72,79,84]): musik(marimba(m,.7),23.6+i*.07,.2)
groove(25.3,26.18,[67,69,71],[43,0,43],.8)


# Geraeusche
# door and entrance (second half of the door sound sits at the very end of the loop)
for t0 in (25.3,): effekt(creak(.7),t0,.55); effekt(thud(110,.2,.6),t0+.72,.25)
for t in (25.62,25.85,26.05,.12,.33,.54,.75,.95): effekt(step(),t,.30)
effekt(boing(260,.35),1.13,.16)
effekt(whoosh(),1.40,.22); effekt(whoosh(),2.55,.22); effekt(pop(420),3.0,.18)
# slam
effekt(whoosh(.35,300,1800),5.22,.4); effekt(thud(62,.7,.8),5.62,1.7); effekt(sweep(900,220,.09)*np.exp(-T(.09)*25),5.62,.5)
t=T(.9); effekt(fade(np.sin(2*np.pi*98*t)*np.exp(-t*4)+.5*np.sin(2*np.pi*147*t)*np.exp(-t*5)),5.63,.25)
# crickets in the silence
for t0 in (6.05,6.22,7.98):
    t=T(.13); effekt(fade(np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*38*t)>0)*np.sin(np.pi*t/.13)),t0,.045)
# trapdoor
effekt(thud(150,.12,1.),8.1,.5); effekt(thud(85,.35,.9),8.28,.8); effekt(creak(.3),8.12,.3)
for k in range(6): effekt(step(),8.33+k*.062,.28)
t=T(1.05); effekt(fade(sweep(1750,420,1.05,.9)*(.6+.4*np.sin(np.pi*t/1.05)),.03,.05),8.8,.13)
effekt(whoosh(.8,300,1500),8.85,.25)
# landing
effekt(thud(55,.8,1.),9.86,1.1); effekt(bp(noise(.35),700,4000)*np.exp(-T(.35)*14),9.88,.35)
for k,m in enumerate([88,91,86,93,89]): effekt(marimba(m,.3),10.06+k*.09,.05)
effekt(whoosh(.2),10.1,.2); effekt(whoosh(.25),10.62,.22); effekt(boing(150,.4),12.1,.12); effekt(pop(380),14.25,.18)
t=T(1.0); effekt(fade(sweep(180,120,1.0)*np.exp(-t*2)*.6+sweep(270,180,1.0)*np.exp(-t*2.4)*.4),16.45,.13)
effekt(pop(620),18.35,.35); effekt(whoosh(.2),17.45,.2)
for k in range(8): effekt(step(),19.0+k*.19,.24*(1-k*.07))
effekt(creak(.35),20.1,.18)
# brush strokes
for k in range(13):
    d=.15; t=T(d); effekt(bp(noise(d),1500,5200)*np.sin(np.pi*t/d),21.02+k*.19,.16)
t=T(.8); effekt(fade((np.sin(2*np.pi*1568*t)+.6*np.sin(2*np.pi*2093*t))*np.exp(-t*6)),23.55,.09)
# someone upstairs
for k,t0 in enumerate((23.98,24.24,25.02)): effekt(thud(75,.3,.5),t0,.45)
for k in range(9): effekt(step(),24.2+rng.random()*.7,.06)
t=T(1.2); effekt(fade(np.sin(2*np.pi*55*t)+.5*np.sin(2*np.pi*58.3*t),.15,.25),24.0,.12)


stimmen(); mischen()
