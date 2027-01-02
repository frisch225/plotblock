"""Schreibt folge.json. Ohne Aufnahmen: nur Zeilen. Mit Aufnahmen: Startzeiten und Schnitte aus den echten Laengen."""
import json,os,soundfile as sf
d=os.path.dirname(os.path.abspath(__file__)); F=30
Z=[ # id, wer, text, untertitel, gefuehl, tonhoehe, pause davor
 ('k1','k','Das Riesenrad rollt weg, und ich bin nicht schuld!',['DAS RIESENRAD ROLLT WEG,','UND ICH BIN NICHT SCHULD!'],.95,1,.05),
 ('o1','o','Aber da war eine Schraube übrig!',['ABER DA WAR EINE','SCHRAUBE ÜBRIG!'],.8,1,.06),
 ('k2','k','Nur eine! Die ist bestimmt nur Deko!',['NUR EINE!','DIE IST BESTIMMT','NUR DEKO!'],.9,1,.05),
 ('o2','o','Da fällt gerade eine Gondel ab!',['DA FÄLLT GERADE','EINE GONDEL AB!'],.8,1,.15),
 ('k3','k','Die war auch nur Deko!',['DIE WAR AUCH','NUR DEKO!'],.9,1,.1),
 ('o3','o','Da vorne steht ein Haus!',['DA VORNE','STEHT EIN HAUS!'],.9,1,.1),
 ('k4','k','Jetzt nicht mehr!',['JETZT NICHT MEHR!'],.8,1,1.35),
 ('p1','p','Halten Sie sofort das Riesenrad an!',['HALTEN SIE SOFORT','DAS RIESENRAD AN!'],.8,.9,.25),
 ('k5','k','Geht nicht! Ich habe Vorfahrt!',['GEHT NICHT!','ICH HABE VORFAHRT!'],.95,1,.08),
 ('o4','o','Gib mir sofort die Schraube.',['GIB MIR SOFORT','DIE SCHRAUBE.'],.5,1,2.3),
 ('o5','o','Moment. Die ist ja von meinem Stuhl.',['MOMENT.','DIE IST JA VON','MEINEM STUHL.'],.5,1,.35),
 ('k6','k','Siehst du? Ich bin unschuldig!',['SIEHST DU?','ICH BIN UNSCHULDIG!'],.95,1,1.0),
 ('o6','o','Und warum rollt dann das Riesenrad?',['UND WARUM ROLLT','DANN DAS RIESENRAD?'],.6,1,.15),
 ('k7','k','Vielleicht wegen denen hier.',['VIELLEICHT','WEGEN DENEN HIER.'],.5,1,.75),
 ('k8','k','Bestimmt alles nur Deko.',['BESTIMMT ALLES','NUR DEKO.'],.5,1,3.3),
]
t=0; zs=[]; P={}; ok=True
for i,w,tx,u,g,h,pa in Z:
    z=dict(id=i,wer=w,stimme='k' if w=='k' else 'o',text=tx,untertitel=u,gefuehl=g); 
    if h!=1: z['tonhoehe']=h
    f=f'{d}/aufnahmen/{i}.wav'; L=sf.info(f).duration if os.path.exists(f) else 1.8
    t+=pa; z['start']=round(t,3); P[i]=(t,t+L); t+=L; zs.append(z)
a=lambda i:P[i][0]; e=lambda i:P[i][1]
# Schnitte
S=[0, a('o1')-.04, a('k2')-.04, e('k2')+.02, a('k3')-.05, a('o3')-.05, e('o3')+.03, e('o3')+.72, a('p1')-.1, a('k5')-.04, e('k5')+.08, a('o4')-.12, a('o5')-.25, e('o5')+.05, a('k6')-.05, a('o6')-.05, e('o6')+.06, e('k7')+.25, a('k8')-.75, e('k8')+1.1]
S=[round(round(x*F)/F,4) for x in S]
json.dump(dict(nr=24,titel='Es war nur eine Schraube übrig',beschreibung='Kubi hat das Riesenrad aufgebaut. Ganz ohne Anleitung.\n\n#shorts #comedy #animation',szenen=S,zeilen=zs),open(d+'/folge.json','w'),ensure_ascii=False,indent=1)
print(S[-1],[round(b-a,2) for a,b in zip(S,S[1:])])
