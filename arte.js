/* Dibujos: escena nevada, regalos, trineo, monitos, moneda y ticket azul */
const TAU=Math.PI*2;
function pine(b,x,y,s,col,snow){
 b.fillStyle='#4a2b22';b.fillRect(x-s*.07,y-s*.12,s*.14,s*.14);
 for(let i=0;i<3;i++){const w=s*(.42-.1*i),ty=y-s*.1-i*s*.26;
  b.fillStyle=col;b.beginPath();b.moveTo(x-w,ty);b.quadraticCurveTo(x,ty+s*.08,x+w,ty);b.quadraticCurveTo(x+w*.25,ty-s*.2,x,ty-s*.42);b.quadraticCurveTo(x-w*.25,ty-s*.2,x-w,ty);b.fill();
  if(snow){b.fillStyle=snow;b.beginPath();b.moveTo(x-w*.36,ty-s*.24);b.quadraticCurveTo(x,ty-s*.16,x+w*.36,ty-s*.24);b.quadraticCurveTo(x+w*.12,ty-s*.32,x,ty-s*.42);b.quadraticCurveTo(x-w*.12,ty-s*.32,x-w*.36,ty-s*.24);b.fill()}}
}
function house(b,x,y,w,col){
 const h=w*.62;
 b.fillStyle=col;b.fillRect(x,y-h,w,h);b.fillStyle='#0002';b.fillRect(x+w*.62,y-h,w*.38,h);
 b.fillStyle='#5b2a2a';b.fillRect(x+w*.7,y-h*1.75,w*.13,h*.6);
 b.fillStyle='#f4f8ff';b.beginPath();b.moveTo(x-w*.12,y-h+4);b.lineTo(x+w/2,y-h*1.72);b.lineTo(x+w*1.12,y-h+4);b.quadraticCurveTo(x+w/2,y-h+11,x-w*.12,y-h+4);b.fill();
 b.fillStyle='#ffd766';b.fillRect(x+w*.14,y-h*.72,w*.22,h*.3);b.fillRect(x+w*.64,y-h*.72,w*.22,h*.3);
 b.fillStyle='#5b2a2a';b.fillRect(x+w*.42,y-h*.5,w*.17,h*.5);
}
/* Escena en 360 x 540; plain=true deja solo cielo y suelo */
function scene(b,plain){
 const W=360,H=540,g=b.createLinearGradient(0,0,0,410);g.addColorStop(0,'#12305a');g.addColorStop(.6,'#2f6a94');g.addColorStop(1,'#f0a58c');
 b.fillStyle=g;b.fillRect(-400,-600,1200,1200);b.fillStyle='#12305a';b.fillRect(-400,-600,1200,601);
 for(let i=0;i<90;i++){b.fillStyle='#ffffffb0';const a=(i*97)%700-170,e=(i*53)%420-210;b.beginPath();b.arc(a,e,i%5?.8:1.4,0,TAU);b.fill()}
 b.fillStyle='#fff3cf30';b.beginPath();b.arc(284,84,50,0,TAU);b.fill();
 b.fillStyle='#fff3cf';b.beginPath();b.arc(284,84,34,0,TAU);b.fill();
 b.fillStyle='#f0dcae';for(const[x,y,q]of[[274,76,6],[294,94,8],[290,68,4]]){b.beginPath();b.arc(x,y,q,0,TAU);b.fill()}
 const hill=(c,p)=>{b.fillStyle=c;b.beginPath();b.moveTo(-400,p[0]);for(let i=0;i<p.length-1;i++){const x=-400+i*1200/(p.length-1),n=-400+(i+1)*1200/(p.length-1);b.quadraticCurveTo((x+n)/2,p[i]-(i%2?46:20),n,p[i+1])}b.lineTo(800,1200);b.lineTo(-400,1200);b.fill()};
 hill('#7ba0bd',[350,330,360,320,350,318,356,326,350,340,350]);hill('#a9c6d8',[372,380,366,378,370,376,372]);
 if(!plain)for(const[x,s]of[[-90,60],[-40,48],[14,62],[48,46],[176,44],[206,58],[342,64],[400,50],[450,62]])pine(b,x,392,s,'#2f6f6c');
 hill('#d9e8f2',[404,400,396,402,398,400,404]);
 if(!plain){house(b,-120,408,64,'#8a4a6b');house(b,78,408,62,'#b5482f');house(b,248,408,70,'#cf8a3b');house(b,430,408,64,'#4f7a5b');
 for(const[x,s]of[[-150,92],[-30,88],[30,96],[336,104],[410,90],[520,96]])pine(b,x,428,s,'#14614a','#f4f8ff')}
 hill('#f7fbff',[444,440,438,442,440,442,444]);hill('#d5e4f1',[512,506,500,506,502,506,512]);
}
function cover(cv,plain){ /* llena un canvas de cualquier forma con la escena; el alto queda fijo en px */
 cv.style.height='';const r=cv.getBoundingClientRect(),q=Math.min(2,devicePixelRatio||1);cv.width=Math.max(1,r.width*q);cv.height=Math.max(1,r.height*q);cv.style.height=r.height+'px';
 const b=cv.getContext('2d'),s=Math.max(cv.width/1150,cv.height/760);
 b.setTransform(s,0,0,s,cv.width/2-180*s,cv.height-(560)*s);scene(b,plain);
}
const GCOL=[['#d8263f','#fff1c9'],['#1c7a5c','#ffd9df'],['#2b62b8','#fff'],['#e2762b','#fff1c9'],['#c2418a','#fff']];
function drawGift(c,x,y,a,m,r,s=1){
 c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);
 c.fillStyle=m;c.fillRect(-15,-8,30,23);c.fillStyle='#0002';c.fillRect(6,-8,9,23);
 c.fillStyle=m;c.fillRect(-17,-13,34,8);c.fillStyle='#fff3';c.fillRect(-17,-13,34,3);
 c.fillStyle=r;c.fillRect(-3.5,-13,7,28);c.beginPath();c.ellipse(-7,-17,7,4.5,.5,0,TAU);c.ellipse(7,-17,7,4.5,-.5,0,TAU);c.fill();c.restore();
}
function drawCoal(c,x,y,a){
 const p=()=>{c.beginPath();c.moveTo(-15,6);c.lineTo(-11,-9);c.lineTo(1,-14);c.lineTo(13,-7);c.lineTo(16,6);c.lineTo(6,14);c.lineTo(-8,13);c.closePath()};
 c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#23222b';p();c.fill();
 c.fillStyle='#4b4a5a';c.beginPath();c.moveTo(-11,-9);c.lineTo(1,-14);c.lineTo(4,-3);c.lineTo(-7,1);c.fill();
 c.strokeStyle='#ffffffa0';c.lineWidth=1.5;p();c.stroke();c.restore();
}
function drawSled(c,x,y){
 c.save();c.translate(x,y);
 c.fillStyle='#9db7cc80';c.beginPath();c.ellipse(0,33,50,6,0,0,TAU);c.fill();
 c.strokeStyle='#e0a21d';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(-42,29);c.lineTo(38,29);c.quadraticCurveTo(54,28,50,13);c.moveTo(-24,18);c.lineTo(-24,28);c.moveTo(22,18);c.lineTo(22,28);c.stroke();
 c.fillStyle='#8a5a33';c.beginPath();c.moveTo(-34,8);c.quadraticCurveTo(-42,-20,-28,-24);c.lineTo(8,-24);c.quadraticCurveTo(18,-14,12,8);c.fill();
 c.fillStyle='#5f3b20';c.beginPath();c.ellipse(-10,-24,19,5,0,0,TAU);c.fill();
 c.fillStyle='#c4122d';c.beginPath();c.moveTo(10,10);c.quadraticCurveTo(10,-14,24,-14);c.quadraticCurveTo(38,-14,38,10);c.fill();
 c.fillStyle='#f3c3a3';c.beginPath();c.arc(25,-20,9,0,TAU);c.fill();
 c.fillStyle='#fff';c.beginPath();c.moveTo(16,-19);c.quadraticCurveTo(17,-2,26,-3);c.quadraticCurveTo(36,-4,35,-19);c.quadraticCurveTo(25,-12,16,-19);c.fill();
 c.fillStyle='#c4122d';c.beginPath();c.moveTo(15,-25);c.quadraticCurveTo(20,-44,8,-42);c.quadraticCurveTo(32,-50,35,-25);c.fill();
 c.fillStyle='#fff';c.fillRect(14,-28,22,5);c.beginPath();c.arc(8,-41,4,0,TAU);c.fill();
 c.fillStyle='#3a0b14';c.beginPath();c.arc(23,-20,1.3,0,TAU);c.arc(30,-20,1.3,0,TAU);c.fill();
 c.fillStyle='#b5162f';c.beginPath();c.moveTo(-46,-10);c.quadraticCurveTo(-40,3,-20,3);c.lineTo(22,3);c.quadraticCurveTo(40,3,46,-6);c.quadraticCurveTo(50,20,28,20);c.lineTo(-28,20);c.quadraticCurveTo(-48,18,-46,-10);c.fill();
 c.fillStyle='#86091f';c.beginPath();c.moveTo(-46,10);c.quadraticCurveTo(0,17,46,8);c.quadraticCurveTo(44,20,28,20);c.lineTo(-28,20);c.quadraticCurveTo(-43,19,-46,10);c.fill();
 c.strokeStyle='#ffc93c';c.lineWidth=2.5;c.beginPath();c.moveTo(-46,-10);c.quadraticCurveTo(-40,3,-20,3);c.lineTo(22,3);c.quadraticCurveTo(40,3,46,-6);c.stroke();c.restore();
}
/* Moneda y ticket con volumen: se dibuja media vuelta cuadro por cuadro una sola vez y luego solo se reproduce */
function tiraGiro(n,w,h,pinta){
 const cv=document.createElement('canvas');cv.width=n*w;cv.height=h;const c=cv.getContext('2d');
 for(let i=0;i<n;i++){const a=((i+.5)/n-.5)*Math.PI;c.save();c.beginPath();c.rect(i*w,0,w,h);c.clip();c.translate(i*w+w/2,h/2);pinta(c,Math.cos(a),Math.sin(a),a);c.restore()}
 return cv;
}
const enCss=(cv,v)=>cv.toBlob(b=>document.documentElement.style.setProperty(v,`url(${URL.createObjectURL(b)})`));
const MON={n:48,s:112,R:45};
MON.cv=tiraGiro(MON.n,MON.s,MON.s,(c,co,si,a)=>{
 const R=MON.R,T=17,x=T/2*si;c.rotate(.14);
 const g=c.createLinearGradient(0,-R,0,R);g.addColorStop(0,'#f0b52a');g.addColorStop(.45,'#c98311');g.addColorStop(1,'#7d4a05');c.fillStyle=g;
 for(let k=0;k<=34;k++){c.beginPath();c.ellipse(-x+2*x*k/34,0,Math.max(.6,R*co),R,0,0,Math.PI*2);c.fill()}
 c.lineWidth=1.3;for(let k=0;k<56;k++){const f=k/56*Math.PI*2,px=R*Math.cos(f)*co,py=R*Math.sin(f);if(Math.cos(f)*si>=0)continue;c.strokeStyle=k%2?'#6e40048c':'#ffdf7a59';c.beginPath();c.moveTo(px-x,py);c.lineTo(px+x,py);c.stroke()}
 c.translate(x,0);c.scale(co,1);const disco=(r,f)=>{c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fillStyle=f;c.fill()},lin=(p,q)=>{const l=c.createLinearGradient(-R*.6,-R*.8,R*.6,R*.8);l.addColorStop(0,p);l.addColorStop(1,q);return l};
 disco(R,lin('#fff0a8','#e09a14'));disco(R*.93,lin('#ffd64f','#f2ac1c'));disco(R*.77,lin('#c27c0c','#ffe58c'));disco(R*.72,lin('#f0ab1e','#ffd045'));
 star(c,1.6,3.4,R*.56,'#a5660a');star(c,-.8,-1,R*.56,'#fff3bd');star(c,0,.6,R*.54,lin('#ffe680','#f7b524'));
 c.beginPath();c.arc(0,0,R,0,Math.PI*2);c.clip();c.rotate(-.5);const b=a/1.57*R*1.9;c.fillStyle='#ffffff70';c.fillRect(b-9,-R*1.5,17,R*3);c.fillStyle='#ffffff4d';c.fillRect(b+14,-R*1.5,6,R*3);
 c.rotate(.5);c.fillStyle=si>0?`rgba(90,45,0,${.3*si})`:`rgba(255,250,215,${-.16*si})`;c.fillRect(-R,-R,2*R,2*R);
});
enCss(MON.cv,'--moneda');
function drawCoin(c,x,y,r,spin=-.55){
 const i=Math.floor((((spin/Math.PI+.5)%1)+1)%1*MON.n),k=r/MON.R*MON.s;c.drawImage(MON.cv,i*MON.s,0,MON.s,MON.s,x-k/2,y-k/2,k,k);
}
function star(c,x,y,r,f){c.fillStyle=f;c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.fill()}
function drawHat(c,x,y,s=1){
 c.save();c.translate(x,y);c.scale(s,s);
 c.fillStyle='#c4122d';c.beginPath();c.moveTo(-38,20);c.quadraticCurveTo(-30,-44,8,-60);c.quadraticCurveTo(34,-62,44,-40);c.quadraticCurveTo(26,-44,24,-30);c.quadraticCurveTo(36,-8,38,20);c.fill();
 c.fillStyle='#9a0a22';c.beginPath();c.moveTo(12,20);c.quadraticCurveTo(22,-10,14,-40);c.quadraticCurveTo(34,-16,38,20);c.fill();
 c.fillStyle='#fff';c.beginPath();c.arc(45,-38,9,0,TAU);c.fill();c.beginPath();c.roundRect(-46,12,92,20,10);c.fill();
 c.fillStyle='#d9e5ef';c.beginPath();c.roundRect(-42,25,84,7,4);c.fill();c.restore();
}
/* Monitos: look = "piel-pelo-gorro-suéter-cara" */
const LOOK={piel:['#f6d3b4','#e5b189','#c68a5e','#8f5a3a'],pelo:['Corto','Largo','Chino','Colitas','Calvo'],gorro:['Navideño','Reno','Orejeras','Estrella','Pavo','Pino','Regalo','Ninguno'],cara:['Nariz roja','Bigotón','Lentes locos','Barba','Bizco','Sacalengua','Normal'],sueter:['#c4122d','#14614a','#2b62b8','#e2762b','#8a3f9e','#e0b020']};
const HAIR=['#2b1b17','#4c2c1c','#7a4a24','#2b1b17'];
const LK=['piel','pelo','gorro','sueter','cara'].map(k=>LOOK[k].length);
/* Cada nombre empieza con un monito chistoso y distinto */
const lookDe=p=>{const i=+p.slice(1);return[i*3%4,(i*2+1)%5,i%7,(i*5+2)%6,(i+Math.floor(i/7)*2)%6].join('-')};
function monito(look,o={}){
 const[a,h,g,s,q=6]=(look||'0-0-0-0-6').split('-').map(Number),sk=LOOK.piel[a]||LOOK.piel[0],sw=LOOK.sueter[s]||LOOK.sueter[0],hc=HAIR[(a+s)%4];
 const back=h===1?`<path d="M17 38Q14 68 24 70H56Q66 68 63 38Z" fill="${hc}"/>`:h===2?`<circle cx="40" cy="33" r="27" fill="${hc}"/>`:h===3?`<circle cx="14" cy="42" r="9" fill="${hc}"/><circle cx="66" cy="42" r="9" fill="${hc}"/>`:'';
 const front=h===4?'':`<path d="M19 38Q17 15 40 14Q63 15 61 38Q54 27 42 27Q28 26 19 38Z" fill="${hc}"/>`;
 const hat=[`<path d="M17 28Q22 4 44 1Q60 0 68 14Q58 11 57 17Q62 22 63 28Z" fill="#c4122d"/><rect x="14" y="23" width="52" height="9" rx="4.5" fill="#fff"/><circle cx="69" cy="15" r="5.5" fill="#fff"/>`,
 `<path d="M26 18Q18 10 18 1M20 9L12 7M54 18Q62 10 62 1M60 9L68 7" stroke="#7a4a24" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M20 24Q40 12 60 24" stroke="#c4122d" stroke-width="5" fill="none" stroke-linecap="round"/>`,
 `<path d="M15 38Q16 11 40 11Q64 11 65 38" stroke="#2b62b8" stroke-width="5" fill="none"/><circle cx="15" cy="42" r="8" fill="#5a8fe0"/><circle cx="65" cy="42" r="8" fill="#5a8fe0"/>`,
 `<path d="M40 -3l4.6 9.2 10.2 1.5-7.4 7.2 1.8 10.1L40 20.200l-9.200 4.800 1.800-10.100-7.400-7.200 10.200-1.500Z" fill="#ffc93c"/>`,
 `<ellipse cx="40" cy="22" rx="25" ry="5" fill="#fff"/><path d="M18 20Q17 0 40 -1Q63 0 62 20Q40 25 18 20Z" fill="#b5651d"/><path d="M26 7Q33 1 43 2" stroke="#e8a35a" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M22 14L9 5M58 14L71 5" stroke="#8a4a14" stroke-width="7" stroke-linecap="round"/><circle cx="7" cy="3" r="3.500" fill="#fff"/><circle cx="73" cy="3" r="3.500" fill="#fff"/>`,
 `<path d="M14 27L28 11H22L34 -1H30L40 -12L50 -1H46L58 11H52L66 27Z" fill="#14614a"/><circle cx="30" cy="20" r="3" fill="#ffc93c"/><circle cx="45" cy="13" r="3" fill="#e8384f"/><circle cx="51" cy="22" r="3" fill="#5a8fe0"/><circle cx="37" cy="5" r="2.600" fill="#e8384f"/><circle cx="40" cy="-12" r="3.400" fill="#ffc93c"/>`,
 `<rect x="20" y="4" width="40" height="22" rx="2" fill="#2b62b8"/><rect x="17" y="0" width="46" height="9" rx="2" fill="#3f7ad6"/><rect x="36" y="0" width="8" height="26" fill="#ffc93c"/><ellipse cx="32" cy="-4" rx="9" ry="4.500" fill="#ffc93c" transform="rotate(20 32 -4)"/><ellipse cx="48" cy="-4" rx="9" ry="4.500" fill="#ffc93c" transform="rotate(-20 48 -4)"/>`,''][g]||'';
 const E='#2b1b17',ojos=`<circle cx="32" cy="44" r="2.600" fill="${E}"/><circle cx="48" cy="44" r="2.600" fill="${E}"/>`,boca=`<path d="M34 51Q40 57 46 51" stroke="${E}" stroke-width="2.200" stroke-linecap="round" fill="none"/>`;
 const cara=[ojos+`<path d="M33 56Q40 61 47 56" stroke="${E}" stroke-width="2.200" stroke-linecap="round" fill="none"/><circle cx="40" cy="49" r="6" fill="#e8283f"/><circle cx="38" cy="47" r="1.800" fill="#fff9"/>`,
 ojos+`<path d="M40 50Q31 45 24 52Q20 55 17 50Q19 60 29 58Q37 57 40 52Q43 57 51 58Q61 60 63 50Q60 55 56 52Q49 45 40 50Z" fill="${E}"/>`,
 `<path d="M38 43H42" stroke="#e8283f" stroke-width="3"/><circle cx="30" cy="43" r="8" fill="#fff" stroke="#e8283f" stroke-width="3"/><circle cx="50" cy="43" r="8" fill="#fff" stroke="#e8283f" stroke-width="3"/><circle cx="32" cy="41" r="3" fill="${E}"/><circle cx="48" cy="46" r="3" fill="${E}"/><path d="M35 56H45" stroke="${E}" stroke-width="2.400" stroke-linecap="round"/>`,
 ojos+`<path d="M19 45Q18 72 40 73Q62 72 61 45Q55 53 47 50Q40 47 33 50Q25 53 19 45Z" fill="#fff"/><path d="M35 56Q40 61 45 56" stroke="#c4122d" stroke-width="2.600" stroke-linecap="round" fill="none"/>`,
 `<circle cx="32" cy="42" r="7" fill="#fff"/><circle cx="48" cy="42" r="7" fill="#fff"/><circle cx="36.500" cy="43" r="2.800" fill="${E}"/><circle cx="43.500" cy="43" r="2.800" fill="${E}"/><path d="M34 55Q37 51 40 55T46 55" stroke="${E}" stroke-width="2.200" stroke-linecap="round" fill="none"/>`,
 `<path d="M28 45Q32 40 36 45" stroke="${E}" stroke-width="2.600" stroke-linecap="round" fill="none"/><circle cx="48" cy="44" r="3.200" fill="${E}"/><path d="M32 50Q40 56 48 50Z" fill="${E}"/><path d="M37 52V58Q41 63 45 58V52Z" fill="#f0607a"/>`,ojos+boca][q]||ojos+boca;
 const sl=o.slate!==undefined;
 return`<svg viewBox="0 -16 80 124" aria-hidden="true"><ellipse cx="40" cy="103" rx="25" ry="4" fill="#0b224033"/>${back}<path d="M30 88v11M50 88v11" stroke="#3a2a3f" stroke-width="9" stroke-linecap="round"/><path d="M20 90Q18 62 40 62Q62 62 60 90Q40 97 20 90Z" fill="${sw}"/><path d="M21 80Q40 87 59 80" stroke="#fff" stroke-width="3.500" stroke-dasharray="4 4" fill="none"/>${sl?'':`<path d="M22 70Q12 76 14 85M58 70Q68 76 66 85" stroke="${sw}" stroke-width="8" stroke-linecap="round" fill="none"/><circle cx="14" cy="87" r="4.500" fill="${sk}"/><circle cx="66" cy="87" r="4.500" fill="${sk}"/>`}<circle cx="40" cy="42" r="21" fill="${sk}"/><circle cx="26" cy="51" r="3.500" fill="#e8637055"/><circle cx="54" cy="51" r="3.500" fill="#e8637055"/>${front}${cara}${hat}${sl?`<rect x="13" y="65" width="54" height="31" rx="5" fill="#7a4a24"/><rect x="16.500" y="68.500" width="47" height="24" rx="2.500" fill="${o.slate===''?'#33403c':o.lit?'#ffc93c':'#14614a'}"/><text x="40" y="87.500" text-anchor="middle" font-family="Lilita One,sans-serif" font-size="19" fill="${o.lit?'#3a0b14':'#fff'}">${o.slate}</text><circle cx="13" cy="82" r="5" fill="${sk}"/><circle cx="67" cy="82" r="5" fill="${sk}"/>`:''}</svg>`;
}
const coinSvg='<span class="coin" aria-hidden="true"></span>';
/* Ticket azul: arriba TICKET, abajo el talón, muescas y folio de lado */
function ticketSvg(folio){
 const half=(y,t)=>`<path d="M5 ${y}H115V${y+6}a4 4 0 0 0 0 8V${y+22}a4 4 0 0 0 0 8V${y+36}H5V${y+30}a4 4 0 0 0 0-8V${y+14}a4 4 0 0 0 0-8Z" fill="#23a5dd"/><rect x="14" y="${y+4}" width="78" height="28" rx="5" fill="none" stroke="#0b2230" stroke-width="1.800"/><text x="103" y="${y+18}" transform="rotate(90 103 ${y+18})" text-anchor="middle" dominant-baseline="central" font-size="8" font-family="monospace" fill="#0b2230">${folio}</text>${t}`;
 const f='font-family="Arial Black,Arial,sans-serif" font-weight="900" fill="#0b2230" text-anchor="middle"';
 return`<svg xmlns="http://www.w3.org/2000/svg" width="480" height="320" viewBox="0 0 120 80">${half(2,`<text x="53" y="26" ${f} font-size="17" textLength="66" lengthAdjust="spacingAndGlyphs">TICKET</text>`)}${half(41,`<text x="53" y="56" ${f} font-size="9.500">CONSERVA</text><text x="53" y="68" ${f} font-size="9.500">ESTE CUPÓN</text>`)}<path d="M8 39.500H112" stroke="#fff" stroke-width="1.500" stroke-dasharray="3 3"/></svg>`;
}
const tkt='<span class="tkt" aria-hidden="true"></span>';
{const im=new Image();im.onload=()=>{
 const W=156,H=104,mk=()=>{const q=document.createElement('canvas');q.width=W;q.height=H;return q},cara=mk();cara.getContext('2d').drawImage(im,0,0,W,H);
 const tinte=f=>{const q=mk(),d=q.getContext('2d');d.drawImage(cara,0,0);d.globalCompositeOperation='source-in';d.fillStyle=f;d.fillRect(0,0,W,H);return q},azul=tinte('#0d5f8a'),blanco=tinte('#dff1fa');
 enCss(tiraGiro(44,184,132,(c,co,si,a)=>{
  const T=15,x=T/2*si,w=Math.max(1.2,W*co);c.rotate(-.09);
  for(let k=0;k<=30;k++){const f=k/30;c.drawImage(Math.abs(f-.5)<.2?blanco:azul,-x+2*x*f-w/2,-H/2,w,H)}
  const q=mk(),d=q.getContext('2d');d.drawImage(cara,0,0);d.globalCompositeOperation='source-atop';d.fillStyle=si>0?`rgba(4,30,50,${.38*si})`:`rgba(255,255,255,${-.22*si})`;d.fillRect(0,0,W,H);d.translate(W/2+a/1.57*W,H/2);d.rotate(.35);d.fillStyle='#ffffff59';d.fillRect(-11,-H,20,H*2);d.fillRect(16,-H,6,H*2);
  c.drawImage(q,x-w/2,-H/2,w,H);
 }),'--ticket')};im.src='data:image/svg+xml,'+encodeURIComponent(ticketSvg('055001'))}
const itemSvg={
 sobre:'<svg viewBox="0 0 46 46"><rect x="3" y="10" width="40" height="28" rx="3" fill="#1d1a24"/><path d="M3 12l20 15 20-15" fill="none" stroke="#5b5668" stroke-width="2"/><circle cx="23" cy="27" r="6" fill="#c4122d"/><text x="23" y="30.500" text-anchor="middle" font-size="10" font-weight="900" fill="#fff" font-family="Arial">?</text></svg>',
 dulce:'<svg viewBox="0 0 46 46"><path d="M10 17h26l3 25H7Z" fill="#c2418a"/><path d="M29 17h7l3 25H29Z" fill="#0002"/><path d="M10 17l-3-11 8 5 8-7 8 7 8-5-3 11Z" fill="#e67bb6"/><rect x="9" y="15" width="28" height="4" rx="2" fill="#ffc93c"/><circle cx="17" cy="30" r="4" fill="#ffe28a"/><circle cx="28" cy="33" r="4" fill="#8fd6b8"/></svg>'};
const boxSvg=(c,s)=>`<svg viewBox="0 0 46 46"><g transform="translate(23 44) scale(${s}) translate(-23 -44)"><rect x="6" y="20" width="34" height="24" rx="2" fill="${c}"/><rect x="29" y="20" width="11" height="24" fill="#0002"/><rect x="3" y="13" width="40" height="9" rx="2" fill="${c}"/><rect x="19" y="13" width="8" height="31" fill="#ffc93c"/><ellipse cx="16" cy="9" rx="8" ry="4.500" fill="#ffc93c" transform="rotate(20 16 9)"/><ellipse cx="30" cy="9" rx="8" ry="4.500" fill="#ffc93c" transform="rotate(-20 30 9)"/></g></svg>`;
itemSvg.b1=boxSvg('#e2762b',.62);itemSvg.b2=boxSvg('#2b62b8',.8);itemSvg.b3=boxSvg('#c4122d',1);
