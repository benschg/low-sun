# the sheet of signs, layer 30: cells of 512 x 128 pixels. 0 to 3 the pointers at the fork, 4 to 6 the boards where a village begins. the rest is bare white
import os,numpy as np,matplotlib
from PIL import Image,ImageDraw,ImageFont,ImageFilter
OUT=os.path.dirname(os.path.abspath(__file__))+'/../../site/assets-kueblis/';F=matplotlib.get_data_path()+'/fonts/ttf/DejaVuSans-Bold.ttf';S=1024;I=Image.new('RGB',(S,S),(236,237,233));D=ImageDraw.Draw(I)
for i,t in enumerate(['Pany','Küblis','Buchen','Schiers','Buchen','Lunden','Schiers']):
    x,y=i%2*512,i//2*128;f=ImageFont.truetype(F,78 if i>3 else 86);b=D.textbbox((0,0),t,font=f)
    if i>3:D.rounded_rectangle((x+7,y+7,x+504,y+120),6,outline=(14,14,16),width=6)
    D.text((x+256-(b[0]+b[2])/2,y+64-(b[1]+b[3])/2),t,font=f,fill=(14,14,16))
g=np.random.default_rng(2).normal(0,1,(S,S));n=np.asarray(Image.fromarray(((g*20)+128).clip(0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(5))).astype(float);n=(n-n.mean())/n.std()
a=np.asarray(I).astype(float)*(1+.018*n[...,None]);Image.fromarray(a.clip(0,255).astype(np.uint8)).save(OUT+'pd_30.jpg',quality=88,optimize=True);Image.new('RGB',(S,S),(128,128,255)).save(OUT+'pn_30.jpg',quality=80)
