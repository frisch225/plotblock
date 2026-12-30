"""python3 folgen/018-.../drehbuch.py  -> schreibt folge.json. Pausen und Szenenschnitte haengen an den echten Laengen der Aufnahmen."""
import json,os,soundfile as sf
d=os.path.dirname(os.path.abspath(__file__))
# id, wer, stimme, tonhoehe, gefuehl, text, untertitel, pause danach, pruef
Z=[('e1','e','o',.93,.35,'Ein wilder Sturkopf. Er trägt vierzehn Tüten, denn er geht niemals zweimal.',['EIN WILDER STURKOPF.','ER TRÄGT 14 TÜTEN,','DENN ER GEHT','NIEMALS ZWEIMAL.'],.12,'Ein wilder Sturkopf. Er trägt 14 Tüten, denn er geht niemals zweimal.'),
('k1','k','k',1,.9,'Das passt!',['DAS PASST!'],.12,None),
('e2','e','o',.93,.35,'Es passt nicht.',['ES PASST NICHT.'],.1,None),
('k2','k','k',1,1.0,'Passt wohl!',['PASST WOHL!'],.75,None),
('e3','e','o',.93,.35,'Vorsicht. Sein größter Feind: Jemand will helfen.',['VORSICHT.','SEIN GRÖSSTER FEIND:','JEMAND WILL HELFEN.'],.1,None),
('n1','n','k',1.13,.5,'Soll ich was tragen?',['SOLL ICH WAS TRAGEN?'],.12,None),
('k3','k','k',1,1.0,'Nein! Ich schaffe das allein!',['NEIN!','ICH SCHAFFE DAS ALLEIN!'],.25,None),
('e4','e','o',.93,.35,'Fünfter Stock. Der Aufzug wäre frei gewesen.',['FÜNFTER STOCK.','DER AUFZUG','WÄRE FREI GEWESEN.'],.25,'5. Stock. Der Aufzug wäre frei gewesen.'),
('e5','e','o',.93,.35,'Eine Orange verlässt die Herde.',['EINE ORANGE','VERLÄSST DIE HERDE.'],.1,None),
('k4','k','k',1,.95,'Bleib hier!',['BLEIB HIER!'],.3,None),
('k5','k','k',1,1.0,'Geschafft! Einmal gegangen!',['GESCHAFFT!','EINMAL GEGANGEN!'],.2,None),
('e6','e','o',.93,.35,'Jetzt braucht er nur noch den Schlüssel.',['JETZT BRAUCHT ER','NUR NOCH','DEN SCHLÜSSEL.'],.55,None),
('k6','k','k',1,.6,'Der liegt im Auto.',['DER LIEGT IM AUTO.'],.85,None),
('e7','e','o',.93,.35,'Er muss also doch zweimal gehen.',['ER MUSS ALSO DOCH','ZWEIMAL GEHEN.'],.12,None),
('k7','k','k',1,1.0,'Niemals!',['NIEMALS!'],.2,None),
('e8','e','o',.93,.35,'Er nimmt alle Tüten wieder mit.',['ER NIMMT ALLE TÜTEN','WIEDER MIT.'],.6,None),
('k8','k','k',1,.9,'Das passt!',['DAS PASST!'],.15,None),
('e9','e','o',.93,.35,'Ein schönes Tier. Nicht klug. Aber schön.',['EIN SCHÖNES TIER.','NICHT KLUG.','ABER SCHÖN.'],.45,None)]
# Szenenschnitte: (Zeile, 's'|'e' = Start|Ende, Versatz)
C=[('e1','c',.52),('k1','s',-.1),('e2','s',-.06),('k2','s',-.06),('k2','e',.02),('e3','s',.95),('n1','s',-.05),('k3','s',-.06),('e4','s',-.12),('e5','s',-.12),('k4','s',-.05),('k5','s',-.12),('e6','s',-.1),('k6','s',-.35),('k6','e',.02),('e7','s',-.05),('k7','s',-.06),('e8','s',-.1),('k8','s',-.15),('e9','s',-.06)]
F=lambda x: round(round(x*30)/30,4)
t=.05; P={}; L=[]
for i,w,s,h,g,x,u,p,q in Z:
    f=f'{d}/aufnahmen/{i}.wav'; n=sf.info(f).duration if os.path.exists(f) else len(x)*.07
    z=dict(id=i,wer=w,stimme=s,text=x,untertitel=u,gefuehl=g,start=round(t,3));
    if h!=1: z['tonhoehe']=h
    if q: z['pruef']=q
    L.append(z); P[i]=(t,t+n); t+=n+p
sz=[0]+[F(P[i][0]+v*(P[i][1]-P[i][0]) if k=='c' else P[i][k=='e']+v) for i,k,v in C]+[F(t)]
json.dump(dict(nr=18,titel='Alle Tüten auf einmal',beschreibung='Naturfilm aus dem Treppenhaus: der wilde Sturkopf und seine vierzehn Einkaufstüten.\n\n#shorts #comedy #animation',szenen=sz,zeilen=L),open(d+'/folge.json','w'),ensure_ascii=False,indent=1)
print('Dauer',sz[-1]); print([(i,a,round(b-a,2)) for i,(a,b) in enumerate(zip(sz,sz[1:]))])
