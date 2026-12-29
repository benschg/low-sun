# the voice recorder: python3 voice/serve.py [port], opens http://localhost:8010. The page is index.html and voice.js beside this file
# what is recorded stays as it was, with all edits beside it, in voice-takes/ of the main folder, also when this runs in a worktree. Git leaves that folder out (the repository is public)
# what is ticked "in the game" is written finished to site/assets/voice/<who>-<line>-<number>.wav of the folder this runs in, with a list of them in voices.json
import base64,http.server,json,os,pathlib,re,shlex,subprocess,sys,tempfile,threading,urllib.parse,webbrowser
HERE=pathlib.Path(__file__).resolve().parent;ROOT=HERE.parent;GAME=pathlib.Path(os.environ.get('VOICE_GAME') or ROOT/'site/assets/voice');BIG=64<<20
def main_folder():
    try:
        d=subprocess.run(['git','rev-parse','--path-format=absolute','--git-common-dir'],cwd=ROOT,capture_output=True,text=True,check=True).stdout.strip()
        if pathlib.Path(d).name=='.git':return pathlib.Path(d).parent
    except(OSError,subprocess.CalledProcessError):pass
    return ROOT
TAKES=pathlib.Path(os.environ.get('VOICE_TAKES') or main_folder()/'voice-takes');LIST=TAKES/'list.json'
PAGE={'/':(HERE/'index.html','text/html; charset=utf-8'),'/voice.js':(HERE/'voice.js','text/javascript; charset=utf-8')}
TAKE=re.compile(r'/takes/([a-z0-9]{6,20})\.wav');MADE=re.compile(r'/game/([a-z0-9_]+-[a-z0-9_]+-\d+)\.wav');LOCK=threading.Lock()
class Refused(Exception):pass
# the voices made by the computer (life/voices/speak.py), if voice/setup.sh has been run. the model starts with the first order, takes about 4 GB of memory, and goes again after five minutes without one
class Maker:
    tool=pathlib.Path(os.environ.get('VOICE_TOOL') or main_folder()/'.tools/voice');own=shlex.split(os.environ.get('VOICE_MAKER',''));lock=threading.Lock();run=None;rest=None
    def there(s):return bool(s.own) or (s.tool/'env/bin/python').exists() and (s.tool/'hf').is_dir()
    def end(s):
        p,s.run=s.run,None
        if p:p.kill();p.wait();p.stdin.close();p.stdout.close()
    def idle(s):
        if s.lock.acquire(blocking=False):
            try:s.end()
            finally:s.lock.release()
    # one after the other. gives back the pieces as files, or nothing if they could not be told apart
    def make(s,voice,lines,seed):
        with s.lock,tempfile.TemporaryDirectory() as d:
            if s.rest:s.rest.cancel()
            if not s.run or s.run.poll() is not None:
                s.end();s.run=subprocess.Popen(s.own or [str(s.tool/'env/bin/python'),str(ROOT/'life/voices/speak.py'),'--serve'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,text=True,encoding='utf-8',env={**os.environ,'HF_HOME':str(s.tool/'hf'),'HF_HUB_OFFLINE':'1'})
            late=threading.Timer(180,s.run.kill);late.start()
            try:s.run.stdin.write(json.dumps({'voice':voice,'lines':lines,'seed':seed,'to':d+'/v'})+'\n');s.run.stdin.flush();a=json.loads(s.run.stdout.readline() or '{"error":"the voice maker has stopped"}')
            except OSError:a={'error':'the voice maker has stopped'}
            finally:late.cancel()
            s.rest=threading.Timer(300,s.idle);s.rest.daemon=True;s.rest.start()
            if 'error' in a:raise OSError(a['error'])
            return[pathlib.Path(f).read_bytes() for f in a['files']]
MAKER=Maker()
def write(f,b):
    f.parent.mkdir(parents=True,exist_ok=True);t=f.with_name(f.name+'.part');t.write_bytes(b);os.replace(t,f)
def ready():
    TAKES.mkdir(parents=True,exist_ok=True);i=TAKES/'.gitignore'
    if not i.exists():i.write_text('*\n')
def files():return sorted(f.stem for f in GAME.glob('*.wav')) if GAME.is_dir() else []
# the list for the game: {who:{line:[files]}}
def index():
    o={}
    for n in files():
        p=n.split('-')
        if len(p)==3:o.setdefault(p[0],{}).setdefault(p[1],[]).append(n+'.wav')
    if o or (GAME/'voices.json').exists():write(GAME/'voices.json',(json.dumps(o,indent=1)+'\n').encode())
class Page(http.server.BaseHTTPRequestHandler):
    def log_message(s,*a):pass
    def send(s,code,b=b'{}',kind='application/json'):
        s.send_response(code);s.send_header('Content-Type',kind);s.send_header('Content-Length',str(len(b)));s.send_header('Cache-Control','no-store');s.end_headers()
        if s.command!='HEAD':s.wfile.write(b)
    def file(s,f,kind):s.send(200,f.read_bytes(),kind) if f.is_file() else s.send(404)
    # only the page of this server may ask, not one from elsewhere that is open in the same browser
    def ours(s):
        h=s.headers.get('Host','')
        if not re.fullmatch(r'(localhost|127\.0\.0\.1)(:\d+)?',h) or s.headers.get('Origin','http://'+h)!='http://'+h:raise Refused(403)
    def body(s):
        n=s.headers.get('Content-Length','')
        if not re.fullmatch(r'\d{1,9}',n) or int(n)>BIG:s.close_connection=True;raise Refused(413)
        return s.rfile.read(int(n))
    def wav(s):
        b=s.body()
        if b[:4]!=b'RIFF' or b[8:12]!=b'WAVE':raise Refused(415)
        return b
    def handle_(s,work):
        try:s.ours();work(urllib.parse.urlsplit(s.path).path)
        except Refused as e:s.send(e.args[0])
        except OSError as e:print('voice:',e,file=sys.stderr,flush=True);s.send(500,json.dumps({'error':e.strerror or str(e)}).encode())
    def do_GET(s):s.handle_(s.get)
    def do_PUT(s):s.handle_(s.put)
    def do_DELETE(s):s.handle_(s.delete)
    def do_POST(s):s.handle_(s.post)
    # a voice by the computer: {voice,lines,seed} gives {files}, one a line
    def post(s,p):
        if p!='/speak':raise Refused(404)
        b=s.body()
        try:o=json.loads(b);v,l,n=o['voice'],o['lines'],o['seed'];assert type(v) is str and 0<len(v)<=1000 and type(n) is int and 0<=n<2**31 and 0<len(l)<=6 and all(type(q) is str and 0<len(q)<=200 for q in l)
        except(ValueError,KeyError,TypeError,AssertionError):raise Refused(400)
        if not MAKER.there():raise OSError('it is not set up yet: sh voice/setup.sh')
        s.send(200,json.dumps({'files':[base64.b64encode(f).decode() for f in MAKER.make(v,l,n)]}).encode())
    def get(s,p):
        if p in PAGE:return s.file(*PAGE[p])
        if p=='/list':
            l=json.loads(LIST.read_text('utf-8')) if LIST.exists() else None
            return s.send(200,json.dumps({'list':l,'files':files(),'takes':str(TAKES),'game':str(GAME),'maker':MAKER.there()}).encode())
        if m:=TAKE.fullmatch(p):return s.file(TAKES/(m[1]+'.wav'),'audio/wav')
        if m:=re.fullmatch(r'/ride/([a-z_]+)\.mp3',p):return s.file(ROOT/'site/assets'/(m[1]+'.mp3'),'audio/mpeg')
        s.send(404)
    def put(s,p):
        if p=='/list':
            b=s.body()
            try:l=json.loads(b);rev=l['rev'];assert type(rev) is int and isinstance(l['cast'],list)
            except(ValueError,KeyError,TypeError,AssertionError):raise Refused(400)
            with LOCK:
                # two windows: the one that does not know the newest list may not write over it
                if LIST.exists():
                    if json.loads(LIST.read_text('utf-8'))['rev']!=rev-1:raise Refused(409)
                    write(TAKES/'list-before.json',LIST.read_bytes())
                write(LIST,b)
        elif m:=TAKE.fullmatch(p):write(TAKES/(m[1]+'.wav'),s.wav())
        elif m:=MADE.fullmatch(p):
            b=s.wav()
            with LOCK:write(GAME/(m[1]+'.wav'),b);index()
        else:raise Refused(404)
        s.send(200)
    def delete(s,p):
        m=MADE.fullmatch(p)
        if not m:raise Refused(404)
        with LOCK:(GAME/(m[1]+'.wav')).unlink(missing_ok=True);index()
        s.send(200)
if __name__=='__main__':
    ready();port=int(sys.argv[1]) if len(sys.argv)>1 else 8010
    try:srv=http.server.ThreadingHTTPServer(('127.0.0.1',port),Page)
    except OSError as e:sys.exit(f'port {port}: {e.strerror}. Is the recorder running already? Otherwise: python3 voice/serve.py {port+1}')
    url=f'http://localhost:{port}';print(f'{url}\nrecordings: {TAKES}\nfor the game: {GAME}\nCtrl+C stops it',flush=True)
    if not os.environ.get('VOICE_QUIET'):webbrowser.open(url)
    try:srv.serve_forever()
    except KeyboardInterrupt:pass
    finally:MAKER.end()
