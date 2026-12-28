# The garments that can be taken from Microsoft Rocketbox (MIT, see LICENSE-rocketbox.txt). All its men share one skeleton and one way of laying out the pictures, so another garment needs a line here and nothing else.
# islands: a place in the picture (0..1, from below) inside each piece of cloth. low, high: the rows where the source folds its cloth over: what lies beyond is cut away, our own hem comes in its place (wear.py). peel: rows of triangles taken off round the neck for the same reason. h: metres from point to point
# rims: what each open edge is, told by the island (number in the list) and by which side of it: 'low', 'high' or 'hole'
SETS={
 'A09':{'folder':'A09','tex':'m017_body','garments':{
   'shirt':{'h':.0108,'islands':[(.5,.6),(.13,.49),(.87,.49)],'low':[.1685,.4445,.4445],'high':[.9095,1,1],'peel':[2,0,0],'rims':{(0,'low'):'hem',(0,'high'):'hem',(0,'hole'):'neck',(1,'low'):'sleeve_r',(2,'low'):'sleeve_l'}},
   'pants':{'h':.0125,'islands':[(.13,.75),(.87,.75)],'low':[.5835,.5835],'high':[1,1],'peel':[0,0],'rims':{(0,'low'):'cuff_r',(1,'low'):'cuff_l',(0,'high'):'waist',(1,'high'):'waist'}}}},
 # the trunk of the T-shirt with the long sleeve of A06 on both sides (sew.py)
 'LONG':{'garments':{
   'shirt':{'h':.0108,'islands':[(.5,.6),(.13,.35),(.87,.35)],'low':[.1685,.1725,.1725],'high':[.9095,1,1],'peel':[2,0,0],'rims':{(0,'low'):'hem',(0,'high'):'hem',(0,'hole'):'neck',(1,'low'):'sleeve_r',(2,'low'):'sleeve_l'}}}},
 # knee-length shorts. their hem is turned up: the turned part goes, our own comes in its place
 'A01':{'folder':'A01','tex':'m002_body','garments':{
   'pants':{'h':.0125,'islands':[(.13,.86),(.87,.86)],'low':[.7665,.7665],'high':[1,1],'peel':[0,0],'rims':{(0,'low'):'cuff_r',(1,'low'):'cuff_l',(0,'high'):'waist',(1,'high'):'waist'}}}},
}
