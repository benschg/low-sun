# the rock that hangs over the road (ROOFS in frame.json): ROAD=filisur python3 rock.py. writes rock.json. the laser sees a cliff from above: its outer face and the lip where it ends over the road. how high it stands above the asphalt below nobody measured: between the last height beside the lip and the first behind it
# rock.json: one entry a place: from: the first metre, one row a metre: the heights above the sea at U metres to the right of the middle
import json,sys
from way import *
from load import *
t=heights('top');U=np.arange(-6,12.01,.5);O=[]
for a,b in ROOFS:
    S=np.arange(a-14,b+15);T=np.stack([at(t,*beside(np.c_[np.full(len(U),s),U]).T) for s in S]);O.append({'from':int(S[0]),'U':U.tolist(),'z':T.round(2).tolist()});print(a,b,T.shape,'highest',np.nanmax(T).round(1),'holes',int(np.isnan(T).sum()))
json.dump(O,open(HERE+'rock.json','w'),separators=(',',':'))
