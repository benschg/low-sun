// What the riders wear in winter: a padded jacket, snow trousers, and what belongs to them: ski helmet, goggles, a tube of cloth up to the nose, gloves and high boots (KIT, one piece). The nets and the pictures are made by figure/winter.py and lie below assets/own/winter. They come only for a ride in the snow.
// Here stands what there is to choose from, as rows for the wardrobe (looks.js puts them behind those of the summer, so that each time of the year keeps its own), and how the shaders colour it (pictures.js puts COLD into the rider's).
// Colours as in looks.js: measured in light, 0 to 1. Each thing has three: what most of it is of, a second, and a third for small things. Of the picture the red says how light the cloth is (128 plain), the green how much of it has the second colour, the blue how much the third, and the alpha how much of it is dyed at all: the rest is black, whatever is chosen
const IN='winter/',COAT=['shirt','arms','belt','loops'];
// never more than 16 colours of jackets, 32 of trousers and boots, six helmets, five goggles and five pairs of gloves: what the others in a race are told of him has no room for more (sent in looks.js)
export const ROWS=[
  {key:'coatcut',name:'Jacket',list:[{n:'Down',file:IN+'coat',gone:COAT},{n:'Ski jacket',file:IN+'shell',gone:COAT}]},
  {key:'coat',name:'Colour of the jacket',list:[
    {n:'Mustard and navy',c:[[.47,.215,.022],[.022,.034,.075],[.50,.47,.40]]},{n:'Red and charcoal',c:[[.38,.022,.018],[.034,.035,.040],[.48,.46,.42]]},{n:'Petrol and cream',c:[[.018,.110,.135],[.46,.42,.34],[.55,.20,.03]]},{n:'Black and orange',c:[[.026,.027,.031],[.026,.027,.031],[.62,.17,.012]]},
    {n:'Pine and sand',c:[[.030,.085,.048],[.30,.215,.120],[.50,.44,.32]]},{n:'Sky and navy',c:[[.13,.29,.48],[.022,.034,.085],[.55,.53,.49]]},{n:'Cream and brown',c:[[.50,.46,.37],[.085,.046,.026],[.085,.046,.026]]},{n:'Violet and turquoise',c:[[.115,.040,.235],[.030,.33,.34],[.62,.44,.030]]},{n:'Orange and grey',c:[[.58,.135,.014],[.115,.120,.130],[.030,.030,.034]]},{n:'Berry and rose',c:[[.22,.018,.070],[.47,.215,.215],[.50,.46,.42]]}]},
  {key:'snowpants',name:'Snow trousers',list:[
    {n:'Black',c:[[.028,.029,.033],[.020,.020,.023],[.30,.30,.29]]},{n:'Charcoal',c:[[.085,.088,.096],[.030,.031,.035],[.50,.20,.03]]},{n:'Navy',c:[[.022,.034,.080],[.018,.022,.036],[.42,.40,.36]]},{n:'Olive',c:[[.082,.088,.038],[.034,.035,.022],[.42,.38,.28]]},{n:'Sand',c:[[.33,.245,.145],[.085,.060,.038],[.085,.060,.038]]},{n:'Red',c:[[.33,.020,.018],[.034,.030,.032],[.46,.44,.40]]},{n:'Petrol',c:[[.018,.100,.125],[.020,.030,.036],[.46,.42,.34]]},{n:'White',c:[[.50,.50,.49],[.16,.165,.175],[.10,.10,.11]]}]},
  {key:'boots',name:'Boots',list:[
    {n:'Brown',c:[[.115,.056,.026],[.040,.026,.018],[.42,.12,.025]]},{n:'Black',c:[[.030,.030,.033],[.045,.046,.050],[.30,.30,.29]]},{n:'Tan',c:[[.31,.175,.070],[.060,.040,.026],[.36,.30,.20]]},{n:'Grey',c:[[.155,.165,.180],[.050,.053,.060],[.02,.24,.28]]},{n:'White',c:[[.50,.49,.47],[.27,.28,.30],[.10,.10,.11]]},{n:'Red',c:[[.27,.020,.018],[.040,.032,.032],[.48,.46,.42]]}]},
  {key:'lid',name:'Ski helmet',list:[
    {n:'Black',c:[[.020,.021,.024],[.050,.052,.058],[.05,.05,.055]]},{n:'White',c:[[.56,.56,.55],[.20,.21,.23],[.03,.03,.035]]},{n:'Red',c:[[.36,.016,.016],[.030,.031,.035],[.03,.03,.035]]},{n:'Petrol',c:[[.016,.110,.140],[.030,.034,.040],[.03,.03,.035]]},{n:'Yellow',c:[[.60,.36,.020],[.030,.031,.035],[.03,.03,.035]]},{n:'Grey',c:[[.20,.215,.235],[.045,.047,.053],[.03,.03,.035]]}]},
  // the frame, the strap, and what the glass mirrors
  {key:'goggles',name:'Goggles',list:[
    {n:'Amber',c:[[.024,.025,.029],[.028,.029,.033],[.62,.26,.055]]},{n:'Blue',c:[[.46,.46,.45],[.026,.050,.125],[.10,.27,.55]]},{n:'Smoke',c:[[.024,.025,.029],[.075,.078,.085],[.17,.17,.18]]},{n:'Green',c:[[.030,.031,.035],[.030,.120,.060],[.17,.42,.12]]},{n:'Rose',c:[[.42,.40,.37],[.30,.030,.055],[.55,.20,.23]]}]},
  // and the cloth before his mouth is of the second colour
  {key:'gloves',name:'Gloves',list:[
    {n:'Black',c:[[.026,.027,.030],[.060,.063,.070],[.30,.30,.29]]},{n:'Leather',c:[[.33,.185,.075],[.085,.046,.026],[.085,.046,.026]]},{n:'Red',c:[[.33,.020,.018],[.030,.031,.035],[.46,.44,.40]]},{n:'Navy',c:[[.024,.036,.085],[.20,.215,.235],[.40,.38,.34]]},{n:'Mustard',c:[[.44,.205,.024],[.026,.034,.060],[.10,.10,.11]]}]}];
export const TROUSERS={file:IN+'pants',gone:['pants','socks']},KIT={file:IN+'kit',kit:1,gone:['skin','gloves','helmet','shoes','laces','puck_l','puck_r']};
// what each of the four has on at first, Nico in second place: in the colours of his summer, as far as winter has them
export const FIRST=[[0,0,0,0,0,0,0],[0,5,1,1,3,2,0],[0,1,2,1,1,1,3],[0,4,4,2,5,3,1]];
// helmet, goggles and gloves go into one number for the card: six helmets, then eight for each pair of goggles, then sixty-four for each pair of gloves
export const packed3=(lid,goggles,gloves)=>lid+8*goggles+64*gloves;
const v3=c=>`vec3f(${c.map(x=>x.toFixed(4)).join()})`,table=`fn coldC(k:i32)->vec3f{switch(k){${ROWS.slice(1).flatMap((w,r)=>w.list.flatMap((q,i)=>q.c.map((c,j)=>`case ${r*256+i*4+j}:{return ${v3(c)};}`))).join('')}default:{return vec3f(.2);}}}`;
// CUT.cold: 0 his summer clothes, 1 the jacket, 2 the trousers, 3 the kit. of the kit each thing has a part of the picture of its own (BOX in figure/winter.py)
export const COLD=`
${table}
const COLD_BLACK=vec3f(.016,.0165,.018);
fn cold_(o:VO,c:vec4f,q:vec4f,px:f32,g:f32)->Mat{var m:Mat;m.f0=vec3f(.04);m.sheen=vec3f(0.);m.sr=.5;m.coat=0.;m.tr=vec3f(0.);nT=relief(q);m.rough=clamp(q.b,.05,1.);m.occ=q.a;let k=vec3f(c.r/GREY);
 // which row, which of it, and what it is made of: 0 cloth, 1 leather or rubber, 2 a hard shell, 3 glass
 let w=u32(F.free[1].x+.5);var row=0;var no=worn(1);var mat=0;
 if(CUT.cold>2.5){if(o.uv.y<.5){if(o.uv.x<.5){row=3;no=i32(w&7u);mat=2;}else if(o.uv.x<.81){/* the glass is smoother than its frame */row=4;no=i32((w>>3u)&7u);mat=select(0,select(1,3,m.rough<.2),o.uv.x<.75&&o.uv.y<.25);}else{row=5;no=i32((w>>6u)&7u);}}else if(o.uv.x<.5){row=5;no=i32((w>>6u)&7u);mat=1;}else{row=2;no=worn(3);mat=1;}}
 else if(CUT.cold>1.5){row=1;no=worn(2);}
 let i=row*256+no*4;let a=coldC(i);let b=coldC(i+1);let d=coldC(i+2);
 if(mat==3){/* the glass of the goggles is dark and mirrors the sky in its colour */m.alb=COLD_BLACK*.6;m.f0=d;m.rough=.06;return m;}
 let y=sat(c.g);let z=sat(c.b);let dyed=a*max(0.,1.-y-z)+b*y+d*z;m.alb=mix(COLD_BLACK*k,dye(dyed,k),c.a);cot_=m.alb*.22;
 if(mat==2){m.f0=vec3f(.042);m.coat=smoothstep(.42,.25,m.rough);}
 else if(mat==1){m.f0=vec3f(.036);m.sheen=vec3f(.006)*smoothstep(.5,.8,m.rough);}
 else{/* nylon: threads so fine that they show only close up, a thicker one in each direction every five millimetres */let v=o.r.xz*vec2f(1.,1.)+o.r.yy*vec2f(1.,0.);let rip=max(line(fract(v.x/.005)-.5,.045,.04),line(fract(v.y/.005)-.5,.045,.04))*fine(.0050,g);m.alb*=1.+.10*rip*c.a;m.sheen=m.alb*.05+.003;m.sr=.35;hgt=.00003*rip;}
 return m;}
`;
