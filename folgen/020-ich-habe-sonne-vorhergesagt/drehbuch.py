"""python3 folgen/020-.../drehbuch.py  -> schreibt folge.json. Pausen und Szenenschnitte haengen an den echten Laengen der Aufnahmen."""
import json,os,soundfile as sf
d=os.path.dirname(os.path.abspath(__file__))
# id, wer, gefuehl, text, untertitel, pause danach
Z=[('k1','k',1.0,'Ich habe Sonne vorhergesagt! Also scheint hier die Sonne!',['ICH HABE SONNE','VORHERGESAGT!','ALSO SCHEINT HIER','DIE SONNE!'],.1),
('o1','o',.45,'Kubi, hinter dir fliegt eine Kuh.',['KUBI, HINTER DIR','FLIEGT EINE KUH.'],.4),
('k2','k',1.0,'Das ist ein Vogel!',['DAS IST EIN VOGEL!'],.12),
('o2','o',.45,'Und das Haus?',['UND DAS HAUS?'],.4),
('k3','k',1.0,'Das ist ein großer Vogel!',['DAS IST','EIN GROSSER VOGEL!'],.15),
('o3','o',.5,'Gib es zu. Das ist ein Sturm.',['GIB ES ZU.','DAS IST EIN STURM.'],.12),
('k4','k',1.0,'Niemals! Das ist nur ein bisschen Wind!',['NIEMALS!','DAS IST NUR','EIN BISSCHEN WIND!'],.45),
('s1','k',1.0,'Aaah!',['AAAAAH!'],.75),
('k5','k',.95,'Ha! Die Sonne scheint! Ich hatte recht!',['HA!','DIE SONNE SCHEINT!','ICH HATTE RECHT!'],.2),
('o4','o',.45,'Das ist nur das Auge vom Sturm.',['DAS IST NUR','DAS AUGE VOM STURM.'],.2),
('k6','k',.7,'Welches Auge?',['WELCHES AUGE?'],1.5),
('k7','k',.95,'Ich habe nie gesagt, wie lange!',['ICH HABE NIE GESAGT,','WIE LANGE!'],1.35),
('o5','o',.45,'Und wie wird es morgen?',['UND WIE WIRD','ES MORGEN?'],.25),
('k8','k',.9,'Morgen scheint die Sonne!',['MORGEN SCHEINT','DIE SONNE!'],1.0),
('o6','o',.4,'Und jetzt zum Sport.',['UND JETZT ZUM SPORT.'],.7)]
# Szenenschnitte: (Zeile, 's'|'e' = Start|Ende, Versatz)
C=[('o1','s',-.06),('o1','e',.02),('o2','s',-.06),('o2','e',.02),('o3','s',-.08),('k4','s',-.06),('s1','s',-.05),('k5','s',-.55),('o4','s',-.08),('k6','s',-.08),('k7','s',-.12),('k7','e',.4),('k8','s',-.08),('o6','s',-.75)]
F=lambda x: round(round(x*30)/30,4)
t=.05; P={}; L=[]
for i,w,g,x,u,p in Z:
    z=dict(id=i,wer=w,text=x,untertitel=u,gefuehl=g,start=round(t,3)); f=f'{d}/aufnahmen/{i}.wav'
    if i=='s1': z['schrei']=1.08; n=1.08
    else: n=sf.info(f).duration if os.path.exists(f) else len(x)*.065
    L.append(z); P[i]=(t,t+n); t+=n+p
sz=[0]+[F(P[i][k=='e']+v) for i,k,v in C]+[F(t)]
json.dump(dict(nr=20,titel='Ich habe Sonne vorhergesagt',beschreibung='Kubi hat Sonne vorhergesagt. Dabei bleibt er, egal was gerade an ihm vorbeifliegt.\n\n#shorts #comedy #animation',szenen=sz,zeilen=L),open(d+'/folge.json','w'),ensure_ascii=False,indent=1)
print('Dauer',sz[-1]); print([(i,a,round(b-a,2)) for i,(a,b) in enumerate(zip(sz,sz[1:]))])
