"""python3 werkzeuge/zeitplan.py folgen/<nr>  ->  tl.json (Schnitte, Mundbewegung, Untertitel) + Warnungen"""
import json, sys, numpy as np, soundfile as sf
d=sys.argv[1].rstrip('/'); fo=json.load(open(d+'/folge.json')); FPS=30
S=fo['szenen']; R=[round(x*FPS)/FPS for x in fo.get('szenen_echt',S)]; DUR=R[-1]; n=round(DUR*FPS)
W=lambda t: float(np.interp(t,S,R)); env={}; caps=[]; last=(0,'')
for z in fo['zeilen']:
    s=W(z['start']); w=z['wer']; env.setdefault(w,[0]*n); ch=z['untertitel']
    if z.get('schrei'): sr=44100; x=np.full(int(z['schrei']*sr),.2)
    else: x,sr=sf.read(f"{d}/aufnahmen/{z['id']}.wav")
    L=len(x)/sr; ref=np.percentile(np.abs(x),97)
    if s<last[0]: print(f"WARNUNG: {z['id']} beginnt vor dem Ende von {last[1]}")
    if s+L>DUR: print(f"WARNUNG: {z['id']} ragt ueber das Videoende")
    cut=[r for r in R if s+.15<r<s+L-.1]
    if cut: print(f"Hinweis: Schnitt bei {cut} mitten in {z['id']}")
    last=(s+L,z['id'])
    for q in range(n):
        a=int((q/FPS-s)*sr)
        if 0<=a<len(x): env[w][q]=float(min(1,np.sqrt((x[max(0,a-sr//50):a+sr//40]**2).mean())/ref*1.5))
    e=np.convolve(x**2,np.ones(sr//25)/(sr//25),'same'); tot=sum(map(len,ch)); acc=0; b=[0]
    for c in ch[:-1]:
        acc+=len(c); g=acc/tot*L; lo,hi=int(max(.1,g-.2)*sr),int(min(L-.1,g+.25)*sr); b.append((lo+int(np.argmin(e[lo:hi])))/sr)
    b.append(min(L+.2,DUR-s)); print(z['id'],f'{s:.2f}-{s+L:.2f}')
    for c,p,q in zip(ch,b,b[1:]): caps.append(dict(t0=round(s+p,3),t1=round(s+q,3),text=c,who=w))
for a,b in zip(caps,caps[1:]): a['t1']=min(a['t1'],b['t0'])   # kein Untertitel ragt in die naechste Zeile
for w in 'ko': env.setdefault(w,[0]*n)
json.dump(dict(dur=DUR,fps=FPS,S=S,R=R,env=env,caps=caps),open(d+'/tl.json','w')); print('Dauer',DUR)
