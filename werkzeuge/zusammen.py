"""python3 werkzeuge/zusammen.py folgen/<nr>: fuegt fertige Szenen aus seg/ und mix.wav neu zusammen, ohne alles zu rendern.
Einzelne Szenen vorher neu: rendern.py folgen/<nr> seg 0 10. Kodiert klein genug fuer GitHub (Filmkorn macht Dateien sonst groesser als 100 MB)."""
import sys,os,re,json,subprocess
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D=os.path.abspath(sys.argv[1]); n=len(json.load(open(D+'/tl.json'))['R'])-1
open(D+'/seg/liste.txt','w').write(''.join(f"file '{D}/seg/s{i:02d}.mp4'\n" for i in range(n)))
o=ROOT+'/videos/'+re.sub(r'[<>:"/\\|?*]','',json.load(open(D+'/folge.json'))['titel'])+'.mp4'
subprocess.run(['ffmpeg','-y','-v','error','-f','concat','-safe','0','-i',D+'/seg/liste.txt','-i',D+'/mix.wav','-map','0:v','-map','1:a','-c:v','libx264','-crf','21','-maxrate','12M','-bufsize','24M','-preset','medium','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-af','loudnorm=I=-14.5:TP=-1.5:LRA=11','-ar','44100','-c:a','aac','-b:a','192k','-movflags','+faststart',o],check=True); print(o,round(os.path.getsize(o)/1e6,1),'MB')
