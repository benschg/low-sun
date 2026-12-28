# The garments that can be taken from Microsoft Rocketbox (MIT, see LICENSE-rocketbox.txt). All its men share one skeleton and one way of laying out the pictures, so another garment needs a line here and nothing else.
# islands: a place in the picture (0..1, from below) inside each piece of cloth. low, high: the rows where the source folds its cloth over: what lies beyond is cut away, our own hem comes in its place (wear.py). peel: rows of triangles taken off round the neck for the same reason. h: metres from point to point
# lines: cut along lines of our own, dots of the picture from above (2048), after the source has been rounded off: 'arm' half the width of what stays at each height, 'neck' half width, middle, how far to the back and to the front. only the first island is kept then
# rims: what each open edge is, told by the island (number in the list) and by which side of it: 'low', 'high', 'hole' or 'side' (an armhole: _l and _r come by themselves)
# the neck of the button shirt: from the middle of the back (0, 914) over the shoulder down to the first button (dots, x from the middle). the V runs to the placket, which lies 8 dots to his right
HALF=[(0,914),(38,916),(68,924),(88,939),(97,958),(97,978),(91,1000),(79,1022),(62,1044),(43,1066),(24,1088),(8,1106)]
NECK=[(x,y) for x,y in HALF]+[(-3,1112)]+[(-x-6*max(0,min(1,(y-1040)/60)),y) for x,y in HALF[:0:-1]]
SETS={
 'A09':{'folder':'A09','tex':'m017_body','garments':{
   'shirt':{'h':.0108,'islands':[(.5,.6),(.13,.49),(.87,.49)],'low':[.1685,.4445,.4445],'high':[.9095,1,1],'peel':[2,0,0],'rims':{(0,'low'):'hem',(0,'high'):'hem',(0,'hole'):'neck',(1,'low'):'sleeve_r',(2,'low'):'sleeve_l'}},
   'pants':{'h':.0125,'islands':[(.13,.75),(.87,.75)],'low':[.5835,.5835],'high':[1,1],'peel':[0,0],'rims':{(0,'low'):'cuff_r',(1,'low'):'cuff_l',(0,'high'):'waist',(1,'high'):'waist'}}}},
 # the trunk of the T-shirt with the long sleeve of A06 on both sides (sew.py)
 'LONG':{'garments':{
   'shirt':{'h':.0108,'islands':[(.5,.6),(.13,.35),(.87,.35)],'low':[.1685,.1725,.1725],'high':[.9095,1,1],'peel':[2,0,0],'rims':{(0,'low'):'hem',(0,'high'):'hem',(0,'hole'):'neck',(1,'low'):'sleeve_r',(2,'low'):'sleeve_l'}}}},
 # hoodie: the same net as the long sleeve, the neck is where the hood is sewn on (hood.py). band, cuff: from which row down it is ribbed, dots of the picture, front, back and sleeve (suit.py, paint.py)
 'HOODIE':{'band':(1646,241),'cuff':1636,'garments':{
   'shirt':{'h':.0108,'islands':[(.5,.6),(.13,.35),(.87,.35)],'low':[.1685,.1725,.1725],'high':[.9095,1,1],'peel':[2,0,0],'rims':{(0,'low'):'hem',(0,'high'):'hem',(0,'hole'):'neck_hood',(1,'low'):'sleeve_r',(2,'low'):'sleeve_l'}}}},
 # button shirt: the net of the T-shirt with an open V, the cloth is that of A11 (paint.py button). all men of the library are laid out alike, to within 2 cm at chest and sleeves
 'BUTTON':{'folder':'A09','tex':'m017_body','garments':{
   'shirt':{'h':.0108,'islands':[(.5,.6),(.13,.49),(.87,.49)],'low':[.1685,.4445,.4445],'high':[.9095,1,1],'peel':[2,0,0],
     'lines':{'neck':(98,955,43,155,NECK)},
     'rims':{(0,'low'):'hem',(0,'high'):'hem',(0,'hole'):'neck_open',(1,'low'):'sleeve_r',(2,'low'):'sleeve_l'}}}},
 # the same with long sleeves: the net of LONG with the V of the button shirt. cuff: where the cuff is sewn on, dots of the picture
 'BUTTONLONG':{'cuff':1640,'garments':{
   'shirt':{'h':.0108,'islands':[(.5,.6),(.13,.35),(.87,.35)],'low':[.1685,.1725,.1725],'high':[.9095,1,1],'peel':[2,0,0],
     'lines':{'neck':(98,955,43,155,NECK)},
     'rims':{(0,'low'):'hem',(0,'high'):'hem',(0,'hole'):'neck_open',(1,'low'):'sleeve_r',(2,'low'):'sleeve_l'}}}},
 # tank top: the trunk of the T-shirt without its sleeves, armholes in the manner of S04, straps of 5 cm. below is the front
 'TANK':{'folder':'A09','tex':'m017_body','garments':{
   'shirt':{'h':.0108,'islands':[(.5,.6),(.13,.49),(.87,.49)],'low':[.1685,.4445,.4445],'high':[.9095,1,1],'peel':[2,0,0],
     'lines':{'arm':[(330,552),(292,552),(255,561),(217,588),(185,638),(166,700),(155,790),(150,870),(149,950),(151,1030),(157,1110),(169,1180),(191,1236),(222,1272),(258,1291),(292,1297),(330,1297)],'neck':(98,955,43,155)},
     'rims':{(0,'low'):'hem',(0,'high'):'hem',(0,'hole'):'neck',(0,'side'):'arm'}}}},
 # knee-length shorts. their hem is turned up: the turned part goes, our own comes in its place
 'A01':{'folder':'A01','tex':'m002_body','garments':{
   'pants':{'h':.0125,'islands':[(.13,.86),(.87,.86)],'low':[.7665,.7665],'high':[1,1],'peel':[0,0],'rims':{(0,'low'):'cuff_r',(1,'low'):'cuff_l',(0,'high'):'waist',(1,'high'):'waist'}}}},
}
