# which of the two roads from the Albula pass is meant, and where its survey lies: ROAD=lapunt or ROAD=filisur before every command, for example ROAD=lapunt python3 road.py
# the scripts are the same for both. what belongs to one road alone stands in its folder: frame.json (origin, turn, start, finish, boxes, bridges), eye.json (all that was read off the pictures by eye), moved.json, read.npz
import os,json
NAME=os.environ.get('ROAD','')
if NAME not in('lapunt','filisur'):raise SystemExit('which road? ROAD=lapunt or ROAD=filisur before the command')
CODE=os.path.dirname(os.path.abspath(__file__))+'/';HERE=os.path.abspath(CODE+'../'+NAME)+'/';SITE=os.path.abspath(CODE+'../../site')+'/';ROOT=os.path.abspath(CODE+'../..')+'/'
FRAME=json.load(open(HERE+'frame.json'));EYE=json.load(open(HERE+'eye.json')) if os.path.exists(HERE+'eye.json') else {}
eye=lambda k,o=():EYE.get(k,o)          # a list read off by eye, or nothing
