"""python3 folgen/019-.../drehbuch.py  -> schreibt folge.json. Pausen und Abschnitte haengen an den echten Laengen der Aufnahmen."""
import json,os,soundfile as sf
d=os.path.dirname(os.path.abspath(__file__))
# id, wer, gefuehl, text, untertitel, pause danach
Z=[('k1','k',1.0,'Keine Panik! Deine Wohnung steht nur ein bisschen unter Wasser.',['KEINE PANIK!','DEINE WOHNUNG STEHT','NUR EIN BISSCHEN','UNTER WASSER.'],.12),
('k2','k',.9,'Ich wollte doch nur deine Blumen gießen!',['ICH WOLLTE DOCH NUR','DEINE BLUMEN GIESSEN!'],.25),
('k3','k',.8,'So! Der Wasserhahn ist jetzt ab.',['SO!','DER WASSERHAHN','IST JETZT AB.'],.4),
('k4','k',1.0,'Einen Klempner? Brauche ich nicht!',['EINEN KLEMPNER?','BRAUCHE ICH NICHT!'],1.0),
('k5','k',.7,'Dein Goldfisch ist wirklich sehr nett.',['DEIN GOLDFISCH','IST WIRKLICH','SEHR NETT.'],.9),
('k6','k',.9,'Dein Fisch und ich haben alles im Griff!',['DEIN FISCH UND ICH','HABEN ALLES IM GRIFF!'],.6),
('o1','o',.5,'Kubi? Ich habe gar keinen Goldfisch.',['KUBI?','ICH HABE GAR','KEINEN GOLDFISCH.'],.55),
('k7','k',.8,'Und wer ist dann das?',['UND WER IST DANN DAS?'],.3),
('o2','o',.6,'Du hast einen Goldfisch.',['DU HAST','EINEN GOLDFISCH.'],1.1),
('k8','k',.6,'Deshalb hat mein Schlüssel gepasst!',['DESHALB','HAT MEIN SCHLÜSSEL','GEPASST.'],.6),
('o3','o',.6,'Und wer gießt jetzt meine Blumen?',['UND WER GIESST JETZT','MEINE BLUMEN?'],.2),
('k9','k',1.0,'Ich komme sofort rüber!',['ICH KOMME','SOFORT RÜBER!'],.12),
('o4','o',1.0,'Nein! Bleib bloß da!',['NEIN!','BLEIB BLOSS DA!'],1.0)]
F=lambda x: round(round(x*30)/30,4)
t=.05; P={}; L=[]
for i,w,g,x,u,p in Z:
    f=f'{d}/aufnahmen/{i}.wav'; n=sf.info(f).duration if os.path.exists(f) else len(x)*.065
    L.append(dict(id=i,wer=w,text=x,untertitel=u,gefuehl=g,start=round(t,3))); P[i]=(t,t+n); t+=n+p
# Eine Einstellung ohne Schnitt: "szenen" sind hier nur Abschnitte zum Rendern
sz=[0]+[F(P[i][0]-.05) for i in ('k2','k3','k4','k5','k6','o1','k7','o2','k8','o3','k9','o4')]+[F(t)]
json.dump(dict(nr=19,titel='Ich sollte nur die Blumen gießen',beschreibung='Kubi sollte nur kurz die Blumen gießen. Jetzt schickt er Sprachnachrichten.\n\n#shorts #comedy #animation',szenen=sz,zeilen=L),open(d+'/folge.json','w'),ensure_ascii=False,indent=1)
print('Dauer',sz[-1]); print({i:(round(a,2),round(b,2)) for i,(a,b) in P.items()})
