{
const cv=document.getElementById('cv'),ctx=cv.getContext('2d');
const W=1280,H=720,DT=1/60,GRAV=1500,JUMP=610,REACH=360,PW=26,PH=34,TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
const reducedMotion=()=>typeof window!=='undefined'&&window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- chapters ----------
   plat: [x,y,w]  ring: [x,y,swingX,speed]  spark: [x,y]  drone: [x,y,minX,maxX,speed]  flag: [x,y]  door: [x,y]  void: rise speed px/s */
const LEVELS=[
 {key:'Wake Up',col:'#7dffc4',ch:'Chapter 1 · Wake Up, Pip',par:15,start:[60,660],
  plat:[[0,660,400],[800,660,480],[180,560,110]],ring:[[600,330,0,0]],spark:[[235,520],[520,470],[600,560],[700,470],[1000,610]],
  drone:[],flag:[[870,660]],door:[1190,660],void:0,
  tips:[[120,'A / D to move · Space to jump'],[380,'Hold the mouse on the ring · let go to fly!'],[820,'Flag reached: falls restart here']]},
 {key:'Bridges',col:'#69d9ef',ch:'Chapter 2 · The Broken Bridges',par:20,start:[60,660],
  plat:[[0,660,260],[560,540,140],[1040,660,240]],ring:[[400,300,0,0],[820,290,0,0],[660,170,0,0]],spark:[[400,470],[630,500],[660,250],[820,460],[1150,610]],
  drone:[],flag:[[610,540]],door:[1200,660],void:0,tips:[[100,'Let go near the top of a swing to fly further']]},
 {key:'Drones',col:'#ffb36b',ch:'Chapter 3 · The Drone Yard',par:25,start:[60,660],
  plat:[[0,660,280],[420,570,220],[760,470,200],[1060,660,220]],ring:[[350,330,0,0],[700,250,0,0],[990,290,0,0]],spark:[[350,450],[530,530],[700,370],[860,430],[1170,610]],
  drone:[[460,570,425,630,80],[800,470,765,955,95]],flag:[[790,470]],door:[1210,660],void:0,tips:[[100,'Land on a drone to switch it off']]},
 {key:'Gears',col:'#c79bff',ch:'Chapter 4 · Shifting Gears',par:28,start:[60,660],
  plat:[[0,660,230],[560,560,140],[1080,660,200]],ring:[[350,300,70,1],[820,270,90,.8],[640,150,60,1.2]],spark:[[350,420],[630,520],[640,240],[860,420],[1180,610]],
  drone:[[600,560,565,695,70]],flag:[[580,560]],door:[1210,660],void:0,tips:[[100,'These rings slide on rails: time your grab']]},
 {key:'Core',col:'#ff6f91',ch:'Chapter 5 · Core Collapse',par:40,start:[80,660],
  plat:[[30,660,260],[380,570,150],[110,450,160],[470,350,150],[820,430,160],[1010,300,150],[1060,170,220]],
  ring:[[310,330,0,0],[360,210,0,0],[690,230,0,0],[960,170,0,0],[1150,70,0,0]],spark:[[450,520],[180,400],[540,300],[900,380],[1080,250]],
  drone:[[840,430,825,975,90]],flag:[[160,450],[860,430]],door:[1230,170],void:13,tips:[[80,'The void is rising. Climb!']]}
];

/* ---------- story: T title, N narrator, P Pip, M Mara ---------- */
const STORY=[
 [['T','Chapter 1','Wake Up, Pip'],
  ['N','High above the clouds drifts the sky-foundry Aurora. Its engines are failing. In a dusty storage bay, one tiny robot blinks awake.'],
  ['M','Hey… hey! Little bot, can you hear me? I’m Mara, the last engineer up here.'],
  ['P','Beep! Unit P-1P online. You may call me Pip.'],
  ['M','Pip, the foundry is sinking. I need you to reach the core and restart it. Your arm has a grapple hook.'],
  ['M','Hold the mouse button to grab a glowing ring. Let go to fly. Easy, right?'],
  ['P','Pip has never flown. Pip is… excited.']],
 [['T','Chapter 2','The Broken Bridges'],
  ['N','The great walkways between the furnaces have fallen into the clouds.'],
  ['M','No bridges left, Pip. You’ll have to swing ring to ring.'],
  ['M','Tip: let go when you’re near the top of a swing. You’ll fly much further.'],
  ['P','Calculating best release angle… Wheee!']],
 [['T','Chapter 3','The Drone Yard'],
  ['N','Security drones still patrol the yard. They think everyone is an intruder.'],
  ['M','Careful! If a drone touches you, you’ll be sent back to the last flag.'],
  ['M','But they have an off-switch on top. Land on one and it shuts down.'],
  ['P','Pip will be gentle. Mostly.']],
 [['T','Chapter 4','Shifting Gears'],
  ['N','Deeper in, the old gear hall still turns. Even the rings move here.'],
  ['M','The rings ride on rails. Watch them slide, then grab at the right moment.'],
  ['P','Moving rings… moving Pip. Pip understands.']],
 [['T','Chapter 5','Core Collapse'],
  ['N','The core chamber. Warning lights everywhere. Below, the void is rising.'],
  ['M','The core is overloading, Pip! The void will swallow everything below the top deck.'],
  ['M','Climb. Don’t look down. The reboot switch is at the very top.'],
  ['P','Pip is small. But Pip is brave.']]
];
const ENDING=[
 ['T','Epilogue','Aurora Rises'],
 ['N','Pip slams the reboot switch. The core hums… then roars back to life.'],
 ['N','The sinking stops. Slowly, the sky-foundry Aurora climbs back above the clouds.'],
 ['M','You did it, Pip! You saved the whole foundry. You saved me.'],
 ['P','Mara… can Pip have a name tag? With “Pip” on it?'],
 ['M','Partner, you can have a whole medal.'],
 ['T','The End','Thanks for playing Hook Throw']
];
const LOSE_LINES=['Shake it off, Pip! Back to the flag.','That was a big fall. You’re okay!','Swing a bit higher this time.','Almost! Try letting go a little later.'];

/* ---------- progress ---------- */
let prog={stars:[],best:[],time:[]};
try{const p=JSON.parse(localStorage.getItem('ht-prog')||'null');if(p&&p.stars)prog={stars:p.stars,best:p.best||[],time:p.time||[]}}catch(e){}
const save=()=>{try{localStorage.setItem('ht-prog',JSON.stringify(prog))}catch(e){}};
const unlocked=i=>i===0||(prog.stars[i-1]||0)>0;

let S='MENU',lvl=0,G=null,paused=false,menuSel=0,story=null,menuMsg={text:'',t:0};
const keys={};let mouse={x:W/2,y:H/2,seen:false},grabHeld=false;

function loadLevel(i){
  lvl=i;const c=LEVELS[i];
  G={c,t:0,anim:0,ended:false,fx:[],pts:[],shake:0,falls:0,
     plat:c.plat.map(([x,y,w])=>({x,y,w})),
     ring:c.ring.map(([x,y,sx,sp])=>({x0:x,y0:y,x,y,sx,sp,pulse:0})),
     spark:c.spark.map(([x,y])=>({x,y,got:false})),
     drone:c.drone.map(([x,y,a,b,sp])=>({x,y:y-26,a,b,sp,dir:1,alive:true})),
     flag:c.flag.map(([x,y])=>({x,y,on:false})),door:{x:c.door[0],y:c.door[1]},
     cp:{x:c.start[0],y:c.start[1]},voidY:H+60,ending:false,
     p:{x:c.start[0],y:c.start[1]-PH,vx:0,vy:0,face:1,onGround:false,coyote:0,buffer:0,rope:null,inv:0,anim:0,sx:1,sy:1}};
  grabHeld=false;
}
function startLevel(i,withStory){paused=false;loadLevel(i);if(withStory){story={lines:STORY[i],idx:0,ch:0,after:'play'};S='STORY'}else S='PLAY'}
function startEnding(){G.ending=true;story={lines:ENDING,idx:0,ch:0,after:'menu'};S='STORY'}

/* ---------- grapple ---------- */
const pc=()=>[G.p.x+PW/2,G.p.y+12];
function target(){
  const[px,py]=pc();let ax,ay;
  if(mouse.seen&&!keyGrab){ax=mouse.x-px;ay=mouse.y-py}else{ax=G.p.face*0.7;ay=-1}
  const al=Math.hypot(ax,ay)||1;ax/=al;ay/=al;let best=null,bs=1e9;
  for(const r of G.ring){const dx=r.x-px,dy=r.y-py,d=Math.hypot(dx,dy);if(d>REACH||d<30||dy>40)continue;
    const s=d-260*((dx*ax+dy*ay)/d);if(s<bs){bs=s;best=r}}
  return best;
}
let keyGrab=false;
function grab(byKey){
  if(S!=='PLAY'||paused||G.p.rope)return;keyGrab=!!byKey;grabHeld=true;
  const r=target();if(!r){G.fx.push({x:G.p.x,y:G.p.y-20,text:'No ring in reach',col:'#93b3ad',t:0});beep(160);return}
  const[px,py]=pc();G.p.rope={r,len:clamp(Math.hypot(r.x-px,r.y-py),70,REACH)};r.pulse=1;burst(r.x,r.y,'#7dffe0',8);beep(880);
}
function release(){grabHeld=false;const p=G&&G.p;if(!p||!p.rope)return;p.rope=null;p.vx*=1.04;p.vy=p.vy*1.03-40;beep(520)}

/* ---------- update ---------- */
function update(dt){
  if(!G)return;G.anim+=dt;
  if(S==='STORY'){if(!story){storyDone();return}const ln=story.lines[story.idx];if(ln)story.ch=Math.min(ln[0]==='T'?99:ln[1].length,story.ch+dt*48);moveWorld(dt);return}
  if(S!=='PLAY'||paused)return;
  const c=G.c,p=G.p;G.t+=dt;moveWorld(dt);
  const L=keys.a||keys.arrowleft||keys.tleft,R=keys.d||keys.arrowright||keys.tright,inp=(R?1:0)-(L?1:0);
  p.buffer=Math.max(0,p.buffer-dt);p.coyote=p.onGround?.1:Math.max(0,p.coyote-dt);p.inv=Math.max(0,p.inv-dt);
  if(inp)p.face=inp;
  if(p.rope){ // pump the swing along the rope's tangent
    const[px,py]=pc(),dx=px-p.rope.r.x,dy=py-p.rope.r.y,d=Math.hypot(dx,dy)||1;
    if(inp){const tx=-dy/d,ty=dx/d,s=Math.sign(tx*inp)||inp;p.vx+=tx*s*420*dt;p.vy+=ty*s*420*dt}
  }else{
    const acc=p.onGround?2400:1300;
    if(inp&&Math.sign(p.vx)!==inp||inp&&Math.abs(p.vx)<330)p.vx+=inp*acc*dt;
    if(!inp)p.vx*=Math.pow(p.onGround?.0004:.5,dt);
  }
  if(p.buffer>0&&(p.onGround||p.coyote>0)&&!p.rope){p.vy=-JUMP;p.onGround=false;p.coyote=0;p.buffer=0;p.sx=.82;p.sy=1.22;beep(660)}
  p.vy=Math.min(1000,p.vy+GRAV*dt);
  p.x+=p.vx*dt;p.y+=p.vy*dt;
  if(p.rope){ // rope constraint: keep tangential speed, remove outward speed
    const r=p.rope.r,[px,py]=pc();let dx=px-r.x,dy=py-r.y,d=Math.hypot(dx,dy)||1;
    if(d>p.rope.len){const nx=dx/d,ny=dy/d,ex=d-p.rope.len;p.x-=nx*ex;p.y-=ny*ex;const rv=p.vx*nx+p.vy*ny;if(rv>0){p.vx-=nx*rv;p.vy-=ny*rv}}
  }
  const wasGround=p.onGround,prevVy=p.vy;
  p.onGround=false;
  for(const q of G.plat){const prevB=p.y+PH-p.vy*dt;if(p.x+PW>q.x&&p.x<q.x+q.w&&p.vy>=0&&prevB<=q.y+10&&p.y+PH>=q.y){p.y=q.y-PH;p.vy=0;p.onGround=true}}
  if(!wasGround&&p.onGround&&prevVy>180){p.sx=1.22;p.sy=.8}
  p.sx+=(1-p.sx)*Math.min(1,dt*14);p.sy+=(1-p.sy)*Math.min(1,dt*14);
  if(p.x<0){p.x=0;p.vx=Math.max(0,p.vx)}if(p.x+PW>W){p.x=W-PW;p.vx=Math.min(0,p.vx)}
  if(p.y<-200){p.y=-200;p.vy=Math.max(0,p.vy)}
  p.anim+=Math.abs(p.vx)*dt*.05;
  // sparks, flags, drones, void, door
  for(const s of G.spark)if(!s.got&&Math.hypot(p.x+PW/2-s.x,p.y+PH/2-s.y)<30){s.got=true;float(s.x,s.y,'+1 spark','#ffd36b');burst(s.x,s.y,'#ffd36b',10);chime([988,1318])}
  for(const f of G.flag)if(!f.on&&Math.abs(p.x+PW/2-f.x)<26&&Math.abs(p.y+PH-f.y)<40){f.on=true;G.cp={x:f.x-PW/2,y:f.y};float(f.x,f.y-70,'CHECKPOINT','#7dffc4');burst(f.x,f.y-48,'#7dffc4',10);chime([660,880])}
  for(const d of G.drone){if(!d.alive)continue;
    if(p.x+PW>d.x-16&&p.x<d.x+16&&p.y+PH>d.y-12&&p.y<d.y+14){
      if(p.vy>120&&p.y+PH-(d.y-12)<22){d.alive=false;p.vy=-480;float(d.x,d.y-30,'Drone off!','#ffb36b');burst(d.x,d.y,'#ffb36b',12);chime([523,392]);G.shake=.15}
      else if(p.inv<=0){fall('A drone zapped you.');return}}}
  if(c.void){G.voidY-=c.void*dt;if(p.y+PH>G.voidY+6){fall('The void caught you.');return}}
  if(p.y>H+60){fall('');return}
  if(Math.abs(p.x+PW/2-G.door.x)<26&&Math.abs(p.y+PH-G.door.y)<44)win();
  G.ring.forEach(r=>r.pulse=Math.max(0,r.pulse-dt*2));
  G.fx=G.fx.filter(f=>(f.t+=dt)<1.4);G.shake=Math.max(0,G.shake-dt);
  G.pts=G.pts.filter(pt=>{pt.x+=pt.vx*dt;pt.y+=pt.vy*dt;pt.vy+=260*dt;pt.t+=dt;return pt.t<pt.life});
}
function moveWorld(dt){
  G.ring.forEach(r=>{r.x=r.x0+r.sx*Math.sin(G.anim*r.sp);r.y=r.y0});
  if(S==='PLAY')G.drone.forEach(d=>{if(!d.alive)return;d.x+=d.dir*d.sp*dt;if(d.x<d.a+14||d.x>d.b-14)d.dir*=-1;d.x=clamp(d.x,d.a+14,d.b-14)});
}
function fall(why){
  const p=G.p;G.falls++;p.x=G.cp.x;p.y=G.cp.y-PH;p.vx=p.vy=0;p.rope=null;p.inv=1.2;G.shake=.3;grabHeld=false;
  if(G.c.void)G.voidY=Math.max(G.voidY,G.cp.y+190);
  float(p.x+PW/2,p.y-30,why||'Oops! Back to the flag','#ff8fa3');beep(140);
}
function float(x,y,text,col){G.fx.push({x,y,text,col,t:0})}
function burst(x,y,col,n=8){if(!G)return;for(let i=0;i<n;i++){const a=(i/n)*TAU+rnd(-.25,.25),sp=rnd(60,180);G.pts.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-40,col,t:0,life:rnd(.28,.55),sz:rnd(2.5,5)})}}
function win(){
  if(G.ended)return;G.ended=true;G.time=G.t;const got=G.spark.filter(s=>s.got).length;
  G.starList=[true,got===G.spark.length,G.t<=G.c.par];G.stars=G.starList.filter(Boolean).length;G.got=got;
  G.score=Math.max(100,Math.round(got*100+Math.max(0,G.c.par*2-G.t)*10+(G.falls===0?300:0)));
  G.newBest=!(prog.best[lvl]>=G.score);G.newTime=!prog.time[lvl]||G.t<prog.time[lvl];
  prog.stars[lvl]=Math.max(prog.stars[lvl]||0,G.stars);prog.best[lvl]=Math.max(prog.best[lvl]||0,G.score);
  prog.time[lvl]=G.newTime?+G.t.toFixed(1):prog.time[lvl];save();
  S='RESULT';chime([523,659,784,1046]);
}

/* ---------- story flow ---------- */
function storyNext(){
  if(!story)return;
  const ln=story.lines[story.idx];
  if(ln&&ln[0]!=='T'&&story.ch<ln[1].length){story.ch=ln[1].length;return}
  story.idx++;story.ch=0;beep(1200);if(G&&G.ending&&story.idx===2)G.endT=G.anim;
  if(story.idx>=story.lines.length)storyDone();
}
function storyDone(){if(!story)return;if(story.after==='play'){loadLevel(lvl);S='PLAY'}else{S='MENU';G=null;menuSel=LEVELS.length-1}story=null}

/* ---------- drawing helpers ---------- */
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function label(s,x,y,c,sz,al='center',w=600,fam='Barlow'){ctx.fillStyle=c;ctx.font=`${w} ${sz}px ${fam},sans-serif`;ctx.textAlign=al;ctx.fillText(s,x,y)}
const title=(s,x,y,c,sz,al='center')=>label(s,x,y,c,sz,al,700,'"Chakra Petch"');
function wrap(s,x,y,maxW,lh,c,sz,style=''){ctx.font=`${style} 500 ${sz}px Barlow,sans-serif`;ctx.fillStyle=c;ctx.textAlign='left';
  let line='',yy=y;for(const wd of s.split(' ')){const t=line?line+' '+wd:wd;if(ctx.measureText(t).width>maxW&&line){ctx.fillText(line,x,yy);line=wd;yy+=lh}else line=t}ctx.fillText(line,x,yy)}
const stars=Array.from({length:90},()=>[Math.random()*W,Math.random()*420,Math.random()*1.6+.3]);
const clouds=Array.from({length:14},(_,i)=>[i*100+rnd(-30,30),rnd(0,30),rnd(60,110)]);
const skyGrad=(()=>{const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0b1430');g.addColorStop(.7,'#1c2a5a');g.addColorStop(1,'#3a3a6a');return g})();
const ringGlow=(()=>{const g=ctx.createRadialGradient(0,0,4,0,0,34);g.addColorStop(0,'rgba(125,255,220,.35)');g.addColorStop(1,'rgba(125,255,220,0)');return g})();

/* ---------- scene ---------- */
function drawBack(){
  const rise=G.ending&&G.endT!=null?clamp((G.anim-G.endT)/4,0,1):0;
  if(rise===0)ctx.fillStyle=skyGrad;
  else{const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,mixc('#0b1430','#2a4a8a',rise));g.addColorStop(.7,mixc('#1c2a5a','#e89a7a',rise));g.addColorStop(1,mixc('#3a3a6a','#ffd0a0',rise));ctx.fillStyle=g}
  ctx.fillRect(0,0,W,H);
  stars.forEach(([x,y,r])=>{ctx.globalAlpha=(.35+.35*Math.sin(x+G.anim))*(1-rise);ctx.fillStyle='#fff';ctx.fillRect(x,y,r,r)});ctx.globalAlpha=1;
  ctx.fillStyle='rgba(220,235,255,.85)';ctx.beginPath();ctx.arc(560,150,30,0,TAU);ctx.fill();ctx.fillStyle=mixc('#0b1430','#2a4a8a',rise);ctx.beginPath();ctx.arc(573,143,26,0,TAU);ctx.fill();
  // distant foundry silhouette
  ctx.fillStyle='rgba(30,44,80,.85)';[[60,250,70,300],[180,180,50,380],[980,220,90,330],[1140,160,60,400]].forEach(([x,y,w,h])=>{ctx.fillRect(x,y+rise*-60,w,h);ctx.fillStyle='rgba(255,200,120,.5)';for(let k=0;k<4;k++)ctx.fillRect(x+10,y+20+k*40-rise*60,8,8);ctx.fillStyle='rgba(30,44,80,.85)'});
  // cloud sea
  const cy=H-40+rise*80;ctx.fillStyle='rgba(200,210,240,.18)';clouds.forEach(([x,dy,r])=>{const xx=(x+G.anim*12)%(W+200)-100;ctx.beginPath();ctx.arc(xx,cy+dy,r,0,TAU);ctx.fill()});
  ctx.fillStyle='rgba(200,210,240,.28)';clouds.forEach(([x,dy,r])=>{const xx=(x*1.3+G.anim*20)%(W+200)-100;ctx.beginPath();ctx.arc(xx,cy+40+dy,r*.8,0,TAU);ctx.fill()});
}
function mixc(a,b,k){const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*k).toString(16).padStart(2,'0')).join('')}
function drawWorld(){
  drawBack();const c=G.c;
  // tips painted in the world
  if(S==='PLAY'&&c.tips)c.tips.forEach(([x,t])=>{if(Math.abs(G.p.x-x)<260){ctx.font='600 20px Barlow,sans-serif';const tw=ctx.measureText(t).width+36,tx=clamp(x+120,tw/2+10,W-tw/2-10);ctx.fillStyle='rgba(8,14,28,.72)';rr(tx-tw/2,68,tw,40,10);ctx.fill();label(t,tx,95,'#e2f2ee',20)}});
  // platforms
  G.plat.forEach(q=>{const h=q.y>=650?H-q.y:26;
    ctx.fillStyle='#1d2c47';ctx.fillRect(q.x,q.y,q.w,h);ctx.fillStyle='#2b4166';ctx.fillRect(q.x,q.y,q.w,8);
    ctx.fillStyle=c.col;ctx.globalAlpha=.85;ctx.fillRect(q.x,q.y,q.w,3);ctx.globalAlpha=1;
    ctx.fillStyle='rgba(255,255,255,.06)';for(let x=q.x+14;x<q.x+q.w-10;x+=34)ctx.fillRect(x,q.y+12,18,4);
    if(h<40){ctx.fillStyle='#14203a';ctx.beginPath();ctx.moveTo(q.x+8,q.y+h);ctx.lineTo(q.x+q.w/2,q.y+h+18);ctx.lineTo(q.x+q.w-8,q.y+h);ctx.fill()}});
  // rings with rails
  G.ring.forEach(r=>{if(r.sx){ctx.strokeStyle='rgba(199,155,255,.35)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(r.x0-r.sx,r.y0);ctx.lineTo(r.x0+r.sx,r.y0);ctx.stroke()}
    ctx.save();ctx.translate(r.x,r.y);ctx.fillStyle=ringGlow;ctx.fillRect(-34,-34,68,68);ctx.restore();
    ctx.strokeStyle='#7dffe0';ctx.lineWidth=4;ctx.beginPath();ctx.arc(r.x,r.y,13+r.pulse*8,0,TAU);ctx.stroke();ctx.fillStyle='#e8fff8';ctx.beginPath();ctx.arc(r.x,r.y,4,0,TAU);ctx.fill()});
  // sparks
  G.spark.forEach(s=>{if(s.got)return;ctx.save();ctx.translate(s.x,s.y+Math.sin(G.anim*3+s.x)*4);ctx.rotate(G.anim*2);ctx.fillStyle='#ffd36b';ctx.shadowColor='#ffb24a';ctx.shadowBlur=14;
    ctx.beginPath();for(let k=0;k<8;k++){const a=k*Math.PI/4,r=k%2?5:12;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.fill();ctx.restore()});
  // flags
  G.flag.forEach(f=>{ctx.strokeStyle='#93b3ad';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(f.x,f.y);ctx.lineTo(f.x,f.y-58);ctx.stroke();
    ctx.fillStyle=f.on?'#7dffc4':'#4b6070';ctx.beginPath();ctx.moveTo(f.x,f.y-58);ctx.lineTo(f.x+30,f.y-48+Math.sin(G.anim*4)*3);ctx.lineTo(f.x,f.y-38);ctx.fill()});
  // door
  const d=G.door;ctx.fillStyle='rgba(125,255,196,.18)';ctx.fillRect(d.x-30,d.y-84,60,84);ctx.strokeStyle='#7dffc4';ctx.lineWidth=3;ctx.strokeRect(d.x-24,d.y-76,48,76);
  ctx.fillStyle='#7dffc4';ctx.fillRect(d.x-4,d.y-62,8,48);title(lvl===4?'REBOOT':'EXIT',d.x,d.y-88,'#7dffc4',16);
  // drones
  G.drone.forEach(dr=>{if(!dr.alive){ctx.fillStyle='#3b4a5e';rr(dr.x-15,dr.y-6,30,18,6);ctx.fill();return}
    const bob=Math.sin(G.anim*6+dr.x)*2;ctx.fillStyle='#ff7588';ctx.shadowColor='#ff526f';ctx.shadowBlur=12;rr(dr.x-16,dr.y-12+bob,32,26,8);ctx.fill();ctx.shadowBlur=0;
    ctx.fillStyle='#2a1730';ctx.fillRect(dr.x-10,dr.y-4+bob,20,7);ctx.fillStyle='#fff';ctx.fillRect(dr.x-4+dr.dir*4,dr.y-3+bob,5,5);
    ctx.fillStyle='#ffd36b';ctx.fillRect(dr.x-6,dr.y-16+bob,12,4)});
  // void
  if(c.void&&!G.ending){const y=G.voidY;const g=ctx.createLinearGradient(0,y-30,0,H);g.addColorStop(0,'rgba(255,80,140,0)');g.addColorStop(.15,'rgba(150,40,120,.85)');g.addColorStop(1,'rgba(40,0,40,.95)');
    ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,H);for(let x=0;x<=W;x+=16)ctx.lineTo(x,y+6*Math.sin(x*.03+G.anim*4));ctx.lineTo(W,H);ctx.fill()}
  G.pts.forEach(pt=>{ctx.globalAlpha=clamp(1-pt.t/pt.life,0,1);ctx.fillStyle=pt.col;ctx.fillRect(pt.x-pt.sz/2,pt.y-pt.sz/2,pt.sz,pt.sz)});ctx.globalAlpha=1;
  drawPip();
}
function drawPip(){
  const p=G.p,[px,py]=pc();
  if(S==='PLAY'&&!p.rope){const t=target();if(t){const rr2=22+Math.sin(G.anim*8)*2;ctx.strokeStyle='rgba(125,255,224,.5)';ctx.setLineDash([6,8]);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(t.x,t.y);ctx.stroke();ctx.setLineDash([]);
    ctx.strokeStyle='#ffffff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(t.x,t.y,rr2,0,TAU);ctx.stroke();
    for(let k=0;k<4;k++){const a=k*Math.PI/2+G.anim*1.5;ctx.beginPath();ctx.moveTo(t.x+Math.cos(a)*(rr2-4),t.y+Math.sin(a)*(rr2-4));ctx.lineTo(t.x+Math.cos(a)*(rr2+5),t.y+Math.sin(a)*(rr2+5));ctx.stroke()}}}
  if(p.rope){const spd=clamp(Math.hypot(p.vx,p.vy)/700,0,1);ctx.strokeStyle=mixc('#7dffe0','#ffd36b',spd);ctx.lineWidth=3+spd;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(p.rope.r.x,p.rope.r.y);ctx.stroke();
    ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(p.rope.r.x,p.rope.r.y,5,0,TAU);ctx.fill()}
  ctx.save();if(p.inv>0&&Math.floor(p.inv*12)%2)ctx.globalAlpha=.35;
  ctx.translate(p.x+PW/2,p.y+PH);ctx.scale(p.face*p.sx,p.sy);ctx.translate(0,-PH/2);
  const lg=p.onGround?Math.sin(p.anim)*4:3;ctx.strokeStyle='#cfd8e3';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-6,10);ctx.lineTo(-6+lg,17);ctx.moveTo(6,10);ctx.lineTo(6-lg,17);ctx.stroke();
  ctx.fillStyle='#e9eef5';rr(-13,-6,26,18,6);ctx.fill();ctx.fillStyle='#7dffc4';ctx.fillRect(-4,0,8,5);
  ctx.fillStyle='#f2f5fa';rr(-14,-24,28,20,8);ctx.fill();ctx.fillStyle='#16233a';rr(-10,-20,20,12,4);ctx.fill();
  const blink=Math.sin(G.anim*2.3)>.97;ctx.fillStyle='#7dffe0';if(blink){ctx.fillRect(-7,-14,5,2);ctx.fillRect(2,-14,5,2)}else{ctx.fillRect(-7,-17,5,6);ctx.fillRect(2,-17,5,6)}
  ctx.strokeStyle='#cfd8e3';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-24);ctx.lineTo(0,-31);ctx.stroke();ctx.fillStyle='#ffd36b';ctx.beginPath();ctx.arc(0,-32,3,0,TAU);ctx.fill();
  ctx.restore();
}
function portrait(who,x,y,r){
  ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.clip();ctx.fillStyle=who==='P'?'#16304a':'#3a2a48';ctx.fillRect(x-r,y-r,2*r,2*r);
  const talk=Math.sin(G.anim*18)>0&&story&&story.ch<(story.lines[story.idx]?.[1]?.length||0);
  if(who==='P'){ctx.fillStyle='#e9eef5';rr(x-r*.55,y+r*.35,r*1.1,r*.8,10);ctx.fill();
    ctx.fillStyle='#f2f5fa';rr(x-r*.6,y-r*.5,r*1.2,r*.85,16);ctx.fill();ctx.fillStyle='#16233a';rr(x-r*.45,y-r*.36,r*.9,r*.55,10);ctx.fill();
    ctx.fillStyle='#7dffe0';ctx.fillRect(x-r*.3,y-r*.24,r*.18,r*.24);ctx.fillRect(x+r*.12,y-r*.24,r*.18,r*.24);
    if(talk){ctx.fillRect(x-r*.12,y+r*.05,r*.24,r*.05)}
    ctx.strokeStyle='#cfd8e3';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,y-r*.5);ctx.lineTo(x,y-r*.75);ctx.stroke();ctx.fillStyle='#ffd36b';ctx.beginPath();ctx.arc(x,y-r*.78,r*.08,0,TAU);ctx.fill();
  }else{ctx.fillStyle='#4a6a8a';ctx.beginPath();ctx.ellipse(x,y+r*.95,r*.88,r*.55,0,0,TAU);ctx.fill();
    ctx.fillStyle='#c98e6a';ctx.fillRect(x-r*.14,y+r*.2,r*.28,r*.3);ctx.beginPath();ctx.ellipse(x,y,r*.4,r*.47,0,0,TAU);ctx.fill();
    ctx.fillStyle='#d8d8e0';ctx.beginPath();ctx.ellipse(x,y-r*.26,r*.46,r*.3,0,Math.PI,0);ctx.fill();ctx.fillRect(x-r*.46,y-r*.3,r*.14,r*.42);
    ctx.fillStyle='#3a2a20';ctx.fillRect(x-r*.48,y-r*.42,r*.96,r*.1);ctx.fillStyle='#7dd8ff';ctx.beginPath();ctx.arc(x-r*.18,y-r*.37,r*.12,0,TAU);ctx.arc(x+r*.18,y-r*.37,r*.12,0,TAU);ctx.fill();
    ctx.fillStyle='#222';ctx.beginPath();ctx.arc(x-r*.15,y-r*.03,r*.05,0,TAU);ctx.arc(x+r*.15,y-r*.03,r*.05,0,TAU);ctx.fill();
    ctx.strokeStyle='#6a3a2a';ctx.lineWidth=2;ctx.beginPath();talk?ctx.ellipse(x,y+r*.2,r*.08,r*.06,0,0,TAU):ctx.arc(x,y+r*.14,r*.1,.2,Math.PI-.2);ctx.stroke();
    ctx.fillStyle='#222';ctx.beginPath();ctx.arc(x+r*.42,y,r*.1,0,TAU);ctx.fill();ctx.strokeStyle='#222';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+r*.42,y+r*.08);ctx.quadraticCurveTo(x+r*.36,y+r*.3,x+r*.12,y+r*.28);ctx.stroke()}
  ctx.restore();ctx.strokeStyle=who==='P'?'#7dffc4':'#c79bff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.stroke();
}

/* ---------- HUD and screens ---------- */
function drawHUD(){
  ctx.fillStyle='rgba(8,14,28,.7)';ctx.fillRect(0,0,W,50);
  title(G.c.ch,16,33,'#e2f2ee',21,'left');
  const got=G.spark.filter(s=>s.got).length;
  label(`✦ Sparks ${got}/${G.spark.length}`,590,33,got===G.spark.length?'#ffd36b':'#e2f2ee',20);
  G.spark.forEach((s,idx)=>{ctx.fillStyle=s.got?'#ffd36b':'#2b4166';ctx.beginPath();ctx.arc(678+idx*14,26,4.5,0,TAU);ctx.fill()});
  label(`Falls ${G.falls}`,830,33,G.falls===0?'#7dffc4':'#93b3ad',20);
  label(`${G.t.toFixed(1)} s  ·  par ${G.c.par} s`,W-16,33,G.t<=G.c.par?'#7dffc4':'#ffb36b',20,'right');
  if(G.c.void&&!G.ending){const dist=G.voidY-(G.p.y+PH);if(dist<150){const pulse=.5+.5*Math.sin(G.anim*10);ctx.fillStyle=`rgba(255,111,145,${.18+.16*pulse})`;ctx.fillRect(0,H-10,W,10);title('▲ VOID RISING',116,H-24,`rgba(255,143,163,${.7+.3*pulse})`,18,'left')}}
  if(G.p.rope)label('Release to fly ·  A/D to swing higher',W/2,H-24,'rgba(226,242,238,.75)',18);
  G.fx.forEach(f=>{ctx.globalAlpha=clamp(1.4-f.t,0,1);title(f.text,clamp(f.x,90,W-90),clamp(f.y-f.t*30,74,H-20),f.col,20);ctx.globalAlpha=1});
}
function overlay(head,lines,cta,starList){
  ctx.fillStyle='rgba(8,14,28,.84)';ctx.fillRect(0,0,W,H);let y=starList?190:250;title(head,W/2,y,'#e2f2ee',52);
  if(starList){y+=64;const names=['Door reached','All sparks','Under par'];
    starList.forEach((on,k)=>{const x=W/2-180+k*180;label('★',x,y,on?'#ffd36b':'#2b4166',58,'center',700);label(names[k],x,y+30,on?'#e2f2ee':'#4b6070',17)});y+=40}
  lines.forEach((s,i)=>label(s,W/2,y+60+i*34,'#cfe3de',22,'center',500));if(cta)label(cta,W/2,y+60+lines.length*34+46,'#7dffc4',26,'center',700);
}
function drawStory(){
  if(!story)return;const ln=story.lines[story.idx];if(!ln)return;
  ctx.fillStyle='#050912';ctx.fillRect(0,0,W,56);ctx.fillRect(0,H-56,W,56);label('S · skip',W-20,H-22,'#4b6070',18,'right');
  if(ln[0]==='T'){ctx.fillStyle='rgba(5,9,18,.7)';ctx.fillRect(0,0,W,H);ctx.globalAlpha=clamp(story.ch/20,0,1);
    label(ln[1],W/2,300,LEVELS[Math.min(lvl,4)].col,30,'center',700);title(ln[2],W/2,384,'#e2f2ee',72);ctx.globalAlpha=1;label('Press Enter or click',W/2,470,'#93b3ad',22,'center',500);return}
  const txt=ln[1].slice(0,Math.floor(story.ch)),done=story.ch>=ln[1].length;
  if(ln[0]==='N'){ctx.fillStyle='rgba(5,9,18,.8)';rr(140,520,1000,110,12);ctx.fill();wrap(txt,180,566,920,32,'#e2f2ee',24,'italic')}
  else{const who=ln[0],name=who==='P'?'Pip · Maintenance Robot':'Mara · Engineer (radio)';
    ctx.fillStyle='rgba(8,14,28,.94)';rr(60,478,1160,170,14);ctx.fill();ctx.strokeStyle=who==='P'?'#7dffc4':'#c79bff';ctx.lineWidth=2;ctx.stroke();
    portrait(who,150,563,66);title(name,240,522,who==='P'?'#7dffc4':'#d4b8ff',22,'left');wrap(txt,240,562,940,32,'#f2fbf8',24)}
  if(done&&Math.sin(G.anim*6)>0)label('▸ Enter',W-90,630,'#7dffc4',22,'center',700);
}
const cards=()=>LEVELS.map((L,i)=>({x:70+i*232,y:320,w:212,h:270,i}));
function drawMenu(){
  ctx.fillStyle=skyGrad;ctx.fillRect(0,0,W,H);
  stars.forEach(([x,y,r])=>{ctx.fillStyle='rgba(255,255,255,.5)';ctx.fillRect(x,y,r,r)});
  ctx.fillStyle='rgba(200,210,240,.2)';clouds.forEach(([x,dy,r])=>{ctx.beginPath();ctx.arc(x,H-30+dy,r,0,TAU);ctx.fill()});
  title('HOOK // THROW',W/2,128,'#e2f2ee',70);
  label('Pip, a tiny robot with a grapple arm, must save a sinking sky-foundry.',W/2,182,'#cfe3de',25,'center',500);
  const total=prog.stars.reduce((a,b)=>a+(b||0),0);label(`Pick a chapter  ·  ★ ${total}/15`,W/2,268,'#7dffc4',27,'center',700);
  cards().forEach(({x,y,w,h,i})=>{const L=LEVELS[i],on=i===menuSel,open=unlocked(i),st=prog.stars[i]||0;
    ctx.fillStyle=on?'#1d2c47':'rgba(14,22,40,.92)';rr(x,y,w,h,12);ctx.fill();ctx.strokeStyle=on?L.col:'#24364d';ctx.lineWidth=on?3:1.5;ctx.stroke();
    ctx.fillStyle=open?L.col:'#24364d';rr(x,y,w,8,4);ctx.fill();
    label(`${i+1}`,x+18,y+44,'#93b3ad',22,'left',700);title(L.key,x+w/2,y+68,open?L.col:'#4b6070',30);
    label(L.ch.split('· ')[1],x+w/2,y+98,open?'#e2f2ee':'#4b6070',18);
    if(!open){ctx.strokeStyle='#4b6070';ctx.lineWidth=5;ctx.beginPath();ctx.arc(x+w/2,y+146,14,Math.PI,0);ctx.stroke();ctx.fillStyle='#4b6070';rr(x+w/2-22,y+146,44,36,6);ctx.fill();
      label(`Clear ${LEVELS[i-1].key} to unlock`,x+w/2,y+232,'#4b6070',17);return}
    const feats=[['Learn to swing','One ring, one gap'],['Chain swings','Ring to ring'],['Drones','Stomp to switch off'],['Moving rings','Time your grab'],['Rising void','Climb to the top']][i];
    label(feats[0],x+w/2,y+140,'#cfe3de',18);label(feats[1],x+w/2,y+166,'#93b3ad',16,'center',500);label(`Par ${L.par} s`,x+w/2,y+192,'#93b3ad',16,'center',500);
    for(let k=0;k<3;k++)label('★',x+w/2-30+k*30,y+232,k<st?'#ffd36b':'#2b4166',28,'center',700);
    label(prog.best[i]?`Best ${prog.best[i]} pts${prog.time[i]?` · ${prog.time[i].toFixed(1)}s`:''}`:'Not cleared',x+w/2,y+258,prog.best[i]?'#7dffc4':'#4b6070',15);
  });
  label('Click a chapter or press 1–5 · ← → and Enter also work',W/2,640,'#cfe3de',20,'center',500);
  if(menuMsg.t>0){ctx.globalAlpha=clamp(menuMsg.t,0,1);label(menuMsg.text,W/2,676,'#ff8fa3',18,'center',600);ctx.globalAlpha=1}
}
function render(){
  syncBar();
  ctx.save();if(G&&G.shake>0&&!reducedMotion())ctx.translate(rnd(-5,5),rnd(-5,5));
  if(S==='MENU'){drawMenu();ctx.restore();return}
  drawWorld();
  if(S==='STORY'){drawStory();ctx.restore();return}
  drawHUD();
  if(S==='PLAY'&&paused)overlay('Paused',['Press Esc to resume'],'');
  if(S==='RESULT'){const last=lvl===LEVELS.length-1;
    overlay(`${G.c.key} cleared!`,[`Time ${G.time.toFixed(1)} s${G.newTime?' (BEST!)':''} · sparks ${G.got}/5 · falls ${G.falls}`,`Score ${G.score}${G.newBest?'  ·  NEW BEST!':''}`],
      last?'Enter to see what happens to Aurora':`Enter for ${LEVELS[lvl+1].key} · R to replay · L for chapters`,G.starList)}
  ctx.restore();
}

/* ---------- loop ---------- */
let acc=0,last=performance.now();
function frame(now){requestAnimationFrame(frame);const d=Math.min((now-last)/1000,.25);acc+=d;last=now;if(menuMsg.t>0)menuMsg.t=Math.max(0,menuMsg.t-d);while(acc>=DT){update(DT);acc-=DT}render()}
requestAnimationFrame(frame);

/* ---------- input ---------- */
function pos(e){const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]}
function chooseLevel(i){if(!unlocked(i)){menuMsg={text:`Clear ${LEVELS[i-1].key} to unlock ${LEVELS[i].key}`,t:1.8};beep(90);return}menuMsg.t=0;menuSel=i;audioOn();startLevel(i,true)}
cv.addEventListener('pointermove',e=>{const[x,y]=pos(e);mouse={x,y,seen:true};if(!grabHeld)keyGrab=false});
cv.addEventListener('pointerdown',e=>{audioOn();cv.focus();const[x,y]=pos(e);mouse={x,y,seen:true};
  if(S==='MENU'){const c=cards().find(c=>x>=c.x&&x<=c.x+c.w&&y>=c.y&&y<=c.y+c.h);if(c)chooseLevel(c.i);return}
  if(S==='STORY'){storyNext();return}
  if(S!=='PLAY'){enter();return}if(paused)return;
  if(e.pointerType==='touch')return; // touch uses the on-screen grab button
  cv.setPointerCapture(e.pointerId);grab(false)});
cv.addEventListener('pointerup',()=>{if(!keyGrab)release()});cv.addEventListener('pointercancel',()=>{if(!keyGrab)release()});
cv.addEventListener('contextmenu',e=>e.preventDefault());
function enter(){audioOn();
  if(S==='MENU')chooseLevel(menuSel);else if(S==='STORY')storyNext();
  else if(S==='PLAY'&&paused)paused=false;
  else if(S==='RESULT'){if(lvl<LEVELS.length-1){menuSel=lvl+1;startLevel(lvl+1,true)}else startEnding()}}
function restart(){audioOn();if(S==='MENU'||S==='STORY')return;startLevel(lvl,false)}
function pause(){if(S==='PLAY')paused=!paused}
function toMenu(){S='MENU';paused=false;story=null;menuSel=lvl}
function skip(){if(S==='STORY')storyDone()}
function jumpPress(){if(S==='PLAY'&&!paused&&G)G.p.buffer=.13}
window.addEventListener('keydown',e=>{
  const k=e.key.toLowerCase();
  if(['arrowleft','arrowright','arrowup','arrowdown',' '].includes(k))e.preventDefault();
  if(k==='enter'||(k===' '&&S==='STORY')){if(!e.repeat)enter();return}
  if(k==='s'&&S==='STORY'){skip();return}
  if(k==='l'&&S!=='MENU'){toMenu();return}
  if(k==='r'){restart();return}
  if(k==='m'){if(!e.repeat)toggleMute();return}
  if(k==='escape'){pause();return}
  if(S==='MENU'){const L=LEVELS.length;if(/^[1-9]$/.test(k)&&+k<=L)chooseLevel(+k-1);
    if(k==='arrowright')menuSel=(menuSel+1)%L;if(k==='arrowleft')menuSel=(menuSel+L-1)%L;return}
  keys[k]=true;
  if(e.repeat)return;
  if(k===' '||k==='w'||k==='arrowup')jumpPress();
  if(k==='k'||k==='shift')grab(true);
});
window.addEventListener('keyup',e=>{const k=e.key.toLowerCase();keys[k]=false;if((k==='k'||k==='shift')&&keyGrab)release()});
window.addEventListener('blur',()=>{for(const k in keys)keys[k]=false;release();keyGrab=false;if(S==='PLAY')paused=true});
document.querySelectorAll('.touch button').forEach(b=>{const k=b.dataset.k;
  b.addEventListener('pointerdown',e=>{e.preventDefault();audioOn();if(S!=='PLAY'){enter();return}
    if(k==='left')keys.tleft=true;if(k==='right')keys.tright=true;if(k==='jump')jumpPress();if(k==='grab')grab(true)});
  const up=e=>{e.preventDefault();if(k==='left')keys.tleft=false;if(k==='right')keys.tright=false;if(k==='grab')release()};
  b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('pointerleave',up)});
const bStart=document.getElementById('bStart'),bRestart=document.getElementById('bRestart'),bPause=document.getElementById('bPause'),bLevels=document.getElementById('bLevels'),bSkip=document.getElementById('bSkip'),bMute=document.getElementById('bMute');
let lastBarKey='';
function syncBar(){
  const key=`${S}:${paused}:${muted}:${lvl}`;if(key===lastBarKey)return;lastBarKey=key;
  bStart.disabled=S==='PLAY'&&!paused;
  bStart.textContent=S==='MENU'?'Start (Enter)':paused?'Resume (Esc)':'Continue (Enter)';
  bRestart.disabled=S==='MENU'||S==='STORY';
  bPause.disabled=S!=='PLAY';
  bPause.textContent=paused?'Resume (Esc)':'Pause (Esc)';
  bLevels.disabled=S==='MENU';
  bSkip.disabled=S!=='STORY';bSkip.hidden=S!=='STORY';
  if(bMute){bMute.textContent=muted?'Sound: Off (M)':'Sound: On (M)';bMute.setAttribute('aria-pressed',muted?'true':'false')}
  const aria=S==='MENU'?'Hook Throw chapter select. Press 1 to 5 or Enter to start.':
    S==='STORY'?'Hook Throw cutscene. Press Enter to advance or S to skip.':
    S==='RESULT'?`Hook Throw chapter cleared with ${G?G.stars:0} of 3 stars. Press Enter to continue.`:
    paused?'Hook Throw paused. Press Escape to resume.':
    `Hook Throw playing ${G?G.c.ch:''}. Hold mouse button or K to grab rings.`;
  cv.setAttribute('aria-label',aria);
}
bStart.onclick=()=>{if(paused)pause();else enter();cv.focus()};
bRestart.onclick=()=>{restart();cv.focus()};
bPause.onclick=()=>{pause();cv.focus()};
bLevels.onclick=()=>{if(S!=='MENU')toMenu();cv.focus()};
bSkip.onclick=()=>{skip();cv.focus()};
if(bMute)bMute.onclick=()=>{toggleMute();cv.focus()};

/* ---------- audio ---------- */
let AC=null,muted=false;
try{muted=localStorage.getItem('ht-muted')==='1'}catch(e){}
function toggleMute(){muted=!muted;try{localStorage.setItem('ht-muted',muted?'1':'0')}catch(e){}if(!muted){audioOn();beep(660)}syncBar()}
function audioOn(){if(AC||muted)return;try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){AC=null}}
function beep(f){if(!AC||muted)return;try{const o=AC.createOscillator(),g=AC.createGain();o.type='square';o.frequency.value=f;g.gain.value=.04;g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+.08);o.connect(g).connect(AC.destination);o.start();o.stop(AC.currentTime+.09)}catch(e){}}
function chime(fs){if(!AC||muted)return;fs.forEach((f,i)=>{const o=AC.createOscillator(),g=AC.createGain(),t0=AC.currentTime+i*.12;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.08,t0);g.gain.exponentialRampToValueAtTime(.0001,t0+.4);o.connect(g).connect(AC.destination);o.start(t0);o.stop(t0+.45)})}
}
