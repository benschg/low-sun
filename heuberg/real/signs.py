# the boards beside this road, layer 29 of its pictures: cells of 512 x 128 dots, as signs.py of the road to Schiers makes them. 0 the board at the ends of Fideris, 1 that of the Heuberge at the start, 2 and 3 yellow pointers of the hikers, 4 and 5 the round and square ones of the zone for 30 km/h (cells of 256 x 256 below)
import os,numpy as np,matplotlib
from PIL import Image,ImageDraw,ImageFont,ImageFilter
OUT=os.path.dirname(os.path.abspath(__file__))+'/../../site/assets-heuberg/';F=matplotlib.get_data_path()+'/fonts/ttf/DejaVuSans-Bold.ttf';S=1024;INK=(14,14,16);I=Image.new('RGB',(S,S),(236,237,233));D=ImageDraw.Draw(I)
def text(x,y,w,h,t,size,ink=INK,font=F,left=False):
    f=ImageFont.truetype(font,size);b=D.textbbox((0,0),t,font=f)
    while b[2]-b[0]>w-14:size-=2;f=ImageFont.truetype(font,size);b=D.textbbox((0,0),t,font=f)
    D.text((x+8-b[0] if left else x+w/2-(b[0]+b[2])/2,y+h/2-(b[1]+b[3])/2),t,font=f,fill=ink)
for i,t in enumerate(['Fideris','Fideriser Heuberge']):
    x,y=i%2*512,0;D.rounded_rectangle((x+7,y+7,x+504,y+120),6,outline=INK,width=6);text(x+16,y,480,128,t,78)
YE=(238,178,22)
for i,a in enumerate(['Fideris','Mattjisch Horn']):
    x,y=i%2*512,128;D.rectangle((x,y,x+511,y+127),fill=YE);D.rectangle((x+3,y+3,x+508,y+124),outline=INK,width=4);text(x+14,y,480,128,a,62,left=True)
# zone 30: a square board with the round sign on it, and the same crossed out in grey
for i in(0,1):
    x,y=i*256,256;D.rectangle((x+4,y+4,x+251,y+251),outline=INK,width=4);c=(x+128,y+104);ink=INK if i==0 else (120,120,120);D.ellipse((c[0]-84,c[1]-84,c[0]+84,c[1]+84),fill=(196,16,20) if i==0 else (150,150,150));D.ellipse((c[0]-62,c[1]-62,c[0]+62,c[1]+62),fill=(236,237,233));text(c[0]-60,c[1]-50,120,100,'30',72,ink);text(x,y+192,256,52,'ZONE',44,ink)
    if i:D.line((x+30,y+226,x+226,y+30),fill=INK,width=9)
g=np.random.default_rng(2).normal(0,1,(S,S));n=np.asarray(Image.fromarray(((g*20)+128).clip(0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(5))).astype(float);n=(n-n.mean())/n.std()
a=np.asarray(I).astype(float)*(1+.018*n[...,None]);Image.fromarray(a.clip(0,255).astype(np.uint8)).save(OUT+'pd_29.jpg',quality=88,optimize=True);Image.new('RGB',(S,S),(128,128,255)).save(OUT+'pn_29.jpg',quality=80)
