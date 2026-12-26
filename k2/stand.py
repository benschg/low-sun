# play the game with the jointed mannequin of man2.py while the rider's files are missing: node clips.mjs && python3 stand.py port=8001. Open with cloth=0, the mannequin has no cloth. Not needed once site/ is complete
from man2 import *
srv.shutdown()
class Fresh(Hd):
    def end_headers(s):s.send_header('Cache-Control','no-store');super().end_headers()
print('ready',flush=True);http.server.ThreadingHTTPServer(('127.0.0.1',int(args.get('port','8001'))),functools.partial(Fresh,directory=ROOT)).serve_forever()
