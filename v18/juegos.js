/* Los cuatro juegos. Cada uno: step(dt), draw(c), down/move/up, over, result() -> {pts 0-1000, extra 0-2, txt} */
const GW=360,GH=540;
const label=(c,s,x,y,z,f='#fff',al='center')=>{c.font=z+'px "Lilita One",sans-serif';c.textAlign=al;c.lineJoin='round';c.lineWidth=z*.2;c.strokeStyle='#0b2240';c.strokeText(s,x,y);c.fillStyle=f;c.fillText(s,x,y)};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
class Base{
 constructor(){this.t=0;this.fx=[];this.over=false}
 pop(x,y,s,c){this.fx.push({x,y,s,c,l:.9})}
 tick(dt){this.t+=dt;for(const f of this.fx)f.l-=dt;this.fx=this.fx.filter(f=>f.l>0)}
 drawFx(c){for(const f of this.fx)label(c,f.s,f.x,f.y-(.9-f.l)*46,26,f.c)}
 down(){}move(){}up(){}key(){}
}
/* 1. Atrapa los regalos */
class Atrapa extends Base{
 constructor(){super();this.x=180;this.to=180;this.d=.3;this.next=.3;this.it=[];this.score=0;this.got=0;this.miss=0;this.shake=0}
 step(dt){
  this.tick(dt);const T=20,k=this.t/T,mv=780*dt;this.x+=clamp(this.to-this.x,-mv,mv);this.next-=dt;
  if(this.next<=0&&this.t<T-1){const r=Math.random();this.it.push({k:r<.12?1:r<.34?2:0,x:28+Math.random()*304,y:-24,h:Math.floor(Math.random()*4),a:Math.random()*.5-.25});this.next=.54-.22*this.d-.09*k}
  const v=265+260*this.d+150*k,Y=470;
  for(const o of this.it){o.y+=v*(o.k===1?1.2:1)*dt;
   if(!o.z&&o.y>Y-28&&o.y<Y+16&&Math.abs(o.x-this.x)<46){o.z=1;
    if(o.k===2){this.score=Math.max(0,this.score-15);this.d-=.05;this.shake=.25;this.pop(o.x,Y-44,'-15','#fff');buzz(60)}
    else{const p=o.k?30:10;this.score+=p;this.got++;this.d+=.025;this.pop(o.x,Y-44,'+'+p,'#ffc93c')}}
   else if(!o.z&&o.y>GH-20){o.z=1;if(o.k!==2){this.miss++;this.d-=.055}}}
  this.d=clamp(this.d,0,1);this.it=this.it.filter(o=>!o.z);this.shake=Math.max(0,this.shake-dt);if(this.t>=T)this.over=true;
 }
 draw(c){
  c.save();if(this.shake)c.translate(Math.sin(this.shake*60)*4,0);
  for(const o of this.it){if(o.k===2)drawCoal(c,o.x,o.y,o.a);else if(o.k===1){c.fillStyle='#ffe99055';c.beginPath();c.arc(o.x,o.y,27,0,TAU);c.fill();drawGift(c,o.x,o.y,o.a,'#ffc21f','#c4122d')}else drawGift(c,o.x,o.y,o.a,...GCOL[o.h])}
  drawSled(c,this.x,470);this.drawFx(c);c.restore();
  label(c,this.score,16,40,30,'#fff','left');const s=Math.max(0,Math.ceil(20-this.t));label(c,s+' s',344,40,30,s<11?'#ffc93c':'#fff','right');
 }
 down(x){this.to=clamp(x,30,330)}move(x){this.to=clamp(x,30,330)}
 key(d){this.to=clamp(this.x+d*70,30,330)}
 result(){const r=this.got/Math.max(1,this.got+this.miss);return{pts:Math.min(1000,Math.round(this.score*1.6)),extra:this.got<5?0:r>=.8?2:r>=.5?1:0,txt:this.got+' regalos atrapados'}}
}
/* 2. Tiro navideño: deslizas para lanzar; la velocidad decide la distancia */
const ROWS=[{y:372,s:1,v:.55,a:112,p:60},{y:282,s:.8,v:.8,a:104,p:100},{y:204,s:.62,v:1.1,a:92,p:140}];
class Tiro extends Base{
 constructor(){super();this.left=8;this.hits=0;this.pts=0;this.ball=null;this.ph=ROWS.map(()=>Math.random()*6);this.tr=[];this.aim=null}
 tx(i,t=this.t){return 180+Math.sin(t*ROWS[i].v+this.ph[i])*ROWS[i].a}
 step(dt){
  this.tick(dt);const b=this.ball;
  if(b){b.t+=dt/.75;if(b.t>=1){let hit=-1;ROWS.forEach((r,i)=>{if(Math.abs(b.y1-r.y)<34*r.s+6&&Math.abs(b.x1-this.tx(i))<30*r.s+8)hit=i});
    if(hit>=0){this.hits++;this.pts+=ROWS[hit].p;this.pop(b.x1,ROWS[hit].y-30,'¡Adentro! +'+ROWS[hit].p,'#ffc93c');buzz(30)}else this.pop(clamp(b.x1,70,290),b.y1-14,b.y1<170?'Muy fuerte':b.y1>416?'Muy suave':'Casi','#fff');
    this.ball=null}}
  if((this.left<=0&&!this.ball&&!this.fx.length)||this.t>75)this.over=true;
 }
 down(x,y){this.tr=[{x,y,t:performance.now()}]}
 move(x,y){if(this.tr.length){this.tr.push({x,y,t:performance.now()});if(this.tr.length>40)this.tr.shift()}}
 up(x,y){
  if(!this.tr.length||this.ball||this.left<=0){this.tr=[];return}
  const n=performance.now();this.tr.push({x,y,t:n});const p=this.tr.filter(q=>n-q.t<130),a=p[0],dy=a.y-y,dx=x-a.x,sp=Math.hypot(dx,dy)/Math.max(.016,(n-a.t)/1000);this.tr=[];
  if(dy>12)this.throwAt(sp,dx/dy);
 }
 throwAt(sp,slope){const D=clamp((sp-250)/1750,0,1),y1=lerp(440,140,D);this.left--;this.ball={t:0,x0:180,y0:496,x1:180+clamp(slope,-1.2,1.2)*(496-y1),y1,s:lerp(.95,.45,D)}}
 chim(c,i){const r=ROWS[i],x=this.tx(i);c.save();c.translate(x,r.y);c.scale(r.s,r.s);
  c.fillStyle='#8d3b2c';c.fillRect(-26,-6,52,46);c.fillStyle='#0002';c.fillRect(8,-6,18,46);c.fillStyle='#b65a44';for(let j=0;j<3;j++)for(let k=0;k<2;k++)c.fillRect(-23+k*25+(j%2)*5,2+j*13,16,7);
  c.fillStyle='#2a1512';c.beginPath();c.ellipse(0,-8,27,9,0,0,TAU);c.fill();c.strokeStyle='#f7fbff';c.lineWidth=7;c.beginPath();c.ellipse(0,-8,29,10,0,0,Math.PI);c.stroke();c.lineWidth=4;c.strokeStyle='#e4eef6';c.beginPath();c.ellipse(0,-8,29,10,0,Math.PI,TAU);c.stroke();
  c.restore();label(c,r.p,x,r.y+30*r.s,17*r.s+4,'#fff')}
 draw(c){
  c.fillStyle='#0b224055';c.fillRect(-400,62,1200,GH);
  for(let i=2;i>=0;i--){const r=ROWS[i];c.fillStyle=['#f7fbff','#d9e8f2','#b9d1e2'][i];c.fillRect(-400,r.y+38*r.s,1200,400);c.fillStyle='#0b22401c';c.fillRect(-400,r.y+38*r.s,1200,5);this.chim(c,i)}
  for(let i=0;i<9;i++){c.fillStyle=i%2?'#fff':'#c4122d';c.beginPath();c.moveTo(i*40,0);c.lineTo(i*40+40,0);c.lineTo(i*40+40,54);c.arc(i*40+20,54,20,0,Math.PI);c.fill()}
  c.fillStyle='#0002';c.fillRect(0,0,GW,8);
  const snow=(x,y,r)=>{c.fillStyle='#b8cde0';c.beginPath();c.arc(x,y+2,r,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(x-1,y,r*.93,0,TAU);c.fill()};
  const b=this.ball;if(b){const k=b.t,x=lerp(b.x0,b.x1,k),y=lerp(b.y0,b.y1,k)-Math.sin(k*Math.PI)*70;snow(x,y,24*lerp(1,b.s,k))}
  else if(this.left>0){snow(180,496,24);if(this.left===8&&this.t<6){const q=(this.t*1.1)%1;c.strokeStyle='#c4122d';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(180,465-q*30);c.lineTo(180,440-q*50);c.moveTo(170,450-q*50);c.lineTo(180,440-q*50);c.lineTo(190,450-q*50);c.stroke()}}
  for(let i=0;i<this.left-(b?0:1);i++)snow(22+i*17,522,7);
  this.drawFx(c);label(c,this.pts,16,104,28,'#fff','left');label(c,this.left+(this.left===1?' tiro':' tiros'),344,104,24,'#fff','right');
 }
 result(){return{pts:Math.min(1000,this.pts),extra:this.hits>=5?2:this.hits>=2?1:0,txt:this.hits+' de 8 en la chimenea'}}
}
/* 3. ¿Dónde quedó la moneda? */
const HX=[70,180,290];
class Gorros extends Base{
 constructor(){super();this.r=0;this.ok=0;this.pts=0;this.begin()}
 begin(){this.pos=[0,1,2];this.coin=Math.floor(Math.random()*3);this.st='ver';this.c=0;this.sw=null;this.n=[5,8,12][this.r];this.sp=[.46,.3,.19][this.r];this.pick=-1}
 hx(i){if(this.sw){const[a,b]=this.sw,k=this.c/this.sp,e=k*k*(3-2*k);if(i===a)return lerp(HX[this.pos[a]],HX[this.pos[b]],e);if(i===b)return lerp(HX[this.pos[b]],HX[this.pos[a]],e)}return HX[this.pos[i]]}
 hy(i){if(this.sw){const k=Math.sin(Math.min(1,this.c/this.sp)*Math.PI)*34;if(i===this.sw[0])return k;if(i===this.sw[1])return-k}return 0}
 step(dt){
  this.tick(dt);this.c+=dt;
  if(this.st==='ver'&&this.c>1.7){this.st='mix';this.c=0;this.next()}
  else if(this.st==='mix'&&this.c>=this.sp){const[a,b]=this.sw;[this.pos[a],this.pos[b]]=[this.pos[b],this.pos[a]];this.c=0;this.n--;if(this.n>0)this.next();else{this.sw=null;this.st='ask'}}
  else if(this.st==='show'&&this.c>1.7){this.r++;if(this.r>2)this.over=true;else this.begin()}
  if(this.t>90)this.over=true;
 }
 next(){const a=Math.floor(Math.random()*3);this.sw=[a,(a+1+Math.floor(Math.random()*2))%3]}
 down(x,y){if(this.st!=='ask'||y<200)return;let b=0;for(const i of[1,2])if(Math.abs(this.hx(i)-x)<Math.abs(this.hx(b)-x))b=i;this.choose(b)}
 choose(b){this.pick=b;this.st='show';this.c=0;if(b===this.coin){this.ok++;this.pts+=[300,330,370][this.r];this.pop(this.hx(b),230,'¡Ahí estaba!','#ffc93c');buzz(30)}else this.pop(clamp(this.hx(b),70,290),230,'Aquí no','#fff')}
 draw(c){
  c.fillStyle='#0b224066';c.fillRect(-400,0,1200,GH);
  c.fillStyle='#7a3f22';c.fillRect(-400,404,1200,400);c.fillStyle='#a45c33';c.beginPath();c.ellipse(180,404,236,58,0,0,TAU);c.fill();c.fillStyle='#b96c3e';c.beginPath();c.ellipse(180,396,226,50,0,0,TAU);c.fill();
  const T=['Fíjate dónde está','Síguela con la mirada','¿Dónde quedó?',''][['ver','mix','ask','show'].indexOf(this.st)];
  label(c,'Ronda '+Math.min(3,this.r+1)+' de 3',180,64,28);if(T)label(c,T,180,150,25,this.st==='ask'?'#ffc93c':'#fff');
  const up=i=>this.st==='ver'&&i===this.coin?clamp(Math.min(this.c*4,(1.7-this.c)*4),0,1)*64:this.st==='show'&&(i===this.pick||i===this.coin&&this.c>.5)?clamp(this.c*5,0,1)*64:0;
  const o=[0,1,2].sort((a,b)=>this.hy(a)-this.hy(b));
  if(this.st==='ver'||this.st==='show')drawCoin(c,this.hx(this.coin),384,19,this.t*3);
  for(const i of o){const x=this.hx(i),y=368+this.hy(i);c.fillStyle='#4a240f66';c.beginPath();c.ellipse(x,y+32,46,8,0,0,TAU);c.fill();drawHat(c,x,y-up(i),1)}
  this.drawFx(c);for(let i=0;i<3;i++){c.fillStyle=i<this.ok?'#ffc93c':'#ffffff55';c.beginPath();c.arc(152+i*28,96,8,0,TAU);c.fill()}
 }
 result(){return{pts:this.pts,extra:this.ok>=3?2:this.ok===2?1:0,txt:this.ok+' de 3 rondas'}}
}
/* 4. Torre de regalos */
class Torre extends Base{
 constructor(){super();this.box=[{x:180,w:132,h:0}];this.cam=0;this.cut=[];this.idle=0;this.spawn()}
 spawn(){const p=this.box[this.box.length-1];this.cur={w:p.w,dir:this.box.length%2?1:-1,x:this.box.length%2?40:320,h:this.box.length%5};this.idle=0}
 get n(){return this.box.length-1}
 step(dt){
  this.tick(dt);this.idle+=dt;const c=this.cur;
  if(c&&!this.end){const v=118+this.n*13;c.x+=c.dir*v*dt;if(c.x>330){c.x=330;c.dir=-1}if(c.x<30){c.x=30;c.dir=1}if(this.idle>12)this.drop()}
  for(const k of this.cut){k.v+=900*dt;k.y+=k.v*dt;k.a+=k.s*dt}this.cut=this.cut.filter(k=>k.y<700);
  this.cam+=(Math.max(0,this.n-5)*34-this.cam)*Math.min(1,dt*6);
  if(this.end&&(this.end+=dt)>1.6)this.over=true;
 }
 yOf(i){return 470-i*34+this.cam}
 down(){this.drop()}key(){}
 drop(){
  const c=this.cur;if(!c||this.end)return;const p=this.box[this.n],d=c.x-p.x,y=this.yOf(this.n+1);
  if(Math.abs(d)>=p.w-6){this.cut.push({x:c.x,w:c.w,y,v:0,a:0,s:d>0?2:-2,h:c.h});this.cur=null;this.end=.01;this.pop(180,240,'¡Se cayó!','#fff');buzz(80);return}
  if(Math.abs(d)<6){this.box.push({x:p.x,w:Math.min(132,p.w+4),h:c.h});this.pop(180,y-24,'¡Perfecto!','#ffc93c');buzz(20)}
  else{const w=p.w-Math.abs(d),x=p.x+d/2,s=Math.sign(d);this.box.push({x,w,h:c.h});this.cut.push({x:x+s*(w/2+Math.abs(d)/2),w:Math.abs(d),y,v:0,a:0,s:s*3,h:c.h})}
  if(this.n>=20){this.cur=null;this.end=.01;this.pop(180,220,'¡Torre completa!','#ffc93c')}else this.spawn();
 }
 rect(c,x,y,w,h){const[m,r]=GCOL[h];c.fillStyle=m;c.fillRect(x-w/2,y,w,34);c.fillStyle='#0002';c.fillRect(x+w/2-Math.min(14,w*.25),y,Math.min(14,w*.25),34);c.fillStyle='#fff3';c.fillRect(x-w/2,y,w,5);c.fillStyle=r;const b=Math.min(12,w*.3);c.fillRect(x-b/2,y,b,34)}
 draw(c){
  c.fillStyle='#f7fbff';c.beginPath();c.ellipse(180,520+this.cam,150,26,0,0,TAU);c.fill();
  this.box.forEach((b,i)=>this.rect(c,b.x,this.yOf(i),b.w,b.h));
  for(const k of this.cut){c.save();c.translate(k.x,k.y+17);c.rotate(k.a);this.rect(c,0,-17,k.w,k.h);c.restore()}
  if(this.cur){const y=this.yOf(this.n+1);this.rect(c,this.cur.x,y-10,this.cur.w,this.cur.h);c.strokeStyle='#ffc93c';c.lineWidth=3;c.beginPath();c.ellipse(this.cur.x-9,y-17,10,6,.5,0,TAU);c.ellipse(this.cur.x+9,y-17,10,6,-.5,0,TAU);c.stroke()}
  this.drawFx(c);label(c,this.n,180,64,46);label(c,this.n===1?'regalo':'regalos',180,90,20);if(!this.n&&this.t<8)label(c,'Toca para soltar',180,140,24,'#ffc93c');
 }
 result(){return{pts:Math.min(1000,this.n*50),extra:this.n>=10?2:this.n>=5?1:0,txt:'Torre de '+this.n+' regalos'}}
}
let mudo=0;function buzz(ms){if(mudo)return;try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}}
const DOORS=[
 {id:'atrapa',n:'Atrapa los regalos',k:Atrapa,c:'#b5162f',how:'Mueve el trineo con el dedo. Los dorados valen triple y los carbones quitan puntos.'},
 {id:'tiro',n:'Tiro navideño',k:Tiro,c:'#1f5fa8',how:'Desliza hacia arriba para lanzar. Mientras más rápido, más lejos llega.'},
 {id:'gorros',n:'¿Dónde quedó la moneda?',k:Gorros,c:'#14614a',how:'Mira bajo qué gorro está la moneda, síguela y toca el correcto.'},
 {id:'torre',n:'Torre de regalos',k:Torre,c:'#c96a1c',how:'Toca la pantalla para soltar cada regalo justo encima del anterior.'}];
/* Motor: corre un juego en un canvas y avisa al terminar */
function runGame(cv,door,onEnd,pre=0){
 const g=new door.k(),c=cv.getContext('2d'),bg=document.createElement('canvas');let sc=1,last=performance.now(),raf=0,held=0,dead=false;
 const fl=Array.from({length:40},()=>({x:Math.random()*GW,y:Math.random()*GH,r:.8+Math.random()*1.7,v:14+Math.random()*26}));
 const size=()=>{const r=cv.getBoundingClientRect(),q=Math.min(2,devicePixelRatio||1);cv.width=bg.width=Math.max(1,r.width*q);cv.height=bg.height=Math.max(1,r.height*q);sc=cv.width/GW;const b=bg.getContext('2d');b.scale(sc,sc);scene(b,door.id==='torre')};
 const ro=new ResizeObserver(size);ro.observe(cv);size();
 const pt=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*GW,(e.clientY-r.top)/r.height*GH]};
 cv.onpointerdown=e=>{try{cv.setPointerCapture(e.pointerId)}catch(x){}e.preventDefault();if(pre<=0||door.id==='atrapa')g.down(...pt(e))};cv.onpointermove=e=>g.move(...pt(e));cv.onpointerup=e=>g.up(...pt(e));cv.onpointercancel=e=>g.up(...pt(e));
 const kd=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){held=e.key==='ArrowLeft'?-1:1;e.preventDefault()}else if((e.key===' '||e.key==='Enter')&&door.id==='torre'){e.preventDefault();if(!e.repeat&&pre<=0)g.down()}else if(door.id==='gorros'&&'123'.includes(e.key)&&g.st==='ask')g.choose(g.pos.indexOf(+e.key-1))};const ku=()=>held=0;
 addEventListener('keydown',kd);addEventListener('keyup',ku);
 const stop=()=>{dead=true;cancelAnimationFrame(raf);ro.disconnect();removeEventListener('keydown',kd);removeEventListener('keyup',ku);cv.onpointerdown=cv.onpointermove=cv.onpointerup=cv.onpointercancel=null};
 const loop=n=>{if(dead)return;const dt=Math.min(.05,(n-last)/1000);last=n;if(held)g.key(held);if(pre>0){pre-=dt;if(door.id==='atrapa')g.x+=clamp(g.to-g.x,-780*dt,780*dt)}else g.step(dt);
  c.setTransform(1,0,0,1,0,0);c.drawImage(bg,0,0);c.setTransform(sc,0,0,sc,0,0);c.fillStyle='#fff';for(const f of fl){f.y+=f.v*dt;if(f.y>GH){f.y=-4;f.x=Math.random()*GW}c.beginPath();c.arc(f.x,f.y,f.r,0,TAU);c.fill()}
  g.draw(c);if(pre>0){const n=Math.ceil(pre/.6),f=n-pre/.6;c.save();c.translate(180,290);const z=1.25-.25*Math.min(1,f*4);c.scale(z,z);label(c,n,0,46,130,'#ffc93c');c.restore()}if(g.over){stop();onEnd(g.result())}else raf=requestAnimationFrame(loop)};
 raf=requestAnimationFrame(loop);return{stop,g};
}
