"""Schreibt folge.json (Wort-Untertitel, werkzeuge/zeitplan_wort.py). Szenen: A Garten, B Dach, C Schlafzimmer hell, D dunkel, E Garten dunkel; R1 bis R3 = Zurueckspulen."""
import json,os
d=os.path.dirname(os.path.abspath(__file__))
Z=[ # id, wer, text, gefuehl, tonhoehe, pause danach
 ('k1','k','Der Mond ist abgestürzt, und ich war es nicht!',.95,1,.06),
 ('o1','o','Du hast noch das Seil in der Hand!',.8,1,.06),
 ('k2','k','Das ist gar nicht mein Seil!',.9,1,.08),
 ('m1','m','Du hast mich vom Himmel gezogen!',.8,.86,.22),
 ('e1','e','Fünf Minuten vorher.',.4,.94,.3),
 ('k3','k','Geh endlich aus, du blöde Lampe!',.95,1,.06),
 ('o2','o','Das ist der Mond! Der hat keinen Schalter!',.85,1,.08),
 ('k4','k','Dann ziehe ich eben den Stecker!',.9,1,.75),
 ('e2','e','Eine Stunde vorher.',.4,.94,.3),
 ('k5','k','Mach das Licht aus! Ich will schlafen!',.95,1,.06),
 ('o3','o','Mach doch einfach den Vorhang zu!',.8,1,.06),
 ('k6','k','Niemals! Der Mond hat angefangen!',.95,1,.3),
 ('e3','e','Ganz am Anfang.',.4,.94,.4),
 ('k7','k','Hilfe, ist das dunkel! Kann bitte jemand Licht anmachen?',.8,1,.3),
 ('m2','m','Aber natürlich, mein Freund.',.6,.86,.3),
 ('k8','k','Danke! Du bist der Beste!',.8,1,.55),
 ('k9','k','Jetzt ist es ja schon wieder dunkel!',.8,1,.35),
 ('m3','m','Dann steck doch den Stecker wieder rein!',.8,.86,.2),
]
SCH=[['A','k1'],['A2','o1-0.03'],['A3','k2-0.03'],['A4','m1-0.03'],['R1','e1-0.15'],['B','k3-0.1'],['B2','o2-0.03'],['B3','k4-0.03'],['R2','e2-0.1'],['C','k5-0.1'],['C2','o3-0.03'],['C3','k6-0.03'],['R3','e3-0.1'],['D','k7-0.2'],['D2','m2-0.12'],['D3','k8-0.03'],['E','k9-0.3'],['E2','m3-0.1']]
ST={'k':'k','o':'o','e':'o','m':'k'}
zs=[]
for i,w,tx,g,h,p in Z:
    z=dict(id=i,wer=w,stimme=ST[w],text=tx,markup=f'[{w} {tx}]',gefuehl=g,pause=p)
    if h!=1: z['tonhoehe']=h
    zs.append(z)
json.dump(dict(nr=25,titel='Das mit dem Mond war ich nicht',beschreibung='Der Mond liegt im Garten. Kubi hat eine Erklärung. Und ein Seil.\n\n#shorts #comedy #animation',farben=True,nachlauf=1.0,schnitte=SCH,zeilen=zs),open(d+'/folge.json','w'),ensure_ascii=False,indent=1)
