"""Standbilder:  python3 werkzeuge/rendern.py folgen/<nr> bilder 0 1.2 3.4 ...   -> folgen/<nr>/pruefung.jpg
Ganzes Video: python3 werkzeuge/rendern.py folgen/<nr> video                  -> videos/<Titel>.mp4 (2 Prozesse, ca. 6 min)"""
import sys,os,re,json,base64,time,threading,http.server,subprocess
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D=os.path.abspath(sys.argv[1]); FPS=30
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
    def translate_path(s,p):
        p=p.split('?')[0]
        for a,b in (('/folge/',D),('/engine/',ROOT+'/engine'),('/node_modules/',ROOT+'/node_modules')):
            if p.startswith(a) and '..' not in p: return os.path.join(b,p[len(a):])
        return '/nonexistent'
def page(p):
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),H); threading.Thread(target=s.serve_forever,daemon=True).start()
    b=p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--use-angle=swiftshader','--use-gl=angle','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
    pg=b.new_page(viewport={'width':1100,'height':800}); pg.on('pageerror',lambda e:print('FEHLER',e,flush=True))
    pg.goto(f'http://127.0.0.1:{s.server_port}/engine/index.html'); pg.wait_for_function('window.ready===true',timeout=90000); return pg
jpg=lambda pg,t: base64.b64decode(pg.evaluate(f'frame({t})').split(',')[1])
def segs(ids):
    os.makedirs(D+'/seg',exist_ok=True)
    with sync_playwright() as p:
        pg=page(p); e=[round(x*FPS) for x in pg.evaluate('SHOTS')]
        for i in ids:
            if i>=len(e)-1: continue
            tmp=f'{D}/seg/tmp_{i}.mp4'; ff=subprocess.Popen(['ffmpeg','-y','-v','error','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-crf','17','-preset','veryfast','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-video_track_timescale','15360',tmp],stdin=subprocess.PIPE)
            for f in range(e[i],e[i+1]): ff.stdin.write(jpg(pg,f/FPS))
            ff.stdin.close()
            if ff.wait()==0: os.rename(tmp,f'{D}/seg/s{i:02d}.mp4'); print('Szene',i,flush=True)
m=sys.argv[2]
if m=='bilder':
    ts=[float(x) for x in sys.argv[3:]]
    with sync_playwright() as p:
        pg=page(p)
        for k,t in enumerate(ts): open(f'/tmp/pb{k:02d}.jpg','wb').write(jpg(pg,t))
    r=-(-len(ts)//5); subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/pb%02d.jpg','-frames:v','1','-vf',f'trim=end_frame={len(ts)},scale=360:-1,tile=5x{r}',D+'/pruefung.jpg'],check=True); print(D+'/pruefung.jpg')
elif m=='seg': segs([int(x) for x in sys.argv[3:]])
else:
    subprocess.run(f'rm -rf "{D}/seg"',shell=True); n=len(json.load(open(D+'/tl.json'))['R'])-1; only=lambda o:[str(i) for i in range(o,n,2)]
    ps=[subprocess.Popen([sys.executable,__file__,D,'seg',*only(o)]) for o in (0,1)]
    assert all(p.wait()==0 for p in ps); fs=[f'{D}/seg/s{i:02d}.mp4' for i in range(n)]; assert all(map(os.path.exists,fs)),'Szene fehlt'
    open(D+'/seg/liste.txt','w').write(''.join(f"file '{f}'\n" for f in fs))
    t=re.sub(r'[<>:"/\\|?*]','',json.load(open(D+'/folge.json'))['titel']); o=f'{ROOT}/videos/{t}.mp4'; os.makedirs(ROOT+'/videos',exist_ok=True)
    subprocess.run(['ffmpeg','-y','-v','error','-f','concat','-safe','0','-i',D+'/seg/liste.txt','-i',D+'/mix.wav','-map','0:v','-map','1:a','-c:v','copy','-af','loudnorm=I=-14.5:TP=-1.5:LRA=11','-ar','44100','-c:a','aac','-b:a','192k','-movflags','+faststart',o],check=True); print(o)
