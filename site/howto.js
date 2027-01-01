// How one goes on a sledge, in few words: in the wardrobe under the one that is chosen, and before a first ride in the snow. Whoever comes from a board knows none of it
import {mount} from './vehicles.js';
// v: a sledge (vehicles.js). pairs: what one does, and what comes of it
export const how=v=>{v=mount(v);return[[v.tucks,'faster, with less hold'],[v.stands,'more hold in the bends'],[v.slows,v.tips[0]],...v.drift?[[v.slows+' and steer','it drifts through the bend']]:[]]};
