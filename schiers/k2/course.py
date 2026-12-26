import json,math
c=json.load(open('/home/claude/schiers/real/course.json'));S=c['segs'];T=math.radians(119);de=c['e0']-c['e'];dn=c['n0']-c['n'];xy=(de*math.cos(T)+dn*math.sin(T),dn*math.cos(T)-de*math.sin(T))
open('/home/claude/schiers/site/run-kueblis-course.js','w').write("""// The surveyed line of the road, true to scale: Tratzastrasse from Tratza to Castanna, Bovastrasse, Panyerstrasse and Luzenerstrasse, by way of Pany and Luzein to the edge of Küblis. After the land register and the height model of swisstopo
// PANZER: as far as here the road, which is gravel in truth, lies under slabs of concrete\n// SEGS: pieces of LEN metres; for each the bend at its end in hundred-thousandths (1/m, + to the right) and the grade there in ten-thousandths. HW: half the width of the asphalt every 20 m, in centimetres
export const X0=%.3f,Y0=%.3f,SHIFT=%d,PANZER=2026,LEN=%d,HEAD=%.5f,TOPZ=%.2f,HW=%s,SEGS=%s;
"""%(*xy,c["shift"],S[0][0],c['h'],c['z'],json.dumps([round(h*100) for h in c['hw']],separators=(',',':')),json.dumps([v for s in S for v in(round(s[1]*1e5),round(s[2]*1e4))],separators=(',',':'))))
