"""python3 folgen/021-.../drehbuch.py  -> schreibt folge.json. Pausen und Szenenschnitte haengen an den echten Laengen der Aufnahmen.
wer: k = Kubi, o = Kommissar (alter Kubi), p = Papagei (Kubis Stimme, hoeher)."""
import json,os,soundfile as sf
d=os.path.dirname(os.path.abspath(__file__))
# id, wer, stimme, tonhoehe, gefuehl, text, untertitel, pause danach, pruef
Z=[('k1','k','k',1,.95,'Mein eigener Papagei hat mich verraten! Und er lügt!',['MEIN EIGENER PAPAGEI','HAT MICH VERRATEN!','UND ER LÜGT!'],.08,None),
('o1','o','o',1,.6,'Und wer hat mir dann den halben Bart geklaut?',['UND WER HAT MIR DANN','DEN HALBEN BART','GEKLAUT?'],.1,None),
('k2','k','k',1,.85,'Ich nicht! Ich habe geschlafen wie ein Engel!',['ICH NICHT!','ICH HABE GESCHLAFEN','WIE EIN ENGEL!'],.12,None),
('p1','p','k',1.24,.9,'Ich bin Kubi! Ich klaue jetzt den Bart!',['„ICH BIN KUBI!','ICH KLAUE JETZT','DEN BART!“'],.15,'Ich bin Kubi! Ich klaue jetzt den Bart!'),
('k3','k','k',1,.95,'So rede ich doch gar nicht!',['SO REDE ICH','DOCH GAR NICHT!'],.1,None),
('p2','p','k',1.24,.95,'So rede ich doch gar nicht!',['SO REDE ICH','DOCH GAR NICHT!'],.12,None),
('o2','o','o',1,.5,'Klingt genau wie Sie.',['KLINGT GENAU WIE SIE.'],.1,None),
('k4','k','k',1,.95,'Papageien sind dumm!',['PAPAGEIEN SIND DUMM!'],.1,None),
('p3','p','k',1.24,.95,'Kubi ist dumm!',['KUBI IST DUMM!'],.12,None),
('o3','o','o',1,.45,'Das kann ich bestätigen.',['DAS KANN ICH BESTÄTIGEN.'],.75,None),
('k5','k','k',1,.6,'Moment mal. Woraus ist eigentlich sein Nest?',['MOMENT MAL.','WORAUS IST EIGENTLICH','SEIN NEST?'],.7,None),
('o4','o','o',1,.8,'Das ist ja mein Bart!',['DAS IST JA MEIN BART!'],1.75,None),
('k6','k','k',1,1.0,'Ha! Ich hatte recht!',['HA!','ICH HATTE RECHT!'],.45,None),
('o5','o','o',1,.5,'Und was ist das Türkise da?',['UND WAS IST','DAS TÜRKISE DA?'],.55,None),
('k7','k','k',1,1.0,'Ich habe keine Glatze!',['ICH HABE KEINE GLATZE!'],.1,None),
('p4','p','k',1.24,.95,'Ich habe eine Glatze!',['ICH HABE EINE GLATZE!'],.1,None),
('k8','k','k',1,1.0,'Er lügt! Er lügt!',['ER LÜGT!','ER LÜGT!'],.25,None)]
# Szenenschnitte: (Zeile, 's'|'e'|Untertitel-Anteil 'c', Versatz)
C=[('k1','c',.7),('o1','s',-.06),('k2','s',-.06),('k2','c',.28),('p1','s',-.08),('k3','s',-.08),('p2','s',-.06),('o2','s',-.08),('k4','s',-.06),('o3','s',-.08),('o3','e',.05),('k5','c',.4),('o4','s',-.5),('o4','e',.1),('k6','s',-.08),('o5','s',-.1),('k7','s',-.35),('p4','s',-.06),('k8','s',-.06)]
F=lambda x: round(round(x*30)/30,4)
t=.05; P={}; L=[]
for i,w,s,h,g,x,u,p,q in Z:
    f=f'{d}/aufnahmen/{i}.wav'; n=sf.info(f).duration if os.path.exists(f) else len(x)*.07
    z=dict(id=i,wer=w,stimme=s,text=x,untertitel=u,gefuehl=g,start=round(t,3))
    if h!=1: z['tonhoehe']=h
    if q: z['pruef']=q
    L.append(z); P[i]=(t,t+n); t+=n+p
sz=[0]+[F(P[i][0]+v*(P[i][1]-P[i][0]) if k=='c' else P[i][k=='e']+v) for i,k,v in C]+[F(t)]
json.dump(dict(nr=21,titel='Mein Papagei hat mich verraten',beschreibung='Kubi sitzt im Verhör. Der einzige Zeuge hat Federn und Kubis Stimme.\n\n#shorts #comedy #animation',szenen=sz,zeilen=L),open(d+'/folge.json','w'),ensure_ascii=False,indent=1)
print('Dauer',sz[-1]); print([(i,a,round(b-a,2)) for i,(a,b) in enumerate(zip(sz,sz[1:]))])
