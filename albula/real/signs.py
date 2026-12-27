# the boards beside this road, layer 29 of its pictures: ROAD=lapunt python3 signs.py. cells of 512 x 128 dots, two a row, as signs.py of the road to Schiers makes them: the words of SIGNS in frame.json, black on white for a village, 'yellow:' before one for a pointer of the hikers. where they stand is in signs.json: [metre, side, cell, width, which way it faces], for schiers/k2/alp.mjs
import os,json,numpy as np,matplotlib
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from spot import FRAME,HERE,NAME
OUT=HERE+'../../site/assets-'+NAME+'/';F=matplotlib.get_data_path()+'/fonts/ttf/DejaVuSans-Bold.ttf';S=1024;INK=(14,14,16);I=Image.new('RGB',(S,S),(236,237,233));D=ImageDraw.Draw(I)
def text(x,y,w,h,t,size,ink=INK,font=F,left=False):
    f=ImageFont.truetype(font,size);b=D.textbbox((0,0),t,font=f)
    while b[2]-b[0]>w-14:size-=2;f=ImageFont.truetype(font,size);b=D.textbbox((0,0),t,font=f)
    D.text((x+8-b[0] if left else x+w/2-(b[0]+b[2])/2,y+h/2-(b[1]+b[3])/2),t,font=f,fill=ink)
for i,t in enumerate(FRAME.get('SIGNS',[])):
    x,y=i%2*512,i//2*128;ye=t.startswith('yellow:');t=t.split(':')[-1]
    if ye:D.rectangle((x,y,x+511,y+127),fill=(238,178,22));D.rectangle((x+3,y+3,x+508,y+124),outline=INK,width=4);text(x+14,y,480,128,t,62,left=True)
    else:D.rounded_rectangle((x+7,y+7,x+504,y+120),6,outline=INK,width=6);text(x+16,y,480,128,t,78)
g=np.random.default_rng(2).normal(0,1,(S,S));n=np.asarray(Image.fromarray(((g*20)+128).clip(0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(5))).astype(float);n=(n-n.mean())/n.std()
a=np.asarray(I).astype(float)*(1+.018*n[...,None]);Image.fromarray(a.clip(0,255).astype(np.uint8)).save(OUT+'pd_29.jpg',quality=88,optimize=True);Image.new('RGB',(S,S),(128,128,255)).save(OUT+'pn_29.jpg',quality=80)
