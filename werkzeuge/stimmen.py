"""python3 werkzeuge/stimmen.py folgen/<nr> [id ...]  (startet selbst die Sprachumgebung .stimme)
Spricht alle Zeilen aus folge.json, prueft jede mit Spracherkennung, wiederholt Fehlversuche, schneidet Stille ab.
Dialekt: "text" in Mundart schreiben, dazu "pruef" auf Hochdeutsch zum Vergleichen. Optional je Zeile: "stimme": "k"/"o" (andere Referenzstimme als "wer"), "tonhoehe": 0.88 (tiefer und langsamer)."""
import sys,os,json,re,difflib,subprocess
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); PY=ROOT+'/.stimme/bin/python'
if os.path.abspath(sys.prefix)!=ROOT+'/.stimme': sys.exit(subprocess.call([PY,*sys.argv]))
import torch,numpy as np,soundfile as sf,sherpa_onnx
from scipy.signal import resample_poly
import chatterbox.mtl_tts as m
d=sys.argv[1].rstrip('/'); ids=sys.argv[2:]; REF={'k':ROOT+'/stimmen/kubi.wav','o':ROOT+'/stimmen/alter-kubi.wav'}
torch.set_num_threads(2); tts=m.ChatterboxMultilingualTTS.from_pretrained('cpu')
b=ROOT+'/.modelle/sherpa-onnx-whisper-small/small-'
asr=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=b+'encoder.int8.onnx',decoder=b+'decoder.int8.onnx',tokens=b+'tokens.txt',language='de',task='transcribe',num_threads=2)
norm=lambda s: re.sub(r'[^a-zäöüß ]','',s.lower()).replace('siehst du','siehste').replace('habe','hab').replace('schreibe','schreib').strip()
def hoeren(x,sr):
    s=asr.create_stream(); s.accept_waveform(sr,np.concatenate([np.zeros(sr//3),x,np.zeros(sr//2)]).astype('float32')); asr.decode_stream(s); return s.result.text
def schneiden(x,sr):
    n=sr//50; e=np.array([np.sqrt((x[j:j+n]**2).mean()) for j in range(0,len(x)-n,n)]); on=np.where(e>.08*e.max())[0]; seg=[[on[0],on[0]]]
    for i in on[1:]:
        if i-seg[-1][1]>20: seg.append([i,i])
        else: seg[-1][1]=i
    while len(seg)>1 and e[seg[-1][0]:seg[-1][1]+1].max()<.3*e.max(): seg.pop()
    a,z=max(0,seg[0][0]*n-sr//25),min(len(x),(seg[-1][1]+4)*n); y=x[a:z].copy(); k=int(.05*sr); y[-k:]*=np.linspace(1,0,k); return y
os.makedirs(d+'/aufnahmen',exist_ok=True); schlecht=[]
for z in json.load(open(d+'/folge.json'))['zeilen']:
    if z.get('schrei') or (ids and z['id'] not in ids): continue
    best=None
    for seed,cfg in ((3,.35),(7,.35),(1,.5),(11,.5),(5,.5),(21,.6),(33,.4),(42,.6)):
        torch.manual_seed(seed); w=tts.generate(z['text'],language_id='de',audio_prompt_path=REF[z.get('stimme',z['wer'])],exaggeration=z.get('gefuehl',.7),cfg_weight=cfg).squeeze().numpy()
        x=schneiden(w,tts.sr); h=hoeren(x,tts.sr); r=max(difflib.SequenceMatcher(None,norm(q),norm(h)).ratio() for q in (z['text'],z.get('pruef',z['text']))); lang=len(x)/tts.sr>.6+.085*len(z['text'])
        if lang: r-=.3
        if best is None or r>best[0]: best=(r,x,h,seed)
        if r>=(.82 if 'pruef' in z else .88): break
    r,x,h,seed=best; y=resample_poly(x,44100,int(tts.sr*z.get('tonhoehe',1))); sf.write(f"{d}/aufnahmen/{z['id']}.wav",y/np.abs(y).max()*.9,44100)
    print(f"{z['id']} {len(y)/44100:.2f}s Treffer {r:.2f} Versuch {seed}: {h}",flush=True)
    if r<.8: schlecht.append(z['id'])
print('PRUEFEN (Text umformulieren und erneut sprechen):' if schlecht else 'Alle Zeilen verstaendlich',schlecht or '')
