// The middle of the road to Küblis: three fast straights, down through Pany, and from there a kilometre and a half at twelve percent. A short ride: what may stand here is told in parts.js
import road from './run-kueblis.js';import {cut} from './parts.js';
export default cut(road,{name:'pany',from:3030,to:6540,speed:17,PAR:201,NICO:{FIRST:180,FASTEST:147,SLOWEST:199,NEAR:[150,170],TIGHT:[148,166],DEMO:173,MOST:250},
// cars in a hurry come from the second ride on, and none at 5508 and 6448, where one hit the rider now and then
CARS:road.CARS.filter(c=>c.at>3180&&c.at<6400&&!c.wild),WILD:[4610,5278,5708],WILDS:[1,2]});
