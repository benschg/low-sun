// Whether it is winter on the road that is ridden: set from its run file (SNOW) as soon as one knows which road it is. What one rides on goes by it: a sledge is never on asphalt, and nothing with wheels on snow (vehicle in looks.js)
export let snow=false;export const winter=on=>{snow=!!on};
// where the card finds what lies on a road in winter: the number of that buffer in the programs of the world (snow.js, programs.js)
export const SNOW_AT=14;
