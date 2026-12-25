import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../werkzeuge"))
from tonlib import *
import tonlib, numpy as np, soundfile as sf
init(__file__); st=tonlib.st; tl=st['tl']; P=dict(zip(tl['namen'],tl['R'])); a=lambda n,d=0: P[n]+d
ENDE=dict(zip(tl['namen'],tl['R'][1:])); w=lambda k,d=0: tl['worte'][k]+d
def klick(): t=T(.03); return fade(hp(noise(.03),2500)*np.exp(-t*160),.001,.005)
def hydraulik(d): t=T(d); return fade((bp(noise(d),500,2600)*.5+.4*np.sin(2*np.pi*np.cumsum(150+140*t/d)/SR)),.05,.08)
def schnipp(): return np.concatenate([hp(noise(.035),3500)*np.exp(-T(.035)*70),np.zeros(int(.05*SR)),hp(noise(.03),4500)*np.exp(-T(.03)*110)])
def brummen(d): t=T(d); s=2*np.mod(118*t+.02*np.sin(2*np.pi*6*t),1)-1; return fade(lp(s,2200)*.5+bp(s,2500,6000)*.25,.06,.1)
def kasse(): t=T(.7); return fade((np.sin(2*np.pi*2093*t)+.7*np.sin(2*np.pi*2637*t)+.4*np.sin(2*np.pi*5274*t))*np.exp(-t*7)+.5*hp(noise(.7),3000)*np.exp(-t*40))
def wecker(d=.5): t=T(d); return fade(np.sin(2*np.pi*2300*t)*(np.sin(2*np.pi*24*t)>0)*.6,.01,.04)
def wuff(): t=T(.17); f=330+260*np.sin(np.pi*t/.17); s=2*np.mod(np.cumsum(f)/SR,1)-1; return fade(bp(s+.5*noise(.17),450,2100)*np.sin(np.pi*t/.17)**.6)
def schnarch(d=1.1): t=T(d); s=2*np.mod(np.cumsum(62+10*np.sin(2*np.pi*.8*t))/SR,1)-1; return fade(bp(s*.6+noise(d)*.5,180,1100)*np.sin(np.pi*t/d)**1.4,.05,.1)
def akkord(ms,d=2.2,g=1): t=T(d); return fade(sum(np.sin(2*np.pi*hz(m)*t)+.3*np.sin(4*np.pi*hz(m)*t) for m in ms)*np.exp(-t*1.6)*g/len(ms),.02,.2)
def schlag(): return thud(48,.7,1.2)

# Musik: schlaefriger Groove im Salon, Hymne auf der Treppe, Absturz bei der Erkenntnis, Schlaflied in der Firma
mel=[69,0,0,72,0,71,0,67, 64,0,67,0,69,0,0,0, 69,0,0,72,0,74,0,72, 71,0,67,0,64,0,0,0]; bs=[45,0,0,45,52,0,45,0, 40,0,0,40,47,0,43,0, 41,0,0,41,48,0,41,0, 43,0,0,43,50,0,43,0]
groove(0,a('weg'),[60,0,0,63,0,0,62,0],[36,0,0,0,35,0,0,0],.8,False)
groove(a('weg'),a('treppe'),mel,bs,.95)
groove(a('treppe'),a('frage2'),[72,76,79,84,79,84,88,91],[48,55,48,55,53,60,55,59],1.15)
groove(a('frage2'),a('alles'),mel,bs,.9)
groove(a('brumm'),a('faellt'),mel,bs,.8)
groove(a('faellt'),a('hund'),[76,0,79,0,81,0,79,0],[48,0,0,0,53,0,0,0],.7,False)
groove(a('hund'),a('foto'),[79,83,86,83,88,86,83,81],[43,55,47,55,48,55,50,55],1.1)
groove(a('foto'),a('draussen'),mel,bs,.95)
groove(a('haufen'),a('rein'),[69,68,67,66,65,64,63,62],[45,0,44,0,43,0,42,0],.95)
wieg=[76,0,79,0,0,76,0,79, 0,0,76,79,84,0,83,0]
groove(a('schlaeft'),st['tl']['dur'],wieg,[48,0,0,55,0,0,48,0,53,0,0,55,0,0,43,0],.6,False)

# Geraeusche
for i,n in enumerate(tl['namen'][1:]): effekt(whoosh(.16,700,3200),max(0,P[n]-.07),.13)
effekt(wecker(.55),a('wecker'),.09)
for k in range(5): effekt(step(),a('weg',.1+k*.35),.35)
effekt(glitzer(.5),a('platz',.1),.05); effekt(thud(120,.2,.4),a('sitz',.05),.5); effekt(hydraulik(max(.4,ENDE['sitz']-P['sitz']-.35)),a('sitz',.35),.16); effekt(glitzer(.9),a('oben',.1),.09); effekt(boing(240,.4),a('oben',.05),.13)
effekt(whoosh(.4,300,2200),a('umhang'),.6); effekt(snap(),a('umhang',.45),.3); effekt(glitzer(.7),a('dienst',.1),.07)
for n in ('frage1','frage2'):
    for k in range(3): effekt(schnipp(),a(n,.25+k*.48),.22)
effekt(boing(160,.4),a('guckt',.1),.12); effekt(kasse()*0,a('treppe'),0)
for k in range(5): effekt(pop(380+90*k),a('treppe',.1+k*.32),.25)
effekt(pop(500),a('denkt',.1),.2); effekt(whoosh(.15),w('e2:2'),.3); effekt(thud(110,.2,.6),w('e2:3'),.4)
effekt(schlag(),w('e4:3'),.8); effekt(grollen(.9),a('alles',.1),.1)
effekt(brummen(ENDE['vertrag']-P['brumm']),a('brumm'),.13); effekt(pop(700),a('vertrag',.1),.15)
effekt(sturz(.5),a('faellt',.1),.05); effekt(thud(100,.25,.3),a('faellt',.62),.6)
for k in range(3): effekt(pinsel(.22),a('streichelt',.1+k*.45),.10)
for k in range(2): effekt(wuff(),a('hund',.2+k*.32),.28)
effekt(glitzer(.9),a('foto',.25),.09); effekt(akkord([57,60,64],1.6),a('chef'),.07)
for k in range(2): effekt(pop(330),a('nicken',.2+k*.84),.2)
effekt(akkord([72,76,79,84],1.5),a('freunde',.1),.10); effekt(glitzer(1.),a('freunde',.15),.08)
effekt(kasse(),a('euro',.05),.10); 
for k in range(6): effekt(kasse()[:int(.2*SR)],a('stunde',.15+k*.2),.045)
for k in range(4): effekt(thud(130,.12,.3),a('hand',.8+k*.33),.25)
effekt(thud(80,.3,.6),a('draussen',.28),.7); effekt(creak(.4),a('draussen'),.3); effekt(akkord([45,51,57],1.6),a('schild',.1),.16); effekt(schlag(),a('schild'),.6)
effekt(schlag(),a('schock'),1.3); effekt(akkord([39,45,51,57],2.2),a('schock'),.22); effekt(wahwah(1.0),a('haufen',.5),.16)
for k in range(5): effekt(pinsel(.2),a('haufen',.15+k*.45),.13)
for k in range(6): effekt(step(),a('nebenan',.1+k*.2),.35)
effekt(creak(.45),a('rein',.0),.35)
for k in range(3): effekt(step(),a('rein',.2+k*.32),.25)
t0=a('schlaeft',.3)
while t0<st['tl']['dur']-.9: effekt(schnarch(1.1),t0,.13); t0+=2.417
for k in range(4): effekt(klick(),a('still',.1+k*.5),.35)
effekt(akkord([72,76,79],2.),a('traenen',.1),.07); effekt(glitzer(.8),a('fluestert',.3),.05)
effekt(akkord([60,67,72,76,79],2.6),a('matratze',.05),.13); effekt(whoosh(.9,250,1400),a('matratze'),.3)
effekt(wuff()*.6,a('ende',1.0),.12)

for z in tl['zeilen']:
    x,sr=sf.read(f"{st['d']}/aufnahmen/{z['id']}.wav"); x=hp(x,80); x=np.tanh(x/np.abs(x).max()*1.3)/np.tanh(1.3); x*=.18/np.sqrt((x[np.abs(x)>.03]**2).mean()); tonlib._add('vo',x*(.8 if z['id']=='m4' else 1),z['start'],1.)
mischen()
