/* Pantalla para la tele: solo lee el estado de la feria (mismo formato que la base) y lo pinta. Nunca escribe. */
const Tele=(()=>{
 const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),pick=a=>a[Math.floor(Math.random()*a.length)];
 const set=(e,h)=>{if(e._h!==h){e._h=h;e.innerHTML=h}},LILA='px "Lilita One",sans-serif';
 let S={},now=()=>Date.now(),son=null,esc0='',R=null,cambio=0;
 const fuera=parent!==self,suena=(k,...a)=>{if(son&&(fuera||!document.hidden))try{son[k](...a)}catch(e){console.warn(e)}};
 const nom=p=>Q.name(S,p),look=p=>S.players?.[p]?.look||'0-0-0-0',gente=()=>Object.keys(S.players||{}).filter(p=>S.names?.[p]&&S.players[p].uid).sort(),miles=n=>n.toLocaleString('es-MX');
 const corto=p=>{const n=nom(p);return n.length>10?n.replace(' ','\n'):n};
 const cabeza=p=>monito(look(p)).replace('viewBox="0 -16 80 124"','viewBox="8 -20 64 88"');
 const muneco=(p,o={},n=true)=>`<div class="m"><div>${monito(look(p),o)}</div>${n?`<b>${esc(nom(p))}</b>`:''}</div>`;
 /* Los mismos objetos 3D del celular */
 const ob=(k,c='')=>`<img class="ob ${c}" src="objetos/${k}.webp?v=2" alt="" draggable="false">`,PRE=[[/espum/i,'espumador'],[/aud[ií]f|airpod|buds/i,'audifonos'],[/cafet/i,'cafetera']];
 const obj=i=>ob(i==='sobre'?'sobre':i==='dulce'?'dulces':(PRE.find(x=>x[0].test(S.cfg?.gift?.[i]||''))||[0,'regalo'])[1]);
 const caja=(r,c='')=>`<div class="caja ${c}">${obj(r)}</div>`;

 /* Un monito por persona dentro de un contenedor; solo se repinta el que cambió */
 function coloca(el,lista,pos,op=()=>({}),cls=''){
  const v=new Map([...el.children].map(x=>[x.dataset.p,x])),nuevos=[];
  lista.forEach((p,i)=>{let x=v.get(p);const o=op(p),k=look(p)+nom(p)+JSON.stringify(o);v.delete(p);if(!x){x=document.createElement('div');x.dataset.p=p;x.className='m '+cls;x.innerHTML='<div></div><b></b>';el.append(x);nuevos.push(x)}
   if(x._k!==k){x._k=k;x.firstChild.innerHTML=monito(look(p),o);x.lastChild.textContent=corto(p)}
   const[l,t,w,f,an]=pos(i,lista.length);x.style.left=l+'px';x.style.top=t+'px';x.style.width=w+'px';x.lastChild.style.fontSize=Math.min(f,an/(Math.max(...corto(p).split('\n').map(q=>q.length))*.56))+'px';x.style.zIndex=Math.round(t/10)});
  v.forEach(x=>x.remove());return nuevos;
 }
 const reja=(x0,y0,W,H,max)=>(i,n)=>{let c=1,w=0;for(let k=1;k<=n;k++){const f=Math.ceil(n/k),q=Math.min(max,W/(k+.5)*.8,(H/f-32)/1.55);if(q>w){w=q;c=k}}const f=Math.ceil(n/c),fi=Math.floor(i/c),en=fi===f-1?n-c*(f-1):c,px=Math.min(W/(c+.5),w*1.6),py=Math.min(H/f,w*1.55+50);return[x0+W/2+((i%c)-(en-1)/2+(f>1&&en===c?(fi%2?.25:-.25):0))*px-w/2,y0+(H-py*f)/2+fi*py,w,clamp(w*.27,24,40),px*.96]};
 const hilera=(y,max=92)=>(i,n)=>{const p=Math.min(1840/n,max*1.7),w=Math.min(max,p*.93);return[960+(i-(n-1)/2)*p-w/2,y-w*1.55,w,clamp(w*.27,20,30),p*.97]};

 /* ---- Fondo, nieve y confeti ---- */
 function cielo(){const c=$('cielo').getContext('2d'),s=1.67;c.setTransform(s,0,0,s,960-180*s,1080-560*s);scene(c)}
 const camara=y=>{$('cielo').style.transform=`translateY(${-y}px)`};
 const copos=Array.from({length:110},()=>({x:Math.random()*1920,y:Math.random()*1080,r:2+Math.random()*4.5,v:40+Math.random()*70,f:Math.random()*6}));
 let tn=0;function nieve(t){const d=Math.min(.05,(t-tn)/1000);tn=t;const c=$('nieve').getContext('2d');c.clearRect(0,0,1920,1080);c.fillStyle='#ffffffc8';c.beginPath();for(const q of copos){q.y+=q.v*d;if(q.y>1090){q.y=-10;q.x=Math.random()*1920}const x=q.x+Math.sin(t/1400+q.f)*24;c.moveTo(x+q.r,q.y);c.arc(x,q.y,q.r,0,TAU)}c.fill()}
 let conf=[];const COL=['#ffc93c','#ff8f5a','#8fd6b8','#9cc4ff','#ffa3c4','#fff'];
 const confeti=(n=260)=>{for(let i=0;i<n;i++)conf.push({x:Math.random()*1920,y:-40-Math.random()*900,v:300+Math.random()*340,s:14+Math.random()*18,a:Math.random()*6,c:pick(COL)})};
 let hubo=false;function pintaConf(d){if(!conf.length&&!hubo)return;const c=$('conf').getContext('2d');c.clearRect(0,0,1920,1080);hubo=conf.length>0;for(const q of conf){q.y+=q.v*d;q.a+=d*5;c.save();c.translate(q.x+Math.sin(q.a)*24,q.y);c.rotate(q.a);c.fillStyle=q.c;c.fillRect(-q.s/2,-q.s/4,q.s,q.s/2);c.restore()}conf=conf.filter(q=>q.y<1110)}
 const cola=[];let lt=0;function letrero(t,s='',k='aviso'){cola.push([t,s,k]);if(!lt)otro()}
 function otro(){const q=cola.shift(),e=$('letrero');if(!q){lt=0;return}e.innerHTML=esc(q[0])+(q[1]?`<small>${esc(q[1])}</small>`:'');e.className='';void e.offsetWidth;e.className='on';suena(q[2]);lt=setTimeout(()=>{e.className='';otro()},4100)}

 /* ---- Qué escena toca ---- */
 const acabo={}; // a qué hora terminó cada rifa, para no regresar a ella después de la despedida
 function toca(){
  const f=S.cfg?.phase;if(f==='play')return'feria';if(f!=='final')return'plaza';if(S.cfg.ver)return S.cfg.ver==='v'?'vas':'tombola';const r=S.cfg.raf,x=S.raffle?.[r];if(!x)return Q.tom(S,'b').todas.length?'fin':'cierre';
  if(x.stage==='spin'){const falta=RIFAS.some(k=>Q.sold(S,k)&&S.raffle?.[k]?.stage!=='spin');if(!falta&&(acabo[x.id]?now()-acabo[x.id]>14000:now()-x.spinAt>90000))return'fin'}
  return'rifa';
 }
 const CAM={plaza:330,feria:0,cierre:60,rifa:540,tombola:200,fin:0},BAJA={rifa:.12,feria:.6,tombola:.35,vas:0};
 /* En el foro suena la de suspenso; con «Villancicos» siguen los villancicos bajitos, y con «Ninguna» solo los efectos */
 const baja=e=>e==='vas'?S.cfg?.mf==='v'?.4:0:BAJA[e]??1;
 function escena(){
  const e=toca();if(e===esc0)return;const ant=esc0;esc0=e;const id=++cambio;cola.length=0;suena('calla');
  const pon=()=>{if(id!==cambio)return;document.querySelectorAll('.e').forEach(x=>x.classList.toggle('on',x.id==='e-'+e));camara(CAM[e]??0);$('abre').hidden=true;for(const i of['pg','fg','rg','ng'])$(i).replaceChildren();if(e!=='rifa')suelta();if(e!=='tombola')TB=null;E[e].entra?.();E[e].pinta()};
  son?.baja(baja(e));const mio=()=>id===cambio;
  if(e==='vas'){$('telon').className='';if(!ant)pon();return Foro.entra(!!ant,mio)}
  if(ant==='vas')return Foro.sale(()=>{if(mio())pon()});
  if(e==='feria'&&ant==='plaza'){pon();apertura(id);return}
  if(!ant)return pon();suena('telon');$('telon').className='ce';setTimeout(pon,600);setTimeout(()=>{if(id===cambio)$('telon').className=''},780);
 }
 function apertura(id){
  const a=$('abre');a.hidden=false;a.innerHTML=`<h1>¡Se abren las puertas!</h1><div>${DOORS.map(d=>`<div class="pt" style="--c:${d.c}"><canvas></canvas><p>${d.n}</p><i></i></div>`).join('')}</div>`;
  const P=[...a.querySelectorAll('.pt')];P.forEach((p,i)=>{icono(p.querySelector('canvas'),DOORS[i].id,358,560);setTimeout(()=>p.classList.add('ab'),700+i*230)});setTimeout(()=>id===cambio&&suena('puertas'),350);setTimeout(()=>id===cambio&&confeti(),1300);
  setTimeout(()=>{if(id!==cambio)return;$('telon').className='ce';suena('telon');setTimeout(()=>{if(id!==cambio)return;a.hidden=true;$('telon').className=''},640)},4600);
 }
 function icono(cv,id,w,h){
  cv.width=w*1.5;cv.height=h*1.5;const c=cv.getContext('2d'),s=Math.min(cv.width/150,cv.height/88);c.translate(cv.width/2-75*s,0);c.scale(s,s);const H=cv.height/s;c.fillStyle='#17365c';c.fillRect(-300,0,750,H);c.fillStyle='#f7fbff';c.beginPath();c.ellipse(75,H+8,Math.max(120,cv.width/s*.8),26,0,0,TAU);c.fill();
  if(id==='atrapa'){drawGift(c,40,H*.3,-.3,...GCOL[2],.8);drawGift(c,108,H*.38,.25,'#ffc21f','#c4122d',.8);c.save();c.translate(75,H-26);c.scale(.8,.8);drawSled(c,0,0);c.restore()}
  if(id==='tiro'){c.save();c.translate(82,H-34);c.fillStyle='#8d3b2c';c.fillRect(-24,0,48,40);c.fillStyle='#2a1512';c.beginPath();c.ellipse(0,0,25,8,0,0,TAU);c.fill();c.strokeStyle='#f7fbff';c.lineWidth=6;c.beginPath();c.ellipse(0,0,27,9,0,0,TAU);c.stroke();c.restore();c.fillStyle='#fff';c.beginPath();c.arc(48,H*.34,13,0,TAU);c.fill();c.strokeStyle='#fff9';c.lineWidth=3;c.setLineDash([4,6]);c.beginPath();c.moveTo(20,H*.75);c.quadraticCurveTo(26,H*.4,42,H*.35);c.stroke()}
  if(id==='gorros'){drawHat(c,34,H-28,.48);drawHat(c,118,H-28,.48);drawHat(c,76,H-52,.52);drawCoin(c,76,H-22,12)}
  if(id==='torre')[[75,64],[70,60],[80,52],[74,46]].forEach(([x,w],i)=>{const y=H-22-(i+1)*19,g=GCOL[i];c.fillStyle=g[0];c.fillRect(x-w/2,y,w,19);c.fillStyle='#fff3';c.fillRect(x-w/2,y,w,3);c.fillStyle=g[1];c.fillRect(x-4,y,8,19)});
 }

 /* ---- Escenas ---- */
 const DICHOS=['¡Ya llegué!','¿Ya mero?','¡Quiero ponche!','¡Hoy gano yo!','¿Y los regalos?','¡Qué frío!','¡Jo, jo, jo!','¡Aquí andamos!','¡Ábranle ya!','Yo quiero dos sobres'];
 let gb=0,avisos={},viaje={},rec={},W0;
 const E={
  plaza:{entra(){gb=now()+2500},pinta(){
   const wf=LS.get('tele-wifi');if(W0!==wf?.d){W0=wf?.d;$('e-plaza').classList.toggle('conwifi',!!wf);if(wf)$('qw').innerHTML=`<svg viewBox="-2 -2 ${wf.n+4} ${wf.n+4}" role="img" aria-label="Código QR del Wi-Fi"><path fill="#3a0b14" d="${esc(wf.d)}"/></svg>`}
   const P=gente().sort((a,b)=>(S.players[a].t||0)-(S.players[b].t||0)),n=Object.keys(S.names||{}).length,N=coloca($('pg'),P,(i)=>reja(700,250,1170,790,140)(i,Math.max(n,P.length)),()=>({}),'');
   N.forEach((x,i)=>{x.classList.add('cae');x.style.setProperty('animation-delay',i*40+'ms');setTimeout(()=>{x.classList.remove('cae');x.classList.add('brinca');x.firstChild.style.animationDelay=-Math.random()*.6+'s'},900)});if(N.length)suena('llega',P.length);
   $('pc').textContent=P.length?P.length===n?`¡Ya llegaron los ${n}!`:`${P.length} de ${n} ya llegaron`:'Vayan entrando';
   if(now()>gb&&P.length){gb=now()+3200;const x=pick([...$('pg').children]);if(!x.querySelector('.globo')){const g=document.createElement('span');g.className='globo';g.textContent=pick(DICHOS);x.append(g);x.style.zIndex=300;setTimeout(()=>{g.remove();x.style.zIndex=''},2600)}}
  }},
  feria:{entra(){$('fl')._r=null;$('fl').replaceChildren();set($('fk'),[3,2,1].map(n=>`<div>${ob('ticket','tkt')}<span>×${n}</span></div>`).join(''));set($('fp'),DOORS.map(d=>`<div class="puerta" style="--c:${d.c}" id="fp-${d.id}"><canvas></canvas><b>${d.n}</b><span></span></div>`).join(''));DOORS.forEach(d=>icono($('fp-'+d.id).firstChild,d.id,240,118));avisos={};const q=Q.end(S)-now();for(const m of[10,5,1])if(q<m*6e4)avisos[m]=1},
   pinta(){
    const q=Math.max(0,Q.end(S)-now()),s=Math.ceil(q/1000);$('fh').textContent=s>=3600?'1:00:00':Math.floor(s/60)+':'+String(s%60).padStart(2,'0');$('fh').style.fontSize=s>=3600?'120px':'';$('fr').classList.toggle('poco',s<300);
    for(const[m,t,u]of[[10,'¡Quedan 10 minutos!','Terminen sus partidas'],[5,'¡Quedan 5 minutos!','Gasten todas sus moneditas'],[1,'¡Último minuto!','Lo que no se gaste se pierde']])if(!avisos[m]&&q<=m*6e4&&q>0){avisos[m]=1;letrero(t,u)}
    if(s<=10&&s>0&&viaje.seg!==s){viaje.seg=s;suena('reloj',s)}
    const L=Q.ladder(S).filter(x=>x.t).slice(0,10),f=$('fl'),v=new Map([...f.children].map(x=>[x.dataset.p,x]));
    L.forEach((o,i)=>{let x=v.get(o.p);v.delete(o.p);if(!x){x=document.createElement('div');x.className='fila';x.dataset.p=o.p;x.innerHTML=`<i></i>${cabeza(o.p)}<b></b><em></em>`;x.style.transform=`translateY(760px)`;x.style.opacity=0;f.append(x);void x.offsetWidth}
     x.style.opacity=1;x.style.transform=`translateY(${i<3?i*92:282+(i-3)*58}px)`;x.className='fila'+(i<3?' t'+(i+1):'')+(x._t&&o.t>x._t?' sube':'');x._t=o.t;x.children[0].textContent=i+1;x.children[2].textContent=nom(o.p);x.children[3].textContent=miles(o.t)+(i<3?' puntos':'')});v.forEach(x=>x.remove());$('fk').classList.toggle('hay',L.length>0);
    if(!L.length&&!f.children.length)f.dataset.v=1;
    for(const d of DOORS){const b=mejor(d.id);$('fp-'+d.id).lastChild.textContent=b?`Récord: ${nom(b.p)}, ${b.s}`:'Sin récord todavía'}
    const it=S.cfg.items,qd=i=>Math.max(0,it[i].s-Q.sold(S,i)),bo=RIFAS.reduce((a,r)=>a+Q.sold(S,r),0);set($('ft'),`<div>${obj('sobre')}<span><b>${qd('sobre')}</b>sobres</span></div><div>${obj('dulce')}<span><b>${qd('dulce')}</b>dulces</span></div><div>${ob('regalo')}<span><b>${bo}</b>boletos vendidos</span></div>`);
    coloca($('fg'),gente(),hilera(1026));
   }},
  cierre:{entra(){$('cp')._h=null;const L=Q.ladder(S).filter(x=>x.t).slice(0,3),id=cambio;set($('cp'),[[1,80,320],[0,400,410],[2,720,268]].map(([i,x,h])=>`<div style="left:${x}px" data-l="${i}">${L[i]?muneco(L[i].p,{},false)+`<p class="nm">${esc(nom(L[i].p))}</p>`:''}<div class="bl" style="height:${h}px;${i?'':'background:#c98a06'}"><big>${i+1}º</big>${ob('ticket','tkt')}<span>×${3-i}</span></div></div>`).join(''));
    suena('cierre');[2,1,0].forEach((i,k)=>setTimeout(()=>{if(id!==cambio||!L[i])return;$('cp').querySelector(`[data-l="${i}"]`).classList.add('ya');suena('lugar',i+1);if(!i)confeti(160)},3000+k*1700))},
   pinta(){const nu=Q.tom(S,'a').todos,P=nu.length?nu:Q.ladder(S).map(x=>x.p),ns=p=>{const k=Object.keys(S.buys?.[p]?.sobre||{});return[k.length,k.filter(k=>S.done?.[p+'_sobre_'+k]).length]};let tot=0,f=0;
    set($('cs'),P.map((p,i)=>{const[n,d]=ns(p);tot+=n;f+=n-d;return`<div class="${n&&d>=n?'ok':''}"><i>${nu.length?S.num[p]:i+1}</i>${cabeza(p)}<span>${esc(nom(p))}</span><b>${n?d>=n?'✓':ob('sobre')+(n-d):''}</b></div>`}).join(''));$('cs').className=P.length>22?'tres':P.length>11?'':'una';
    $('cn').textContent=!tot?'Con este número juegan en las tómbolas.':f?f===1?'Falta 1 sobre negro por entregar':`Faltan ${f} sobres negros por entregar`:'¡Sobres entregados! Ya vienen las rifas.'}},
  rifa:{pinta(){rifa()}},
  tombola:{entra(){TB=null},pinta(){tombola()}},
  /* El foro: aquí se cambia de mundo */
  vas:{pinta(){Foro.pinta(S)}},
  fin:{entra(){const id=cambio,w=RIFAS.map(r=>[r,Q.result(S,r)]).filter(x=>x[1].win),z=jugaron(5-w.length);$('np')._h=null;$('nh').textContent=z.length?'¡Feliz Navidad!':'Ganadores de las rifas';$('nh').className=z.length?'':'chico';set($('np'),w.map(([r,o])=>[muneco(o.t[o.win-1],{},false)+obj(r),nom(o.t[o.win-1]),S.cfg.gift[r]]).concat(z.length?z.map(x=>[muneco(x.p,{},false)+ob('ticket','tkt'),nom(x.p),x.w?'Se llevó '+pesos(x.w):'Vas o no vas']):[]).map((x,i)=>`<div class="papel" style="animation-delay:${.5+i*.35}s"><div class="du">${x[0]}</div><b>${esc(x[1])}</b><span>${esc(x[2])}</span></div>`).join(''));$('np').classList.toggle('muchos',w.length+z.length>4);coloca($('ng'),gente(),hilera(1028),undefined,'brinca');[...$('ng').children].forEach(x=>x.firstChild.style.animationDelay=-Math.random()+'s');setTimeout(()=>{if(id===cambio){suena('gana');confeti(420)}},700)},
   pinta(){const z=Q.tom(S,'b').todas.length,c=Q.ladder(S)[0];$('nc').textContent=!z?'Sigue la tómbola de regalos. ¿Ya viste cuál es tu número?':c?.t?`Primer lugar de la ladder: ${nom(c.p)}`:'¡Gracias por venir!'}},
 };
 /* Los que jugaron «Vas o no vas» y lo que se llevaron; si aún no juega nadie, los que salieron */
 const jugaron=n=>{const m={};for(const h of Q.vas(S).hist)if(!h.fun)m[h.p]=(m[h.p]||0)+h.w;const l=Object.entries(m).map(([p,w])=>({p,w})).sort((a,b)=>b.w-a.w);return(l.length?l:Q.tom(S,'b').todas).slice(0,Math.max(2,n))};
 const mejor=(d,X=S)=>{let b=null;for(const p in X.plays||{}){const s=Q.best(X,p,d);if(X.names?.[p]&&s&&(!b||s>b.s))b={p,s}}return b};
 function caso(p,t,der,oro){if(esc0!=='feria')return;const x=document.createElement('div');x.className='caso en'+(oro?' oro':'');x.innerHTML=`${cabeza(p)}<span><b>${esc(nom(p))}</b>${t}</span><u>${der}</u>`;$('fe').prepend(x);while($('fe').children.length>5)$('fe').lastChild.remove()}
 /* Compara el estado nuevo con el anterior y cuenta lo que pasó */
 let tl=0;function novedades(A){
  if(S.cfg?.phase!=='play'||A.cfg?.phase!=='play')return;
  for(const p in S.plays||{})for(const d of DOORS){const a=Q.plays(A,p,d.id),b=Q.plays(S,p,d.id);for(let k=a+1;k<=b;k++){const x=S.plays[p][d.id][k];if(!x)continue;caso(p,`${x.s} puntos en ${{atrapa:'Atrapa',tiro:'el Tiro',gorros:'la Moneda',torre:'la Torre'}[d.id]}`,`+${x.c}${coinSvg}`);suena('moneda');const m=$('fg').querySelector(`[data-p="${p}"]`);if(m){m.classList.remove('salta');void m.offsetWidth;m.classList.add('salta');const e=document.createElement('span');e.className='suma';e.textContent='+'+x.c;m.append(e);setTimeout(()=>e.remove(),1500)}
   const v=mejor(d.id,A);if(v&&x.s>v.s&&Object.values(A.plays||{}).filter(q=>q[d.id]).length>4&&performance.now()-(rec.t||-1e9)>16000){rec.t=performance.now();const f=$('fp-'+d.id);f?.classList.remove('nuevo');void f?.offsetWidth;f?.classList.add('nuevo');letrero('¡Nuevo récord!',`${nom(p)}: ${x.s} puntos en ${d.n}`,'record')}}}
  for(const p in S.buys||{})for(const i of IDS){const a=Q.mine(A,p,i).length,b=Q.mine(S,p,i).length;if(b>a){caso(p,i==='sobre'?'canjeó un sobre negro':i==='dulce'?'canjeó sus dulces':'boleto para '+esc(S.cfg.gift[i]),obj(i));suena('canje')}}
  const u=Q.ladder(A)[0],v=Q.ladder(S)[0];if(u?.t&&v&&u.p!==v.p&&performance.now()-tl>5000){tl=performance.now();caso(v.p,'¡va en primer lugar!','1º',1)}
 }

 /* ---- Rifa ---- */
 const TONO=['#f7b8a8','#b9d0f5','#cfe3a0','#e3c6f2','#9fd9d6','#f6cfa6','#f3bfd6','#a9d8b4','#c9cede','#e2cba4','#c4bdf2','#e9e3d6'],CC=['#ffc93c','#ff8f5a','#8fd6b8','#9cc4ff','#ffa3c4'];
 function colores(t){const m={};let n=0;t.forEach((p,i)=>{if(!m[p]){let c=TONO[n%12];if(i&&m[t[i-1]]===c)c=TONO[++n%12];m[p]=c;n++}});return m}
 function pasos(sum){const a=[];let v=0,t=0;const add=(n,d,k)=>{a.push({t,d,a:v,b:v+n,k});v+=n;t+=d};while(sum-v>120)add(100,.42,0);while(sum-v>=30)add(20,.6,1);const r=sum-v;for(let i=0;i<r;i++)add(1,.2+.7*Math.pow((i+1)/r,4),2);return{a,t}}
 const suelta=()=>{R=null;$('rv').hidden=$('rw').hidden=true;$('rl').hidden=false;$('rl')._h=null;suena('calla')};
 const POS=reja(720,24,1170,980,150);
 function rifa(){
  const r=S.cfg.raf,X=S.raffle?.[r];if(!X)return;const P=gente(),pr=esc(S.cfg.gift[r]);
  if(R?.id!==X.id){suelta();R={id:X.id,sel:0,et:''};$('rw')._h=null}
  if(X.stage!=='spin'){
   const c=P.filter(p=>X.commit?.[p]).length,q=Math.max(0,Math.ceil((X.endAt-now())/1000)),fal=P.filter(p=>!X.commit?.[p]).map(nom),N=Q.sold(S,r);
   if(c>R.sel){R.sel=c;suena('sello')}if(X.stage==='commit'&&q<=10&&q>0&&R.q!==q){R.q=q;suena('reloj',q)}
   if(R.et!==X.stage){R.et=X.stage;$('rl')._h=null;set($('rl'),`<h2>Rifa</h2><div class="pr">${pr}</div>${caja(r)}${X.stage==='commit'?`<div class="aro"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="43" fill="none" stroke="#f0dccf" stroke-width="12"/><circle id="ra" cx="50" cy="50" r="43" fill="none" stroke="#b5162f" stroke-width="12" stroke-linecap="round" pathLength="100" stroke-dasharray="100 100"/></svg><b id="rq"></b></div><p>Escriban en su celular un número del 1 al 100</p>`:'<p class="quien">Volteando pizarras…</p>'}<p class="fal" id="rk"></p>`)}
   if($('rq')){$('rq').textContent=q;$('ra').style.strokeDashoffset=100-clamp((X.endAt-now())/300,0,100)}
   $('rk').textContent=X.stage!=='commit'?'':fal.length?fal.length>7?`Ya escribieron ${c} de ${P.length}. Hay ${N} boletos en juego.`:'Faltan: '+fal.join(', '):'¡Ya están todos!';
   coloca($('rg'),P,POS,p=>({slate:X.commit?.[p]?'?':''}));return}
  if(!R.o){R.o=Q.result(S,r);R.co=colores(R.o.t);R.pa=pasos(R.o.sum);R.k=-1;R.last=-1}
 }
 function gira(){
  if(esc0!=='rifa'||!R?.o)return;const r=S.cfg.raf,X=S.raffle?.[r],{o,pa}=R;if(!X?.spinAt)return;const t=Math.max(0,(now()-X.spinAt)/1000),per=.42,T1=o.l.length*per+1.4,P=gente(),pr=esc(S.cfg.gift[r]);
  if(!o.win){if(R.et!=='n'){R.et='n';$('rl')._h=null;set($('rl'),`<h2>Rifa</h2><div class="pr">${pr}</div>${caja(r)}<p class="quien">Sin ganador</p><p>Faltaron números o boletos. Se puede repetir.</p>`)}return}
  if(t<T1){const k=Math.min(o.l.length,Math.floor(t/per));if(R.k!==k){const u=o.l[k-1],vis=new Map(o.l.slice(0,k).map(x=>[x.p,x.n]));if(k)suena('voltea',k);R.k=k;
    set($('rl'),`<h2>Suma de todos</h2><div class="tot" id="rz"></div><p class="quien"></p><p>Esos pasos va a avanzar la luz de la ruleta</p>`);$('rz').textContent=o.l.slice(0,k).reduce((a,x)=>a+x.n,0);$('rl').querySelector('.quien').textContent=k===o.l.length?'¡Listo!':u?`${nom(u.p)}: ${u.n}`:'';
    coloca($('rg'),P,POS,p=>vis.has(p)?{slate:vis.get(p),lit:1}:{slate:o.l.some(x=>x.p===p)?'?':''});const m=u&&$('rg').querySelector(`[data-p="${u.p}"]`);if(m){m.classList.add('luz')}}return}
  if($('rv').hidden){$('rv').hidden=false;$('rl').hidden=true;$('rg').replaceChildren();camara(0);$('rt').textContent=S.cfg.gift[r];$('rn').textContent=`La luz avanza ${miles(o.sum)} pasos entre ${o.N} ${o.N===1?'boleto':'boletos'}`;R.pv=0;R.foco=''}
  const u=t-T1;let v=o.sum,k=2;for(const s of pa.a)if(u<s.t+s.d){const e=clamp((u-s.t)/s.d,0,1);v=s.k===2?s.a+(e>.55?1:0):s.a+(s.b-s.a)*e;k=s.k;break}
  const fin=u>=pa.t,len=fin||k===2,sh=k===0&&!fin?Math.floor(v/100)*100:k===1&&!fin?Math.floor(v):Math.round(v),col=fin?'#ffc93c':k===0?CC[Math.floor(v/100)%5]:k===1?CC[Math.floor(v/20)%5]:'#ff7a2f';
  if(R.listo)return;$('rs').textContent=miles(sh);$('rs').style.color=col;rueda($('ru'),o,v,col,len,Math.max(0,v-R.pv),fin);R.pv=v;
  if(!len){if(!R.tt||performance.now()-R.tt>(k?62:46)){R.tt=performance.now();suena('tic',k?1500:1900,.09)}if(R.foco!=='q'){R.foco='q';const f=$('rf');f.className='papel foco q';f.innerHTML=obj(r)+'<span>¿Quién se lo lleva?</span>'}$('rm').textContent='¿Dónde parará la luz?'}
  else if(R.last!==v){const ini=R.last<0;R.last=v;const i=((v-1)%o.N+o.N)%o.N,p=o.t[i],fa=o.sum-v;if(ini)suena('redoble',Math.max(.5,pa.t-u));suena('tic',900+Math.max(0,20-fa)*26,.3);if(fa<=4&&fa>0)suena('latido');
   const f=$('rf');f.className='papel foco';f.style.background=R.co[p];f.innerHTML=`${muneco(p,{},false)}<div><div class="no">${esc(nom(p))}</div><small>boleto ${i+1}</small></div>`;const no=f.querySelector('.no');no.style.fontSize=clamp(760/Math.max(...nom(p).split(' ').map(x=>x.length)),52,120)+'px';
   const g=[1,2,3].map(j=>nom(o.t[(i+j)%o.N]));$('rm').textContent=v>=o.sum?'¡Aquí paró!':'Siguen: '+g.join(', ')}
  if(fin&&!R.paro){R.paro=1;suena('para')}
  if(fin&&u>pa.t+1.3){R.listo=1;R.fin=acabo[R.id]=now();const g=o.t[o.win-1],vu=Math.floor((o.sum-1)/o.N),n=nom(g);$('rw').innerHTML=`<h2 style="font-size:${n.length>9?150:200}px">¡Ganó ${esc(n)}!</h2><div class="ce">${muneco(g,{},false)}${caja(r)}</div><div class="pz">${pr}</div><p class="cu">${miles(o.sum)} pasos entre ${o.N} boletos: ${vu?vu+(vu===1?' vuelta y ':' vueltas y '):''}${o.sum-vu*o.N} pasos más, boleto ${o.win}</p>`;$('rw').firstElementChild.nextElementSibling.querySelector('.m').classList.add('brinca');$('rw').hidden=false;if(u<pa.t+6){suena('gana');confeti(480)}}
 }
 /* Ruleta: la misma del celular, en grande */
 function acomoda(c,o){const a=TAU/o.N,m={};for(const p of new Set(o.t)){const n=nom(p),w=n.split(' '),op=[[n]];if(w.length>1)op.push([w[0],w.slice(1).join(' ')]);let b={s:0};for(const l of op){c.font='100'+LILA;const u=Math.max(...l.map(x=>c.measureText(x).width))/100;let s=32;while(s>6&&!(168-u*s>=80&&(168-u*s)*Math.min(a,1.2)>=s*l.length*1.02))s-=.5;if(s>b.s*1.08)b={s,l}}m[p]=b}return m}
 function rebanada(c,o,i,color,sel){
  const a=TAU/o.N,m=-Math.PI/2+i*a,{s,l}=R.ac[o.t[i]],Z=sel?197:187;c.beginPath();c.moveTo(0,0);if(o.N>1)c.arc(0,0,Z,m-a/2,m+a/2);else c.arc(0,0,Z,0,TAU);c.closePath();c.fillStyle=color;c.fill();c.strokeStyle=sel?'#3a0b14':'#86091f';c.lineWidth=sel?4:o.N>40?1:1.8;c.stroke();c.fillStyle='#3a0b14';c.textBaseline='middle';const iz=Math.cos(m)<-.01;
  c.save();c.rotate(m);c.translate(168,0);if(iz)c.rotate(Math.PI);c.textAlign=iz?'left':'right';c.font=s+LILA;l.forEach((x,k)=>c.fillText(x,0,(k-(l.length-1)/2)*s+s*.05));c.restore();c.save();c.rotate(m);c.translate(178,0);c.rotate(Math.sin(m)>.01?-Math.PI/2:Math.PI/2);c.textAlign='center';c.font='900 '+clamp(560/o.N,9,14)+'px Nunito,sans-serif';c.fillText(i+1,0,1);c.restore();
 }
 function rueda(cv,o,v,col,lento,sp,fin){
  const c=cv.getContext('2d'),w=cv.width,N=o.N,k=w/400,on=v<1?0:Math.floor(((v-1)%N+N)%N+.001),n=lento?1:Math.min(N,Math.max(3,Math.ceil(sp)+2)),luz=fin?'#ffc93c':col==='#ffc93c'?'#ff5d5d':col;
  if(!R.base){R.ac=acomoda(c,o);const b=R.base=document.createElement('canvas');b.width=b.height=w;const d=b.getContext('2d');d.translate(w/2,w/2);d.scale(k,k);d.fillStyle='#86091f';d.beginPath();d.arc(0,0,198,0,TAU);d.fill();o.t.forEach((p,i)=>rebanada(d,o,i,R.co[p]))}
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,w);c.drawImage(R.base,0,0);c.translate(w/2,w/2);c.scale(k,k);if(v>=1)for(let j=n-1;j>=0;j--){const i=((on-j)%N+N)%N;c.globalAlpha=1-j/n;rebanada(c,o,i,luz,!j&&lento);c.globalAlpha=1}
  c.fillStyle='#b5162f';c.beginPath();c.arc(0,0,74,0,TAU);c.fill();c.strokeStyle='#ffc93c';c.lineWidth=5;c.stroke();if(!lento||v<1){star(c,0,0,42,col);return}
  const nn=nom(o.t[on]),l=nn.length>9&&nn.includes(' ')?[nn.slice(0,nn.indexOf(' ')),nn.slice(nn.indexOf(' ')+1)]:[nn];c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.font='100'+LILA;const s=Math.min(l.length>1?25:34,126/(Math.max(...l.map(x=>c.measureText(x).width))/100));c.font=s+LILA;l.forEach((x,q)=>c.fillText(x,0,-10+(q-(l.length-1)/2)*s*1.02));c.fillStyle='#ffc93c';c.font='900 17px Nunito,sans-serif';c.fillText('boleto '+(on+1),0,l.length>1?32:24);
 }

 /* ---- Tómbola: el tambor gira 3.6 s, sale la bolita y a los 4.5 s se ve de quién es (igual que en los celulares) ---- */
 let TB=null;const RT=316,CB=[['#e0344a','#8f0f24'],['#2f8f6b','#12523c'],['#3f7fd0','#1c4380'],['#e79a1b','#94590a'],['#9a5cc6','#57308a'],['#2ba3ad','#10595f']];
 const bolita=(n,r)=>{const q=document.createElement('canvas'),w=q.width=q.height=Math.ceil(r*2)+4,c=q.getContext('2d'),[a,b]=CB[n%6];c.translate(w/2,w/2);const g=c.createRadialGradient(-r*.35,-r*.4,r*.1,0,0,r);g.addColorStop(0,'#ffffffb0');g.addColorStop(.28,a);g.addColorStop(1,b);c.fillStyle=a;c.beginPath();c.arc(0,0,r,0,TAU);c.fill();c.fillStyle=g;c.fill();c.fillStyle='#fffaf3';c.beginPath();c.arc(0,0,r*.64,0,TAU);c.fill();c.fillStyle='#3a0b14';c.font=r*(n>9?.86:1)+LILA;c.textAlign='center';c.textBaseline='middle';c.fillText(n,0,r*.05);if(n===6||n===9){c.fillRect(-r*.24,r*.41,r*.48,r*.08)}return q};
 function tambor(){const q=document.createElement('canvas');q.width=820;q.height=900;const c=q.getContext('2d');
  c.fillStyle='#0b224055';c.beginPath();c.ellipse(410,858,330,30,0,0,TAU);c.fill();
  c.fillStyle='#86091f';c.beginPath();c.moveTo(214,700);c.lineTo(606,700);c.lineTo(690,852);c.lineTo(130,852);c.closePath();c.fill();c.fillStyle='#b5162f';c.beginPath();c.moveTo(214,700);c.lineTo(606,700);c.lineTo(664,806);c.lineTo(156,806);c.closePath();c.fill();c.fillStyle='#ffc93c';c.fillRect(196,682,428,26);c.fillRect(120,846,580,18);
  for(let i=0;i<7;i++){c.fillStyle=i%2?'#ffc93c':'#fff';c.beginPath();c.arc(200+i*70,774,11,0,TAU);c.fill()}
  c.fillStyle='#3a0b14';c.beginPath();c.roundRect(560,716,150,84,30);c.fill();c.fillStyle='#ffc93c';c.beginPath();c.roundRect(690,706,30,104,12);c.fill();
  const g=c.createRadialGradient(410,380,40,410,380,RT+14);g.addColorStop(0,'#ffffff14');g.addColorStop(.8,'#ffffff26');g.addColorStop(1,'#cfe6ff66');c.fillStyle='#10294a99';c.beginPath();c.arc(410,380,RT+12,0,TAU);c.fill();c.fillStyle=g;c.fill();return q}
 function vidrio(){const q=document.createElement('canvas');q.width=820;q.height=900;const c=q.getContext('2d');c.lineWidth=14;c.strokeStyle='#eaf4ff';c.beginPath();c.arc(410,380,RT+12,0,TAU);c.stroke();c.lineCap='round';c.strokeStyle='#ffffffa8';c.lineWidth=20;c.beginPath();c.arc(410,380,RT-30,-2.75,-2.05);c.stroke();c.lineWidth=12;c.beginPath();c.arc(410,380,RT-30,-1.88,-1.76);c.stroke();c.strokeStyle='#ffffff40';c.lineWidth=16;c.beginPath();c.arc(410,380,RT-26,.35,1.05);c.stroke();return q}
 const chip=(x,c='')=>`<div class="${c}"><i>${x.n}</i><span>${esc(nom(x.p))}</span></div>`,letra=(n,W,max)=>clamp(W/(Math.max(...n.split(' ').map(x=>x.length))*.56),40,max);
 function tombola(){
  const v=S.cfg.ver,o=Q.tom(S,v),u=o.u,dt=u?(now()-u.t)/1000:1e9,ve=dt>=4.5,b=v==='b',L=ve?o.q:o.q.slice(0,-1);
  if(TB?.v!==v){TB={v,b:[],st:'',fo:tambor(),vi:vidrio(),quieto:0};$('tt').textContent=b?'¿Vas o no vas?':'Tómbola de regalos';$('to')._h=null;$('to').className=b?'dos':''}
  $('tf').textContent=o.todos.length?ve||!u?o.faltan.length?`Quedan ${o.faltan.length} ${o.faltan.length===1?'número':'números'} adentro`:'¡Ya salieron todos!':'Girando…':'Faltan los números de la noche';
  if(b){$('tl').textContent='Los 2 jugadores';set($('to'),Array.from({length:Math.max(2,L.length)},(_,i)=>L[i]?`<div class="lugar ya"><i>${L[i].n}</i>${cabeza(L[i].p)}<b style="font-size:${letra(nom(L[i].p),230,58)}px">${esc(nom(L[i].p))}</b></div>`:`<div class="lugar"><i>?</i><b>${i?'Segundo':'Primer'} jugador</b></div>`).slice(-2).join(''))}
  else{$('tl').textContent=L.length?`Ya salieron ${L.length} de ${o.todos.length}`:'Aquí van a salir en orden';set($('to'),L.map((x,i)=>chip(x,ve&&i===L.length-1?'ult':'')).join('')||'<p class="nadie">El primero que salga escoge primero. Todos los números tienen la misma oportunidad.</p>')}
 }
 function carta(st,u,b,dt){
  const e=$('tc'),q=u&&nom(u.p),t=dt<9;
  if(st==='n'){set(e,`<div class="lista0"><b>${b?'Salen 2 números':'¿Ya tienes tu número?'}</b><p>${b?'Esas 2 personas juegan «Vas o no vas». Participan otra vez todos los números.':'Es el lugar en que quedaste en la ladder. Si sale el tuyo, escoges tu regalo.'}</p></div>`);return}
  if(st==='g'){set(e,'<div class="bolota q"><b>?</b></div><div class="quien"><p>¿Quién sigue?</p></div>');if(t)suena('bolas',Math.max(.4,3.6-dt));return}
  if(st==='b'){set(e,`<div class="bolota sal"><b>${u.n}</b></div><div class="quien"><p>¡Salió el ${u.n}!</p></div>`);if(t)suena('sale');return}
  set(e,`<div class="bolota"><b>${u.n}</b></div><div class="quien ya">${muneco(u.p,{},false)}<b style="font-size:${letra(q,420,104)}px">${esc(q)}</b><p>${b?'¡Juega «Vas o no vas»!':'¡Ve a escoger tu regalo!'}</p></div>`);e.querySelector('.m').classList.add('brinca');
  if(t){suena('calla');if(b){suena('gana');confeti(420)}else{suena('record');suena('aplauso',2.4,.6);confeti(150)}}
 }
 function gtom(d){
  if(esc0!=='tombola'||!TB)return;const o=Q.tom(S,TB.v),u=o.u,dt=u?(now()-u.t)/1000:1e9,gi=dt<3.6,b=TB.v==='b',st=!u?'n':gi?'g':dt<4.5?'b':'f',k=st+(u?.k||'')+(u?.p||'');
  if(TB.st!==k){TB.st=k;$('tc')._h=null;carta(st,u,b,dt)}
  /* Bolitas: las que siguen adentro; la que sale se va cuando termina de girar */
  const P=gi?[...o.faltan,u.p]:o.faltan,s=new Set(P),R=clamp(64-P.length*.95,40,56),B=TB.b;let c0=0;
  for(let i=B.length-1;i>=0;i--)if(!s.has(B[i].p)){B.splice(i,1);c0=1}
  for(const p of P)if(!B.some(x=>x.p===p)){const a=Math.random()*TAU,q=Math.random()*200;B.push({p,n:S.num[p],x:Math.cos(a)*q,y:Math.sin(a)*q-40,vx:0,vy:0,a:Math.random()*.8-.4,w:0,r:R,im:bolita(S.num[p],R)});c0=1}
  if(gi||c0)TB.quieto=0;if(TB.quieto>1.2)return;const h=Math.min(.033,d)/3,f=gi?clamp(Math.min(dt*2.2,(3.75-dt)*2.4),0,1):0;let mv=0;
  for(let z=0;z<3;z++){
   for(const q of B){q.vy+=2300*h;if(f){const l=Math.hypot(q.x,q.y)||1,k=f*1500*h;q.vx+=-q.y/l*k+(Math.random()-.5)*f*16000*h;q.vy+=q.x/l*k+(Math.random()-.5)*f*12000*h;if(q.y>RT*.4&&Math.abs(q.x)<RT*.55){q.vy-=f*(12000+Math.random()*16000)*h;q.vx-=q.x*f*6*h}}
    const m=f?.999:.994;q.vx*=m;q.vy*=m;const sp=Math.hypot(q.vx,q.vy);if(sp>1700){q.vx*=1700/sp;q.vy*=1700/sp}q.x+=q.vx*h;q.y+=q.vy*h;q.a+=q.w*h;q.w+=(q.vx/q.r-q.w)*Math.min(1,h*5)}
   for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const p=B[i],q=B[j],x=q.x-p.x,y=q.y-p.y,l=Math.hypot(x,y)||.01,D=p.r+q.r;if(l<D){const nx=x/l,ny=y/l,e=(D-l)/2;p.x-=nx*e;p.y-=ny*e;q.x+=nx*e;q.y+=ny*e;const v=(q.vx-p.vx)*nx+(q.vy-p.vy)*ny;if(v<0){const J=-v*(f?.86:.55);p.vx-=J*nx;p.vy-=J*ny;q.vx+=J*nx;q.vy+=J*ny}}}
   for(const q of B){const l=Math.hypot(q.x,q.y),D=RT-q.r;if(l>D){const nx=q.x/l,ny=q.y/l,v=q.vx*nx+q.vy*ny;q.x=nx*D;q.y=ny*D;if(v>0){const e=f?1.7:1.3;q.vx-=e*v*nx;q.vy-=e*v*ny}}}
  }
  for(const q of B)mv=Math.max(mv,Math.hypot(q.vx,q.vy));TB.quieto=mv<26&&!gi?TB.quieto+d:0;
  const c=$('tb').getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,820,900);c.drawImage(TB.fo,0,0);
  for(const q of B){c.save();c.translate(410+q.x,380+q.y);c.rotate(q.a);c.drawImage(q.im,-q.im.width/2,-q.im.height/2);c.restore()}c.drawImage(TB.vi,0,0);
 }
 /* La misma cuenta que enseña el panel */
 const musica=()=>{if(!son?.lista||!S.cfg)return;son.suspenso(!S.cfg.mf);son.baja(baja(esc0));son.lista(Q.son(S,now()));if(esc0&&esc0!=='vas')son.cama(null,0)};
 /* ---- Motor ---- */
 let ua=0;function cuadro(t){const d=Math.min(.05,(t-ua)/1000);ua=t;if(!Foro.solo()){nieve(t);pintaConf(d);gira();gtom(d)}Foro.cuadro(t);requestAnimationFrame(cuadro)}
 /* El foro se arma al llegar a la recta final, o a los pocos segundos si no está pasando nada */
 let armado=0;const arma=()=>{if(armado||!S.cfg)return;const q=esc0;if(q==='cierre'||q==='fin'||q==='plaza'&&performance.now()>12000||q==='tombola'&&now()-(Q.tom(S,S.cfg.ver).u?.t||0)>9000){armado=1;setTimeout(()=>Foro.prepara(),1500)}};
 const late=()=>{if(!S.cfg)return;escena();arma();if(!$('telon').className||esc0==='rifa')E[esc0]?.pinta();musica()};
 return{
  inicia(o){now=o.now;Foro.inicia({now:o.now,suena});cielo();requestAnimationFrame(cuadro);setInterval(late,200);document.fonts?.ready.then(()=>{if(R)R.base=null})},
  sonido(s){son=s;son?.baja(baja(esc0));musica()},
  recibe(n){const a=S;S=n;if(a.cfg&&esc0==='feria')novedades(a);late()},
  limpia(){cambio++;esc0='';cola.length=0;clearTimeout(lt);lt=0;$('letrero').className='';$('telon').className='';$('fe').replaceChildren();conf=[];suelta()},
  escena:()=>esc0,rifa:()=>R,
  /* No es momento de recargar: rifa o tómbola a medias, o puertas abriéndose */
  ocupada(){const v=S.cfg?.ver,u=v&&v!=='v'&&Q.tom(S,v).u;return!S.cfg||esc0==='rifa'&&!R?.fin||!!u&&now()-u.t<9000||!!$('telon').className||!$('abre').hidden||esc0==='vas'&&Foro.ocupada()},pista:()=>son?.pista?.(),
 };
})();
