import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../werkzeuge"))
from tonlib import *
import numpy as np
init(__file__)

def tropfen(): t=T(.14); return fade(sweep(900,1700,.14,.5)*np.exp(-t*32))
def quietschen(d=.12,f=1900): t=T(d); return fade(np.sin(2*np.pi*np.cumsum(f+300*np.sin(2*np.pi*24*t))/SR)*np.sin(np.pi*t/d)*.6+.3*bp(noise(d),1800,3600)*np.sin(np.pi*t/d))
def flaeche(m,d): # duesterer Klangteppich
    t=T(d); return fade(sum(np.sin(2*np.pi*hz(n)*(1+.002*k)*t+k) for k,n in enumerate(m))*(.7+.3*np.sin(2*np.pi*4.5*t)),.5,.35)
def klick(): t=T(.05); return fade(bp(noise(.05),1500,6000)*np.exp(-t*110)+.8*sweep(1400,500,.05)*np.exp(-t*80),.001,.01)
def surren(d): t=T(d); return fade(bp(np.sign(np.sin(2*np.pi*100*t))+.3*noise(d),300,3500)*(rng.random()>-1),.004,.02)

# Musik: hektisch, dann unheimlich, dann albern
groove(0,1.9,[76,75,76,75,79,78,76,75],[40,52,40,52,39,51,39,51],1.)
musik(flaeche([45,52,57],5.6),1.95,.045)
for i,m in enumerate([69,68,72,71,69,68,75,74]): musik(marimba(m,.6),2.3+i*.62,.10)
musik(flaeche([44,50,56,59],4.4),7.3,.055)
t=7.5
while t<10.0: effekt(thud(52,.3,.2),t,.55); effekt(thud(48,.3,.2),t+.2,.4); t+=.78 if t<8.6 else .56
groove(10.2,13.1,[57,0,0,60,0,0,59,0],[33,0,0,0,32,0,0,0],.7,False)
for i,m in enumerate([72,77,81]): musik(marimba(m,.8),13.25+i*.06,.09)
groove(17.5,20.7,[72,76,79,76,84,79,76,79, 74,77,81,77,86,81,77,81],[48,55,48,55,48,55,48,55, 50,57,50,57,43,50,43,50],1.15)
groove(23.3,24.85,[72,0,76,0,79],[48,0,55,0,48],.7,False)

# Geraeusche
for x in (.02,.2,.42,.62,.85,1.7): effekt(quietschen(.11,1700+300*rng.random()),x,.16)
effekt(thud(120,.2,.6),0,.5); effekt(whoosh(),1.9,.3)
effekt(bp(noise(.8),2500,7000)*np.sin(np.pi*T(.8)/.8)**2,1.95,.09)
for k in range(15): effekt(quietschen(.075,2000+500*rng.random()),2.42+k*.112,.17)
effekt(thud(60,.6,.4),4.12,.7); effekt(tropfen(),4.4,.16); effekt(whoosh(.2),4.52,.2); effekt(pop(420),5.0,.15)
for x in (7.55,7.78,8.02,9.0): effekt(surren(.09),x,.13)
effekt(creak(.3),7.95,.6); effekt(klick(),8.12,.5); effekt(klick(),8.95,.6); effekt(creak(.9),9.25,.6)
for k in range(5): effekt(step(),10.15+k*.27,.4)
effekt(tropfen(),11.6,.2); effekt(tropfen(),11.75,.14)
effekt(whoosh(.3,300,2400),15.7,.4); effekt(thud(55,.9,1.),15.95,1.3); effekt(wahwah(1.1),16.3,.18)
effekt(whoosh(),17.38,.35)
for x in (17.75,18.25,18.75,19.2): effekt(whoosh(.18,600,2600),x,.25); effekt(pop(500),x+.1,.12)
effekt(whoosh(.4,500,3500),19.6,.35)
for k in range(4): effekt(step(),20.1+k*.17,.35)
effekt(quietschen(.28,1400),20.66,.4); effekt(sturz(.35),20.72,.12); effekt(thud(58,.6,1.),21.04,1.2)
for k,m in enumerate([88,91,86,93]): effekt(marimba(m,.3),21.12+k*.07,.06)
effekt(whoosh(.25,300,1500),23.75,.2)
for k in range(9): effekt(thud(150,.09,.8),24.93+k*.115,.35)
effekt(klick(),25.98,1.3); effekt(thud(45,.5,.1),26.0,.6)
for x in (26.42,26.78): effekt(pop(700),x,.10)
effekt(grille(),26.55,.05); effekt(klick(),27.1,1.1); effekt(glitzer(.5),27.14,.05); effekt(whoosh(.3),27.62,.25)

stimmen(); mischen()
