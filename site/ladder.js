// Keeps the number of pictures a second at what somebody has chosen (30, 60, 120), by taking effects out and putting them back. Only the reckoning is here: it is told how long each picture took and says "a rung down" (+1), "a rung up" (-1) or "not even the lowest is enough" ('rate'). What the rungs are stands in play.js.
// Whether there is room for more cannot be read off: a graphics card with time to spare lowers its clock and then takes just as long. So it is tried: after some quiet seconds one rung up, and if that goes wrong back again, with twice the wait before the next try at that rung.
export const AIMS=[30,60,120,0],WAIT=5,LONGEST=160;
export class Ladder{
  constructor(n,at=0){this.n=n;this.to(at)}
  to(at){this.at=Math.max(0,Math.min(this.n-1,at));this.wait=Array(this.n).fill(WAIT);this.up=0;this.rest()}
  // after a change, a pause or a cut: what comes now says nothing for a moment
  rest(s=.8){this.hold=s;this.late=0;this.calm=0;this.sum=0}
  // real: seconds since the last picture. rate: what is aimed for. period: one refresh of the screen
  tick(real,rate,period=1/60){
    if(real>.25)return 0;   // the page was away, or something else held it up
    if((this.hold-=real)>0)return 0;
    const T=1/rate,over=real>T+Math.min(period*.6,T*.4);
    this.since=(this.since??1e9)+real;
    // about twelve late pictures close together, or half a second of them where few are drawn
    this.late=over?this.late+(real>T*1.9?2:1):Math.max(0,this.late-.25);this.calm=over?Math.max(0,this.calm-1):this.calm+real;
    if(this.late>Math.max(8,Math.min(14,rate*.25))){
      if(this.up&&this.since<8)this.wait[this.at]=Math.min(LONGEST,this.wait[this.at]*2);   // it has only just gone up to this one
      this.up=0;this.rest();if(this.at>=this.n-1)return'rate';this.at++;return 1}
    if(this.at>0&&this.calm>this.wait[this.at-1]){this.at--;this.up=1;this.since=0;this.rest();return-1}
    return 0}
}
