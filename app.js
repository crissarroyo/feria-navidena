/* Pantallas y flujo */
{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const set=(el,h)=>{if(el&&el._h!==h){el._h=h;el.innerHTML=h}};
const pad=n=>String(n).padStart(2,'0');
let db,S={},cur=null,view='puertas',screen='',game=null,seen=null,confirmar='',busy=false,rif=null,sheet=null;
const app=$('app'),now=()=>db.now(),mis=()=>Object.keys(S.players||{}).filter(p=>S.players[p].uid===db.uid()&&S.names?.[p]).sort();
const look=p=>S.players?.[p]?.look||'0-0-0-0',phase=()=>S.cfg?.phase||'',isAdm=()=>db.admin();
let avT=0;const aviso=(t,mal)=>{const a=$('aviso');a.textContent=t;a.className='on'+(mal?' mal':'');clearTimeout(avT);avT=setTimeout(()=>a.className=mal?'mal':'',3200)};
const doit=async(u,ok)=>{try{await db.update(u);if(ok)aviso(ok);return true}catch(e){console.warn(e);aviso('No se pudo guardar. Intenta otra vez.',1);return false}};

/* ---- Pantalla que toca ---- */
function which(){
 if(location.hash==='#panel')return'panel';
 if(!S.cfg||!S.names)return'cerrada';
 if(!cur&&!(phase()==='final'&&view!=='nombres'))return'nombres';
 if(phase()==='lobby')return'plaza';
 if(phase()==='final')return S.cfg.raf&&S.raffle?.[S.cfg.raf]?'rifa':'cierre';
 return view;
}
function render(){
 const m=mis();if(!m.includes(cur))cur=m.includes(LS.get('cur'))?LS.get('cur'):m[0]||null;
 const w=which();
 if(game&&w!=='juego'){if(phase()==='final'||!cur||w==='panel'){game.stop();game=null}else return hud()}
 if(w!==screen){screen=w;app.innerHTML='';app._h=null;scrollTo(0,0);confirmar='';if(rif&&w!=='rifa'){cancelAnimationFrame(rif.raf);rif=null;document.querySelector('.conf')?.remove()}}
 app.classList.toggle('solo',['cerrada','nombres','panel'].includes(w));
 V[w]();hud();avisosAdm();
}
function hud(){
 const h=$('hud'),n=$('nav'),show=cur&&['play','final'].includes(phase())&&screen!=='panel';h.hidden=!show;n.hidden=!(show&&screen!=='juego'&&(phase()==='play'||isAdm())||!cur&&isAdm()&&phase()==='final'&&screen!=='panel');
 if(!n.hidden)
 if(show){const m=Q.money(S,cur,now()),left=Math.max(0,Q.end(S)-now()),s=Math.ceil(left/1000),t=(s>=3600?Math.floor(s/3600)+':'+pad(Math.floor(s/60)%60):Math.floor(s/60))+':'+pad(s%60),pl=DOORS.length*PER-Q.total(S,cur);
  if(!h.firstChild)h.innerHTML='<div class="coins">'+coinSvg+'<span id="hc"></span></div><div class="reloj" id="hr"></div><button class="yo" id="hy" aria-label="Cambiar de jugador"></button>';
  $('hc').textContent=m.have;set($('hr'),phase()==='final'?'Final<small>de la feria</small>':s?t+'<small>'+(pl>0?pl+(pl===1?' partida':' partidas'):'sin partidas')+'</small>':'0:00<small>se acabó el tiempo</small>');$('hr').classList.toggle('fin',phase()==='play'&&s<600);
  set($('hy'),monito(look(cur))+'<span>'+esc(Q.name(S,cur))+'</span>');
  set(n,(phase()==='final'?[['puertas','Rifas']]:[['puertas','Puertas'],['tienda','Tiendita'],['ladder','Ladder']]).concat(isAdm()?[['#panel','Panel']]:[]).map(([k,t])=>`<button data-go="${k}" aria-current="${phase()==='final'?k==='puertas':view===k}">${t}</button>`).join(''));}
}
const mono=(p,o={},c='')=>`<div class="m ${p===cur?'yoo':''} ${c}">${monito(look(p),o)}<b>${esc(Q.name(S,p))}</b></div>`;

const V={
 cerrada(){set(app,`<div class="centro"><h1 class="sombra">Feria navideña</h1><p class="placa">${db.online()?'La feria todavía no abre. Espera tantito.':'Buscando conexión…'}</p><button class="sec" data-go="#panel">Soy el organizador</button></div>`)},
 nombres(){
    set(app,`<div style="text-align:center;margin-bottom:16px"><h1 class="sombra">Feria navideña</h1></div><div class="papel"><h2>¿Quién eres?</h2><p class="nota">Toca tu nombre para entrar.</p><div class="nombres">${listaNombres()}</div>${S.cfg.join?'':'<p class="nota" style="margin-top:12px">El juego ya empezó. Si tu nombre no se puede tocar, pídele al organizador que te deje entrar.</p>'}</div><p style="text-align:center;margin-top:18px"><button class="sec" data-go="#panel">Soy el organizador</button></p>`);
 },
 plaza(){
  if(!$('pz'))app.innerHTML='<div style="text-align:center"><h1 class="sombra">Ya casi empieza</h1><p class="sombra" id="pn"></p></div><div class="plaza salta" id="pz"></div><div class="papel" id="ar"></div>';
  const P=Object.keys(S.players||{}).filter(p=>S.names[p]&&S.players[p].uid).sort((a,b)=>(S.players[a].t||0)-(S.players[b].t||0));
  $('pn').textContent=`${P.length} de ${Object.keys(S.names).length} ya están en la plaza`;set($('pz'),P.map(p=>mono(p)).join(''));
  const l=look(cur).split('-').map(Number),pt=c=>`<span class="muestra" style="background:${c}"></span>`,m=mis();
  set($('ar'),`<h2>${esc(Q.name(S,cur))}, arma tu monito</h2><div class="arma" style="margin-top:10px">${monito(look(cur))}<div>${[['Piel',pt(LOOK.piel[l[0]])],['Pelo',LOOK.pelo[l[1]]],['Gorro',LOOK.gorro[l[2]]],['Suéter',pt(LOOK.sueter[l[3]])],['Cara',LOOK.cara[l[4]??6]]].map(([t,v],i)=>`<button data-look="${i}">${t}<i>${v}</i></button>`).join('')}</div></div>
  <div class="fila" style="margin-top:8px"><button class="sec" data-no="1">${confirmar==='no'?'Sí, soltar este nombre':'No soy yo'}</button><button class="sec" data-mas="1">+ Agregar a alguien</button>${isAdm()?'<button class="red" data-go="#panel">Panel</button>':''}</div>${m.length>1?`<div class="chips">${m.map(p=>`<button class="${p===cur?'':'sec'}" data-soy="${p}">${esc(Q.name(S,p))}</button>`).join('')}</div>`:''}`);
 },
 puertas(){
  if(!app.querySelector('.puertas')){app.innerHTML=`<h2 class="sombra" style="text-align:center">Elige una puerta</h2><div class="puertas">${DOORS.map(d=>`<button class="puerta" style="--c:${d.c}" data-door="${d.id}"><canvas></canvas><b>${d.n}</b><span class="puntos" id="pu-${d.id}"></span></button>`).join('')}<button class="puerta final" data-final="1"><b>Puerta final: las rifas</b><span>${isAdm()?'Toca para abrirla desde tu panel':'Se abre cuando cierre la tiendita'}</span></button></div>`;app.querySelectorAll('.puerta canvas').forEach((c,i)=>icono(c,DOORS[i].id))}
  for(const d of DOORS){const n=Q.plays(S,cur,d.id);set($('pu-'+d.id),n>=PER||Q.over(S,now())?'Práctica':Array.from({length:PER},(_,i)=>`<i class="${i<n?'ya':''}"></i>`).join(''))}
 },
 juego(){},
 tienda(){
  const m=Q.money(S,cur,now()),it=S.cfg.items;
  set(app,`<div class="papel"><h2>Tiendita</h2><p class="nota">${m.fin?'Redondeamos tus moneditas hacia arriba. Gástalas todas antes del cierre.':'Puedes canjear cuando quieras, hasta el cierre.'}</p><div style="margin-top:8px">${IDS.map(i=>{const w=W.why(S,cur,i,now()),q=it[i].s-Q.sold(S,i),r=i[0]==='b',n=Q.mine(S,cur,i).length;
   return`<div class="li">${itemSvg[i]}<div><b>${r?'Boleto: '+esc(S.cfg.gift[i]):NOMBRE[i]}</b><small><span class="precio">${coinSvg}${it[i].p}</span> · llevas ${n} de ${it[i].l}${r?'':' · '+(q===1?'queda 1':'quedan '+q)}</small></div><button data-buy="${i}" ${w?'disabled':''}>${w||(confirmar===i?'¿Seguro?':'Canjear')}</button></div>`}).join('')}</div></div>${loMio()}`);
 },
 ladder(){
  const L=Q.ladder(S),top=L.slice(0,3),pod=(o,i)=>o&&o.t?`<div>${mono(o.p)}<div class="big">${i+1}º</div>${esc(Q.name(S,o.p))}<div class="premio">${ticketSvg('05500'+(i+1))}×${3-i}</div></div>`:`<div><div class="big">${i+1}º</div>Libre<div class="premio">${ticketSvg('05500'+(i+1))}×${3-i}</div></div>`;
  set(app,`<div class="papel"><h2>Ladder</h2><p class="nota">Suma tu mejor partida de cada puerta. Los tres primeros ganan tickets azules para los otros juegos.</p><div class="podio">${pod(top[1],1)}${pod(top[0],0)}${pod(top[2],2)}</div><div style="margin-top:12px">${L.map((o,i)=>`<div class="li ${o.p===cur?'yoo':''}"><span class="pos">${i+1}</span><b>${esc(Q.name(S,o.p))}</b><b>${o.t}</b></div>`).join('')}</div></div>
  <div class="papel"><h3>Récord de cada puerta</h3>${DOORS.map(d=>{const b=L.map(o=>[o.p,Q.best(S,o.p,d.id)]).sort((a,b)=>b[1]-a[1])[0];return`<div class="jug"><span>${d.n}</span><b>${b&&b[1]?esc(Q.name(S,b[0]))+' · '+b[1]:'Sin récord'}</b></div>`}).join('')}</div>`);
 },
 cierre(){
  set(app,`<div class="centro" style="min-height:0;margin:10px 0 18px"><h1 class="sombra">Se abrió la puerta final</h1><p class="sombra">Primero se reparten los sobres. Después vienen las rifas aquí mismo: no cierres la página.</p>${isAdm()?'<button class="xl" data-go="#panel">Lanzar las rifas</button>':''}${cur?'':'<button class="sec" data-go="nombres">Elegir mi nombre</button>'}</div>${mis().map(loMio).join('')}`);
 },
 rifa(){rifa()},
 panel(){panel()}
};
function listaNombres(libres){const P=S.players||{};return Object.keys(S.names||{}).sort((a,b)=>S.names[a].localeCompare(S.names[b],'es')).map(p=>{const t=P[p]&&!P[p].open,no=t||!P[p]&&!S.cfg.join;if(libres&&no)return'';return`<button data-name="${p}" ${no?'disabled':''}>${esc(S.names[p])}${t?'<br><small>ya entró</small>':''}</button>`}).join('')}
function loMio(p=cur){
 const n=i=>Q.mine(S,p,i).length,b=RIFAS.flatMap(r=>Q.mine(S,p,r).map(x=>`${S.cfg.gift[r]} n.º ${x.num}`)),c=[];if(n('sobre'))c.push(n('sobre')+(n('sobre')>1?' sobres negros':' sobre negro')+' (se entregan al final)');if(n('dulce'))c.push(n('dulce')+(n('dulce')>1?' bolsitas':' bolsita')+' de dulces');
 return`<div class="papel"><h3>Lo de ${esc(Q.name(S,p))}</h3><div class="chips">${c.concat(b).map(x=>`<span>${esc(x)}</span>`).join('')||'<p class="nota">Todavía nada.</p>'}</div></div>`;
}
/* Dibujo dentro de cada puerta */
function icono(cv,id){
 const r=cv.getBoundingClientRect(),q=2;cv.width=r.width*q;cv.height=r.height*q;const c=cv.getContext('2d'),s=cv.width/150;c.scale(s,s);const H=cv.height/s;c.fillStyle='#17365c';c.fillRect(0,0,150,H);c.fillStyle='#f7fbff';c.beginPath();c.ellipse(75,H+8,120,26,0,0,TAU);c.fill();
 if(id==='atrapa'){drawGift(c,40,H*.3,-.3,...GCOL[2],.8);drawGift(c,108,H*.38,.25,'#ffc21f','#c4122d',.8);c.save();c.translate(75,H-26);c.scale(.8,.8);drawSled(c,0,0);c.restore()}
 if(id==='tiro'){c.save();c.translate(82,H-34);c.fillStyle='#8d3b2c';c.fillRect(-24,0,48,40);c.fillStyle='#2a1512';c.beginPath();c.ellipse(0,0,25,8,0,0,TAU);c.fill();c.strokeStyle='#f7fbff';c.lineWidth=6;c.beginPath();c.ellipse(0,0,27,9,0,0,TAU);c.stroke();c.restore();c.fillStyle='#fff';c.beginPath();c.arc(48,H*.34,13,0,TAU);c.fill();c.strokeStyle='#fff9';c.lineWidth=3;c.setLineDash([4,6]);c.beginPath();c.moveTo(20,H*.75);c.quadraticCurveTo(26,H*.4,42,H*.35);c.stroke()}
 if(id==='gorros'){drawHat(c,34,H-28,.48);drawHat(c,118,H-28,.48);drawHat(c,76,H-52,.52);drawCoin(c,76,H-22,12)}
 if(id==='torre')[[75,64],[70,60],[80,52],[74,46]].forEach(([x,w],i)=>{const y=H-22-(i+1)*19,g=GCOL[i];c.fillStyle=g[0];c.fillRect(x-w/2,y,w,19);c.fillStyle='#fff3';c.fillRect(x-w/2,y,w,3);c.fillStyle=g[1];c.fillRect(x-4,y,8,19)});
}
/* ---- Jugar ---- */
function abrir(id){
 const d=DOORS.find(x=>x.id===id);view='juego';screen='juego';
 app.innerHTML='<div class="juego"><canvas tabindex="0" aria-label="'+d.n+'"></canvas><div class="velo"></div></div><div class="pie"><button data-go="puertas">Salir</button><span id="pi"></span></div>';app._h=null;scrollTo(0,0);
 const cv=app.querySelector('canvas'),v=app.querySelector('.velo'),c=cv.getContext('2d'),who=cur;
 cv.width=720;cv.height=1080;c.scale(2,2);scene(c,id==='torre');new d.k().draw(c);
 const gana=()=>Q.plays(S,who,id)<PER&&phase()==='play'&&!Q.over(S,now());
 const pie=()=>$('pi').textContent=gana()?`Partida ${Q.plays(S,who,id)+1} de ${PER}`:'Práctica, sin moneditas';pie();
 const go=()=>{v.hidden=true;pie();const paga=gana();cv.focus({preventScroll:true});
  game=runGame(cv,d,async r=>{game=null;if(screen!=='juego')return;const co=BASE+r.extra;
   v.innerHTML=`<div class="big">${r.txt}</div>`+(paga?`<div class="gana">${coinSvg}+${co}</div><p>${BASE} por jugar${r.extra?` y ${r.extra} extra por hacerlo bien`:''}</p>`:'<p>Esta fue de práctica, no da moneditas.</p>')+`<p>${r.pts} puntos para la ladder</p><button class="xl" id="otra">${gana()&&Q.plays(S,who,id)+(paga?1:0)<PER?'Otra vez':'Practicar'}</button><button class="sec" data-go="puertas">Ver puertas</button>`;v.hidden=false;$('otra').onclick=go;
   if(paga)guardar(who,id,Math.round(r.pts),co);})};
 v.innerHTML=`<div class="big">${d.n}</div><p>${d.how}</p><button class="xl" id="ya">Jugar</button>`;$('ya').onclick=go;hud();
}
/* Si se corta la señal o se recarga la página, la partida terminada se vuelve a mandar */
async function guardar(p,d,s,c){
 const q=LS.get('cola',[]),x={p,d,s,c,n:Q.plays(S,p,d)+1,id:Math.random()};q.push(x);LS.set('cola',q);
 let e=null;for(let i=0;i<4;i++){try{await db.update(W.play(S,p,d,s,c));e=null;break}catch(z){e=z;await new Promise(r=>setTimeout(r,400*(i+1)))}}
 LS.set('cola',LS.get('cola',[]).filter(y=>y.id!==x.id));if(e)aviso('Esa partida no se pudo guardar.',1);
}
async function cola(){const q=LS.get('cola',[]);LS.set('cola',[]);for(const x of q)if(mis().includes(x.p)&&Q.plays(S,x.p,x.d)<x.n&&phase()==='play')await guardar(x.p,x.d,x.s,x.c)}
async function comprar(i){
 if(busy)return;if(confirmar!==i){confirmar=i;return render()}confirmar='';busy=true;let ok=false;
 for(let k=0;k<6&&!ok;k++){if(W.why(S,cur,i,now()))break;try{await db.update(W.buy(S,cur,i));ok=true}catch(e){await new Promise(r=>setTimeout(r,150+Math.random()*350))}}
 busy=false;aviso(ok?(i==='sobre'?'Listo. Tu sobre se entrega al final.':i==='dulce'?'Listo. Pasa por tus dulces.':'Listo. Ya estás en la rifa.'):'No se pudo canjear. Revisa si queda.',!ok);render();
}
/* ---- Hoja de perfiles ---- */
function hoja(modo){sheet=modo;const h=$('hoja');h.hidden=!modo;if(!modo){h.innerHTML='';h._h=null;return}
 set(h,`<div class="papel" role="dialog" aria-label="Jugadores">${modo==='mas'?`<h2>¿A quién agregas?</h2><p class="nota">Jugará en este mismo celular, con sus propias moneditas.</p><div class="nombres">${listaNombres(1)}</div>${listaNombres(1)?'':'<p style="margin-top:12px"><b>No hay nombres libres.</b> Si falta alguien, pídele al organizador que deje entrar a más gente.</p>'}`:`<h2>¿Quién juega ahora?</h2><div class="paso">${mis().map(p=>`<button class="${p===cur?'':'sec'}" data-soy="${p}">${esc(Q.name(S,p))} · ${Q.money(S,p,now()).have} moneditas</button>`).join('')}<button class="sec" data-mas="1">+ Agregar a alguien</button></div>`}<p style="margin-top:14px"><button class="red" data-cierra="1">Cerrar</button></p></div>`)}

/* ---- Rifa ---- */
function pasos(sum){ /* de 100 en 100, luego de 20 en 20 y al final uno por uno */
 const a=[];let v=0,t=0;const add=(n,d,k)=>{a.push({t,d,a:v,b:v+n,k});v+=n;t+=d};
 while(sum-v>120)add(100,.42,0);while(sum-v>=30)add(20,.6,1);const r=sum-v;for(let i=0;i<r;i++)add(1,.2+.45*Math.pow((i+1)/r,3),2);return{a,t};
}
const CC=['#ffc93c','#ff8f5a','#8fd6b8','#9cc4ff','#ffa3c4'];
function rifa(){
 const r=S.cfg.raf,R=S.raffle[r],P=Object.keys(S.players||{}).filter(p=>S.names[p]&&S.players[p].uid).sort();
 if(!$('ra'))app.innerHTML='<div class="rifa"><h2 class="sombra" id="ra"></h2><p class="sombra" id="rm"></p><div id="rc"></div><div class="plaza" id="rp"></div></div>';
 $('ra').textContent='Rifa: '+S.cfg.gift[r];
 const mb=mis().flatMap(p=>Q.mine(S,p,r).map(x=>x.num));$('rm').textContent=mb.length?(mb.length>1?'Tus boletos: ':'Tu boleto: ')+mb.join(', '):cur?'No compraste boletos, pero tu número también cuenta':'Estás viendo la rifa';
 const sec=LS.get('sec-'+R.id,{});
 if(R.stage==='reveal'){const u={};for(const p of mis())if(R.commit?.[p]&&!R.reveal?.[p]&&sec[p])u['raffle/'+r+'/reveal/'+p]=sec[p];for(const k in u)if(!rif?.env?.[k]){rif=rif||{};(rif.env=rif.env||{})[k]=1;db.update({[k]:u[k]}).catch(()=>{delete rif.env[k]})}}
 if(R.stage!=='spin'){
  if(rif?.raf){cancelAnimationFrame(rif.raf);rif=null;document.querySelector('.conf')?.remove()}
  app.querySelectorAll('.gano').forEach(x=>x.remove());
  const f=mis().filter(p=>!R.commit?.[p]);
  set($('rc'),R.stage==='commit'?`<p class="suma" id="rt"></p>${f.length?`<div class="papel"><p><b>${mis().length>1?esc(Q.name(S,f[0]))+', escribe':'Escribe'} un número del 1 al 100</b></p><form class="num" data-p="${f[0]}"><input id="nu" type="number" inputmode="numeric" min="1" max="100" autocomplete="off" aria-label="Número del 1 al 100"><button>Listo</button></form><p class="nota" style="margin-top:8px">Se suman los de todos y la luz avanza esos pasos. Donde pare, gana.</p></div>`:cur?'<p class="sombra"><b>Tu número ya está sellado. Nadie lo ve hasta que se volteen todas.</b></p>':'<p class="sombra"><b>Todos están escribiendo su número.</b></p>'}`:'<p class="suma">Volteando pizarras…</p>');
  set($('rp'),P.map(p=>mono(p,{slate:R.commit?.[p]?'?':''})).join(''));return}
 if(!rif||rif.id!==R.id){const o=Q.result(S,r);if(rif?.raf)cancelAnimationFrame(rif.raf);app.querySelectorAll('.gano').forEach(x=>x.remove());rif={id:R.id,r,o,P,st:'',pa:pasos(o.sum)};$('rc')._h=$('rp')._h=null;const L=()=>{if(!rif||screen!=='rifa')return;girar();rif.raf=requestAnimationFrame(L)};L()}
}
function girar(){
 const{o,P,pa,r}=rif,R=S.raffle?.[r];if(!R)return;const t=Math.max(0,(now()-R.spinAt)/1000),per=.42,T1=o.l.length*per+1.4;
 if(!o.win){if(rif.st!=='n'){rif.st='n';set($('rc'),'<p class="suma">Sin ganador</p><p class="sombra">Faltaron números o boletos. El organizador puede repetirla.</p>')}return}
 if(t<T1){const k=Math.min(o.l.length,Math.floor(t/per)),vis=new Map(o.l.slice(0,k).map(x=>[x.p,x.n]));
  if(rif.st!=='s'+k){rif.st='s'+k;set($('rc'),`<p class="sombra">Suma de todos</p><p class="suma sombra">${o.l.slice(0,k).reduce((a,x)=>a+x.n,0)}</p>`);set($('rp'),P.map(p=>mono(p,vis.has(p)?{slate:vis.get(p),lit:1}:{slate:o.l.some(x=>x.p===p)?'?':''})).join(''))}return}
 const u=t-T1;
 if(!$('ru')){$('rc')._h=null;set($('rc'),`<p class="sombra">La luz avanza <b>${o.sum}</b> pasos</p><p class="suma sombra" id="rs">0</p><div class="rueda"><canvas id="ru"></canvas></div>`);set($('rp'),'');const b=$('ru').getBoundingClientRect();$('ru').width=$('ru').height=b.width*Math.min(2,devicePixelRatio||1);rif.last=-1}
 let v=o.sum,k=2;for(const s of pa.a)if(u<s.t+s.d){const e=clamp((u-s.t)/s.d,0,1);v=s.k===2?s.a+(e>.55?1:0):s.a+(s.b-s.a)*e;k=s.k;break}
 const fin=u>=pa.t,sh=k===0&&!fin?Math.floor(v/100)*100:k===1&&!fin?Math.floor(v):Math.round(v),col=fin?'#ffc93c':k===0?CC[Math.floor(v/100)%5]:k===1?CC[Math.floor(v/20)%5]:'#fff';
 if(!fin||rif.st!=='fin'){$('rs').textContent=sh;$('rs').style.color=col;rueda($('ru'),o,v,col,fin)}
 if(fin&&rif.st!=='fin'&&u>pa.t+.7){rif.st='fin';const g=o.t[o.win-1],vu=Math.floor((o.sum-1)/o.N);
  const h=document.createElement('div');h.className='papel gano';h.innerHTML=`<h2>¡Ganó ${esc(Q.name(S,g))}!</h2>${mono(g)}<p>${esc(S.cfg.gift[r])}, boleto ${o.win}</p><details style="margin-top:8px"><summary>Ver la cuenta</summary><p class="nota">${o.l.map(x=>esc(Q.name(S,x.p))+' '+x.n).join(' + ')} = <b>${o.sum}</b>. Con ${o.N} boletos son ${vu} ${vu===1?'vuelta completa':'vueltas completas'} y ${o.sum-vu*o.N} pasos más: boleto ${o.win}.</p></details>${isAdm()&&(nx=>nx?`<button style="margin-top:12px" data-adm="rifa-${nx}">Lanzar la siguiente: ${esc(S.cfg.gift[nx])}</button>`:'')(RIFAS.find(x=>x>r&&!S.raffle?.[x]&&Q.sold(S,x)))||''}`;$('rp').before(h);buzz(200);if(u<pa.t+8)confeti();h.scrollIntoView({block:'end',behavior:'smooth'})}
}
function rueda(cv,o,v,col,fin){
 const c=cv.getContext('2d'),w=cv.width,R=w/2,N=o.N,a=TAU/N,my=new Set(mis()),pos=v<1?0:((v-1)%N+N)%N,on=Math.floor(pos+.001);c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,w);c.translate(R,R);const k=R/200;c.scale(k,k);
 c.fillStyle='#86091f';c.beginPath();c.arc(0,0,198,0,TAU);c.fill();
 const f=clamp(620/N,9,30);
 for(let i=0;i<N;i++){const m=-Math.PI/2+i*a,me=my.has(o.t[i]),sel=i===on&&v>=1;c.fillStyle=sel?col:me?'#1f7f61':i%2?'#fffaf3':'#f3d9c9';c.beginPath();c.moveTo(0,0);c.arc(0,0,sel?192:184,m-a/2,m+a/2);c.fill();c.strokeStyle='#86091f55';c.lineWidth=1;c.stroke();
  c.save();c.rotate(m);c.translate(N>45&&i%2?142:166,0);c.rotate(Math.PI/2);c.fillStyle=sel?'#3a0b14':me?'#fff':'#3a0b14';c.font=f+'px "Lilita One",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(i+1,0,0);c.restore()}
 c.fillStyle='#b5162f';c.beginPath();c.arc(0,0,92,0,TAU);c.fill();c.strokeStyle='#ffc93c';c.lineWidth=5;c.stroke();
 c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='700 17px Nunito,sans-serif';c.fillText('Boleto',0,-38);c.font='58px "Lilita One",sans-serif';c.fillStyle=col;c.fillText(v<1?'–':on+1,0,4);if(v>=1&&fin){c.font='900 17px Nunito,sans-serif';c.fillStyle='#fff';c.fillText(Q.name(S,o.t[on]).slice(0,14),0,46)}
}
function confeti(){
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const cv=document.createElement('canvas');cv.className='conf';cv.width=innerWidth;cv.height=innerHeight;document.body.append(cv);const c=cv.getContext('2d'),p=Array.from({length:130},()=>({x:Math.random()*cv.width,y:-Math.random()*cv.height*.6,v:140+Math.random()*200,s:6+Math.random()*8,c:CC[Math.floor(Math.random()*5)],a:Math.random()*6}));let l=performance.now(),t=0;
 const f=n=>{const d=Math.min(.05,(n-l)/1000);l=n;t+=d;c.clearRect(0,0,cv.width,cv.height);for(const q of p){q.y+=q.v*d;q.a+=d*5;c.save();c.translate(q.x+Math.sin(q.a)*12,q.y);c.rotate(q.a);c.fillStyle=q.c;c.fillRect(-q.s/2,-q.s/4,q.s,q.s/2);c.restore()}t<5&&cv.isConnected?requestAnimationFrame(f):cv.remove()};requestAnimationFrame(f);
}
/* ---- Panel del organizador ---- */
function panel(){
 if(!isAdm()){set(app,`<div class="centro"><h1 class="sombra">Panel</h1><p class="placa">Entra con tu cuenta de Google.</p><button class="xl" data-login="1">Entrar con Google</button><button class="sec" data-go="#">Volver al juego</button></div>`);return}
 if(!$('p1'))app.innerHTML='<div class="fila" style="justify-content:space-between;margin-bottom:12px"><h1 class="sombra">Panel</h1><button class="sec" data-go="#">Ir al juego</button></div><div class="papel" id="p1"></div><div class="papel" id="p2"></div><div class="papel" id="p3"></div><div class="papel" id="p4"></div><div class="papel" id="p5"></div>';
 const C=S.cfg||CFG0(),f=C.phase,N=S.names||{},P=S.players||{},n=Object.keys(N).length,en=Object.keys(P).filter(p=>N[p]&&!P[p].open).length,tn=now(),min=Math.max(0,Math.ceil((Q.end(S)-tn)/6e4)),B=(k,t,c='')=>`<button class="${c}" data-adm="${k}">${confirmar===k?'¿Seguro? Toca otra vez':t}</button>`;
 let h='';
 if(f==='lobby')h=`<h2>1. Sala de espera</h2><p>${en} de ${n} ya entraron.${en&&C.auto!==false?` Si abres ahora, serán ${escenario(C.items,en).sobre.l>1?'2 sobres':'1 sobre'} por persona.`:''}</p><div class="paso"><label>Duración en minutos<input id="dur" type="number" min="5" max="240" value="${C.min}"></label>${n?B('abrir','Abrir el juego','xl'):'<p class="nota">Primero guarda la lista de nombres.</p>'}</div>`;
 if(f==='play'){const pl=Object.keys(P).reduce((a,p)=>a+Q.total(S,p),0),el=(tn-C.startAt)/6e4,d=C.items.dulce;
  h=`<h2>2. Jugando</h2><div class="est"><div><b>${min}</b>minutos</div><div><b>${pl}</b>de ${en*12} partidas</div><div><b>${C.items.sobre.s-Q.sold(S,'sobre')}</b>sobres</div></div>
  ${el>10&&d.p>10&&Q.sold(S,'dulce')<en*.2?`<div class="alerta">Casi nadie ha canjeado dulces. ${B('oferta','Lanzar oferta a '+(d.p-10))}</div>`:''}
  ${C.items.sobre.s-Q.sold(S,'sobre')<=5&&Q.sold(S,'sobre')<C.items.sobre.s?'<div class="alerta">Quedan 5 sobres o menos.</div>':''}
  ${min<11?(x=>x.length?`<div class="alerta">Todavía tienen moneditas por gastar: ${x.map(p=>esc(Q.name(S,p))).join(', ')}.</div>`:'')(Object.keys(P).filter(p=>N[p]&&Q.money(S,p,tn).have>=10)):''}
  <div class="fila" style="margin-top:10px">${B('mas10','+10 min','sec')}${B('menos5','−5 min','sec')}${B('join',C.join?'Ya no dejar entrar':'Dejar entrar a más gente','sec')}</div><div class="paso">${B('cerrar','Cerrar tiendita e ir al final','red')}</div>`}
 if(f==='final')h=`<h2>3. Final</h2><p class="nota">Reparte los sobres y luego lanza las rifas, del chico al grande.</p><div class="paso">${RIFAS.map(r=>{const R=S.raffle?.[r],v=Q.sold(S,r),o=R?.stage==='spin'?Q.result(S,r):null;return`<div class="jug"><span><b>${esc(C.gift[r])}</b><br><small class="nota">${v} boletos${o?.win?' · ganó '+esc(Q.name(S,o.t[o.win-1])):''}</small></span>${v?B('rifa-'+r,R?(R.stage==='spin'?'Repetir':'En curso'):'Lanzar',R?'sec':''):'<span class="nota">Sin boletos</span>'}</div>`}).join('')}</div><div class="fila" style="margin-top:10px">${S.cfg.raf?B('quitar','Volver a la pantalla de cierre','sec'):''}${B('reabrir','Reabrir tiendita','sec')}</div>`;
 set($('p1'),h);
 /* Canjes */
 const all=[];for(const p in S.buys||{})for(const i of['sobre','dulce'])for(const[k,b]of Object.entries(S.buys[p][i]||{}))all.push({p,i,k,t:b.t,id:p+'_'+i+'_'+k});
 const dul=all.filter(x=>x.i==='dulce'&&!S.done?.[x.id]).sort((a,b)=>a.t-b.t),sob={};all.filter(x=>x.i==='sobre').forEach(x=>(sob[x.p]=sob[x.p]||[]).push(x));
 set($('p2'),`<h2>Entregas</h2><h3 style="margin-top:10px">Dulces por entregar (${dul.length})</h3>${dul.map(x=>`<div class="jug"><b>${esc(Q.name(S,x.p))}</b><button data-done="${x.id}">Entregado</button></div>`).join('')||'<p class="nota">Nada pendiente.</p>'}<h3 style="margin-top:14px">Sobres para el final (${Q.sold(S,'sobre')})</h3>${Object.keys(sob).sort((a,b)=>Q.name(S,a).localeCompare(Q.name(S,b))).map(p=>{const l=sob[p],ok=l.every(x=>S.done?.[x.id]);return`<div class="jug"><b>${esc(Q.name(S,p))} × ${l.length}</b>${f==='final'?`<button data-done="${l.map(x=>x.id).join()}" ${ok?'disabled':''}>${ok?'Listo':'Entregar'}</button>`:''}</div>`}).join('')||'<p class="nota">Nadie ha canjeado sobres.</p>'}`);
 /* Tiendita */
 const I=C.items;set($('p3'),`<h2>Tiendita</h2><p class="nota">${C.auto!==false?'El límite de sobres se ajusta solo al abrir, según cuántos hayan entrado: 2 si son 20 o menos, 1 si son más. Luego puedes subirlo aquí.':'Se respetan los números que guardaste.'}</p><div class="tabla"><span></span><span>Precio</span><span>Límite</span><span>Piezas</span>${IDS.map(i=>`<b>${NOMBRE[i]}</b>${['p','l','s'].map(k=>`<input id="c-${i}-${k}" inputmode="numeric" type="number" min="0" value="${I[i][k]}" aria-label="${NOMBRE[i]} ${k==='p'?'precio':k==='l'?'límite':'piezas'}">`).join('')}`).join('')}</div><div class="paso">${RIFAS.map((r,i)=>`<label>Premio ${['chico','mediano','grande'][i]}<input id="g-${r}" value="${esc(C.gift[r])}" maxlength="40"></label>`).join('')}<div class="fila">${B('tienda','Guardar tiendita')}${B('escena','Ajustar a '+(n||20)+' personas','sec')}</div></div>`);
 set($('p4'),`<h2>Jugadores</h2><p class="nota">Un nombre por renglón. Pega la lista completa.</p><div class="paso"><textarea id="nom" rows="6">${esc(Object.keys(N).sort().map(p=>N[p]).join('\n'))}</textarea>${B('nombres','Guardar nombres')}</div><div style="margin-top:10px">${Object.keys(N).sort().map(p=>`<div class="jug"><span><b>${esc(N[p])}</b> <small class="nota">${P[p]?P[p].open?'liberado':Q.total(S,p)+' partidas, '+Q.money(S,p,tn).have+' moneditas':'sin entrar'}</small></span>${P[p]&&!P[p].open?B('libre-'+p,'Liberar','sec'):''}</div>`).join('')}</div>`);
 set($('p5'),`<h2>Respaldo y reinicio</h2><p class="nota">Copia los saldos de vez en cuando por si falla el internet.</p><div class="paso"><button class="sec" data-copia="1">Copiar respaldo</button>${B('reset','Reiniciar partidas y canjes','red')}</div>${db.demo?`<h3 style="margin-top:16px">Modo de prueba</h3><p class="nota">Los demás jugadores son simulados y nada sale de este navegador.</p><div class="paso">${B('verrifa','Ver una rifa ahora')}${B('bots','Que los simulados terminen ya','sec')}</div>`:''}`);
}
const num=i=>Math.max(0,Math.floor(+$(i).value||0));
async function adm(k){
 const C=S.cfg||CFG0();if(/^(abrir|cerrar|reset|libre-|reabrir)/.test(k)||k.startsWith('rifa-')&&S.raffle?.[k.slice(5)]?.stage==='spin'){if(confirmar!==k){confirmar=k;return render()}}confirmar='';
 if(k==='abrir'){const en=Object.keys(S.players||{}).filter(p=>S.names[p]&&S.players[p].uid).length,u={'cfg/phase':'play','cfg/startAt':TS,'cfg/min':num('dur')||60,'cfg/join':!!db.demo};if(C.auto!==false&&en)u['cfg/items']=escenario(C.items,en);return doit(u,'¡Que empiece!')}
 if(k==='mas10')return doit({'cfg/min':C.min+10},'10 minutos más');
 if(k==='menos5')return doit({'cfg/min':Math.max(1,C.min-5)},'5 minutos menos');
 if(k==='join')return doit({'cfg/join':!C.join});
 if(k==='oferta')return doit({'cfg/items/dulce/p':C.items.dulce.p-10},'Oferta lanzada');
 if(k==='cerrar')return doit({'cfg/phase':'final','cfg/raf':null});
 if(k==='reabrir')return doit({'cfg/phase':'play','cfg/raf':null});
 if(k==='quitar')return doit({'cfg/raf':null});
 if(k.startsWith('rifa-')){const r=k.slice(5);if(S.raffle?.[r]&&S.raffle[r].stage!=='spin')return doit({'cfg/raf':r});await doit({['raffle/'+r]:{id:Math.random().toString(36).slice(2,10),stage:'commit',endAt:Math.round(now()+30000)},'cfg/raf':r});view='puertas';location.hash='';return}
 if(k.startsWith('libre-'))return doit({['players/'+k.slice(6)]:{open:true,look:look(k.slice(6))}},'Nombre liberado');
 if(k==='tienda'){const it={},g={};for(const i of IDS)it[i]={p:num(`c-${i}-p`),l:Math.min(5,num(`c-${i}-l`)),s:num(`c-${i}-s`)};for(const r of RIFAS)g[r]=$('g-'+r).value.trim()||CFG0().gift[r];return doit({'cfg/items':it,'cfg/gift':g,'cfg/auto':C.auto!==false&&it.sobre.l===C.items.sobre.l},'Tiendita guardada')}
 if(k==='escena')return doit({'cfg/items':escenario(C.items,Object.keys(S.names||{}).length||20),'cfg/auto':true},'Límites ajustados');
 if(k==='nombres'){const l=[...new Set($('nom').value.split(/[\n,]/).map(x=>x.trim().slice(0,24)).filter(Boolean))],old=S.names||{},by=Object.fromEntries(Object.entries(old).map(([p,n])=>[n,p])),u={};let k=Math.max(0,...Object.keys(old).map(p=>+p.slice(1)));for(const n of l)if(!by[n])u['names/p'+pad(++k)]=n;for(const n in by)if(!l.includes(n)){u['names/'+by[n]]=null;u['players/'+by[n]]=null}
  if(!S.cfg)u.cfg={...CFG0(),items:escenario(CFG0().items,l.length)};else if(phase()==='lobby'&&C.auto!==false)u['cfg/items']=escenario(C.items,l.length);if(!Object.keys(u).length)return aviso('La lista ya estaba igual');return doit(u,l.length+' nombres guardados')}
 if(k==='reset')return doit({plays:null,wallet:null,buys:null,sold:null,raffle:null,done:null,players:null,'cfg/phase':'lobby','cfg/raf':null,'cfg/startAt':null,'cfg/join':true},'Todo en cero');
 if(k==='bots')return botsYa();
 if(k==='verrifa')return verRifa();
}
function respaldo(){return['Feria navideña · '+new Date().toLocaleString('es-MX')].concat(Object.keys(S.names||{}).sort().map(p=>{const m=Q.money(S,p,now());return`${Q.name(S,p)}: ${m.have} moneditas; sobres ${Q.mine(S,p,'sobre').length}; dulces ${Q.mine(S,p,'dulce').length}; `+RIFAS.map((r,i)=>['chica','mediana','grande'][i]+' ['+Q.mine(S,p,r).map(x=>x.num).join(',')+']').join(' ')})).join('\n')}
/* Aviso de canjes para el organizador, en cualquier pantalla */
function avisosAdm(){
 const ids=new Set();for(const p in S.buys||{})for(const i in S.buys[p])for(const k in S.buys[p][i])ids.add(p+'/'+i+'/'+k);
 if(seen&&isAdm()&&screen!=='juego')for(const x of ids)if(!seen.has(x)){const[p,i]=x.split('/');if((i==='sobre'||i==='dulce')&&!mis().includes(p)){aviso(Q.name(S,p)+' canjeó: '+NOMBRE[i]);buzz(80)}}
 seen=ids;
}
/* El celular del organizador avanza las etapas de la rifa */
let mov=0;function etapas(){
 if(!isAdm()||!S.cfg?.raf)return;const r=S.cfg.raf,R=S.raffle?.[r];if(!R||Date.now()-mov<900)return;const c=Object.keys(R.commit||{}).length,v=Object.keys(R.reveal||{}).length,P=Object.keys(S.players||{}).filter(p=>S.names?.[p]&&S.players[p].uid).length;
 if(R.stage==='commit'&&(now()>R.endAt+700||c>=P)){mov=Date.now();db.update({['raffle/'+r+'/stage']:'reveal',['raffle/'+r+'/rAt']:TS}).catch(()=>{})}
 else if(R.stage==='reveal'&&(v>=c||now()>(R.rAt||0)+6000)&&now()>(R.rAt||0)+1200){mov=Date.now();db.update({['raffle/'+r+'/stage']:'spin',['raffle/'+r+'/spinAt']:TS}).catch(()=>{})}
}
/* ---- Jugadores simulados (solo modo de prueba) ---- */
const FICT=['Ana','Beto','Caro','Diego','Elena','Fer','Gaby','Hugo','Inés','Javi','Karla','Leo','Mariana','Nico','Olga','Pepe','Rosa','Santi','Tere','Víctor'];
const bots=()=>Object.keys(S.players||{}).filter(p=>S.players[p].uid==='bot'),pick=a=>a[Math.floor(Math.random()*a.length)];
const bplay=p=>{const d=DOORS.filter(d=>Q.plays(S,p,d.id)<PER);if(d.length)return db.update(W.play(S,p,pick(d).id,Math.round(150+Math.random()*750),BASE+pick([0,1,1,2])))};
const bbuy=p=>{const o=IDS.filter(i=>!W.why(S,p,i,now()));if(o.length)return db.update(W.buy(S,p,pick(o)))};
let bsec={},bn=0;function botTick(){
 if(!db.demo||!S.names)return;
 if(phase()==='lobby'){const f=Object.keys(S.names).filter(p=>!S.players?.[p]);if(f.length>(mis().length?0:4)&&Math.random()<.8){const p=pick(f);db.update({['players/'+p]:{uid:'bot',look:lookDe(p),t:TS}})}return}
 if(phase()==='play'){for(const p of bots()){if(Math.random()<.03)bplay(p);if(Math.random()<.02&&Q.money(S,p,now()).have>=60)bbuy(p)}return}
 const r=S.cfg.raf,R=S.raffle?.[r];if(!R)return;
 if(R.stage==='commit'){const f=bots().filter(p=>!R.commit?.[p]);if(f.length&&Math.random()<.9){const p=pick(f),n=1+Math.floor(Math.random()*100),s=Math.random().toString(36);bsec[R.id+p]={n,s};db.update({['raffle/'+r+'/commit/'+p]:{h:sha256(p+'|'+n+'|'+s)}})}}
 if(R.stage==='reveal'){const u={};for(const p of bots())if(bsec[R.id+p]&&!R.reveal?.[p])u['raffle/'+r+'/reveal/'+p]=bsec[R.id+p];if(Object.keys(u).length)db.update(u)}
}
async function botsYa(){for(const p of bots()){for(let i=0;i<12;i++)await bplay(p);for(let i=0;i<14;i++)await bbuy(p)}aviso('Listo, ya jugaron y canjearon')}

async function verRifa(){
 const u={'cfg/phase':'play','cfg/startAt':TS,'cfg/raf':null,raffle:null},f=Object.keys(S.names).sort();let y=mis().length>0;
 for(const p of f)if(!S.players?.[p]?.uid){u['players/'+p]={uid:y?'bot':db.uid(),look:lookDe(p),t:TS};if(!y){y=true;LS.set('cur',p)}}
 await db.update(u);const m=mis()[0];while(Q.total(S,m)<12)await bplay(m);for(let i=0;i<14;i++)await bbuy(m);await botsYa();await db.update({'cfg/phase':'final'});await adm('rifa-b3');
}

/* ---- Eventos ---- */
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b){if(e.target===$('hoja'))hoja(null);return}const d=b.dataset;
 if(b.id==='hy')return hoja('perfiles');
 if(d.go!==undefined){if(d.go[0]==='#'){if(game){game.stop();game=null;view='puertas'}location.hash=d.go==='#'?'':d.go;if(d.go==='#')history.replaceState(null,'',location.pathname+location.search);return render()}if(game){game.stop();game=null}view=d.go;confirmar='';screen=screen==='juego'?'x':screen;return render()}
 if(d.name){if(confirmar!==d.name){confirmar=d.name;document.querySelectorAll('[data-name]').forEach(x=>{if(!x.disabled)x.innerHTML=esc(Q.name(S,x.dataset.name))});b.innerHTML='¿Eres '+esc(Q.name(S,d.name))+'?<br><small>Toca otra vez</small>';return}
  confirmar='';if(await doit({['players/'+d.name]:{uid:db.uid(),look:S.players?.[d.name]?.look||lookDe(d.name),t:TS}})){cur=d.name;LS.set('cur',cur);hoja(null);render()}return}
 if(d.look!==undefined){const l=look(cur).split('-').map(Number);l[4]=l[4]??6;l[d.look]=(l[d.look]+1)%LK[d.look];return doit({['players/'+cur+'/look']:l.join('-')})}
 if(d.no){if(confirmar!=='no'){confirmar='no';return render()}confirmar='';return doit({['players/'+cur]:null})}
 if(d.mas)return hoja('mas');if(d.cierra)return hoja(null);
 if(d.soy){if(game){game.stop();game=null;view='puertas';screen='x'}cur=d.soy;LS.set('cur',cur);hoja(null);return render()}
 if(d.final){if(isAdm()){location.hash='#panel';return aviso('Toca «Cerrar tiendita e ir al final» y lanza las rifas')}return aviso('Se abre cuando el organizador cierre la tiendita')}
 if(d.door)return abrir(d.door);if(d.buy)return comprar(d.buy);if(d.adm)return adm(d.adm);
 if(d.done){const u={};for(const x of d.done.split(','))u['done/'+x]=true;return doit(u)}
 if(d.copia){try{await navigator.clipboard.writeText(respaldo());aviso('Respaldo copiado')}catch(x){$('hoja').hidden=false;set($('hoja'),`<div class="papel"><h2>Respaldo</h2><textarea rows="12" readonly>${esc(respaldo())}</textarea><p style="margin-top:10px"><button data-cierra="1">Cerrar</button></p></div>`)}return}
 if(d.login){b.disabled=true;try{await db.login()}catch(x){console.warn(x);aviso(x.message?.startsWith('Esa')?x.message:'No se pudo entrar. Intenta otra vez.',1)}b.disabled=false;return render()}
});
document.addEventListener('submit',async e=>{
 e.preventDefault();const f=e.target,p=f.dataset.p,n=Math.floor(+$('nu').value),r=S.cfg.raf,R=S.raffle[r];if(!(n>=1&&n<=100))return aviso('Tiene que ser del 1 al 100',1);
 const s=Array.from(crypto.getRandomValues(new Uint8Array(12)),x=>pad(x.toString(16))).join(''),k='sec-'+R.id,o=LS.get(k,{});o[p]={n,s};LS.set(k,o);$('nu').blur();doit({['raffle/'+r+'/commit/'+p]:{h:sha256(p+'|'+n+'|'+s)}});
});
addEventListener('hashchange',render);
let rz=0;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>cover($('fondo')),200)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&db)render()});
try{let wl;const w=async()=>{try{wl=await navigator.wakeLock?.request('screen')}catch(e){}};document.addEventListener('click',()=>{if(!wl||wl.released)w()})}catch(e){}

(async()=>{
 cover($('fondo'));
 try{db=window.FERIA&&!location.hash.startsWith('#prueba')&&!location.search.includes('prueba')?await fireDB(window.FERIA):localDB()}catch(e){console.warn(e);set(app,'<div class="centro"><h1 class="sombra">Sin conexión</h1><p class="placa">Revisa tu internet y vuelve a cargar la página.</p></div>');return}
 let first=true;db.on(s=>{S=s||{};
  if(db.demo&&!S.cfg){S.cfg={...CFG0(),items:escenario(CFG0().items,20)};S.names=Object.fromEntries(FICT.map((n,i)=>['p'+pad(i+1),n]));db.update({cfg:S.cfg,names:S.names});return}
  render();if(sheet)hoja(sheet);if(first&&S.cfg){first=false;cola();if(db.demo&&location.search.includes('prueba=rifa'))db.update({plays:null,wallet:null,buys:null,sold:null,raffle:null,done:null,players:null,'cfg/raf':null}).then(verRifa)}});
 setInterval(()=>{if(!screen)return;hud();etapas();const t=$('rt'),R=S.raffle?.[S.cfg?.raf];if(t&&R)t.textContent=Math.max(0,Math.ceil((R.endAt-now())/1000));if(++bn%2)botTick();if(bn%20===0&&!game&&screen!=='juego')render()},500);
 if(db.demo||location.search.includes('dev'))window.FERIA_T={get S(){return S},db:()=>db,W,Q,pasos,adm,runGame};
})();
}
