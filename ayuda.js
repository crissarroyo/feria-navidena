/* Ayuda: guía de inicio, explicación de cada pantalla y mini tutoriales. Solo arma lo que se ve; nunca toca los datos. */
const ob=(k,c='')=>`<img class="ob ${c}" src="objetos/${k}.webp?v=2" alt="" width="160" height="160" draggable="false">`;
/* El dibujo del premio sale de su nombre; si no lo reconoce, usa la caja de regalo */
const PREMIOS=[[/espum/,'espumador','Es un espumador de leche de mano: aprietas el botón y hace espuma para tu café o tu chocolate.'],[/audif|airpod|buds/,'audifonos','Son audífonos inalámbricos, con su estuche para cargarlos.'],[/cafet/,'cafetera','Es una cafetera de filtro, de las que hacen varias tazas a la vez.']];
const premio=n=>{const q=String(n||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),x=PREMIOS.find(p=>p[0].test(q));return x?{o:x[1],t:x[2]}:{o:'regalo',t:''}};
const objDe=(i,gift)=>i==='sobre'?'sobre':i==='dulce'?'dulces':premio(gift?.[i]).o;
const pasosHTML=l=>`<ol class="pas">${l.map(x=>`<li><span>${x}</span></li>`).join('')}</ol>`;
const RATON=matchMedia('(hover:hover) and (pointer:fine)').matches;

/* ---- Cómo se juega cada puerta ---- */
const TUTO={
 atrapa:{p:[RATON?'Mueve el mouse a los lados, o usa las flechas. El trineo te sigue.':'Mueve el dedo de lado a lado. El trineo te sigue.','Atrapa los regalos: valen 10 puntos. Los dorados valen 30.','Esquiva el carbón: te quita 15.'],d:'20 segundos',e:['Atrapa la mitad','Atrapa 8 de cada 10']},
 tiro:{p:[RATON?'Haz clic en la bola, arrastra hacia arriba y suelta.':'Desliza el dedo hacia arriba para lanzar la bola.','Entre más rápido, más lejos llega.','Métela en las chimeneas. La más lejana vale más.'],d:'8 tiros',e:['Mete 2 tiros','Mete 5 tiros']},
 gorros:{p:['Fíjate qué gorro tapa la moneda.','Los gorros se revuelven. ¡No lo pierdas de vista!',(RATON?'Haz clic en':'Toca')+' el gorro donde quedó.'],d:'3 rondas',e:['Atínale a 2','Atínale a las 3']},
 torre:{p:['El regalo se mueve solo.',(RATON?'Haz clic':'Toca la pantalla')+' para soltarlo justo encima del otro.','Lo que sobra se corta. Si cae fuera, se acaba.'],d:'Hasta 20 regalos',e:['Apila 5 regalos','Apila 10 regalos']}};
const extrasHTML=id=>`<div class="ext"><b>Moneditas extra</b>${TUTO[id].e.map((t,i)=>`<span>${ob('moneda_q','mo')}<b>+${i+1}</b>${t}</span>`).join('')}</div>`;
const tutoHTML=id=>`<div class="pant" style="--c:${DOORS.find(d=>d.id===id).c}"><canvas data-demo="${id}" aria-label="Demostración de cómo se juega"></canvas><b>${TUTO[id].d}</b></div>${pasosHTML(TUTO[id].p)}`;

const DULCES=['Bubulubu','Mazapán','Dedos Indy','Lucas Gusano','Salsagheti','Crankys','Picafresas','Paletas de cajeta','Pecositas'];
/* ---- Explicación de cada pantalla ---- */
const barra=(S,esc)=>`<div class="barra"><div><span class="coins">${ob('moneda_q','coin')}35</span><i></i><b>Tus moneditas</b></div><div><span class="reloj">42:10</span><i></i><b>Tiempo que queda</b></div><div><span class="yo">${monito('1-2-4-1-6')}<span>Tú</span></span><i></i><b>Quién juega</b></div></div>`;
function tema(k,S,esc){
 const C=S.cfg,I=C?.items||{},g=C?.gift||{},max=i=>`Máximo ${I[i]?.l??1} por persona.`,p=(...a)=>a.map(x=>`<p>${x}</p>`).join(''),art=o=>`<div class="vit">${ob(o)}</div>`;
 if(k.startsWith('juego-')){const id=k.slice(6);return[DOORS.find(d=>d.id===id).n,tutoHTML(id)+extrasHTML(id)]}
 if(RIFAS.includes(k)){const x=premio(g[k]);return['Boleto: '+esc(g[k]),art(x.o)+p(...(x.t?[x.t]:[]),'Cada boleto es una oportunidad de ganar este premio en la rifa del final.','Con más boletos ocupas más lugares en la ruleta. '+max(k))+'<p><button data-ay="rifa">¿Cómo funciona la rifa?</button></p>']}
 return({
  nombres:()=>['Cómo entrar',pasosHTML(['Busca tu nombre en la lista y tócalo.','Tócalo otra vez para confirmar que eres tú.','Espera en la plaza. El juego empieza para todos al mismo tiempo.'])+p('<b>¿Van a jugar varios en este celular?</b> Entra tú primero. Ya en la plaza, toca «+ Agregar a alguien».','<b>¿Tu nombre dice «ya entró» y no fuiste tú?</b> Pídele al organizador que lo libere.')],
  plaza:()=>['La plaza',p('Aquí se juntan todos. Cuando el organizador abra el juego, tu pantalla cambia sola. No cierres esta página.','<b>Arma tu monito:</b> toca Piel, Pelo, Gorro, Suéter o Cara. Con cada toque cambia.','<b>¿Juegan varios aquí?</b> Toca «+ Agregar a alguien». Caben 4 por celular.','<b>¿Te equivocaste de nombre?</b> Toca «No soy yo» y escoge el tuyo.')],
  puertas:()=>['Las puertas',pasosHTML(['Cada puerta es un juego. Toca una y te enseñamos los controles antes de empezar.',`Los puntitos amarillos son tus partidas con moneditas: ${PER} por puerta. Cada vez que juegas se apaga uno.`,`Cada partida te da ${BASE} moneditas, y 1 o 2 más si te va bien.`])+p('Cuando ya no hay puntitos puedes seguir jugando de <b>práctica</b>. Es solo por diversión: no da moneditas ni puntos.')+`<h3>Controles de cada juego</h3><div class="mas">${DOORS.map(d=>`<button data-ay="juego-${d.id}">${d.n}</button>`).join('')}</div>`],
  arriba:()=>['La barra de arriba',barra()+p(C?.phase==='final'?'<b>Tu número:</b> es el lugar en que quedaste. Con él juegas en las tómbolas.':'<b>Moneditas:</b> las que te quedan para gastar.','<b>Tiempo:</b> lo que falta para que cierre la Tiendita. Abajo dice cuántas partidas te quedan.','<b>Tu nombre:</b> tócalo para cambiar de jugador o agregar a alguien en este celular.')],
  tienda:()=>['La Tiendita',pasosHTML(['Toca el dibujo de cada cosa para saber qué es.','Toca «Canjear» y después «¿Seguro?». Ya canjeado no hay cambios.','Los dulces te los dan en ese momento. Los sobres, al final.'])+p('Si el botón dice «Faltan», todavía no te alcanza.','<b>Gasta todo antes de que cierre.</b> Al terminar tus 12 partidas redondeamos tus moneditas hacia arriba: si llevas 134, se vuelven 140.')],
  sobre:()=>['Sobre negro',art('sobre')+p('Es una sorpresa. Puede traer un premio, o puede que no te toque nada.','Por fuera todos son iguales. Nadie sabe cuál es cuál hasta abrirlo.','Te lo dan al final, antes de las rifas. '+max('sobre'))],
  dulce:()=>['Bolsita de dulces',art('dulces')+p('Siempre trae dulce: uno grande, o dos o más si son chicos. No todas traen lo mismo. <b>Te puede tocar:</b>')+`<div class="chips">${DULCES.map(x=>`<span>${x}</span>`).join('')}</div>`+p('Cuando la canjees, pasa con el organizador por ella. '+max('dulce'))],
  rifa:()=>['Cómo funciona la rifa','<canvas class="rul" data-rul="1" aria-label="Ejemplo de la ruleta"></canvas>'+pasosHTML(['Cada boleto es un lugar en la ruleta, con el nombre de su dueño.','Todos escriben un número del 1 al 100. Nadie ve el de los demás.','Se suman todos los números. La luz avanza esos pasos.','Donde se detiene la luz, ese boleto gana.'])+p('El resultado sale de los números de todos, no de una sola persona.','<b>¿No tienes boletos?</b> Escribe tu número de todos modos: también cuenta en la suma.')],
  ladder:()=>['La ladder',art('ticket')+p('Es la tabla de posiciones. Suma tu mejor partida de cada una de las 4 puertas.','Al final, el primer lugar gana 3 tickets azules, el segundo 2 y el tercero 1. Sirven para los otros juegos de la noche.','<b>Tu lugar final es tu número para toda la noche.</b> Con él juegas en las tómbolas.','<b>¿Quieres subir?</b> Juega la puerta donde llevas menos puntos: solo cuenta la mejor de tus 3 partidas.')],
  cierre:()=>['La puerta final',pasosHTML(['Se reparten los sobres negros. Pasa por los tuyos.','Empiezan las rifas, una por una. Salen solas en esta pantalla.','Cuando aparezca el cuadro, escribe un número del 1 al 100. Tienes 30 segundos.','Al final vienen las tómbolas. Ahí juegas con tu número de la noche.'])+'<div class="mas"><button data-ay="rifa">¿Cómo funciona la rifa?</button><button data-ay="tombola">¿Cómo funciona la tómbola?</button></div>'],
  tombola:()=>['Cómo funciona la tómbola',pasosHTML(['Tu lugar en la ladder es tu número para toda la noche. Lo ves arriba, a la izquierda.','El organizador saca un número. Sale al mismo tiempo en todos los celulares y en la tele.','Si es el tuyo, tu pantalla te avisa y vas a escoger tu regalo.'])+p('Todos los números tienen la misma oportunidad. Cada uno sale una sola vez.','<b>Vas o no vas:</b> es otra tómbola, otra vez con todos los números. Los 2 que salgan son los que juegan.')],
  vas:()=>['Vas o no vas',pasosHTML(['Hay 12 maletines de oro. Traen desde $5 hasta $2,000. El jugador escoge uno y ese es suyo, cerrado hasta el final.','Va abriendo los demás: 4, luego 3, luego 2 y luego 1. Lo que sale ya no está en el suyo.','Después de cada ronda llama La Banca y ofrece dinero. <b>Voy</b> es aceptarlo y terminar. <b>No voy</b> es seguir jugando.','Si rechaza todo, quedan 2: se queda con el suyo o lo cambia, y se lleva lo que traiga.'])+p('<b>Si te toca jugar,</b> escoges en tu celular. Queda con candado hasta que producción confirme. ¿Te arrepentiste? Pide que te quiten el candado.','<b>¿Quién sabe qué hay adentro?</b> Nadie. Cada cantidad se sortea en el momento de abrir, entre las que quedan.')],
  dirige:()=>['Tú diriges',pasosHTML(['<b>Escoge quién juega</b> y toca «Empezar». Esa persona elige en su celular.','<b>Confirma.</b> Cuando elija, te sale el número. Pregúntale si está seguro y toca «Abrir». ¿Se arrepintió? Toca «Quitar el candado».','<b>La Banca.</b> Al terminar la ronda toca «Que llame La Banca» y luego «Contestar». Haz como que hablas. Solo tú ves cuánto va a ofrecer: no lo digas.','<b>Cuelga</b> cuando te quites el teléfono. Guarda silencio y, cuando quieras, toca «Enseñar la oferta».','<b>¿Vas o no vas?</b> Marca lo que decida. Si acepta, enséñale qué traía su maletín.'])+p('Si su celular falla, tú puedes tocar el número por esa persona.','No cierres esta página mientras diriges.')],
  panel:()=>['Tu guía de la noche',pasosHTML(['<b>Espera.</b> Cuando todos estén en la plaza, toca «Abrir el juego».','<b>Jugando.</b> En «Entregas» sale quién canjeó dulces. Dáselos y toca «Entregado».','<b>Cierre.</b> Cuando se acabe el tiempo, toca «Cerrar tienda e ir al final» y reparte los sobres.','<b>Rifas.</b> Lánzalas en orden. No cierres ni bloquees tu celular: es el que las hace avanzar.','<b>Tómbolas.</b> En «Juego» abre la de regalos y toca «Sacar número» cada vez. Después, la de los 2 jugadores.','<b>Vas o no vas.</b> Escoge quién juega. Esa persona elige en su celular y tú confirmas cada paso. Tú llamas a La Banca, contestas, cuelgas y enseñas la oferta.','<b>¿Quieren jugar más?</b> Toca «Sacar otros 2 jugadores»: regresas a la tómbola y el juego empieza de cero con ellos.','<b>¿Quieres que dirija alguien más?</b> En «Vas o no vas», hasta abajo, escoge a la persona. Le salen los controles en su celular y tú los retomas cuando quieras.'])+p('<b>¿Alguien cambió de celular o tomó otro nombre?</b> En «Gente», toca «Liberar» junto a ese nombre.','<b>¿Llegó alguien tarde?</b> En «Gente», toca «Dejar entrar a más gente».','<b>¿Alguien ya se fue, o no jugó y no tiene número?</b> También en «Gente», ya en el final.','<b>¿Quieres cambiar la canción?</b> En «Música».','<b>¿Quieres verlo en una tele?</b> En «Más», toca «Abrir la pantalla» desde una computadora conectada a ella.')],
 }[k]||(()=>tema('puertas',S,esc)))();
}
const INDICE=[['puertas','Las puertas'],['tienda','La Tiendita'],['rifa','La rifa'],['ladder','La ladder'],['tombola','La tómbola'],['vas','Vas o no vas'],['arriba','La barra de arriba']];
function ayudaHTML(k,S,esc){
 const[t,h]=tema(k,S,esc),otros=INDICE.filter(x=>x[0]!==k);
 return`<div class="papel ayuda" role="dialog" aria-label="Ayuda"><div class="enc"><h2>${t}</h2><button class="ay" data-cierra="1" aria-label="Cerrar">×</button></div>${h}${k==='panel'?'':`<h3>Más ayuda</h3><div class="mas">${otros.map(([a,b])=>`<button class="sec" data-ay="${a}">${b}</button>`).join('')}<button class="sec" data-guia="1">Ver la guía completa</button></div>`}<p class="fijo"><button class="xl" data-cierra="1">Entendido</button></p></div>`;
}
const ay=(k,t='esta pantalla')=>`<button class="ay" data-ay="${k}" aria-label="Ayuda: ${t}">?</button>`;

/* ---- Guía de inicio ---- */
function guiaPasos(S,esc){
 const g=S.cfg.gift,min=S.cfg.min,hora=min===60?'1 hora':min+' minutos',sig='<span class="ay chico">?</span>';
 return[
  ['Así funciona la feria',`<div class="tres"><div><span class="brin">${monito('1-2-1-1-6')}</span><b>Juegas</b></div><div>${ob('moneda')}<b>Juntas moneditas</b></div><div>${ob('regalo')}<b>Las cambias por premios</b></div></div>`,'Te lo explicamos en un minuto. Lee cada paso y toca «Siguiente».'],
  ['Hay 4 puertas',`<div class="puertas minis">${DOORS.map(d=>`<div class="puerta" style="--c:${d.c}"><canvas data-ico="${d.id}"></canvas><b>${d.id==='gorros'?'La moneda':d.n}</b><span class="puntos"><i></i><i></i><i></i></span></div>`).join('')}</div>`,`Cada una es un juego. En todas tienes ${PER} partidas con moneditas: los puntitos amarillos.`],
  ['Siempre ganas moneditas',`<div class="gran">${ob('moneda')}<div><b>+${BASE}</b><span>por jugar</span></div><div><b>+1 o +2</b><span>si te va bien</span></div></div>`,`Ganes o pierdas, cada partida te da ${BASE}. No hace falta ser experto.`],
  ['Gástalas en la Tiendita',`<div class="vende"><div>${ob('sobre')}<span><b>Sobre negro</b>Sorpresa: puede traer premio, o no</span></div><div>${ob('dulces')}<span><b>Bolsita de dulces</b>Un dulce grande o varios chicos</span></div><p><b>Boletos de rifa</b>Para ganarte uno de estos:</p><ul>${RIFAS.map(r=>`<li>${ob(premio(g[r]).o)}<span>${esc(g[r])}</span></li>`).join('')}</ul></div>`,'No alcanza para todo. ¡Escoge bien!'],
  ['Cuida el reloj',barra(),`Hay ${hora} para jugar y gastar. Cuando se acaba, cierra la Tiendita y lo que no gastaste se pierde.`],
  ['Los 3 mejores ganan más',`<div class="lug">${[[2,2],[1,3],[3,1]].map(([l,n])=>`<div class="l${l}"><b>${l}º</b>${ob('ticket')}<span>×${n}</span></div>`).join('')}</div>`,'La ladder suma tu mejor partida de cada puerta. Los 3 primeros ganan tickets azules. Y tu lugar será tu número para las tómbolas.'],
  ['Al final, la rifa','<div class="lienzo"><canvas class="rul" data-rul="1"></canvas></div>','Todos escriben un número del 1 al 100 y se suman. La luz avanza esos pasos: donde se detiene, ese boleto gana.'],
  ['¿Tienes dudas?','<div class="duda"><span class="ay">?</span><canvas data-mano="1"></canvas></div>',`Toca el signo ${sig} en cualquier pantalla. En la Tiendita, toca un dibujo y te decimos qué es.`],
 ];
}
/* Busca el tamaño más grande que quepa sin tener que bajar la pantalla */
const cabe=(e,pon,max,min,paso)=>{for(let z=max;z>=min;z-=paso){pon(z);if(e.scrollHeight<=e.clientHeight+1&&e.scrollWidth<=e.clientWidth+1)return z}return min};
function montaGuia(app,S,esc,fin,repaso){
 const P=guiaPasos(S,esc),n=P.length;let i=0,x0=null;
 app.innerHTML=`<div id="gu"><div class="gt"><p id="gn"></p><div class="gd">${P.map(()=>'<i></i>').join('')}</div>${repaso?'<button class="ay" id="gx" aria-label="Cerrar la guía">×</button>':''}</div><div class="papel gv"><div class="gp">${P.map(([t,d,x])=>`<section><h2>${t}</h2><div class="gi">${d}</div><p>${x}</p></section>`).join('')}</div></div><div class="gb"><button class="sec" id="ga">Atrás</button><button class="xl" id="gs">Siguiente</button></div></div>`;
 const q=s=>app.querySelector(s),pista=q('.gp'),S1=[...pista.children],D=[...q('.gd').children],ir=k=>{i=clamp(k,0,n-1);pista.style.transform=`translate3d(${-100*i}%,0,0)`;S1.forEach((x,j)=>{x.inert=j!==i;x.setAttribute('aria-hidden',j!==i)});D.forEach((x,j)=>x.className=j===i?'on':j<i?'ya':'');q('#gn').textContent=`Paso ${i+1} de ${n}`;q('#ga').style.visibility=i?'visible':'hidden';q('#gs').textContent=i<n-1?'Siguiente':repaso?'Listo':'Elegir mi nombre';vivos(S1[i])};
 q('#gs').onclick=()=>i<n-1?ir(i+1):fin();q('#ga').onclick=()=>ir(i-1);if(repaso)q('#gx').onclick=fin;
 pista.onpointerdown=e=>x0=[e.clientX,e.clientY];pista.onpointerup=e=>{if(!x0)return;const dx=e.clientX-x0[0],dy=e.clientY-x0[1];x0=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.6)ir(i+(dx<0?1:-1))};pista.onpointercancel=()=>x0=null;
 const mide=()=>{S1.forEach(e=>cabe(e,z=>e.style.setProperty('--z',z.toFixed(2)),1.6,.6,.05));pista.querySelectorAll('[data-ico]').forEach(c=>icono(c,c.dataset.ico))};
 let an=0,al=0;const ro=new ResizeObserver(()=>{const g=q('.gv');if(!g){ro.disconnect();return}if(Math.abs(g.clientWidth-an)>1||Math.abs(g.clientHeight-al)>1){an=g.clientWidth;al=g.clientHeight;mide()}});an=q('.gv').clientWidth;al=q('.gv').clientHeight;mide();ro.observe(q('.gv'));ir(0);
}

/* ---- Dibujos con movimiento ---- */
/* La mano que enseña el gesto; la punta del dedo queda en (x, y) */
function mano(c,x,y,p=0,s=1){
 c.save();c.translate(x,y);if(p>0){c.strokeStyle=`rgba(255,201,60,${.95*p})`;c.lineWidth=4*s;c.beginPath();c.arc(0,0,(10+12*p)*s,0,TAU);c.stroke()}
 c.scale(s*(1-.07*p),s*(1-.07*p));c.rotate(-.16);c.lineJoin='round';c.lineCap='round';
 c.beginPath();c.moveTo(-7.5,46);c.lineTo(-7.5,7);c.arc(0,7,7.5,Math.PI,0);c.lineTo(7.5,30);c.quadraticCurveTo(9,25,14.500,25.500);c.quadraticCurveTo(20,26,20.500,32);c.quadraticCurveTo(23,28,28,29);c.quadraticCurveTo(33,30.500,33,36);c.quadraticCurveTo(36,33.500,40,35);c.quadraticCurveTo(44,37,44,42);c.lineTo(44,56);c.quadraticCurveTo(44,78,26,79);c.lineTo(12,79);c.quadraticCurveTo(1,78,-5,68);c.lineTo(-19,48);c.quadraticCurveTo(-23,41,-17,38);c.quadraticCurveTo(-12,36,-7.5,46);c.closePath();
 c.fillStyle='#fff';c.fill();c.strokeStyle='#3a0b14';c.lineWidth=3.4;c.stroke();
 c.lineWidth=2.6;c.beginPath();c.moveTo(7.5,30);c.lineTo(7.5,46);c.moveTo(20.500,32);c.lineTo(20.500,46);c.moveTo(33,36);c.lineTo(33,47);c.stroke();c.restore();
}
/* El juego de verdad, jugándose solo. Cada guion mueve la mano y manda los mismos toques que daría una persona */
const GUION={
 atrapa:{y:546,nuevo:g=>{g.d=.12},hasta:g=>g.t>17,paso(g,m,dt){
   g.d=Math.min(g.d,.2);let b=null;for(const o of g.it)if(!o.z&&o.k!==2&&o.y<452&&(!b||o.y>b.y))b=o;let x=b?b.x:180;
   for(const o of g.it)if(o.k===2&&!o.z&&o.y>330&&o.y<490&&Math.abs(o.x-x)<62)x=clamp(o.x+(x<=o.x?-78:78),34,326);
   m.x+=clamp(x-m.x,-300*dt,300*dt);m.y=486;m.p=1;m.a=1;g.move(m.x,m.y)}},
 tiro:{y:560,v:262,nuevo:g=>{g.k=0;g.e=1.1},hasta:g=>g.left<=2&&!g.ball,paso(g,m,dt){
   g.e-=dt;const T=.2;
   if(g.e<=0&&!g.go&&!g.ball){const i=g.k++%3===2?1:0,x1=g.tx(i,g.t+T+.75),y1=ROWS[i].y,D=(440-y1)/300;g.go={sp:250+1750*D,sl:(x1-180)/(496-y1),t:0}}
   if(g.go){const o=g.go;o.t+=dt;const k=Math.min(1,o.t/T);m.x=180+o.sl*120*k;m.y=498-120*k;m.p=1;m.a=1;if(k>=1){g.throwAt(o.sp,o.sl);g.go=null;g.e=2.1;m.s=.5}}
   else{m.p=0;if(m.s>0){m.s-=dt;m.a=clamp(m.s*3,0,1);m.y-=30*dt}else if(!g.ball||g.ball.t>.9){m.x+=(180-m.x)*Math.min(1,dt*9);m.y+=(500-m.y)*Math.min(1,dt*9);m.a=Math.min(1,m.a+dt*3)}else m.a=0,m.x=180,m.y=520}}},
 gorros:{y:478,nuevo:g=>{g.e=0},hasta:g=>g.r>0,paso(g,m,dt){
   if(g.st==='ask'){g.e+=dt;const x=g.hx(g.coin);m.a=Math.min(1,m.a+dt*4);m.x+=(x+4-m.x)*Math.min(1,dt*5);m.y+=(382-m.y)*Math.min(1,dt*5);m.p=g.e>1?1:0;if(g.e>1.18)g.down(x,380)}
   else if(g.st==='show'){m.p=Math.max(0,m.p-dt*4);if(g.c>.5)m.a=Math.max(0,m.a-dt*3)}else{m.a=0;m.x=300;m.y=452;m.p=0}}},
 torre:{y:532,nuevo:g=>{g.e=.5},hasta:g=>g.n>=4&&g.idle>1.1,paso(g,m,dt){
   m.x=284;m.y=462;m.a=1;m.p=Math.max(0,m.p-dt*3.5);g.e-=dt;const c=g.cur,b=g.box[g.n];if(!c||g.n>=4||g.e>0)return;const q=(g.n===2?26:0)*c.dir;if((c.x-(b.x+q))*c.dir>=-1&&(c.x-(b.x+q))*c.dir<9){g.down();m.p=1;g.e=.7}}},
};
function demo(cv,id){
 const D=DOORS.find(d=>d.id===id),G=GUION[id],c=cv.getContext('2d'),caja=cv.parentElement,bg=document.createElement('canvas');let g,m,w=0,h=0,k=1,dx=0,dy=0,l=0,fin=0;
 const nuevo=()=>{g=new D.k();m={x:180,y:500,p:0,a:0,s:0};fin=0;G.nuevo(g)};
 /* Siempre llena la pantallita: en una muy baja se ve más escenario a los lados */
 const mide=()=>{const b=caja.getBoundingClientRect();if(!b.width||!b.height)return;const q=Math.min(2,devicePixelRatio||1);if(Math.abs(b.width-w)<1&&Math.abs(b.height-h)<1)return;w=b.width;h=b.height;cv.width=bg.width=Math.round(w*q);cv.height=bg.height=Math.round(h*q);k=Math.min(cv.width/360,cv.height/(G.v||226));dx=cv.width/2-180*k;dy=cv.height-G.y*k;const s=bg.getContext('2d');s.setTransform(k,0,0,k,dx,dy);scene(s,id==='torre');pinta()};
 const pinta=()=>{c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.drawImage(bg,0,0);c.setTransform(k,0,0,k,dx,dy);g.draw(c);if(m.a>.02){c.globalAlpha=m.a;mano(c,m.x,m.y,m.p,.76);c.globalAlpha=1}if(fin>0){c.fillStyle=`rgba(11,34,64,${Math.min(1,fin*2.6)})`;c.fillRect(-400,-600,1200,1400)}};
 nuevo();const ro=new ResizeObserver(mide);ro.observe(caja);mide();
 const vuelta=n=>{if(!cv.isConnected){ro.disconnect();return}requestAnimationFrame(vuelta);const dt=Math.min(.05,(n-l)/1000||0);l=n;if(!w||cv.closest('[inert]'))return;
  mudo=1;try{if(fin>0||G.hasta(g)||g.over){fin+=dt;if(fin>.42)nuevo()}else{G.paso(g,m,dt);g.step(dt)}pinta()}finally{mudo=0}};
 requestAnimationFrame(vuelta);
}
/* Ruleta de ejemplo: tres números se suman y la luz avanza esos pasos. Se acomoda acostada o parada según el espacio */
function ruletita(cv){
 const N=['Ana','Beto','Tú','Ana','Caro','Tú','Beto','Caro'],Z=['#f7b8a8','#b9d0f5','#ffc93c','#f7b8a8','#cfe3a0','#ffc93c','#b9d0f5','#cfe3a0'],V=[['Ana',7],['Beto',4],['Tú',11]],sum=22,c=cv.getContext('2d'),F='px "Lilita One",sans-serif';let t=0,l=0,w=0,h=0,k=1,dx=0,dy=0,par=false;
 const T=[];{let a=3.6;for(let i=1;i<=sum;i++){T.push(a);a+=.09+.5*Math.pow(i/sum,3.2)}T.fin=a}
 const mide=()=>{const b=cv.getBoundingClientRect(),q=Math.min(3,devicePixelRatio||1),W=Math.round(b.width/(cv._e||1)*q),H=Math.round(b.height/(cv._e||1)*q);if(!W||!H||W===w&&H===h)return;w=cv.width=W;h=cv.height=H;par=h/w>.86;const A=par?300:340,B=par?352:212;k=Math.min(w/A,h/B);dx=(w-A*k)/2;dy=(h-B*k)/2;pinta()};
 const txt=(s,x,y,z,f,al='center')=>{c.font=z+F;c.fillStyle=f;c.textAlign=al;c.textBaseline='middle';c.fillText(s,x,y)},nom=(s,x,y,al)=>{c.font='900 17px Nunito,sans-serif';c.fillStyle='#3a0b14';c.textAlign=al;c.textBaseline='middle';c.fillText(s,x,y)};
 const pinta=()=>{
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);c.setTransform(k,0,0,k,dx,dy);let on=-1,pas=0;for(const x of T)if(t>=x)pas++;if(pas)on=(pas-1)%8;const gana=t>T.fin+.1,s=par?1.24:1;
  c.save();c.translate(par?150:234,par?218:106);c.scale(s,s);const a=TAU/8,reb=(i,f,sel)=>{const m=-Math.PI/2+i*a,R=sel?101:96;c.beginPath();c.moveTo(0,0);c.arc(0,0,R,m-a/2,m+a/2);c.closePath();c.fillStyle=f;c.fill();c.strokeStyle=sel?'#3a0b14':'#86091f';c.lineWidth=sel?3.5:2;c.stroke();c.save();c.rotate(m);c.translate(66,0);if(Math.cos(m)<-.01)c.rotate(Math.PI);txt(N[i],0,1,20,'#3a0b14');c.restore()};
  c.fillStyle='#86091f';c.beginPath();c.arc(0,0,103,0,TAU);c.fill();N.forEach((_,i)=>reb(i,Z[i]));if(on>=0)reb(on,gana&&Math.sin(t*9)<0?'#ffb02f':'#ff7a2f',1);
  c.fillStyle='#b5162f';c.beginPath();c.arc(0,0,33,0,TAU);c.fill();c.strokeStyle='#ffc93c';c.lineWidth=3.5;c.stroke();if(pas)txt(pas,0,1,27,'#fff');else star(c,0,0,19,'#ffc93c');c.restore();
  V.forEach(([n,v],i)=>{const ve=t>.7+i*.5,e=clamp((t-.7-i*.5)*5,0,1),X=par?33+i*78:90,Y=par?22:31+i*42;c.fillStyle='#7a4a24';c.beginPath();c.roundRect(X-28,Y-17.5,56,35,7);c.fill();c.fillStyle=ve?'#ffc93c':'#14614a';c.beginPath();c.roundRect(X-24,Y-13.5,48,27,4);c.fill();c.save();c.translate(X,Y);c.scale(1,ve?.4+.6*e:1);txt(ve?v:'?',0,1,21,ve?'#3a0b14':'#fff');c.restore();par?nom(n,X,54,'center'):nom(n,55,Y,'right');if(par)txt(i<2?'+':'=',X+39,Y+1,24,'#7a4a50')});
  const e=clamp((t-2.3)*4,0,1),sx=par?265:90,sy=par?22:170;if(par)nom('Suma',265,54,'center');else{c.fillStyle='#3a0b14';c.fillRect(12,143,108,3);nom('Suma',55,170,'right')}
  if(e>0){c.save();c.translate(sx,sy);c.scale(.5+.5*e,.5+.5*e);txt(sum,0,1,36,'#b5162f');c.restore()}else if(par)txt('?',sx,sy+1,30,'#7a4a50');
  if(gana){const x=par?66:4,y=par?200:186;if(!par){c.fillStyle='#b5162f';c.beginPath();c.roundRect(x,y,122,26,9);c.fill();txt('¡Gana '+(N[on]==='Tú'?'tu boleto':N[on])+'!',65,200,17,'#fff')}else{c.fillStyle='#b5162f';c.beginPath();c.roundRect(75,300,150,38,12);c.fill();c.strokeStyle='#fff';c.lineWidth=3;c.stroke();txt('¡Gana '+(N[on]==='Tú'?'tu boleto':N[on])+'!',150,320,23,'#fff')}}
 };
 mide();const ro=new ResizeObserver(mide);ro.observe(cv);
 const vuelta=n=>{if(!cv.isConnected){ro.disconnect();return}requestAnimationFrame(vuelta);const dt=Math.min(.05,(n-l)/1000||0);l=n;if(cv.closest('[inert]')){t=0;return}t+=dt;if(t>T.fin+3.4)t=0;if(w)pinta()};requestAnimationFrame(vuelta);
}
/* Mano que toca el signo de ayuda */
function toque(cv){
 const c=cv.getContext('2d'),q=2;cv.width=cv.height=240*q;let t=0,l=0;const vuelta=n=>{if(!cv.isConnected)return;requestAnimationFrame(vuelta);const dt=Math.min(.05,(n-l)/1000||0);l=n;if(cv.closest('[inert]'))return;t=(t+dt)%2.4;const k=t<.7?1-Math.pow(1-t/.7,3):t<1.5?1:1-(t-1.5)/.9,p=t>.8&&t<1.3?1-Math.abs(t-1.05)/.25:0;c.setTransform(q,0,0,q,0,0);c.clearRect(0,0,240,240);mano(c,142+34*(1-k),142+30*(1-k),Math.max(0,p),1)};requestAnimationFrame(vuelta);
}
/* Enciende las demostraciones que haya dentro de un bloque (una sola vez cada una) */
function vivos(e){
 e.querySelectorAll('canvas[data-demo],canvas[data-rul],canvas[data-mano]').forEach(c=>{if(c._v)return;c._v=1;if(c.dataset.demo)demo(c,c.dataset.demo);else if(c.dataset.rul)ruletita(c);else toque(c)});
}
/* Dibujo dentro de cada puerta */
function icono(cv,id){
 const r=cv.getBoundingClientRect(),q=2,W=r.width||150,A=r.height||110;cv.width=W*q;cv.height=A*q;const c=cv.getContext('2d'),s=Math.min(cv.width/150,cv.height/88);c.translate(cv.width/2-75*s,0);c.scale(s,s);const H=cv.height/s;c.fillStyle='#17365c';c.fillRect(-300,0,750,H);c.fillStyle='#f7fbff';c.beginPath();c.ellipse(75,H+8,Math.max(120,cv.width/s*.8),26,0,0,TAU);c.fill();
 if(id==='atrapa'){drawGift(c,40,H*.3,-.3,...GCOL[2],.8);drawGift(c,108,H*.38,.25,'#ffc21f','#c4122d',.8);c.save();c.translate(75,H-26);c.scale(.8,.8);drawSled(c,0,0);c.restore()}
 if(id==='tiro'){c.save();c.translate(82,H-34);c.fillStyle='#8d3b2c';c.fillRect(-24,0,48,40);c.fillStyle='#2a1512';c.beginPath();c.ellipse(0,0,25,8,0,0,TAU);c.fill();c.strokeStyle='#f7fbff';c.lineWidth=6;c.beginPath();c.ellipse(0,0,27,9,0,0,TAU);c.stroke();c.restore();c.fillStyle='#fff';c.beginPath();c.arc(48,H*.34,13,0,TAU);c.fill();c.strokeStyle='#fff9';c.lineWidth=3;c.setLineDash([4,6]);c.beginPath();c.moveTo(20,H*.75);c.quadraticCurveTo(26,H*.4,42,H*.35);c.stroke()}
 if(id==='gorros'){drawHat(c,34,H-28,.48);drawHat(c,118,H-28,.48);drawHat(c,76,H-52,.52);drawCoin(c,76,H-22,12)}
 if(id==='torre')[[75,64],[70,60],[80,52],[74,46]].forEach(([x,w],i)=>{const y=H-22-(i+1)*19,g=GCOL[i];c.fillStyle=g[0];c.fillRect(x-w/2,y,w,19);c.fillStyle='#fff3';c.fillRect(x-w/2,y,w,3);c.fillStyle=g[1];c.fillRect(x-4,y,8,19)});
}
/* Alto visible de verdad, sin contar las barras del navegador */
const altoVisible=()=>{let e=document.getElementById('regla');if(!e){e=document.createElement('div');e.id='regla';document.body.append(e)}return e.offsetHeight||innerHeight};
/* La letra más grande que deje ver la pantallita; en celulares muy bajos, lo de las moneditas extra queda abajo de «Jugar» */
function acomodaTuto(t){
 const p=t.querySelector('.pant'),x=t.querySelector('.ext'),H=altoVisible()-(t.getBoundingClientRect().top+scrollY)-14,alto=f=>{t.style.setProperty('--fs',f+'px');p.style.height='0px';return t.offsetHeight};
 for(let f=22;f>=17;f-=.5){const d=H-alto(f);if(d>=Math.max(168,H*.33)){p.style.height=Math.min(d,400)+'px';return}}
 const d=H-alto(17.5)+(x?x.offsetHeight+10:0);p.style.height=Math.max(136,d)+'px';
}
