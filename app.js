/* Pantallas y flujo */
{
const VER=(document.currentScript.src.match(/v=(\d+)/)||[])[1];
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const set=(el,h)=>{if(el&&el._h!==h){el._h=h;el.innerHTML=h}};
/* Lista por pieza: solo se repinta la que cambió (los demás monitos no brincan de nuevo) */
const setL=(el,L)=>{if(!el)return;el._h=null;const v=new Map([...el.children].map(x=>[x.dataset.k,x]));L.forEach(([k,h],i)=>{let x=v.get(k);v.delete(k);if(!x||x._h!==h){const t=document.createElement('template');t.innerHTML=h;const n=t.content.firstElementChild;n.dataset.k=k;n._h=h;if(x)x.replaceWith(n);x=n}if(el.children[i]!==x)el.insertBefore(x,el.children[i]||null)});v.forEach(x=>x.remove())};
/* No repinta un bloque mientras alguien escribe en él */
const setF=(el,h)=>{const a=document.activeElement;if(el&&!(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)&&el.contains(a)))set(el,h)};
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
 if(guiaOn||!cur&&!LS.get('guia')&&phase()!=='final')return'guia';
 if(!cur&&!(phase()==='final'&&view!=='nombres'))return'nombres';
 if(phase()==='lobby')return'plaza';
 if(phase()==='final')return S.cfg.ver?S.cfg.ver==='v'?'vas':'tombola':S.cfg.raf&&S.raffle?.[S.cfg.raf]?'rifa':'cierre';
 return view;
}
let toca=0,pend=false,fase='',guiaOn=false;
function render(){
 if(toca&&Date.now()-toca<1500&&!game){pend=true;return}pend=false;
 const m=mis();if(!m.includes(cur))cur=m.includes(LS.get('cur'))?LS.get('cur'):m[0]||null;
 const rx=S.raffle?.[S.cfg?.raf],fz=phase()+(phase()==='final'?'/'+(S.cfg.ver||'')+'/'+(S.cfg.raf||'')+'/'+(rx?.id||'')+(rx?.stage==='spin'?'/gira':''):'');if(fz!==fase){fase=fz;view='puertas';confirmar='';guiaOn=false;if(sheet)hoja(null)}
 const w=which();if(view==='juego'&&w!=='juego')view='puertas';
 if(game&&w!=='juego'){if(phase()==='final'||!cur||w==='panel'){game.stop();game=null}else return hud()}
 if(w!==screen){if(w==='rifa'&&sheet)hoja(null);screen=w;app.innerHTML='';app._h=null;scrollTo(0,0);confirmar='';if(rif&&w!=='rifa'){cancelAnimationFrame(rif.raf);rif=null;document.querySelector('.conf')?.remove()}}
 document.body.classList.toggle('foro',w==='vas');app.classList.toggle('juega',w==='juego');app.classList.toggle('solo',['cerrada','nombres','panel','guia'].includes(w));
 V[w]();hud();avisosAdm();revela();relevoAviso();
}
function hud(){
 const h=$('hud'),n=$('nav'),show=cur&&['play','final'].includes(phase())&&!['panel','guia'].includes(screen);h.hidden=!show||screen==='vas';n.hidden=!(show&&screen!=='juego'&&(phase()==='play'||isAdm())||!cur&&isAdm()&&phase()==='final'&&!['panel','guia'].includes(screen));
 if(show){const m=Q.money(S,cur,now()),left=Math.max(0,Q.end(S)-now()),s=Math.ceil(left/1000),t=(s>=3600?Math.floor(s/3600)+':'+pad(Math.floor(s/60)%60):Math.floor(s/60))+':'+pad(s%60),pl=DOORS.length*PER-Q.total(S,cur);
  if(!h.firstChild)h.innerHTML='<div class="coins" data-ay="arriba">'+coinViva+'<span id="hc"></span></div><div class="reloj" id="hr" data-ay="arriba"></div><button class="yo" id="hy" aria-label="Cambiar de jugador"></button>';
  {const fi=phase()==='final';h.classList.toggle('cnum',fi);$('hc').textContent=fi?Q.num(S,cur)||'–':m.have}set($('hr'),phase()==='final'?'Final<small>de la feria</small>':s?t+'<small>'+(pl>0?pl+(pl===1?' partida':' partidas'):'sin partidas')+'</small>':'0:00<small>se acabó el tiempo</small>');$('hr').classList.toggle('fin',phase()==='play'&&s<600);
  set($('hy'),monito(look(cur))+'<span>'+esc(Q.name(S,cur))+'</span>');}
  if(!n.hidden)set(n,(phase()==='final'?[['puertas',S.cfg.ver==='v'?'Vas o no vas':S.cfg.ver?'Tómbola':screen==='rifa'?'Rifa':'Final']]:[['puertas','Puertas'],['tienda','Tiendita'],['ladder','Ladder']]).concat(isAdm()?[['#panel','Panel']]:[]).map(([k,t])=>`<button data-go="${k}" aria-current="${phase()==='final'?k==='puertas':view===k}">${t}</button>`).join(''));
}
const mono=(p,o={},c='')=>`<div class="m ${p===cur?'yoo':''} ${c}">${monito(look(p),o)}<b>${esc(Q.name(S,p))}</b>${o.tk?`<i style="background:${o.co}">${o.tk}</i>`:''}</div>`;

const V={
 cerrada(){set(app,`<div class="centro"><h1 class="sombra">Feria navideña</h1><p class="placa">${db.online()?'La feria todavía no abre. Espera tantito.':'Buscando conexión…'}</p><button class="sec" data-go="#panel">Soy el organizador</button></div>`)},
 guia(){if(!$('gu')){app._h=null;montaGuia(app,S,esc,()=>{LS.set('guia',1);guiaOn=false;render()},guiaOn)}},
 nombres(){
  if(!$('no-l')){app._h=null;app.innerHTML=`<div style="text-align:center;margin-bottom:16px"><h1 class="sombra">Feria navideña</h1></div><div class="papel"><div class="enc"><h2>¿Quién eres?</h2>${ay('nombres','cómo entrar')}</div><p class="nota" id="no-t">Toca tu nombre para entrar.</p><div class="nombres" id="no-l"></div><p class="nota" id="no-c" style="margin-top:12px" hidden>El juego ya empezó. Si tu nombre no se puede tocar, pídele al organizador que te deje entrar.</p></div><p style="text-align:center;margin-top:18px" id="no-b"></p>`}
  set($('no-l'),listaNombres());$('no-c').hidden=!!S.cfg.join;
  set($('no-b'),phase()==='final'?'<button class="sec" data-go="puertas">Volver</button>':'<button class="sec" data-go="#panel">Soy el organizador</button>');
 },
 plaza(){
  if(!$('pz'))app.innerHTML='<div class="enc cen"><h1 class="sombra">Ya casi empieza</h1>'+ay('plaza','la plaza')+'</div><p class="sombra" id="pn" style="text-align:center"></p><div class="plaza salta" id="pz"></div><div class="papel" id="ar"></div>';
  const P=Object.keys(S.players||{}).filter(p=>S.names[p]&&S.players[p].uid).sort((a,b)=>(S.players[a].t||0)-(S.players[b].t||0));
  $('pn').textContent=`${P.length} de ${Object.keys(S.names).length} ya están en la plaza`;setL($('pz'),P.map(p=>[p,mono(p)]));
  const l=look(cur).split('-').map(Number),pt=c=>`<span class="muestra" style="background:${c}"></span>`,m=mis();
  set($('ar'),`<h2>${esc(Q.name(S,cur))}, arma tu monito</h2><div class="arma" style="margin-top:10px">${monito(look(cur))}<div>${[['Piel',pt(LOOK.piel[l[0]])],['Pelo',LOOK.pelo[l[1]]],['Gorro',LOOK.gorro[l[2]]],['Suéter',pt(LOOK.sueter[l[3]])],['Cara',LOOK.cara[l[4]??6]]].map(([t,v],i)=>`<button data-look="${i}">${t}<i>${v}</i></button>`).join('')}</div></div>
  <div class="fila" style="margin-top:8px"><button class="sec" data-no="1">${confirmar==='no'?'Sí, soltar este nombre':'No soy yo'}</button><button class="sec" data-mas="1">+ Agregar a alguien</button>${isAdm()?'<button class="red" data-go="#panel">Panel</button>':''}</div>${m.length>1?`<div class="chips">${m.map(p=>`<button class="${p===cur?'':'sec'}" data-soy="${p}">${esc(Q.name(S,p))}</button>`).join('')}</div>`:''}`);
 },
 puertas(){
  if(!app.querySelector('.puertas')){app.innerHTML=`<div class="enc cen"><h2 class="sombra">Elige una puerta</h2>${ay('puertas','las puertas')}</div><div class="puertas">${DOORS.map(d=>`<button class="puerta" style="--c:${d.c}" data-door="${d.id}"><canvas></canvas><b>${d.n}</b><span class="puntos" id="pu-${d.id}"></span></button>`).join('')}<button class="puerta final" data-final="1"><b>Puerta final: las rifas</b><span>${isAdm()?'Toca para abrirla desde tu panel':'Se abre cuando cierre la tiendita'}</span></button></div>`;app.querySelectorAll('.puerta canvas').forEach((c,i)=>icono(c,DOORS[i].id))}
  for(const d of DOORS){const n=Q.plays(S,cur,d.id);set($('pu-'+d.id),n>=PER||Q.over(S,now())?'Práctica':Array.from({length:PER},(_,i)=>`<i class="${i<n?'ya':''}"></i>`).join(''))}
 },
 juego(){},
 tienda(){
  const m=Q.money(S,cur,now()),it=S.cfg.items,tx=(e,t)=>{if(e.textContent!==t)e.textContent=t};
  if(!$('ti-n')){app._h=null;app.innerHTML=`<div class="papel"><div class="enc"><h2>Tiendita</h2>${ay('tienda','la Tiendita')}</div><p class="nota" id="ti-n"></p><div class="arts">${IDS.map(i=>`<div class="art" id="a-${i}"><button class="que" data-ay="${i}"><span></span><i>?</i></button><div><b></b><div class="ren"><span class="precio">${coinSvg}<span></span></span><button data-buy="${i}"></button></div><small></small></div></div>`).join('')}</div></div><div id="ti-l"></div>`}
  tx($('ti-n'),m.fin?'Redondeamos tus moneditas hacia arriba. Gástalas todas antes del cierre.':'Canjea cuando quieras, hasta el cierre. Toca un dibujo para saber qué es.');
  for(const i of IDS){const a=$('a-'+i),w=W.why(S,cur,i,now()),q=Math.max(0,it[i].s-Q.sold(S,i)),r=i[0]==='b',n=Q.mine(S,cur,i).length,g=S.cfg.gift[i],que=a.children[0],b=a.querySelector('[data-buy]'),nom=r?'Boleto: '+g:NOMBRE[i];
   set(que.firstChild,ob(objDe(i,S.cfg.gift)));que.setAttribute('aria-label','Qué es: '+nom);que.dataset.d=i==='sobre'?'Sorpresa: puede traer premio, o puede que no te toque nada.':i==='dulce'?'Siempre trae dulce: uno grande o varios chicos. No todas traen lo mismo.':'Con este boleto participas en la rifa para ganarte: '+g+'.';
   tx(a.querySelector('b'),nom);tx(a.querySelector('.precio>span'),String(it[i].p));tx(a.querySelector('small'),`Llevas ${n} de ${it[i].l}${r?'':q===1?' · queda 1':' · quedan '+q}`);
   const s=!w&&confirmar===i;tx(b,w||(s?'¿Seguro?':'Canjear'));b.disabled=!!w;b.classList.toggle('red',s)}
  set($('ti-l'),loMio());
 },
 ladder(){
  const L=Q.ladder(S);
  if(!$('la-l')){app._h=null;app.innerHTML=`<div class="papel"><div class="enc"><h2>Ladder</h2>${ay('ladder','la ladder')}</div><p class="nota">Suma tu mejor partida de cada puerta. Los tres primeros ganan tickets azules para los otros juegos. Tu lugar final será tu número para la tómbola.</p><div class="podio">${[1,0,2].map(i=>`<div id="la-${i}"><div class="mo"></div><div class="big">${i+1}º</div><b></b><div class="premio">${ob('ticket','tkt')}<span>×${3-i}</span></div></div>`).join('')}</div><div id="la-l" style="margin-top:12px"></div></div><div class="papel"><h3>Récord de cada puerta</h3><div id="la-r"></div></div>`}
  for(const i of[0,1,2]){const o=L[i],e=$('la-'+i),ya=o&&o.t;set(e.children[0],ya?mono(o.p):'');set(e.children[2],ya?esc(Q.name(S,o.p)):'Libre')}
  setL($('la-l'),L.map((o,i)=>[o.p,`<div class="li ${o.p===cur?'yoo':''}"><span class="pos">${i+1}</span><b>${esc(Q.name(S,o.p))}</b><b>${o.t}</b></div>`]));
  setL($('la-r'),DOORS.map(d=>{const b=L.map(o=>[o.p,Q.best(S,o.p,d.id)]).sort((a,b)=>b[1]-a[1])[0];return[d.id,`<div class="jug"><span>${d.n}</span><b>${b&&b[1]?esc(Q.name(S,b[0]))+' · '+b[1]:'Sin récord'}</b></div>`]}));
 },
 cierre(){
  if(!$('ci-l')){app._h=null;app.innerHTML=`<div class="enc cen"><h1 class="sombra" id="ci-h"></h1>${ay('cierre','la puerta final')}</div><p class="sombra" id="ci-p" style="text-align:center;margin:10px 0 14px"></p><div id="ci-n"></div><div id="ci-b" class="paso" style="justify-items:center;margin:0 0 16px"></div><div id="ci-l"></div><div id="ci-t"></div>`}
  const rf=RIFAS.filter(r=>Q.sold(S,r)),ya=rf.length&&rf.every(r=>S.raffle?.[r]?.stage==='spin'),A=Q.tom(S,'a').q.length,Z=Q.tom(S,'b').todas.length;
  $('ci-h').textContent=Z?'¡Feliz Navidad!':'Se abrió la puerta final';
  $('ci-p').textContent=Z?'Gracias por jugar.':A?'Sigue la tómbola de «Vas o no vas». Sale aquí mismo.':ya?'Ya terminaron las rifas. Sigue la tómbola de regalos.':'Primero se reparten los sobres. Después vienen las rifas aquí mismo: no cierres la página.';
  $('ci-n').className=mis().length>1?'varios':'';set($('ci-n'),mis().map(p=>{const n=Q.num(S,p);return n?`<div class="papel tunum"><p>${mis().length>1?esc(Q.name(S,p)):'Tu número para toda la noche'}</p><b>${n}</b><small>${mis().length>1?'Tu número para toda la noche':'Es el lugar en que quedaste. Con él juegas en las tómbolas.'}</small></div>`:''}).join(''));
  set($('ci-b'),(isAdm()?'<button class="xl" data-go="#panel">'+(Z?'Abrir el panel':ya?'Seguir en el panel':'Lanzar las rifas')+'</button>':'')+(cur?'':'<button class="sec" data-go="nombres">Elegir mi nombre</button>'));set($('ci-l'),mis().map(loMio).join(''));
  const T=Q.tom(S,'a').todos;set($('ci-t'),T.length?`<div class="papel" style="margin-top:14px"><h3>El número de cada quien</h3><div class="chips nus">${T.map(p=>`<span class="${mis().includes(p)?'mio':''}"><b>${S.num[p]}</b>${esc(Q.name(S,p))}</span>`).join('')}</div></div>`:'');
 },
 tombola(){
  const v=S.cfg.ver;if($('tb')?._v!==v){app._h=null;app.innerHTML=`<div class="rifa"><div class="rcab"><div>${ob(v==='a'?'regalo':'ticket')}</div><h2 class="sombra" id="tb">${v==='a'?'Tómbola de regalos':'Tómbola: Vas o no vas'}</h2>${ay('tombola','la tómbola')}</div><p id="tb-m"></p><p id="tb-e" hidden><button class="sec" data-go="nombres">Elegir mi nombre</button></p><div class="bolon" id="tb-b"><b></b></div><div id="tb-q"></div><div id="tb-a" class="paso"></div><div class="papel" id="tb-l"></div></div>`;$('tb')._v=v}
  tirada()},
 vas(){foro()},
 rifa(){rifa()},
 panel(){panel()}
};
function listaNombres(libres){const P=S.players||{};return Object.keys(S.names||{}).sort((a,b)=>S.names[a].localeCompare(S.names[b],'es')).map(p=>{const t=P[p]&&!P[p].open,no=t||!P[p]&&!S.cfg.join;if(libres&&no)return'';return`<button data-name="${p}" ${no?'disabled':''}>${!no&&confirmar===p?'¿Eres '+esc(S.names[p])+'?<br><small>Toca otra vez</small>':esc(S.names[p])+(t?'<br><small>ya entró</small>':'')}</button>`}).join('')}
function loMio(p=cur){
 const n=i=>Q.mine(S,p,i).length,b=RIFAS.flatMap(r=>Q.mine(S,p,r).map(x=>`${S.cfg.gift[r]} n.º ${x.num}`)),c=[];if(n('sobre'))c.push(n('sobre')+(n('sobre')>1?' sobres negros':' sobre negro')+' (se entregan al final)');if(n('dulce'))c.push(n('dulce')+(n('dulce')>1?' bolsitas':' bolsita')+' de dulces');
 return`<div class="papel"><h3>Lo de ${esc(Q.name(S,p))}</h3><div class="chips">${c.concat(b).map(x=>`<span>${esc(x)}</span>`).join('')||'<p class="nota">Todavía nada.</p>'}</div></div>`;
}
/* ---- Jugar ---- */
function abrir(id){
 const d=DOORS.find(x=>x.id===id),who=cur,PIE='<div class="pie"><button data-go="puertas">Salir</button><span id="pi"></span></div>';view='juego';screen='juego';let cv,v;app.className='juega';
 const gana=()=>Q.plays(S,who,id)<PER&&phase()==='play'&&!Q.over(S,now());
 const pie=()=>$('pi').textContent=gana()?`Partida ${Q.plays(S,who,id)+1} de ${PER}`:'Práctica, sin moneditas';
 const tuto=()=>{app._h=null;app.innerHTML=`<div class="papel tut"><div class="enc cen"><button class="ay sec" data-go="puertas" aria-label="Volver a las puertas">‹</button><h2>${d.n}</h2></div>${tutoHTML(id)}<button class="xl" id="ya">Jugar<small id="pi"></small></button>${gana()?extrasHTML(id):''}</div>`;scrollTo(0,0);pie();hud();acomodaTuto(app.firstChild);vivos(app);$('ya').onclick=()=>{monta();go()}};
 const monta=()=>{app._h=null;app.innerHTML='<div class="juego"><canvas tabindex="0" aria-label="'+d.n+'"></canvas><div class="velo" hidden></div></div>'+PIE;scrollTo(0,0);cv=app.querySelector('canvas');v=app.querySelector('.velo');const c=cv.getContext('2d');cv.width=720;cv.height=1080;c.scale(2,2);scene(c,id==='torre')};
 const go=()=>{if(game)return;v.hidden=true;pie();const paga=gana();cv.focus({preventScroll:true});
  game=runGame(cv,d,async r=>{game=null;if(screen!=='juego')return;const co=BASE+r.extra;
   v.innerHTML=`<div class="big">${r.txt}</div>`+(paga?`<div class="gana">${coinViva}+${co}</div><p>${BASE} por jugar${r.extra?` y ${r.extra} extra por hacerlo bien`:''}</p>`:'<p>Esta fue de práctica, no da moneditas.</p>')+`<p>${r.pts} puntos${paga?' para la ladder':''}</p><button class="xl" id="otra">${gana()&&Q.plays(S,who,id)+(paga?1:0)<PER?'Otra vez':'Practicar'}</button><div class="fila"><button class="sec" data-go="puertas">Ver puertas</button><button class="ay" id="como" aria-label="Cómo se juega">?</button></div>`;v.hidden=false;v.style.pointerEvents='none';setTimeout(()=>v.style.pointerEvents='',600);$('otra').onclick=go;$('como').onclick=tuto;
   if(paga)guardar(who,id,Math.round(r.pts),co);},1.8)};
 tuto();
}
/* Si se corta la señal o se recarga la página, la partida terminada se vuelve a mandar */
async function guardar(p,d,s,c){
 const q=LS.get('cola',[]),x={p,d,s,c,n:Q.plays(S,p,d)+1,id:Math.random(),noche:S.cfg.startAt};q.push(x);LS.set('cola',q);
 let e=null;for(let i=0;i<4;i++){try{await db.update(W.play(S,p,d,s,c));e=null;break}catch(z){e=z;await new Promise(r=>setTimeout(r,400*(i+1)))}}
 LS.set('cola',LS.get('cola',[]).filter(y=>y.id!==x.id));if(e)aviso('Esa partida no se pudo guardar.',1);
}
async function cola(){const q=LS.get('cola',[]);LS.set('cola',[]);for(const x of q)if(x.noche===S.cfg.startAt&&mis().includes(x.p)&&Q.plays(S,x.p,x.d)<x.n&&phase()==='play')await guardar(x.p,x.d,x.s,x.c)}
async function comprar(i){
 if(busy)return;if(confirmar!==i){confirmar=i;return render()}confirmar='';busy=true;let ok=false;
 for(let k=0;k<12&&!ok;k++){if(W.why(S,cur,i,now()))break;try{await db.update(W.buy(S,cur,i));ok=true}catch(e){await new Promise(r=>setTimeout(r,150+Math.random()*350))}}
 busy=false;aviso(ok?(i==='sobre'?'Listo. Tu sobre se entrega al final.':i==='dulce'?'Listo. Pasa por tus dulces.':'Listo. Ya estás en la rifa.'):'No se pudo canjear. Revisa si queda.',!ok);render();
}
/* ---- Hoja de perfiles ---- */
function hoja(modo){
 const h=$('hoja');sheet=modo;if(!modo){h.hidden=true;h.innerHTML='';h._h=null;return}
 const nueva=h.hidden,antes=h._h;h.hidden=false;if(nueva)h.classList.add('abre');
 set(h,modo.startsWith('ay:')?ayudaHTML(modo.slice(3),S,esc):`<div class="papel" role="dialog" aria-label="Jugadores">${modo==='mas'&&mis().length>=4?'<h2>Ya son 4 en este celular</h2><p>Para que alcancen los nombres, el máximo es 4 por celular.</p>':modo==='mas'?`<h2>¿A quién agregas?</h2><p class="nota">Jugará en este mismo celular, con sus propias moneditas.</p><div class="nombres">${listaNombres(1)}</div>${listaNombres(1)?'':'<p style="margin-top:12px"><b>No hay nombres libres.</b> Si falta alguien, pídele al organizador que deje entrar a más gente.</p>'}`:`<h2>¿Quién juega ahora?</h2><div class="paso">${mis().map(p=>`<button class="${p===cur?'':'sec'}" data-soy="${p}">${esc(Q.name(S,p))} · ${Q.money(S,p,now()).have} moneditas</button>`).join('')}<button class="sec" data-mas="1">+ Agregar a alguien</button></div>`}<p style="margin-top:14px"><button class="red" data-cierra="1">Cerrar</button></p></div>`);
 if(h._h!==antes&&!nueva)h.classList.remove('abre');vivos(h)}

/* ---- Tómbola ---- */
const GIRA=3.6,VE=4.5;let festejo=0,sacando=false;
function tirada(){
 const v=S.cfg?.ver,e=$('tb-b');if(!v||!e||$('tb')._v!==v)return;const b=v==='b',o=Q.tom(S,v),u=o.u,dt=u?(now()-u.t)/1000:1e9,ya=dt>=GIRA,ve=dt>=VE,my=mis().filter(p=>Q.num(S,p)),n=o.q.length;
 $('tb-m').className=my.length?'mios':'sombra';$('tb-m').textContent=my.length>1?my.map(p=>(Q.name(S,p)+': '+Q.num(S,p)).replace(/ /g,'\u00a0')).join(' · '):my.length?'Tu número: '+Q.num(S,my[0]):cur?'Todavía no tienes número. Pídeselo al organizador.':'Estás viendo la tómbola';$('tb-e').hidden=!!cur;
 const P=u&&!ya?[...o.faltan,u.p]:[],tx=!u?'?':ya?u.n:S.num[P[Math.floor(Math.random()*P.length)]];if(e.firstChild.textContent!==String(tx))e.firstChild.textContent=tx;
 const cl='bolon'+(!u?'':ya?' ya':' va')+(ya&&my.includes(u?.p)?' mia':'');if(e.className!==cl)e.className=cl;
 const mio=u&&my.includes(u.p),q=u&&esc(Q.name(S,u.p));
 set($('tb-q'),!u?`<p class="letra">${b?o.todas.length?'Salen otros 2 números. Los que ya salieron no vuelven a entrar.':'Salen 2 números. Esas 2 personas juegan «Vas o no vas».':'Cuando salga tu número, vas a escoger tu regalo.'}</p>`:!ve?`<p class="letra">${ya?'¡Salió!':'Girando…'}</p>`:`<div class="papel sale ${mio?'mio':''}">${mono(u.p)}<div><h2>${mio?(my.length>1?'¡'+q+', salió tu número!':'¡Salió tu número!'):q}</h2><p>${b?mio?'Vas a jugar «Vas o no vas».':'Juega «Vas o no vas».':mio?'Ve a escoger tu regalo.':'Va a escoger su regalo.'}</p></div></div>`);
 if(ve&&mio&&dt<11&&festejo!==u.t){festejo=u.t;buzz([200,90,200]);confeti()}
 const L=ve?o.q:o.q.slice(0,-1);set($('tb-l'),`<h3>${L.length?b?'Ya salieron':`Ya salieron ${L.length} de ${o.todos.length}`:'Aquí van a salir en orden'}</h3><div class="chips nus">${L.map(x=>`<span class="${mis().includes(x.p)?'mio':''}"><b>${x.n}</b>${esc(Q.name(S,x.p))}</span>`).join('')}</div>`);
 const env=enviando(),D=dirige(),yoD=b&&!isAdm()&&mando(),puede=isAdm()||yoD&&!!S.cfg.presx,listo=(!u||dt>5.4)&&!env,B=(k,t,c='')=>`<button class="${c}" data-adm="${k}" ${listo&&!sacando?'':'disabled'}>${confirmar===k?'¿Seguro? Toca otra vez':t}</button>`,fin=b?n>=2||n&&!o.faltan.length:!o.faltan.length,V=b?Q.vas(S):null,activo=b&&!V.nuevos.length&&!['','final','trato'].includes(V.e),pen=b?V.nuevos.length?V.nuevos:o.q.filter(x=>!V.yaj[x.p]):[];
 set($('tb-a'),!puede?yoD?'<p class="letra">Tú diriges el «Vas o no vas». Los controles te salen aquí cuando empiece.</p>':'':(fin?(b?activo?B('ver-v','Regresar al juego de '+esc(Q.name(S,V.p)),'xl')+B('v-otros','Sacar otros 2 jugadores','sec'):pen.length?`<p class="letra">${pen.length>1?`Ya están los ${pen.length} jugadores`:'Ya está el jugador'}</p>${B('ver-v','Jugar con '+lista(pen.slice(-4).map(x=>esc(Q.name(S,x.p)))),'xl')}${V.nuevos.length?o.faltan.length?B('saca-b','Sacar uno más','sec'):'':B('v-otros','Sacar otros 2 jugadores','sec')}`:`<p class="letra">Ya jugaron todos los de esta tanda</p>${B('v-otros','Sacar otros 2 jugadores','xl')}${B('ver-v','Volver al foro','sec')}`:`<p class="letra">¡Ya pasaron todos!</p>${B('ver-b','Seguir con «Vas o no vas»')}`):o.faltan.length||!b?B('saca-'+v,listo?n?'Sacar otro número':'Sacar número':'Girando…','xl'):isAdm()?B('otra-b','Que vuelvan a entrar todos'):B('v-otros','Que vuelvan a entrar todos'))+(u?B('regresa-'+v,'No está: regresar su número','sec'):''));
}
/* ---- Vas o no vas: el jugador escoge en su celular, producción confirma cada paso y la tele lo enseña ---- */
let vb=false,otraP='',vfue='';
/* Pide confirmar si se va a dejar una partida a medias o a alguien sin jugar */
const medio=k=>{if(k!=='v-otro'&&k!=='v-otros')return false;const v=Q.vas(S),m=!['','final','trato'].includes(v.e);return m||k==='v-otros'&&Q.tom(S,'b').q.some(w=>!v.yaj[w.p])};
/* Quién dirige: el organizador o la persona a quien le pasó el control */
const dirige=()=>Q.dir(S),mando=()=>{const D=dirige();return D?mis().includes(D):isAdm()};
/* Quien dirige sin ser el organizador manda su orden; la cumple la PC de la tele o el celular del organizador */
let envio=null;const enviando=()=>{if(envio&&(S.vas?.x||0)!==envio.x)envio=null;if(envio&&Date.now()-envio.t>6000){envio=null;aviso('No hubo respuesta. Pídele al organizador que abra la feria en su celular.',1)}return!!envio};
async function ordena(k){
 const D=dirige(),x=S.vas?.x||0,[,a,z,f]=k.split('-');if(!D||!mis().includes(D)||enviando())return;
 const c=k.startsWith('v-')?a==='juega'?(f==='f'?400:300)+(+z.slice(1)):a==='elige'?(+z>100?140:220)+(+z):ORD[a]:{'saca-b':ORD.saca,'regresa-b':ORD.regresa,'ver-b':ORD.tombola,'ver-v':ORD.juego}[k];
 if(!c||z!==undefined&&!['juega','elige'].includes(a)&&k.startsWith('v-')&&+z!==x)return;
 envio={x,t:Date.now()};otraP='';buzz(30);render();if(!await doit({['players/'+D+'/t']:x*1000+c}))envio=null;
}
/* Escoger quién dirige: salen los que ya entraron con su celular */
const quienDirige=()=>{
 const D=dirige(),T=Object.keys(S.names||{}).sort((p,q)=>Q.name(S,p).localeCompare(Q.name(S,q),'es')),hay=p=>S.players?.[p]?.uid&&S.players[p].uid!=='bot',P=T.filter(hay),no=T.filter(p=>!hay(p));
 return`<label class="dir">¿Quién dirige el «Vas o no vas»?<select data-pres="1"><option value=""${D?'':' selected'}>Yo, el organizador</option>${P.map(p=>`<option value="${p}"${D===p?' selected':''}>${esc(Q.name(S,p))}${mis().includes(p)?' (en este celular)':''}</option>`).join('')}${no.length?`<optgroup label="Todavía no entran con su celular">${no.map(p=>`<option disabled>${esc(Q.name(S,p))}</option>`).join('')}</optgroup>`:''}</select></label>${D?`<div class="paso"><button data-adm="pres-">Retomar el control</button><button class="sec" data-adm="presx">${S.cfg.presx?'Que ya no saque más jugadores':'Dejar que saque más jugadores con premio'}</button></div>`:''}`};
let dAnt=null;function relevoAviso(){const D=dirige();if(dAnt===null){dAnt=D;return}if(D===dAnt)return;const era=mis().includes(dAnt),soy=mis().includes(D);dAnt=D;if(isAdm())return;if(soy){aviso('¡Ahora tú diriges el «Vas o no vas»!');buzz([120,60,120,60,200])}else if(era)aviso('El control regresó al organizador')}
function foro(){
 const v=Q.vas(S),J=isAdm(),D=dirige(),A=mando(),ex=J||!!S.cfg.presx,e=v.e,x=v.x||0,N=v.p?esc(Q.name(S,v.p)):'',yo=!!v.p&&mis().includes(v.p),d=v.t?(now()-v.t)/1000:99,q=v.u?(now()-v.u.t)/1000:99,fin=e==='final'?d-(v.c?TMP.cruza:0)-TMP.ffin:0,env=enviando();
 /* Lo que falta para que la tele termine de enseñar lo último */
 const es=Math.max(0,e==='abre'?v.u&&q<TMP.abre?TMP.abre-q:!v.a.length?TMP.mio-d:0:e==='oferta'?TMP.ofrece+1-d:e==='final'?1.5-fin:e==='habla'?1.2-d:e==='cuelga'?TMP.cuelga+.5-d:e==='trato'?2.5-d:0),ve=w=>w!==v.u||q>TMP.ve,op=v.a.filter(ve),fuera=new Set(op.map(w=>w.v)),mueve=(e==='mio'||e==='abre'&&v.faltan>0)&&es<=0;
 if(!$('fo')){app._h=null;app.innerHTML=`<div id="fo"><div class="fcab"><span id="fo-c"></span><h2>¿Vas o no vas?</h2><div id="fo-q"></div></div><p id="fo-i"></p><div id="fo-v" class="vals"></div><div id="fo-m" class="mals"></div><div id="fo-x"></div><div id="fo-a" class="acc"></div><div id="fo-o"></div><div id="fo-d"></div></div>`}
 set($('fo-q'),A?ay('dirige','cómo dirigir'):ay('vas','Vas o no vas'));if(A&&!J&&!LS.get('guiaDir')){LS.set('guiaDir',1);hoja('ay:dirige')}
 cl($('fo-c'),v.sel&&yo?'cand':'vivo');set($('fo-c'),A?J?'Producción':'Diriges tú':yo?'Tu turno':'En vivo');
 const B=(k,tx,c='',no)=>{const id='v-'+k;return`<button class="${c}" data-adm="${id}" ${no||vb||env||es>0&&!/^(quita|otro)/.test(k)?'disabled':''}>${confirmar===id?'¿Seguro? Toca otra vez':tx}</button>`},P=(k,tx,c='',no)=>B(k+'-'+x,tx,c,no),aire=es>0?`<p class="dice">En la tele…</p>`:'';
 set($('fo-i'),!e?'':`${e==='pres'?'Juega':'Juega'} <b>${N}</b>${v.fun?' por diversión':''}${['abre','banco','habla','cuelga','oferta'].includes(e)?` · Ronda ${v.r} de 4`:''}`);
 set($('fo-v'),e&&e!=='pres'?MALETAS.map((m,i)=>`<i class="${i>5?'g':''} ${fuera.has(m)?'no':''}">${pesos(m)}</i>`).join(''):'');
 const reja=(A||yo||J)&&['mio','abre','cambio','oferta','banco','habla','cuelga'].includes(e)&&!(yo&&!A&&e==='oferta');
 set($('fo-m'),reja?Array.from({length:12},(_,i)=>i+1).map(n=>{const o=op.find(w=>w.n===n),lib=v.libres.includes(n),va=v.u?.n===n&&!o,su=v.m===n,pu=mueve&&lib&&!env&&(A||yo&&!v.sel);return o?`<span class="ab">${pesos(o.v)}</span>`:`<button data-mal="${n}" class="${su?'mio':''} ${v.sel===n&&e!=='oferta'?'sel':''} ${va?'va':''}" ${pu?'':'disabled'} aria-label="Maletín ${n}${su?', el suyo':''}"><b>${n}</b></button>`}).join(''):'');
 $('fo-m').classList.toggle('quieta',!mueve);
 const L=Q.tom(S,'b').q.slice(-4),H=v.yaj,pen=L.filter(w=>!H[w.p]&&w.p!==(e&&e!=='final'&&e!=='trato'?v.p:''));
 let c='',a='',o='';const cand=`<p class="cerrado">Elección cerrada con candado</p>`,ofe=v.of?`<p class="ofe"><small>El banco ofrece</small><b>${pesos(v.of)}</b></p>`:'',ot=v.libres[0];
 if(A){
  const quien=v.mia?'Eligió':'Marcaste',sigue=k=>pen.length?B('juega-'+pen[0].p,'Sigue '+esc(Q.name(S,pen[0].p)),k)+B('otro','Escoger a alguien más','sec',es>0):ex?B('otros','Sacar otros 2 jugadores',k,es>0)+B('otro','Escoger a alguien a mano','sec',es>0):B('otro','Seguir',k,es>0);
  if(!e){
   const G=Object.keys(S.players||{}).filter(p=>S.names[p]&&S.players[p].uid&&!L.some(w=>w.p===p)).sort((p,q)=>Q.name(S,p).localeCompare(Q.name(S,q),'es'));
   c=`<p class="dice">${pen.length?pen.length<L.length?'¿Quién sigue?':'¿Quién juega primero?':L.length?'Ya jugaron todos los de esta tanda':'Faltan los 2 jugadores'}</p>`;
   a=L.map(w=>H[w.p]?`<p class="ya"><b>${esc(Q.name(S,w.p))}</b> ya jugó: ${H[w.p].fun?'por diversión':'se llevó '+pesos(H[w.p].w)}</p>`:B('juega-'+w.p,`${w.n}. ${esc(Q.name(S,w.p))}`,'xl')).join('')+(ex?B('otros',L.length?'Sacar otros 2 jugadores':'Sacar a los 2 jugadores',pen.length?'sec':'xl'):pen.length?'':'<p class="tip">Para que jueguen más por dinero, el organizador saca a otros 2.</p>');
   o=`<details ${otraP?'open':''}><summary>Jugar otra ronda</summary><p>Escoge a quien quieras. ${J?'Puede ser por diversión o con premio.':'Es por diversión, sin premio.'}</p><div class="quienes">${L.map(w=>w.p).concat(G).map(p=>`<button class="${otraP===p?'on':''}" data-otra="${p}">${esc(Q.name(S,p))}</button>`).join('')}</div>${otraP?J?`<div class="dos2">${B('juega-'+otraP+'-f','Por diversión')}${B('juega-'+otraP,'Con premio','sec')}</div>`:B('juega-'+otraP+'-f','Jugar por diversión con '+esc(Q.name(S,otraP))):''}</details>${J&&v.hist.length?`<p class="cuenta">${v.hist.map(h=>`${esc(Q.name(S,h.p))}: ${h.fun?'por diversión':pesos(h.w)}`).join('<br>')}<br><b>Total en premios: ${pesos(v.hist.reduce((s,h)=>s+(h.fun?0:h.w),0))}</b></p>`:''}`;
  }
  if(e==='pres'){c=`<p class="dice">${N} ya sale en la tele. ${yo?'Tú vas a elegir desde aquí.':S.players?.[v.p]?.uid?'En su celular va a elegir y aquí confirmas.':'No tiene celular: elige tú por '+N+'.'}</p>`;a=P('empieza','Empezar: que elija su maletín','xl')}
  if(e==='mio'||e==='abre'&&v.faltan>0){
   if(v.sel){c=`<p class="dice">${quien} el <b>${v.sel}</b></p>`;a=P('ok',e==='mio'?`Confirmar: el ${v.sel} es suyo`:`Abrir el ${v.sel}`,'xl')+P('quita','Quitar el candado para que cambie','sec')}
   else c=aire||`<p class="dice">${e==='mio'?`Esperando a que ${N} elija su maletín`:v.faltan===1?'Falta abrir 1 en esta ronda':`Faltan ${v.faltan} por abrir en esta ronda`}</p><p class="tip">También puedes tocar tú el número que te diga.</p>`}
  if(e==='abre'&&v.faltan<1){c=aire||'<p class="dice">Terminó la ronda</p>';a=P('llama','Que llame el banco','xl')}
  if(e==='banco'){c='<p class="dice">Está sonando el teléfono</p>';a=P('contesta','Contestar','xl')}
  if(e==='habla'){c=`<p class="dice">Haz como que hablas con el banco</p><p class="ofe"><small>Solo tú lo ves: va a ofrecer</small><b>${pesos(Q.oferta(v))}</b></p>`;a=P('cuelga','Colgar','xl')}
  if(e==='cuelga'){c=`${es>0?'<p class="dice">El banco está colgando…</p>':'<p class="dice">Haz tu silencio. Cuando quieras, enséñala.</p>'}<p class="ofe"><small>Solo tú lo ves: va a ofrecer</small><b>${pesos(Q.oferta(v))}</b></p>`;a=P('ofrece','Enseñar la oferta','xl')}
  if(e==='oferta'){c=ofe+(v.sel?`<p class="dice">${v.mia?'Dijo':'Marcaste'}: <b>${v.sel===VOY?'VOY, acepta '+pesos(v.of):'NO VOY, sigue jugando'}</b></p>`:`<p class="dice">Esperando a que ${N} decida</p><p class="tip">También puedes marcarlo tú.</p>`);a=v.sel?P('ok',v.sel===VOY?`Confirmar: se lleva ${pesos(v.of)}`:'Confirmar: sigue el juego','xl')+P('quita','Quitar el candado para que cambie','sec'):`<div class="dos2">${B('elige-'+VOY,'Voy','voy')}${B('elige-'+NOVOY,'No voy','novoy')}</div>`}
  if(e==='cambio'){c=v.sel?`<p class="dice">${v.mia?'Dijo':'Marcaste'}: <b>${v.sel===QUEDA?`se queda con el ${v.m}`:`lo cambia por el ${ot}`}</b></p>`:`<p class="dice">Quedan 2. ¿Se queda con el ${v.m} o lo cambia por el ${ot}?</p>`;a=v.sel?P('ok','Confirmar y abrirlo','xl')+P('quita','Quitar el candado para que cambie','sec'):`<div class="dos2">${B('elige-'+QUEDA,`Se queda con el ${v.m}`)}${B('elige-'+CAMBIA,`Lo cambia por el ${ot}`,'sec')}</div>`}
  if(e==='trato'){c=`<p class="ofe"><small>${N} se lleva</small><b>${pesos(v.w)}</b></p>`;a=P('ver','Ver qué había en su maletín','xl')+sigue('sec')}
  if(e==='final'){c=es>0&&fin<0?aire:`<p class="ofe"><small>${N} se lleva</small><b>${pesos(v.w)}</b></p>${v.tr?`<p class="dice">Su maletín traía ${pesos(v.f)}</p>`:''}`;a=sigue('xl')}
  o+=`<div class="abajo">${e&&!['final','trato'].includes(e)?B('otro','Cambiar de jugador','lig'):''}${ex?`<button class="lig" data-adm="ver-b" ${env?'disabled':''}>Ir a la tómbola</button>`:''}${J?'<button class="lig" data-adm="ver-">Regresar a la feria</button>':''}</div>`;
 }else if(yo){
  const lis=v.sel?cand:'';
  if(e==='pres')c='<p class="dice">¡Te toca jugar! Aquí vas a elegir. Todo avanza cuando producción confirme.</p>';
  if(e==='mio')c=v.sel?`<p class="dice">Elegiste el <b>${v.sel}</b></p>${cand}`:'<p class="dice">Toca el maletín que quieres para ti</p>';
  if(e==='abre')c=v.sel?`<p class="dice">Quieres abrir el <b>${v.sel}</b></p>${cand}`:aire||(v.faltan>0?`<p class="dice">${v.faltan===1?'Abre 1 más':`Abre ${v.faltan}`}. Ojalá salgan los chiquitos.</p>`:'<p class="dice">Ya casi llama el banco</p>');
  if(e==='banco')c='<p class="dice">Te está llamando el banco</p>';if(e==='habla')c='<p class="dice">El banco está pensando su oferta…</p>';if(e==='cuelga')c='<p class="dice">El banco ya tiene su oferta</p>';
  if(e==='oferta')c=es>0?'<p class="dice">Mira la tele…</p>':ofe+`<div class="deci"><button class="voy ${v.sel===VOY?'on':''}" data-voy="${VOY}" ${v.sel?'disabled':''}>VOY<small>Acepto ${pesos(v.of)}</small></button><button class="novoy ${v.sel===NOVOY?'on':''}" data-voy="${NOVOY}" ${v.sel?'disabled':''}>NO VOY<small>${v.r<4?'Sigo jugando':'Me la juego'}</small></button></div>`+lis;
  if(e==='cambio')c=`<p class="dice">¿Te quedas con tu maletín o lo cambias?</p><div class="deci"><button class="${v.sel===QUEDA?'on':''}" data-voy="${QUEDA}" ${v.sel?'disabled':''}>Me quedo<small>con el ${v.m}</small></button><button class="${v.sel===CAMBIA?'on':''}" data-voy="${CAMBIA}" ${v.sel?'disabled':''}>Lo cambio<small>por el ${ot}</small></button></div>`+lis;
  if(e==='trato'||e==='final')c=e==='final'&&fin<0&&!v.tr?'<p class="dice">Mira la tele…</p>':`<p class="ofe"><small>${v.fun?'Habrías ganado':'Te llevas'}</small><b>${pesos(v.w)}</b></p>`;
  const u=v.g+x;if((mueve||e==='oferta'&&es<=0||e==='cambio')&&!v.sel&&vfue!==u){vfue=u;buzz([120,60,120])}
 }else{
  const m=pen.filter(w=>mis().includes(w.p));
  c=!e?L.length?`<div class="duelo">${L.map(w=>`<span class="${mis().includes(w.p)?'mio':''}"><i>${w.n}</i>${esc(Q.name(S,w.p))}</span>`).join('')}</div><p class="dice">${m.length?mis().length>1?'¡Le toca a '+lista(m.map(w=>esc(Q.name(S,w.p))))+'!':'¡Te toca jugar! Espera a que te llamen.':'Véanlo en la tele'}</p>`:'<p class="dice">Faltan los 2 jugadores. Salen de la tómbola.</p>'
   :e==='trato'||e==='final'&&fin>1?`<p class="ofe"><small>${N} se lleva</small><b>${pesos(v.w)}</b></p>`:e==='oferta'&&es<=0?ofe:'<p class="dice">Véanlo en la tele</p>';
 }
 /* El organizador, mientras otra persona dirige: mira, saca más jugadores y puede retomar el control */
 if(J&&!A){if(!pen.length&&(!e||e==='final'&&es<=0))a=B('otros',L.length?'Sacar otros 2 jugadores':'Sacar a los 2 jugadores','xl');o='<div class="abajo"><button class="lig" data-adm="ver-b">Ir a la tómbola</button><button class="lig" data-adm="ver-">Regresar a la feria</button></div>'}
 if(!cur&&!A&&!J)o='<div class="abajo"><button class="lig" data-go="nombres">Elegir mi nombre</button></div>';
 /* Lo normal es que conteste enseguida; si se tarda, se avisa debajo de los botones para que no brinquen */
 if(env&&A&&Date.now()-envio.t>900)a+='<p class="dice envia">Enviando…</p>';
 set($('fo-x'),c);set($('fo-a'),a);set($('fo-o'),o);setF($('fo-d'),J?quienDirige():'');cl($('fo-d'),D&&!A&&!yo?'arriba':'');
}
const cl=(e,c)=>{if(e.className!==c)e.className=c};
/* ---- Rifa ---- */
function pasos(sum){ /* de 100 en 100, luego de 20 en 20 y al final uno por uno */
 const a=[];let v=0,t=0;const add=(n,d,k)=>{a.push({t,d,a:v,b:v+n,k});v+=n;t+=d};
 while(sum-v>120)add(100,.42,0);while(sum-v>=30)add(20,.6,1);const r=sum-v;for(let i=0;i<r;i++)add(1,.2+.7*Math.pow((i+1)/r,4),2);return{a,t};
}
/* Cada persona lleva su propio color en la ruleta; lo de este celular siempre va en dorado */
const TONO=['#f7b8a8','#b9d0f5','#cfe3a0','#e3c6f2','#9fd9d6','#f6cfa6','#f3bfd6','#a9d8b4','#c9cede','#e2cba4','#c4bdf2','#e9e3d6'],lista=a=>a.length>1?a.slice(0,-1).join(', ')+(/^h?[ií](?![ae])/i.test(a.at(-1))?' e ':' y ')+a.at(-1):a.join('');
function colores(t){const m={},my=new Set(mis());let n=0;t.forEach((p,i)=>{if(!m[p]){if(my.has(p))m[p]='#ffc93c';else{let c=TONO[n%12];if(i&&m[t[i-1]]===c)c=TONO[++n%12];m[p]=c;n++}}});return m}
const CC=['#ffc93c','#ff8f5a','#8fd6b8','#9cc4ff','#ffa3c4'];
/* Cada celular voltea su número aunque esté en otra pantalla */
const env={};function revela(){
 const r=S.cfg?.raf,R=S.raffle?.[r];if(R?.stage!=='reveal')return;const sec=LS.get('sec-'+R.id,{});
 for(const p of mis()){const x=sec[R.commit?.[p]?.h],k=R.id+p;if(x&&!R.reveal?.[p]&&!env[k]){env[k]=1;db.update({['raffle/'+r+'/reveal/'+p]:x}).catch(()=>{setTimeout(()=>delete env[k],400)})}}
}
/* Mientras gira la luz no se ofrece ayuda, para que nadie se la pierda */
const duda=v=>{const b=app.querySelector('.rcab .ay');if(b)b.style.visibility=v?'':'hidden'};
function rifa(){
 const r=S.cfg.raf,R=S.raffle[r],P=Object.keys(S.players||{}).filter(p=>S.names[p]&&S.players[p].uid).sort();
 if(!$('ra'))app.innerHTML='<div class="rifa"><div class="rcab"><div id="ri"></div><h2 class="sombra" id="ra"></h2>'+ay('rifa','la rifa')+'</div><p id="rm"></p><p id="re" hidden><button class="sec" data-go="nombres">Elegir mi nombre</button></p><div id="rc"></div><p class="sombra" id="rh"></p><div class="plaza" id="rp"></div></div>';
 if($('ra')._id!==R.id){$('ra')._id=R.id;scrollTo(0,0)}if($('ra')._st!==R.id+R.stage){$('ra')._st=R.id+R.stage;if(sheet)hoja(null)}
 $('ra').textContent='Rifa: '+S.cfg.gift[r];set($('ri'),ob(premio(S.cfg.gift[r]).o));
 const tk=Q.tickets(S,r),co=colores(tk),de=p=>Q.mine(S,p,r).map(x=>x.num).sort((a,b)=>a-b),yo=mis().filter(p=>de(p).length),gira=R.stage==='spin';duda(!gira||!!app.querySelector('.gano')||rif?.st==='n');
 $('rm').className=yo.length?'mios':'sombra';$('rm').textContent=yo.length?(mis().length>1?yo.map(p=>Q.name(S,p)+': '+lista(de(p))).join(' · '):(de(cur).length>1?'Tus boletos: ':'Tu boleto: ')+lista(de(cur))):cur?'No compraste boletos, pero tu número también cuenta':'Estás viendo la rifa';$('rm').hidden=gira&&!!rif?.ru;
 $('rh').textContent=tk.length===1?'Quién trae el boleto':'Quién trae los '+tk.length+' boletos';$('rh').hidden=gira&&!!rif?.ru;const tj=p=>({tk:de(p).join(', '),co:co[p]});$('re').hidden=!!cur;
 if(R.stage!=='spin'){
  if(rif?.raf){cancelAnimationFrame(rif.raf);rif=null;document.querySelector('.conf')?.remove()}
  app.querySelectorAll('.gano').forEach(x=>x.remove());
  const f=mis().filter(p=>!R.commit?.[p]);
  set($('rc'),R.stage==='commit'?`<p class="suma" id="rt"></p>${f.length&&now()<R.endAt+900?`<div class="papel"><p><b>${mis().length>1?esc(Q.name(S,f[0]))+', escribe':'Escribe'} un número del 1 al 100</b></p><form class="num" data-p="${f[0]}"><input id="nu" type="number" inputmode="numeric" min="1" max="100" autocomplete="off" aria-label="Número del 1 al 100"><button>Listo</button></form><p class="nota" style="margin-top:8px">Se suman los de todos y la luz avanza esos pasos. Donde pare, gana.</p></div>`:now()>=R.endAt+900?'<p class="sombra"><b>Se acabó el tiempo. Esperando al organizador.</b></p>':cur?'<p class="sombra"><b>Tu número ya está sellado. Nadie lo ve hasta que se volteen todas.</b></p>':'<p class="sombra"><b>Todos están escribiendo su número.</b></p>'}`:'<p class="suma sombra" style="font-size:32px;line-height:1.8">Volteando pizarras…</p>');
  setL($('rp'),P.map(p=>[p,mono(p,{slate:R.commit?.[p]?'?':'',...tj(p)})]));segs();return}
 if(!rif||rif.id!==R.id){const o=Q.result(S,r);if(rif?.raf)cancelAnimationFrame(rif.raf);app.querySelectorAll('.gano').forEach(x=>x.remove());rif={id:R.id,r,o,P,co,tj,mio:o.t.map((p,i)=>mis().includes(p)?i:-1).filter(i=>i>=0),st:'',pa:pasos(o.sum)};$('rc')._h=$('rp')._h=null;const L=()=>{if(!rif||screen!=='rifa')return;girar();rif.raf=requestAnimationFrame(L)};L()}
}
const segs=()=>{const t=$('rt'),R=S.raffle?.[S.cfg?.raf];if(!t||!R)return;const q=R.endAt-now();t.textContent=Math.max(0,Math.ceil(q/1000));const i=$('nu');if(i&&q<=0&&+i.value>=1&&+i.value<=100&&!i.form._ya)i.form.requestSubmit();if(i&&q<-1000)rifa()};
function girar(){
 const{o,P,pa,r}=rif,R=S.raffle?.[r];if(!R)return;const t=Math.max(0,(now()-R.spinAt)/1000),per=.42,T1=o.l.length*per+1.4;
 if(!o.win){if(rif.st!=='n'){rif.st='n';duda(1);set($('rc'),'<p class="suma">Sin ganador</p><p class="sombra">Faltaron números o boletos. El organizador puede repetirla.</p>')}return}
 if(t<T1){const k=Math.min(o.l.length,Math.floor(t/per)),vis=new Map(o.l.slice(0,k).map(x=>[x.p,x.n]));
  if(rif.st!=='s'+k){rif.st='s'+k;set($('rc'),`<p class="sombra">Suma de todos</p><p class="suma sombra">${o.l.slice(0,k).reduce((a,x)=>a+x.n,0)}</p>`);setL($('rp'),P.map(p=>[p,mono(p,vis.has(p)?{slate:vis.get(p),lit:1,...rif.tj(p)}:{slate:o.l.some(x=>x.p===p)?'?':'',...rif.tj(p)})]))}return}
 const u=t-T1;
 if(!$('ru')){$('rc')._h=null;set($('rc'),`<p class="sombra">La luz avanza <b>${o.sum}</b> pasos</p><p class="suma sombra" id="rs">0</p><div class="rueda"><canvas id="ru"></canvas></div><p class="cerca" id="rl"></p><canvas class="tira" id="ti"></canvas>`);set($('rp'),'');rif.ru=1;$('rm').hidden=$('rh').hidden=true;for(const x of[$('ru'),$('ti')]){const b=x.getBoundingClientRect(),q=Math.min(3,devicePixelRatio||1);x.width=b.width*q;x.height=b.height*q}rif.last=-1}
 let v=o.sum,k=2;for(const s of pa.a)if(u<s.t+s.d){const e=clamp((u-s.t)/s.d,0,1);v=s.k===2?s.a+(e>.55?1:0):s.a+(s.b-s.a)*e;k=s.k;break}
 const fin=u>=pa.t,sh=k===0&&!fin?Math.floor(v/100)*100:k===1&&!fin?Math.floor(v):Math.round(v),col=fin?'#ffc93c':k===0?CC[Math.floor(v/100)%5]:k===1?CC[Math.floor(v/20)%5]:'#ff7a2f';
 if(!fin||rif.st!=='fin'){$('rs').textContent=sh;$('rs').style.color=col;rueda($('ru'),o,v,col,fin||k===2,Math.max(0,v-(rif.pv??v)));rif.pv=v;cerca(v,fin||k===2,fin);tira($('ti'),v,fin||k===2)}
 if(fin&&rif.st!=='fin'&&u>pa.t+.7){rif.st='fin';const g=o.t[o.win-1],vu=Math.floor((o.sum-1)/o.N);
  const h=document.createElement('div');h.className='papel gano';h.innerHTML=`<h2>¡Ganó ${esc(Q.name(S,g))}!</h2><div class="par">${mono(g)}${ob(premio(S.cfg.gift[r]).o)}</div><p>${esc(S.cfg.gift[r])}, boleto ${o.win}</p><details style="margin-top:8px"><summary>Ver la cuenta</summary><p class="nota">${o.l.map(x=>esc(Q.name(S,x.p))+' '+x.n).join(' + ')} = <b>${o.sum}</b>. Con ${o.N} boletos son ${vu} ${vu===1?'vuelta completa':'vueltas completas'} y ${o.sum-vu*o.N} pasos más: boleto ${o.win}.</p></details>${isAdm()&&(nx=>nx?`<button style="margin-top:12px" data-adm="rifa-${nx}">Lanzar la siguiente: ${esc(S.cfg.gift[nx])}</button>`:'')(RIFAS.find(x=>x>r&&!S.raffle?.[x]&&Q.sold(S,x)))||''}`;$('rp').before(h);if(sheet)hoja(null);duda(1);buzz(200);if(u<pa.t+8)confeti();const ver=()=>h.isConnected&&h.scrollIntoView({block:'end',behavior:'smooth'});setTimeout(ver,560)}
}
const LILA='px "Lilita One",sans-serif';
/* Acomoda cada nombre en su rebanada: el tamaño más grande que quepa, en uno o dos renglones */
function acomoda(c,o){
 const a=TAU/o.N,m={};for(const p of new Set(o.t)){const n=Q.name(S,p),w=n.split(' '),op=[[n]];if(w.length>1)op.push([w[0],w.slice(1).join(' ')]);let b={s:0};
  for(const l of op){c.font='100'+LILA;const u=Math.max(...l.map(x=>c.measureText(x).width))/100;let s=32;while(s>6&&!(168-u*s>=80&&(168-u*s)*Math.min(a,1.2)>=s*l.length*1.02))s-=.5;if(s>b.s*1.08)b={s,l}}m[p]=b}
 return m;
}
function rebanada(c,o,i,color,sel){
 const a=TAU/o.N,m=-Math.PI/2+i*a,p=o.t[i],mio=rif.mio.includes(i),{s,l}=rif.ac[p],R=sel||mio?195:187;
 c.beginPath();c.moveTo(0,0);if(o.N>1)c.arc(0,0,R,m-a/2,m+a/2);else c.arc(0,0,R,0,TAU);c.closePath();c.fillStyle=color;c.fill();c.strokeStyle=sel?'#3a0b14':'#86091f';c.lineWidth=sel?4:o.N>40?1:1.8;c.stroke();
 c.fillStyle='#3a0b14';c.textBaseline='middle';const iz=Math.cos(m)<-.01;
 c.save();c.rotate(m);c.translate(168,0);if(iz)c.rotate(Math.PI);c.textAlign=iz?'left':'right';c.font=s+LILA;l.forEach((x,k)=>c.fillText(x,0,(k-(l.length-1)/2)*s+s*.05));c.restore();
 c.save();c.rotate(m);c.translate(178,0);c.rotate(Math.sin(m)>.01?-Math.PI/2:Math.PI/2);c.textAlign='center';c.font='900 '+clamp(560/o.N,9,14)+'px Nunito,sans-serif';c.fillText(i+1,0,1);c.restore();
}
function rueda(cv,o,v,col,lento,sp){
 const c=cv.getContext('2d'),w=cv.width,N=o.N,k=w/400,on=v<1?0:Math.floor(((v-1)%N+N)%N+.001),cola=lento?1:Math.min(N,Math.max(3,Math.ceil(sp)+2)),luz=col==='#ffc93c'?lento?'#ff7a2f':'#ff5d5d':col;
 if(!rif.base){rif.ac=acomoda(c,o);const b=rif.base=document.createElement('canvas');b.width=b.height=w;const d=b.getContext('2d');d.translate(w/2,w/2);d.scale(k,k);d.fillStyle='#86091f';d.beginPath();d.arc(0,0,198,0,TAU);d.fill();const f=o.t.map((_,i)=>i);for(const i of[...f.filter(i=>!rif.mio.includes(i)),...rif.mio])rebanada(d,o,i,rif.co[o.t[i]])}
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,w);c.drawImage(rif.base,0,0);c.translate(w/2,w/2);c.scale(k,k);
 if(v>=1)for(let j=cola-1;j>=0;j--){const i=((on-j)%N+N)%N;c.globalAlpha=1-j/cola;rebanada(c,o,i,luz,!j&&lento);c.globalAlpha=1}
 c.fillStyle='#b5162f';c.beginPath();c.arc(0,0,74,0,TAU);c.fill();c.strokeStyle='#ffc93c';c.lineWidth=5;c.stroke();
 if(!lento||v<1){star(c,0,0,42,col);return}
 const n=Q.name(S,o.t[on]),l=n.length>9&&n.includes(' ')?[n.slice(0,n.indexOf(' ')),n.slice(n.indexOf(' ')+1)]:[n];c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.font='100'+LILA;const s=Math.min(l.length>1?25:34,126/(Math.max(...l.map(x=>c.measureText(x).width))/100));c.font=s+LILA;l.forEach((x,q)=>c.fillText(x,0,-10+(q-(l.length-1)/2)*s*1.02));c.fillStyle='#ffc93c';c.font='900 17px Nunito,sans-serif';c.fillText('boleto '+(on+1),0,l.length>1?32:24);
}
/* Renglón que dice cuáles son los tuyos y qué tan cerca va la luz */
function cerca(v,lento,fin){
 const e=$('rl'),{o,mio}=rif,N=o.N;if(!e)return;const varios=mis().length>1;let t='',x=0;
 if(!lento||v<1)t=mio.length?(mio.length>1?'Los tuyos van en dorado: ':'El tuyo va en dorado: ')+lista(mio.map(i=>i+1)):cur?'No traes boletos en esta rifa':'¿Dónde parará la luz?';
 else{const on=((v-1)%N+N)%N;if(!mio.length)t=fin?'¡Aquí paró!':'¿Dónde parará la luz?';else{const[d,i]=mio.map(i=>[(i-on+N)%N,i]).sort((a,b)=>a[0]-b[0])[0],q=varios?'El boleto de '+Q.name(S,o.t[i]):'Tu boleto';x=d<=3;t=fin?d?'¡Aquí paró!':'¡Paró en '+(varios?'el boleto de '+Q.name(S,o.t[i]):'tu boleto')+'!':d?`${x?'¡':''}${q} está a ${d} ${d===1?'paso':'pasos'}${x?'!':''}`:`¡La luz está en ${varios?'el boleto de '+Q.name(S,o.t[i]):'tu boleto'}!`;if(!d&&!fin&&rif.last!==v)buzz(45)}rif.last=v}
 if(e.textContent!==t)e.textContent=t;e.classList.toggle('ya',!!x);
}
/* Los boletos pasan en grande cuando la luz ya va paso a paso */
function tira(cv,v,lento){
 const c=cv.getContext('2d'),k=cv.width/360,H=cv.height/k,N=rif.o.N,A=112;c.setTransform(k,0,0,k,0,0);c.clearRect(0,0,360,H);const ver=lento&&v>=1;
 rif.sp=ver?rif.sp==null?v:rif.sp+(v-rif.sp)*.2:null;const s=ver?rif.sp:0,m=Math.round(s);
 for(const j of[-2,2,-1,1,0]){const n=m+j,x=180+(n-s)*A,z=clamp(1-Math.abs(n-s)*.16,.7,1),i=((n-1)%N+N)%N,p=rif.o.t[i];if(ver&&n<1)continue;
  c.save();c.translate(x,H/2);c.scale(z,z);c.globalAlpha=ver?clamp(1.1-Math.abs(n-s)*.16,.75,1):.85;c.beginPath();c.roundRect(-A/2+2,-31,A-4,62,12);c.fillStyle=ver?rif.co[p]:'#fffaf3';c.fill();if(ver&&n===v){c.strokeStyle='#ff7a2f';c.lineWidth=5;c.stroke()}
  c.fillStyle='#3a0b14';c.textAlign='center';c.textBaseline='middle';if(ver){const t=Q.name(S,p);c.font='100'+LILA;c.font=Math.min(26,96/(c.measureText(t).width/100))+LILA;c.fillText(t,0,-7);c.font='900 14px Nunito,sans-serif';c.fillText('boleto '+(i+1),0,17)}else{c.font='32'+LILA;c.fillText('?',0,2)}c.restore()}
}
function confeti(){
 const cv=document.createElement('canvas');cv.className='conf';cv.width=innerWidth;cv.height=innerHeight;document.body.append(cv);const c=cv.getContext('2d'),p=Array.from({length:130},()=>({x:Math.random()*cv.width,y:-Math.random()*cv.height*.6,v:140+Math.random()*200,s:6+Math.random()*8,c:CC[Math.floor(Math.random()*5)],a:Math.random()*6}));let l=performance.now(),t=0;
 const f=n=>{const d=Math.min(.05,(n-l)/1000);l=n;t+=d;c.clearRect(0,0,cv.width,cv.height);for(const q of p){q.y+=q.v*d;q.a+=d*5;c.save();c.translate(q.x+Math.sin(q.a)*12,q.y);c.rotate(q.a);c.fillStyle=q.c;c.fillRect(-q.s/2,-q.s/4,q.s,q.s/2);c.restore()}t<5&&cv.isConnected?requestAnimationFrame(f):cv.remove()};requestAnimationFrame(f);
}
/* ---- Panel del organizador ---- */
let ptab='juego',editar=false,ultS=-1;
function panel(){
 if(!isAdm()){set(app,`<div class="centro"><h1 class="sombra">Panel</h1><p class="placa">Entra con tu cuenta de Google.</p><button class="xl" data-login="1">Entrar con Google</button><button class="sec" data-go="#">Volver al juego</button></div>`);return}
 if(!$('panel')){app._h=null;app.innerHTML='<div id="panel"><div class="fila" style="justify-content:space-between;margin-bottom:12px"><h1 class="sombra" style="font-size:34px">Panel</h1><div class="fila"><button class="sec" data-go="#">Ir al juego</button>'+ay('panel','el panel')+'</div></div><div class="tabs" role="tablist" id="pt"></div>'+['juego','entregas','tienda','gente','musica','mas'].map(k=>`<section data-sec="${k}" class="papel">${{juego:'<div id="p1"></div><div id="p1p"></div><div id="p1d"></div><div id="p1b"></div>',entregas:'<div id="p2"></div>',tienda:'<div id="p3"></div>',gente:'<div id="p4"></div><div id="p4n"></div>',musica:'<div id="p6"></div>',mas:'<div id="p5"></div>'}[k]}</section>`).join('')+'</div>'}
 const C=S.cfg||CFG0(),f=C.phase,N=S.names||{},P=S.players||{},n=Object.keys(N).length,act=Object.keys(P).filter(p=>N[p]&&P[p].uid),en=act.length,tn=now(),min=Math.max(0,Math.ceil((Q.end(S)-tn)/6e4)),B=(k,t,c='')=>`<button class="${c}" data-adm="${k}">${confirmar===k?'¿Seguro? Toca otra vez':t}</button>`;
 const all=[];for(const p in S.buys||{})for(const i of['sobre','dulce'])for(const[k,b]of Object.entries(S.buys[p][i]||{}))all.push({p,i,k,t:b.t,id:p+'_'+i+'_'+k});
 const dul=all.filter(x=>x.i==='dulce'&&!S.done?.[x.id]).sort((a,b)=>a.t-b.t),sob={};all.filter(x=>x.i==='sobre').forEach(x=>(sob[x.p]=sob[x.p]||[]).push(x));
 set($('pt'),[['juego','Juego'],['entregas','Entregas'],['tienda','Tienda'],['gente','Gente'],['musica','Música'],['mas','Más']].map(([k,t])=>`<button role="tab" data-pt="${k}" aria-selected="${ptab===k}">${t}${k==='entregas'&&dul.length?`<i>${dul.length}</i>`:''}</button>`).join(''));
 app.querySelectorAll('[data-sec]').forEach(x=>x.hidden=x.dataset.sec!==ptab);
 /* Juego: solo lo que toca en este momento */
 const pasosH=`<div class="pasos">${[['lobby','Espera'],['play','Jugando'],['final','Final']].map(([k,t])=>`<span class="${f===k?'on':''}">${t}</span>`).join('')}</div>`;
 let h='',d='',b='';
 if(f==='lobby'){h=pasosH+`<h2>${en} de ${n} ya entraron</h2><p class="nota">${en&&C.auto!==false?`Si abres ahora, serán ${escenario(C.items,en).sobre.l>1?'2 sobres':'1 sobre'} por persona.`:'Espera a que estén todos en la plaza.'}</p>`;d=`<div class="paso"><label>Duración en minutos<input id="dur" type="number" inputmode="numeric" min="5" max="240" value="${C.min}"></label></div>`;b=n?`<div class="paso">${B('abrir','Abrir el juego','xl')}</div>`:'<p class="nota">Primero guarda la lista en «Gente».</p>'}
 if(f==='play'){const pl=act.reduce((a,p)=>a+Q.total(S,p),0),el=(tn-C.startAt)/6e4,du=C.items.dulce,qs=C.items.sobre.s-Q.sold(S,'sobre'),deb=min<11?act.filter(p=>Q.money(S,p,tn).have>=10):[];
  h=pasosH+`<div class="est"><div><b>${min}</b>minutos</div><div><b>${pl}</b>de ${en*12} partidas</div><div><b>${qs}</b>sobres libres</div></div>${el>10&&du.p>10&&Q.sold(S,'dulce')<en*.2?`<div class="alerta">Casi nadie ha canjeado dulces. ${B('oferta','Bajarlos a '+(du.p-10))}</div>`:''}${deb.length?`<div class="alerta">Aún tienen moneditas: ${deb.map(p=>esc(Q.name(S,p))).join(', ')}.</div>`:''}<div class="fila" style="margin-top:12px">${B('mas10','+10 min','sec')}${B('menos5','−5 min','sec')}</div>`;b=`<div class="paso" style="margin-top:16px">${B('cerrar','Cerrar tienda e ir al final','red')}</div>`}
 if(f==='final'){const nd=Object.values(sob).flat().filter(x=>!S.done?.[x.id]).length;const TA=Q.tom(S,'a'),TB=Q.tom(S,'b'),nn=TA.todos.length;
  const ve=S.cfg.ver||'',sw=[['',TB.todas.length?'Despedida':'Rifas'],['a','Regalos'],['b','Jugadores'],['v','Vas o no vas']];
  h=pasosH+`<h3>Qué se ve en la tele</h3><div class="cua">${sw.map(([k,n])=>`<button class="${ve===k?'on':'sec'}" data-adm="ver-${k}">${n}</button>`).join('')}</div><h2 style="margin-top:20px">1. Rifas</h2><p class="nota">${nd?`Primero reparte los sobres: faltan ${nd} en «Entregas».`:'Lánzalas en orden. Te lleva a verla.'}</p>${RIFAS.map(r=>{const R=S.raffle?.[r],v=Q.sold(S,r),o=R?.stage==='spin'?Q.result(S,r):null;return`<div class="jug"><span><b>${esc(C.gift[r])}</b><br><small class="nota">${o?.win?'Ganó '+esc(Q.name(S,o.t[o.win-1])):v===1?'1 boleto':v+' boletos'}</small></span>${v?B('rifa-'+r,R?(R.stage==='spin'?'Repetir':'Ver'):'Lanzar',R?'sec':''):'<span class="nota">Sin boletos</span>'}</div>`}).join('')}<h2 style="margin-top:20px">2. Tómbola de regalos</h2><p class="nota">${TA.q.length?`Van ${TA.q.length} de ${nn}.`:`Entran ${nn} números. El que salga escoge su regalo.`} Si alguien ya se fue o no tiene número, arréglalo en «Gente».</p><div class="paso">${B('ver-a',TA.q.length?'Volver a la tómbola':'Abrir la tómbola')}${TA.q.length?B('otra-a','Empezarla de nuevo','sec'):''}</div><h2 style="margin-top:20px">3. Vas o no vas</h2><p class="nota">${TB.q.length?'Salieron: '+TB.q.map(x=>x.n+' '+esc(Q.name(S,x.p))).join(', ')+'.':'Otra tómbola con todos los números. Salen 2 jugadores.'}</p><div class="paso">${B('ver-b',TB.q.length?'Volver a la tómbola':'Abrir la tómbola',TB.q.length?'sec':'')}${TB.q.length?B('ver-v','Ir al juego'):''}${TB.todas.length?B('v-otros','Sacar otros 2 jugadores','sec')+B('otra-b','Que vuelvan a entrar todos','sec'):''}</div>`;b=`<div class="paso" style="margin-top:14px">${B('reabrir','Reabrir la tienda','sec')}</div>`}
 set($('p1'),h);setF($('p1p'),f==='final'?'<div style="margin-top:16px">'+quienDirige()+'</div>':'');setF($('p1d'),d);set($('p1b'),b);
 set($('p2'),`<h2>Dulces por entregar</h2>${dul.map(x=>`<div class="jug"><b>${esc(Q.name(S,x.p))}</b><button data-done="${x.id}">${confirmar===x.id?'¿Seguro?':'Entregado'}</button></div>`).join('')||'<p class="nota">Nada pendiente.</p>'}<h2 style="margin-top:20px">Sobres para el final</h2>${Object.keys(sob).sort((a,b)=>Q.name(S,a).localeCompare(Q.name(S,b))).map(p=>{const l=sob[p],ok=l.every(x=>S.done?.[x.id]);return`<div class="jug"><b>${esc(Q.name(S,p))} × ${l.length}</b>${f==='final'?`<button data-done="${l.map(x=>x.id).join()}" ${ok?'disabled':''}>${ok?'Listo':confirmar===l.map(x=>x.id).join()?'¿Seguro?':'Entregar'}</button>`:''}</div>`}).join('')||'<p class="nota">Nadie ha canjeado sobres.</p>'}`);
 const I=C.items;setF($('p3'),`<h2>Premios de las rifas</h2><div class="paso">${RIFAS.map((r,i)=>`<label>${['Chico','Mediano','Grande'][i]}<input id="g-${r}" value="${esc(C.gift[r])}" maxlength="40"></label>`).join('')}</div><h2 style="margin-top:20px">Precios y piezas</h2><p class="nota">${C.auto!==false?'El límite de sobres se decide solo al abrir: 2 si alcanzan, 1 si no.':'El límite de sobres se queda como lo guardaste.'}</p><div class="tabla"><span></span><span>Precio</span><span>Límite</span><span>Piezas</span>${IDS.map(i=>`<b>${NOMBRE[i]}</b>${['p','l','s'].map(k=>`<input id="c-${i}-${k}" inputmode="numeric" type="number" min="0" value="${I[i][k]}" aria-label="${NOMBRE[i]} ${k==='p'?'precio':k==='l'?'límite':'piezas'}">`).join('')}`).join('')}</div><div class="paso">${B('tienda','Guardar')}${C.auto===false?B('escena','Volver al ajuste automático','sec'):''}</div>`);
 const uid={};act.forEach(p=>(uid[P[p].uid]=uid[P[p].uid]||[]).push(p));
 set($('p4'),`<h2>${en} de ${n} adentro</h2>${f==='play'||f==='final'?`<div class="paso" style="margin-bottom:8px">${B('join',C.join?'Cerrar la entrada':'Dejar entrar a más gente','sec')}</div>`:''}${Object.keys(N).sort((a,b)=>N[a].localeCompare(N[b],'es')).map(p=>{const j=(uid[P[p]?.uid]||[]).filter(x=>x!==p&&P[p].uid!=='bot');const nu=f==='final'&&Q.num(S,p),fu=S.tom?.x?.[p];return`<div class="jug"><span><b>${nu?`<i class="nu">${nu}</i>`:''}${esc(N[p])}</b><br><small class="nota">${fu?'Fuera de las tómbolas':P[p]?.uid?(f==='lobby'?'En la plaza':Q.total(S,p)+' de 12, '+Q.money(S,p,tn).have+' moneditas')+(j.length?' · mismo celular que '+j.map(x=>esc(N[x])).join(', '):''):P[p]?'Liberado':'Sin entrar'}</small></span><span class="dos">${f==='final'?nu?B('fuera-'+p,fu?'Regresar':'Ya se fue','sec'):B('num-'+p,'Dar número'):''}${P[p]?.uid?B('libre-'+p,'Liberar','sec'):''}</span></div>`}).join('')}`);
 setF($('p4n'),`<div class="paso" style="margin-top:16px">${editar?`<label>Un nombre por renglón<textarea id="nom" rows="8">${esc(Object.keys(N).sort().map(p=>N[p]).join('\n'))}</textarea></label><p class="alerta" id="qn" hidden></p>${B('nombres','Guardar nombres')}<button class="sec" data-ed="0">Cancelar</button>`:'<button class="sec" data-ed="1">Editar la lista de nombres</button>'}</div>`);
 {const q=Q.son(S,tn),c=CANCIONES[q.i],mf=C.mf||'',foroOn=f==='final'&&C.ver==='v'&&mf!=='v';ultS=q.i;set($('p6'),`<h2>Villancicos</h2><div class="sonando"><small>${!q.on?'En pausa':foroOn?'Callados mientras dura el «Vas o no vas»':'Está sonando'}</small><b>${c[1]}</b><span>${c[2]||'&nbsp;'}</span></div><div class="gb2">${B('son-pausa',q.on?'Pausar':'Seguir')}${B('son-sig','Siguiente','sec')}</div><div class="vol"><button class="sec" data-adm="son-menos" aria-label="Bajar el volumen" ${q.v<=10?'disabled':''}>−</button><span>Volumen <b>${q.v/10}</b> de 10</span><button class="sec" data-adm="son-mas" aria-label="Subir el volumen" ${q.v>=100?'disabled':''}>+</button></div><h3 style="margin-top:18px">Durante el «Vas o no vas»</h3><div class="cua tres">${[['','Suspenso'],['v','Villancicos'],['n','Ninguna']].map(([k,n])=>`<button class="${mf===k?'on':'sec'}" data-adm="mf-${k}">${n}</button>`).join('')}</div><h3 style="margin-top:18px">Toca una para ponerla</h3><div class="canc">${CANCIONES.map((x,i)=>`<button class="${i===q.i?'on':'sec'}" data-adm="son-${x[0]}">${x[1]}${x[2]?`<small>${x[2]}</small>`:''}</button>`).join('')}</div><p class="nota" style="margin-top:14px">Suena en la pantalla de la tele, con el sonido encendido. Son tocadas, sin cantante. ¿Quieres canciones con voz? Pon Spotify en la bocina y aquí toca «Pausar».</p>`)}
 set($('p5'),`<h2>Pantalla para la tele</h2><p class="nota">Opcional. Ábrela en una computadora conectada a la tele: enseña el QR, el reloj, la ladder, las rifas y las tómbolas en grande. Nadie juega ahí. Para poner el QR de tu Wi-Fi, mueve el mouse en esa pantalla y toca «Wi-Fi».</p><div class="paso"><button class="sec" data-tele="1">Abrir la pantalla</button>${B('tele','Actualizar la pantalla de la tele','sec')}</div><h2 style="margin-top:22px">Respaldo</h2><p class="nota">Copia los saldos por si falla el internet.</p><div class="paso"><button class="sec" data-copia="1">Copiar respaldo</button></div><h2 style="margin-top:20px">Después del ensayo</h2><p class="nota">Deja todo en cero. Se conservan los nombres, premios y precios.</p><div class="paso">${B('reset','Reiniciar partidas y canjes','red')}</div>${db.demo?`<h2 style="margin-top:20px">Modo de prueba</h2><p class="nota">Los demás son simulados.</p><div class="paso">${B('verrifa','Ver una rifa ahora')}${B('vertom','Ver la tómbola ahora')}${B('bots','Que los simulados terminen ya','sec')}</div>`:''}`);
}
const num=i=>Math.max(0,Math.floor(+$(i).value||0));
let conT=0,okN='';
async function adm(k){
 const C=S.cfg||CFG0();if(/^(abrir|cerrar|reset|libre-|reabrir|regresa-|otra-)/.test(k)||medio(k)||k.startsWith('rifa-')&&S.raffle?.[k.slice(5)]?.stage==='spin'){if(confirmar!==k){confirmar=k;conT=Date.now();return render()}if(k==='reset'&&Date.now()-conT<1200)return}confirmar='';
 /* Sin ser el organizador solo se puede dirigir, y eso va por el relevo */
 if(!isAdm())return ordena(k);
 if(k.startsWith('pres-')){const p=k.slice(5);return doit({'cfg/pres':p||null,'cfg/presx':null},p?'Ahora dirige '+Q.name(S,p):'Otra vez diriges tú')}
 if(k==='presx')return doit({'cfg/presx':C.presx?null:true},C.presx?'Ya no puede sacar más jugadores':'Ya puede sacar más jugadores');
 if(k==='abrir'){if(!Object.keys(S.players||{}).some(p=>S.names[p]&&S.players[p].uid))return aviso('Todavía no entra nadie',1);const en=Object.keys(S.players||{}).filter(p=>S.names[p]&&S.players[p].uid).length,u={'cfg/phase':'play','cfg/startAt':TS,'cfg/min':clamp(num('dur')||60,5,240),'cfg/join':!!db.demo};if(C.auto!==false&&en)u['cfg/items']=escenario(C.items,en,Object.keys(S.names).length);return doit(u,'¡Que empiece!')}
 if(k==='mas10')return doit({'cfg/min':Math.max(C.min,Math.ceil((now()-C.startAt)/6e4))+10},'10 minutos más');
 if(k==='menos5')return doit({'cfg/min':Math.max(1,C.min-5)},'5 minutos menos');
 if(k==='join'){const u={'cfg/join':!C.join},t=Object.keys(S.names).length;if(!C.join&&C.auto!==false&&phase()==='play')u['cfg/items']=escenario(C.items,t);return doit(u,C.join?'Entrada cerrada':'Ya pueden entrar')}
 if(k==='oferta')return doit({'cfg/items/dulce/p':C.items.dulce.p-10},'Oferta lanzada');
 if(k==='cerrar'){if(await doit({'cfg/phase':'final','cfg/raf':null,'cfg/ver':null}))await reparte();return}
 if(k==='reabrir')return doit({'cfg/phase':'play','cfg/raf':null,'cfg/ver':null,...(S.tom?.a||S.tom?.b?{}:{num:null})});
 if(k.startsWith('ver-')){const v=k.slice(4),x=S.raffle?.[C.raf];if(x&&x.stage!=='spin')return aviso('Espera a que termine la rifa en curso',1);const u=Q.numeros(S);if(v&&!Object.keys(S.num||{}).length&&!Object.keys(u).length)return aviso('Todavía nadie tiene número. Dalos en «Gente».',1);if(!await doit({'cfg/ver':v||null,'cfg/raf':null,...u,...(v==='v'?W.vas(S,'entra'):{})}))return;view='puertas';location.hash='';return}
 if(k.startsWith('saca-')){const v=k.slice(5),o=Q.tom(S,v);if(sacando||C.ver!==v||o.u&&now()-o.u.t<5000)return;if(!o.faltan.length)return aviso('Ya salieron todos',1);sacando=true;await doit(W.saca(S,v));sacando=false;return tirada()}
 if(k.startsWith('regresa-')){const v=k.slice(8),o=Q.tom(S,v);return o.u&&doit({['tom/'+v+'/'+o.u.k]:null},'Número de vuelta en la tómbola')}
 if(k.startsWith('otra-'))return doit({['tom/'+k.slice(5)]:null,...(k==='otra-b'?{'vas/dt':TS}:{})},'Tómbola en cero');
 if(k.startsWith('fuera-')){const p=k.slice(6);return doit({['tom/x/'+p]:S.tom?.x?.[p]?null:true})}
 if(k.startsWith('num-'))return doit({['num/'+k.slice(4)]:Math.max(0,...Object.values(S.num||{}))+1},'Número listo');
 if(k.startsWith('son-')){const q=Q.son(S,now()),z=Math.round(now()),t0=z-q.t*1000,base={k:CANCIONES[q.i][0],t:t0,on:q.on,v:q.v,p:z},a=k.slice(4);let s;
  if(a==='pausa')s={...base,on:!q.on};else if(a==='mas'||a==='menos')s={...base,v:clamp(q.v+(a==='mas'?10:-10),10,100)};else s={...base,on:true,t:z,k:a==='sig'?CANCIONES[(q.i+1)%CANCIONES.length][0]:a};return doit({'cfg/son':s})}
 if(k.startsWith('v-')){const[,a,z,f]=k.split('-'),v=Q.vas(S);if(vb||['ok','quita','empieza','llama','contesta','cuelga','ofrece','ver'].includes(a)&&+z!==(v.x||0))return;const u=W.vas(S,a,a==='juega'?{p:z,fun:f==='f'}:a==='elige'?{c:+z}:{});if(!u)return;vb=true;otraP='';const bien=await doit(u);vb=false;buzz(30);if(bien&&a==='otros'){view='puertas';location.hash=''}return render()}
 if(k.startsWith('mf-'))return doit({'cfg/mf':k.slice(3)||null});
 if(k==='tele')return doit({'cfg/tele':TS},'La tele se está actualizando');
 if(k==='quitar')return doit({'cfg/raf':null});
 if(k.startsWith('rifa-')){const r=k.slice(5),ver=()=>{view='puertas';location.hash=''},x=S.raffle?.[C.raf];if(x&&x.stage!=='spin'&&C.raf!==r)return aviso('Espera a que termine la rifa en curso',1);if(S.raffle?.[r]&&S.raffle[r].stage!=='spin'){await doit({'cfg/raf':r,'cfg/ver':null});return ver()}await doit({['raffle/'+r]:{id:Math.random().toString(36).slice(2,10),stage:'commit',endAt:Math.round(now()+30000)},'cfg/raf':r,'cfg/ver':null});return ver()}
 if(k.startsWith('libre-'))return doit({['players/'+k.slice(6)]:{open:true,look:look(k.slice(6))}},'Nombre liberado');
 if(k==='tienda'){document.activeElement?.blur();const it={},g={};let aj=0;for(const i of IDS){const q=['p','l','s'].map(z=>$(`c-${i}-${z}`).value.trim()===''?C.items[i][z]:num(`c-${i}-${z}`));it[i]={p:clamp(Math.round(q[0]/10)*10,10,120),l:Math.min(5,q[1]),s:clamp(q[2],Q.sold(S,i),500)};if(it[i].p!==q[0]||it[i].l!==q[1]||it[i].s!==q[2])aj=1;$('p3')._h=null}for(const r of RIFAS)g[r]=$('g-'+r).value.trim()||CFG0().gift[r];return doit({'cfg/items':it,'cfg/gift':g,'cfg/auto':C.auto!==false&&it.sobre.l===C.items.sobre.l},aj?'Guardado con ajustes: precios de 10 en 10, desde 10':'Tiendita guardada')}
 if(k==='escena')return doit({'cfg/items':escenario(C.items,Object.keys(S.names||{}).length||20),'cfg/auto':true},'Límites ajustados');
 if(k==='nombres'){const l=[...new Set($('nom').value.split(/[\n,]/).map(x=>x.trim().slice(0,24)).filter(Boolean))],old=S.names||{},ids=Object.keys(old).sort(),u={},cam=[],fuera=[];if(!l.length)return aviso('Escribe por lo menos un nombre',1);
  /* Un renglón corregido en su lugar conserva a la misma persona, con sus moneditas y boletos */
  let k=Math.max(0,...['names','players','plays','wallet','buys'].flatMap(x=>Object.keys(S[x]||{})).map(p=>+p.slice(1)||0)),ant=-1,nv=[];const pos=Object.fromEntries(ids.map((p,i)=>[old[p],i])),sin=new Set(ids.filter(p=>!l.includes(old[p])));
  const cierra=fin=>{const v=ids.filter((p,i)=>i>ant&&i<fin&&sin.has(p));nv.forEach((n,x)=>{if(v[x]){sin.delete(v[x]);u['names/'+v[x]]=n;cam.push(old[v[x]]+' → '+n)}else u['names/p'+pad(++k)]=n});nv=[]};
  for(const n of l){if(n in pos){cierra(pos[n]);ant=pos[n]}else nv.push(n)}cierra(ids.length);fuera.push(...sin);
  const con=fuera.filter(p=>S.plays?.[p]||S.buys?.[p]);if(con.length)return aviso(con.map(p=>old[p]).join(', ')+' ya tiene partidas o canjes. No se puede quitar.',1);
  for(const p of fuera){u['names/'+p]=null;u['players/'+p]=null;if(S.num?.[p])u['num/'+p]=null}
  if(!Object.keys(u).length)return aviso('La lista ya estaba igual');
  if((cam.length||fuera.length)&&okN!==l.join()){okN=l.join();$('qn').hidden=false;$('qn').textContent=[cam.length&&'Cambia: '+cam.join(', ')+'.',fuera.length&&'Se quita: '+fuera.map(p=>old[p]).join(', ')+'.','Toca otra vez «Guardar nombres» para confirmar.'].filter(Boolean).join(' ');return}okN='';
  if(!S.cfg)u.cfg={...CFG0(),items:escenario(CFG0().items,l.length)};else if(phase()==='lobby'&&C.auto!==false)u['cfg/items']=escenario(C.items,l.length);editar=false;return doit(u,l.length+' nombres guardados')}
 if(k==='reset')return doit({plays:null,wallet:null,buys:null,sold:null,raffle:null,done:null,num:null,tom:null,vas:null,'cfg/pres':null,'cfg/presx':null,players:null,'cfg/phase':'lobby','cfg/raf':null,'cfg/ver':null,'cfg/startAt':null,'cfg/join':true},'Todo en cero');
 if(k==='bots')return botsYa();
 if(k==='verrifa')return verRifa();
 if(k==='vertom')return verTom();
}
/* Al cerrar, el lugar en la ladder se vuelve el número de toda la noche */
let repT=0;async function reparte(){const u=Q.numeros(S);repT=Date.now();if(Object.keys(u).length)try{await db.update(u)}catch(e){console.warn(e)}}
function respaldo(){return['Feria navideña · '+new Date().toLocaleString('es-MX')].concat(Object.keys(S.names||{}).sort().map(p=>{const m=Q.money(S,p,now());return`${Q.name(S,p)}: ${Q.num(S,p)?'número '+Q.num(S,p)+'; ':''}${m.have} moneditas; sobres ${Q.mine(S,p,'sobre').length}; dulces ${Q.mine(S,p,'dulce').length}; `+RIFAS.map((r,i)=>['chica','mediana','grande'][i]+' ['+Q.mine(S,p,r).map(x=>x.num).join(',')+']').join(' ')})).join('\n')}
/* Aviso de canjes para el organizador, en cualquier pantalla */
function avisosAdm(){
 const ids=new Set();for(const p in S.buys||{})for(const i in S.buys[p])for(const k in S.buys[p][i])ids.add(p+'/'+i+'/'+k);
 if(seen&&isAdm()&&screen!=='juego')for(const x of ids)if(!seen.has(x)){const[p,i]=x.split('/');if((i==='sobre'||i==='dulce')&&!mis().includes(p)){aviso(Q.name(S,p)+' canjeó: '+NOMBRE[i]);buzz(80)}}
 seen=ids;
}
/* El celular del organizador avanza las etapas de la rifa */
let mov=0;function etapas(){
 if(isAdm()&&phase()==='final'&&S.names&&Date.now()-repT>2500&&Object.keys(Q.numeros(S)).length)reparte();
 if(!isAdm()||!S.cfg?.raf)return;const r=S.cfg.raf,R=S.raffle?.[r];if(!R||Date.now()-mov<900)return;const P=Object.keys(S.players||{}).filter(p=>S.names?.[p]&&S.players[p].uid),L=P.filter(p=>R.commit?.[p]),c=L.length,v=L.filter(p=>R.reveal?.[p]).length;
 if(R.stage==='commit'&&(now()>R.endAt+700||P.length&&c>=P.length)){mov=Date.now();db.update({['raffle/'+r+'/stage']:'reveal',['raffle/'+r+'/rAt']:TS}).catch(()=>{})}
 else if(R.stage==='reveal'&&(v>=c||now()>(R.rAt||0)+6000)&&now()>(R.rAt||0)+1200){mov=Date.now();db.update({['raffle/'+r+'/stage']:'spin',['raffle/'+r+'/N']:Q.tickets(S,r).length,['raffle/'+r+'/spinAt']:TS}).catch(()=>{})}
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

async function juntaTodo(){
 const u={'cfg/phase':'play','cfg/startAt':TS,'cfg/raf':null,raffle:null},f=Object.keys(S.names).sort();let y=mis().length>0;
 for(const p of f)if(!S.players?.[p]?.uid){u['players/'+p]={uid:y?'bot':db.uid(),look:lookDe(p),t:TS};if(!y){y=true;LS.set('cur',p)}}
 await db.update(u);const m=mis()[0];while(Q.total(S,m)<12)await bplay(m);for(let i=0;i<14;i++)await bbuy(m);await botsYa();
}
async function verRifa(){await juntaTodo();await db.update({'cfg/phase':'final','cfg/ver':null,num:null,tom:null});await reparte();await adm('rifa-b3')}
async function verTom(){await juntaTodo();await db.update({'cfg/phase':'final','cfg/ver':null,num:null,tom:null});await reparte();await adm('ver-a')}

/* ---- Eventos ---- */
document.addEventListener('click',async e=>{
 const b=e.target.closest('button,[data-ay]');if(!b){if(e.target===$('hoja'))hoja(null);return}const d=b.dataset;
 if(d.ay){if(!game)hoja('ay:'+d.ay);return}
 if(d.guia){hoja(null);if(game)return;view=view==='juego'?'puertas':view;guiaOn=true;return render()}
 if(b.id==='hy')return hoja('perfiles');
 if(d.go!==undefined){if(d.go[0]==='#'){if(game){game.stop();game=null;view='puertas'}location.hash=d.go==='#'?'':d.go;if(d.go==='#')history.replaceState(null,'',location.pathname+location.search);return render()}if(game){game.stop();game=null}view=d.go;confirmar='';screen=screen==='juego'?'x':screen;return render()}
 if(d.name){if(confirmar!==d.name){confirmar=d.name;return sheet?hoja(sheet):render()}
  confirmar='';if(await doit({['players/'+d.name]:{uid:db.uid(),look:S.players?.[d.name]?.look||lookDe(d.name),t:TS}})){cur=d.name;LS.set('cur',cur);hoja(null);render()}return}
 if(d.otra!==undefined){otraP=otraP===d.otra?'':d.otra;return render()}
 if(d.mal||d.voy){const v=Q.vas(S),c=+(d.mal||d.voy);if(mando())return adm('v-elige-'+c);if(v.sel||vb||!mis().includes(v.p))return;vb=true;await doit({['players/'+v.p+'/t']:(v.x||0)*1000+c});vb=false;buzz(40);return render()}
 if(d.pt){ptab=d.pt;confirmar='';editar=false;panel();return scrollTo(0,0)}
 if(d.ed){editar=d.ed==='1';okN='';return panel()}
 if(d.look!==undefined){const l=look(cur).split('-').map(Number);l[4]=l[4]??6;l[d.look]=(l[d.look]+1)%LK[d.look];return doit({['players/'+cur+'/look']:l.join('-')})}
 if(d.no){if(confirmar!=='no'){confirmar='no';return render()}confirmar='';return doit({['players/'+cur]:null})}
 if(d.mas)return hoja('mas');if(d.cierra)return hoja(null);if(d.tele)return void open(db.demo?'tele.html?prueba':'tele.html','_blank');
 if(d.soy){if(view==='juego'){game?.stop();game=null;view='puertas';screen='x'}confirmar='';cur=d.soy;LS.set('cur',cur);hoja(null);return render()}
 if(d.final){if(isAdm()){ptab='juego';location.hash='#panel';return aviso('Toca «Cerrar tienda e ir al final» y lanza las rifas')}return aviso('Se abre cuando el organizador cierre la tiendita')}
 if(d.door)return abrir(d.door);if(d.buy)return comprar(d.buy);if(d.adm)return adm(d.adm);
 if(d.done){if(confirmar!==d.done){confirmar=d.done;return render()}confirmar='';const u={};for(const x of d.done.split(','))u['done/'+x]=true;return doit(u)}
 if(d.copia){try{await navigator.clipboard.writeText(respaldo());aviso('Respaldo copiado')}catch(x){$('hoja').hidden=false;set($('hoja'),`<div class="papel"><h2>Respaldo</h2><textarea rows="12" readonly>${esc(respaldo())}</textarea><p style="margin-top:10px"><button data-cierra="1">Cerrar</button></p></div>`)}return}
 if(d.login){b.disabled=true;try{await db.login()}catch(x){console.warn(x);aviso(x.message?.startsWith('Esa')?x.message:'No se pudo entrar. Intenta otra vez.',1)}b.disabled=false;return render()}
});
document.addEventListener('change',e=>{const s=e.target;if(s.dataset?.pres===undefined)return;const p=s.value,c=s.closest('#fo-d,#p1p');s.blur();adm('pres-'+p).finally(()=>{if(c)c._h=null;render()})});
document.addEventListener('submit',async e=>{
 e.preventDefault();const f=e.target,p=f.dataset.p,n=Math.floor(+$('nu').value),r=S.cfg.raf,R=S.raffle[r];if(!(n>=1&&n<=100))return aviso('Tiene que ser del 1 al 100',1);
 if(R.commit?.[p]||f._ya)return;f._ya=1;
 const s=Array.from(crypto.getRandomValues(new Uint8Array(12)),x=>pad(x.toString(16))).join(''),k='sec-'+R.id,o=LS.get(k,{}),h=sha256(p+'|'+n+'|'+s);o[h]={n,s};LS.set(k,o);$('nu').blur();if(!await doit({['raffle/'+r+'/commit/'+p]:{h}}))f._ya=0;
});
/* Mientras hay un dedo en la pantalla no se repinta, para no perder el toque */
addEventListener('pointerdown',()=>toca=Date.now(),true);for(const e of['pointerup','pointercancel'])addEventListener(e,()=>{setTimeout(()=>{toca=0;if(pend)render()},60)},true);
addEventListener('hashchange',render);addEventListener('keydown',e=>{if(e.key==='Escape'&&sheet)hoja(null)});
const listos=[];setTimeout(()=>{for(const k of['moneda_q','moneda','regalo','sobre','espumador','audifonos','cafetera','ticket','dulces']){const i=new Image();i.src=ob(k).match(/src="([^"]+)/)[1];listos.push(i)}},400);
addEventListener('error',e=>{const t=e.target;if(t?.tagName!=='IMG'||!t.classList.contains('ob'))return;const k=(t.src.match(/objetos\/(\w+)/)||[])[1],x=document.createElement('span');x.className=t.className;x.innerHTML={moneda:monedaPlana,moneda_q:monedaPlana,ticket:ticketSvg('055001'),sobre:itemSvg.sobre,dulces:itemSvg.dulce,espumador:itemSvg.b1,audifonos:itemSvg.b2}[k]||itemSvg.b3;t.replaceWith(x)},true);
let rz=0;let ancho=innerWidth;addEventListener('resize',()=>{if(innerWidth===ancho)return;const t=app.querySelector('.tut');if(t)acomodaTuto(t);ancho=innerWidth;clearTimeout(rz);rz=setTimeout(()=>cover($('fondo')),200)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&db)render()});
try{let wl;const w=async()=>{try{wl=await navigator.wakeLock?.request('screen')}catch(e){}};document.addEventListener('click',()=>{if(!wl||wl.released)w()})}catch(e){}

/* Versión nueva: el celular se cambia solo cuando está quieto, nunca a media partida, rifa, tómbola o mientras se escribe */
let quieto=Date.now();for(const e of['pointerdown','keydown'])addEventListener(e,()=>quieto=Date.now(),true);
const libre=()=>!document.hidden&&S.cfg&&!game&&!sheet&&!busy&&!S.cfg.raf&&!['juego','guia','rifa'].includes(screen)&&!/INPUT|TEXTAREA/.test(document.activeElement?.tagName)&&Date.now()-quieto>12000&&!(['a','b'].includes(S.cfg.ver)&&now()-(Q.tom(S,S.cfg.ver).u?.t||0)<9000||S.cfg.ver==='v'&&now()-(S.vas?.t||0)<9000);
setInterval(async()=>{if(!libre())return;try{const v=(await(await fetch('version.txt?n='+Date.now(),{cache:'no-store'})).text()).trim(),[p,h]=LS.get('int','').split('|');if(!/^\d+$/.test(v)||!VER||v===VER||p===v&&Date.now()-h<18e4||!libre())return;LS.set('int',v+'|'+Date.now());location.reload()}catch(e){}},30000);

(async()=>{
 cover($('fondo'));
 try{db=window.FERIA&&!location.hash.startsWith('#prueba')&&!location.search.includes('prueba')?await fireDB(window.FERIA):localDB()}catch(e){console.warn(e);set(app,'<div class="centro"><h1 class="sombra">Sin conexión</h1><p class="placa">Revisa tu internet y vuelve a cargar la página.</p></div>');return}
 const rel=relevo(db,()=>S,900);setInterval(rel,1500);
 let first=true;db.on(s=>{S=s||{};rel();
  if(db.demo&&!S.cfg){S.cfg={...CFG0(),items:escenario(CFG0().items,20)};S.names=Object.fromEntries(FICT.map((n,i)=>['p'+pad(i+1),n]));db.update({cfg:S.cfg,names:S.names});return}
  render();if(sheet)hoja(sheet);if(first&&S.cfg){first=false;cola();if(db.demo&&location.search.includes('prueba=rifa'))db.update({plays:null,wallet:null,buys:null,sold:null,raffle:null,done:null,players:null,'cfg/raf':null}).then(verRifa)}});
 setInterval(()=>{if(screen==='tombola')tirada()},80);setInterval(()=>{if(screen==='vas'&&!(toca&&Date.now()-toca<1500))foro()},250);
 setInterval(()=>{if(!screen)return;hud();etapas();revela();segs();if(screen==='panel'&&ptab==='musica'&&isAdm()&&Q.son(S,now()).i!==ultS)panel();if(++bn%2)botTick();if(bn%20===0&&!game&&screen!=='juego')render()},500);
 if(db.demo||location.hostname==='127.0.0.1')window.FERIA_T={get S(){return S},db:()=>db,W,Q,pasos,adm,runGame};
})();
}
