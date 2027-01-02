"""Erzaehlervideo (engine/knete.js):  python3 werkzeuge/zeitplan_wort.py folgen/<nr>  ->  tl.json
folge.json: zeilen mit "markup" ([k ...] = Rede von Figur k, gelb), optional "pause" (Stille danach); "schnitte": [["szene","zeile:wort"],...]; "nachlauf".
"farben": true faerbt Untertitel je Figur (k weiss, o gelb, m hellblau, e ohne Untertitel fuer eigene Einblendung)."""
import json,re,sys,numpy as np,soundfile as sf
d=sys.argv[1].rstrip('/'); fo=json.load(open(d+'/folge.json')); FPS=30; t=fo.get('vorlauf',.05); W={}; caps=[]; reden=[]; zeilen=[]
for z in fo['zeilen']:
    x,sr=sf.read(f"{d}/aufnahmen/{z['id']}.wav"); L=len(x)/sr; n=sr//100; e=np.array([np.sqrt((x[i*n:i*n+n]**2).mean()) for i in range(len(x)//n)]); e=np.convolve(e,np.ones(3)/3,'same')
    ws=[]                                             # (wort, sprecher)
    for m in re.finditer(r'\[(\w) ([^\]]*)\]|([^\[]+)',z['markup']):
        ws+=[(w,m.group(1) or '') for w in (m.group(2) or m.group(3) or '').split()]
    ph=[[0]]
    for i in range(1,len(ws)):
        if ws[i-1][0][-1] in '.,!?:': ph.append([i])
        else: ph[-1].append(i)
    g=lambda i: len(ws[i][0])+1.2; tot=sum(g(i) for i in range(len(ws)))
    leise=e<.07*np.percentile(e,97); st=[]; i=0      # Pausen >= 60 ms
    while i<len(e):
        if leise[i]:
            j=i
            while j<len(e) and leise[j]: j+=1
            if j-i>=6 and i>5 and j<len(e)-5: st.append((i/100,j/100))
            i=j
        else: i+=1
    gr=[(0,0)]; acc=0
    for q in ph[:-1]:
        acc+=sum(g(i) for i in q); s=acc/tot*L
        c=[p for p in st if p[0]>gr[-1][1]+.12 and abs((p[0]+p[1])/2-s)<.55]; gr.append(max(c,key=lambda p:(p[1]-p[0])-.35*abs((p[0]+p[1])/2-s)) if c else (s,s))
    gr.append((L,L)); tw=[]
    for k,q in enumerate(ph):
        a,b=gr[k][1],gr[k+1][0]; s=sum(g(i) for i in q); acc=0
        for i in q: tw.append(a+(b-a)*acc/s); acc+=g(i)
    for i,y in enumerate(tw): W[f"{z['id']}:{i}"]=t+y
    W[z['id']]=t; W[z['id']+':ende']=t+L; zeilen.append(dict(id=z['id'],start=round(t,3),ende=round(t+L,3)))
    c=[]
    for i,(w,s) in enumerate(ws):
        if c and (s!=c[-1][1] or c[-1][0][-1] in '.,!?:' or len(c)>=3 or len(' '.join(a[0] for a in c+[(w,s)]))>17): caps.append(c); c=[]
        c.append((w,s,t+tw[i]))
    caps.append(c); caps[-1].append(t+L+.12)
    for q in sorted(set(s for _,s in ws if s)):
        ii=[i for i,(_,s) in enumerate(ws) if s==q]; a=tw[ii[0]]; b=tw[ii[-1]+1] if ii[-1]+1<len(tw) else L; reden.append((q,t,a,b,x,sr))
    t+=L+z.get('pause',.05)
DUR=round((t+fo.get('nachlauf',.4))*FPS)/FPS; n=round(DUR*FPS); C=[]
for i,c in enumerate(caps):
    ende=c.pop() if not isinstance(c[-1],tuple) else None; nx=caps[i+1][0][2] if i+1<len(caps) else DUR
    C.append(dict(t0=round(c[0][2]-.02,3),t1=round(min(nx-.02,ende or 1e9),3),q=int(bool(c[0][1])),f=c[0][1],w=[dict(x=w.rstrip('.,:;'),t=round(a,3)) for w,_,a in c]))
env={}
for q,t0,a,b,x,sr in reden:
    r=np.percentile(np.abs(x),97); v=env.setdefault(q,[0]*n)
    for f in range(n):
        u=f/FPS-t0
        if a-.03<=u<b+.03: i=int(u*sr); y=x[max(0,i-sr//50):i+sr//40]; v[f]=round(float(min(1,np.sqrt((y**2).mean())/r*1.6)),3) if len(y) else 0
def zeit(c):
    m=re.match(r'(.+?)([+-][\d.]+)?$',c); return W[m.group(1)]+float(m.group(2) or 0)
S=[[k,zeit(c)] for k,c in fo.get('schnitte',[])]; Rr=[0]+[round(max(0,s-.03)*FPS)/FPS for _,s in S[1:]]+[DUR]
for (k,_),a,b in zip(S,Rr,Rr[1:]):
    if b-a<.45: print('KURZ' if b>a else 'FEHLER',k,round(b-a,2))
json.dump(dict(dur=DUR,fps=FPS,farben=fo.get('farben',False),S=Rr,R=Rr,namen=[k for k,_ in S],caps=C,env=env,zeilen=zeilen,worte={k:round(v,3) for k,v in W.items()}),open(d+'/tl.json','w'),ensure_ascii=False)
print('Dauer',round(DUR,2),'Szenen',len(S),'Schnitt alle',round(DUR/max(1,len(S)),2),'s'); 
if '-v' in sys.argv: print(' '.join(f"{c['t0']:.2f}:{' '.join(w['x'] for w in c['w'])} |" for c in C))
