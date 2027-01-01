"""python3 folgen/023-.../drehbuch.py  -> schreibt folge.json. Pausen und Szenenschnitte haengen an den echten Laengen der Aufnahmen.
wer: k = Kubi, o = Bademeister (alter Kubi), c = Kind in der Schlange (Kubis Stimme, hoeher)."""
import json,os,soundfile as sf
d=os.path.dirname(os.path.abspath(__file__))
# id, wer, stimme, tonhoehe, gefuehl, text, untertitel, pause danach, pruef
Z=[('k1','k','k',1,.95,'Ich habe keine Angst vor der Rutsche! Ich halte mich nur fest!',['ICH HABE KEINE ANGST','VOR DER RUTSCHE!','ICH HALTE MICH NUR FEST!'],.08),
('c1','c','k',1.26,.8,'Dann rutsch endlich! Ich warte seit heute Morgen!',['DANN RUTSCH ENDLICH!','ICH WARTE SEIT','HEUTE MORGEN!'],.08),
('k2','k','k',1,.95,'Das geht nicht! Da unten sind Wolken!',['DAS GEHT NICHT!','DA UNTEN SIND WOLKEN!'],.1),
('c2','c','k',1.26,.5,'Was denn für Wolken?',['WAS DENN FÜR WOLKEN?'],.1),
('k3','k','k',1,1.0,'Hilfe! Ein Adler!',['HILFE!','EIN ADLER!'],.75),
('o1','o','o',1,.7,'Rutschen oder runterkommen!',['RUTSCHEN ODER','RUNTERKOMMEN!'],.12),
('k4','k','k',1,.95,'Ich sehe Sie gar nicht! So hoch bin ich!',['ICH SEHE SIE GAR NICHT!','SO HOCH BIN ICH!'],.25),
('o2','o','o',1,.4,'Ich stehe neben dir.',['ICH STEHE','NEBEN DIR.'],1.05),
('k5','k','k',1,.8,'Vorhin war die noch höher!',['VORHIN WAR DIE','NOCH HÖHER!'],.1),
('o3','o','o',1,.5,'Die ist nur für Kinder bis drei.',['DIE IST NUR FÜR KINDER','BIS DREI.'],.1),
('c3','c','k',1.26,.8,'Und ich werde gleich vier!',['UND ICH WERDE','GLEICH VIER!'],.15),
('k6','k','k',1,.95,'Na gut! Dann rutsche ich jetzt!',['NA GUT!','DANN RUTSCHE ICH JETZT!'],3.1),
('k7','k','k',1,1.0,'Ich lebe noch!',['ICH LEBE NOCH!'],.2),
('c4','c','k',1.26,.6,'Jetzt bin ich dran.',['JETZT BIN ICH DRAN.'],2.6),
('c5','c','k',1.26,.5,'Er hat recht. Da ist ein Adler.',['ER HAT RECHT.','DA IST EIN ADLER.'],.15),
('k8','k','k',1,.95,'Sag ich doch!',['SAG ICH DOCH!'],.75)]
# Szenenschnitte: (Zeile, 's'|'e'|Untertitel-Anteil 'c', Versatz)
C=[('k1','c',.62),('c1','s',-.06),('k2','s',-.06),('c2','s',-.08),('k3','s',-.06),('k3','c',.45),('o1','s',-.12),('k4','s',-.06),('o2','s',-.15),('o2','c',.5),('k5','s',-.08),('o3','s',-.08),('c3','s',-.08),('k6','s',-.1),('k6','e',.1),('k6','e',1.35),('k7','s',-.1),('c4','s',-.12),('c4','e',.75),('c4','e',1.95),('c5','s',-.06),('k8','s',-.08)]
F=lambda x: round(round(x*30)/30,4)
t=.05; P={}; L=[]
for i,w,s,h,g,x,u,p in Z:
    f=f'{d}/aufnahmen/{i}.wav'; n=sf.info(f).duration if os.path.exists(f) else len(x)*.07
    z=dict(id=i,wer=w,stimme=s,text=x,untertitel=u,gefuehl=g,start=round(t,3))
    if h!=1: z['tonhoehe']=h
    L.append(z); P[i]=(t,t+n); t+=n+p
sz=[0]+[F(P[i][0]+v*(P[i][1]-P[i][0]) if k=='c' else P[i][k=='e']+v) for i,k,v in C]+[F(t)]
json.dump(dict(nr=23,titel='Ich habe keine Angst vor der Rutsche',beschreibung='Kubi hält sich nur kurz fest. Ganz oben. Seit heute Morgen.\n\n#shorts #comedy #animation',szenen=sz,zeilen=L),open(d+'/folge.json','w'),ensure_ascii=False,indent=1)
print('Dauer',sz[-1]); print([(i,a,round(b-a,2)) for i,(a,b) in enumerate(zip(sz,sz[1:]))])
