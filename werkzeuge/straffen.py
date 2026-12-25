"""python3 werkzeuge/straffen.py <roh-ordner> <ziel-ordner> [tempo]: Pausen auf 0.16 s kuerzen, Nachklapper abschneiden, schneller sprechen (gleiche Tonhoehe)."""
import glob,subprocess,os,sys,tempfile,soundfile as sf,numpy as np
roh,ziel=sys.argv[1:3]; tempo=float(sys.argv[3]) if len(sys.argv)>3 else 1.09; tmp=tempfile.mktemp('.wav')
for f in sorted(glob.glob(roh+'/*.wav')):
    x,sr=sf.read(f); n=sr//100; e=np.convolve([np.sqrt((x[i*n:i*n+n]**2).mean()) for i in range(len(x)//n)],np.ones(3)/3,'same'); q=e<.05*np.percentile(e,97); st=[]; i=0
    while i<len(q):
        j=i
        while j<len(q) and q[j]==q[i]: j+=1
        st.append((bool(q[i]),i,j)); i=j
    while st and st[-1][0]: st.pop()
    if len(st)>2 and st[-1][2]-st[-1][1]<18 and st[-2][2]-st[-2][1]>=22: st=st[:-2]; print('Nachklapper weg:',os.path.basename(f))
    if st[0][0]: st=st[1:]
    y=[]
    for s,a,b in st: y.append(x[a*n:b*n] if not s or b-a<=16 else np.concatenate([x[a*n:(a+8)*n],x[(b-8)*n:b*n]]))
    y=np.concatenate(y+[x[st[-1][2]*n:(st[-1][2]+5)*n]]); k=int(.03*sr); y[-k:]*=np.linspace(1,0,k); sf.write(tmp,y,sr); subprocess.run(['ffmpeg','-y','-v','error','-i',tmp,'-af',f'atempo={tempo}','-ar','44100',ziel+'/'+os.path.basename(f)],check=True)
os.remove(tmp)
