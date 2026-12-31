# serve the game: python3 k2/serve.py [port] [file of the best times]. Like python3 -m http.server, but with room for all the files the page asks for at once: that one takes five waiting connections and drops the rest, and then the page can stay at "Loading"
# it also keeps the best times (site/board.js) in a small SQLite file, times.db beside site/ or the one that is named. Two addresses: GET /board/top?road=kueblis gives the lines of a road, the best first. POST /board/add takes one line {road,name,time,falls,players,date} and answers with the same list
# a name has one line on each road, its best, and one more for each vehicle but the longboard: there the road is called kueblis~cruise (site/roads.js, tagged). A road is known here by its run file, which also says how fast Nico can be: nobody is faster than half of that
import http.server,functools,sys,pathlib,sqlite3,json,re,math,datetime,contextlib,urllib.parse
ROOT=pathlib.Path(__file__).resolve().parent.parent;KEEP=100;BODY=400   # so many names on a road, so many bytes for a line
TABLE='CREATE TABLE IF NOT EXISTS best(road TEXT NOT NULL,name TEXT NOT NULL COLLATE NOCASE,time REAL NOT NULL,falls INTEGER NOT NULL,players INTEGER NOT NULL,date TEXT NOT NULL,PRIMARY KEY(road,name))'
FIELDS='road,name,time,falls,players,date'.split(',');BUILDS='slim','strong','heavy'   # build, which of these rode, may be there or not (site/builds.js)
class Refused(Exception):pass
def need(ok,code=400):
    if not ok:raise Refused(code)
def least(road):
    need(isinstance(road,str) and re.fullmatch('[a-z]{1,20}(~[a-z]{1,6})?',road));road=road.split('~')[0];f=ROOT/'site'/f'run-{road}.js';need(f.is_file());m=re.search(r'\bNICO:\{[^}]*?\bFASTEST:([\d.]+)',f.read_text('utf-8'));need(m);return float(m[1])/2
def line(e):
    need(isinstance(e,dict) and set(e)-{'build'}==set(FIELDS) and e.get('build',BUILDS[0]) in BUILDS);n,t=e['name'],e['time'];whole=lambda x,a,b:type(x) is int and a<=x<=b
    need(isinstance(n,str) and 1<=len(n)<=12 and n==n.strip() and n.isprintable());need(type(t) in(int,float) and math.isfinite(t) and least(e['road'])<=t<=36000);need(whole(e['falls'],0,999) and whole(e['players'],1,4));need(isinstance(e['date'],str) and re.fullmatch(r'\d{4}-\d\d-\d\d',e['date'],re.A))
    try:datetime.date.fromisoformat(e['date'])
    except ValueError:raise Refused(400)
    return[e.get(k) for k in(*FIELDS,'build')]
# every request has a connection of its own, and what belongs together is one transaction: two at once wait for each other
@contextlib.contextmanager
def open_(file):
    with contextlib.closing(sqlite3.connect(file,timeout=5)) as c:
        with c:
            c.execute(TABLE);new=lambda:all(r[1]!='build' for r in c.execute('PRAGMA table_info(best)'))
            if new():   # a file from before the builds
                c.execute('BEGIN IMMEDIATE')
                if new():c.execute('ALTER TABLE best ADD COLUMN build TEXT')
            yield c
def top(c,road):return[{k:v for k,v in zip((*FIELDS,'build'),r) if v is not None} for r in c.execute('SELECT road,name,time,falls,players,date,build FROM best WHERE road=? ORDER BY time,date,rowid LIMIT ?',(road,KEEP))]
def add(c,l):
    c.execute('INSERT INTO best(road,name,time,falls,players,date,build) VALUES(?,?,?,?,?,?,?) ON CONFLICT(road,name) DO UPDATE SET name=excluded.name,time=excluded.time,falls=excluded.falls,players=excluded.players,date=excluded.date,build=excluded.build WHERE excluded.time<best.time',l)
    c.execute('DELETE FROM best WHERE road=? AND rowid NOT IN(SELECT rowid FROM best WHERE road=? ORDER BY time,date,rowid LIMIT ?)',(l[0],l[0],KEEP))
class Server(http.server.ThreadingHTTPServer):request_queue_size=128
class Fresh(http.server.SimpleHTTPRequestHandler):
    times=ROOT/'times.db'
    def end_headers(s):s.send_header('Cache-Control','no-cache');super().end_headers()
    def log_message(s,*a):pass
    # only a page of this server may ask: not one from elsewhere that is open in the same browser
    def ours(s):h=s.headers.get('Host','');need(re.fullmatch(r'(localhost|127\.0\.0\.1)(:\d+)?',h) and s.headers.get('Origin','http://'+h)=='http://'+h,403)
    def answer(s,work):
        try:s.ours();code,o=200,{'lines':work()}
        except Refused as e:code,o=e.args[0],{'refused':e.args[0]}
        except sqlite3.Error as e:code,o=500,{'refused':500};print('best times:',e,file=sys.stderr,flush=True)
        b=json.dumps(o).encode();s.send_response(code);s.send_header('Content-Type','application/json');s.send_header('Content-Length',str(len(b)));s.end_headers();s.wfile.write(b)
    # a film is asked for in pieces, or the browser cannot go to and fro in it
    def piece(s):
        m=re.fullmatch(r'bytes=(\d+)-(\d*)',s.headers.get('Range',''));f=pathlib.Path(s.translate_path(s.path))
        if not m or not f.is_file():return False
        n=f.stat().st_size;a=int(m[1]);b=min(int(m[2] or n-1),n-1)
        if a>b:s.send_error(416);return True
        s.send_response(206);s.send_header('Content-Type',s.guess_type(str(f)));s.send_header('Accept-Ranges','bytes');s.send_header('Content-Range',f'bytes {a}-{b}/{n}');s.send_header('Content-Length',str(b-a+1));s.end_headers()
        try:
            with open(f,'rb') as o:
                o.seek(a);l=b-a+1
                while l>0 and (d:=o.read(min(l,1<<18))):s.wfile.write(d);l-=len(d)
        except(BrokenPipeError,ConnectionResetError):pass
        return True
    def do_GET(s):
        u=urllib.parse.urlsplit(s.path)
        if u.path!='/board/top':return s.piece() or super().do_GET()
        def work():
            road=(urllib.parse.parse_qs(u.query).get('road') or[''])[0];least(road)
            with open_(s.times) as c:return top(c,road)
        s.answer(work)
    def do_POST(s):
        if s.path!='/board/add':return s.send_error(404)
        def work():
            n=s.headers.get('Content-Length','');need(s.headers.get_content_type()=='application/json',415);need(re.fullmatch('[0-9]{1,6}',n) and 0<int(n)<=BODY,413)
            try:l=line(json.loads(s.rfile.read(int(n))))
            except(ValueError,RecursionError):raise Refused(400)
            with open_(s.times) as c:add(c,l);return top(c,l[0])
        s.answer(work)
def server(port=8000,times=None):return Server(('127.0.0.1',port),functools.partial(type('Fresh',(Fresh,),{'times':times} if times else {}),directory=ROOT/'site'))
if __name__=='__main__':
    srv=server(int(sys.argv[1]) if len(sys.argv)>1 else 8000,sys.argv[2] if len(sys.argv)>2 else None);print(f'http://localhost:{srv.server_port}',flush=True)
    try:srv.serve_forever()
    except KeyboardInterrupt:pass
