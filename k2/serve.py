# serve the game: python3 k2/serve.py [port]. Like python3 -m http.server, but with room for all the files the page asks for at once: that one takes five waiting connections and drops the rest, and then the page can stay at "Loading"
import http.server,functools,sys,pathlib
class Server(http.server.ThreadingHTTPServer):request_queue_size=128
class Fresh(http.server.SimpleHTTPRequestHandler):
    def end_headers(s):s.send_header('Cache-Control','no-cache');super().end_headers()
    def log_message(s,*a):pass
if __name__=='__main__':
    port=int(sys.argv[1]) if len(sys.argv)>1 else 8000;print(f'http://localhost:{port}',flush=True);Server(('127.0.0.1',port),functools.partial(Fresh,directory=pathlib.Path(__file__).resolve().parent.parent/'site')).serve_forever()
