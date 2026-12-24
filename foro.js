/* El foro de «Vas o no vas» en la tele: textos, sonidos y qué debe enseñar el escenario 3D en cada momento. Solo lee. */
const Foro=(()=>{
 const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),set=(e,h)=>{if(e._h!==h){e._h=h;e.innerHTML=h}},cls=(e,c)=>{if(e.className!==c)e.className=c};
 const CAIDA=2.15; // segundos que tarda en caerse el escenario de dibujitos
 let S={},now=()=>Date.now(),suena=()=>{},F=null,carga=null,activo=false,T0=-1e9,lento=false,saliendo=false,ul=0,salta=true,vez=0;
 const hechos=new Set(),nom=p=>Q.name(S,p),io=k=>{k=Math.min(1,Math.max(0,k));return k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2};
 /* Se arma antes de usarse, en un momento tranquilo, para que el cambio no se trabe */
 const prepara=()=>carga??=(async()=>{await Promise.all(['700','900'].map(w=>document.fonts.load(w+' 40px Montserrat','$¿'))).catch(()=>{});const m=await import('./foro3d.js?v=3'),f=m.creaForo($('f3'),{valores:MALETAS});await f.calienta();F=f})().catch(e=>{console.warn('foro 3D:',e?.message||e);$('foro').classList.add('plano')});
 const seg=t=>t?(now()-t)/1000:99;
 function estado(){
  const v=Q.vas(S),d=seg(v.t),e=v.e,T=(performance.now()-T0)/1000-CAIDA,s={luz:1,pose:'general',poseT:d,vals:{},idos:{},mio:v.m||0,mioT:e==='abre'&&!v.a.length?d:99,tono:'oro',sel:0,v,d,T};
  for(const x of v.a){const z=seg(x.t);if(x===v.u&&z<TMP.abre)s.ab={n:x.n,v:x.v,alto:x.v>=300?1:0,t:z};else s.idos[x.n]=1;if(z>4.3)s.vals[x.v]=z-4.3}
  if(s.ab&&s.ab.t>TMP.ve&&s.ab.t<5.5)s.tono=s.ab.alto?'mal':'bien';
  if(!s.ab&&v.sel>=1&&v.sel<=12)s.sel=v.sel;
  if(T<9){ /* Se prenden las luces una por una y caen los maletines */
   const p=q=>Math.max(0,1-Math.abs(T-q)*7);s.entra=T;s.vuelo=(T-2.3)/3;s.luz=T<0?.02:T<2.5?.03+.16*(p(1.05)+p(1.31)*.6+p(2)+p(2.26)*.6):Math.min(1,.05+(T-2.5)/2.6)}
  if(!e){s.pose='logo';s.logo=T<9?T>4.15?{t:T-4.15}:null:{t:99};if(T<4.15)s.pose='general'}
  if(e==='pres'){s.pose='lejos';s.tono='fiesta'}
  if(e==='banco'){s.pose='tel';s.tel=d;s.tono='rojo'}
  if(e==='habla'){s.tono='rojo';if(d<.95){s.pose='tel';s.cuelga=d/.9}else s.pose='ofi';s.poseT=d-.95;s.velo=Math.max(0,1-Math.abs(d-.95)*4)}
  /* Cuelga el banquero, corte a negro y de vuelta a los maletines, a media luz y en silencio */
  if(e==='cuelga'){const c=TMP.cuelga;if(d<c){s.pose='ofi';s.colgando=d;s.poseT=9;s.tono='rojo'}else s.callado=1;s.velo=Math.max(0,1-Math.abs(d-c)*3.2)}
  if(e==='oferta'){const z=d-1.15,fin=pesos(v.of);s.pose='pant';s.velo=Math.max(0,1-d*3.4);s.pant={tipo:'oferta',a:'LA BANCA OFRECE',b:z<0?'$ ? ? ?':z<1?'$'+String(Math.floor(1000+9000*Math.random())).slice(0,Math.max(2,String(v.of).length)):fin,c:[['VOY','Acepto '+(z<1?'la oferta':fin)],['NO VOY',v.r<ABREN.length?'Sigo jugando':'Me la juego']],sel:v.sel===VOY?0:v.sel===NOVOY?1:-1,t:d}}
  if(e==='cambio'){s.pose='par';s.par={otro:v.libres[0],t:d};s.marca=v.sel===QUEDA?v.m:v.sel===CAMBIA?v.libres[0]:0}
  if(e==='trato'){s.pose='pant';s.tono='fiesta';s.gana=d-.9<0?undefined:d-.9;s.pant={tipo:'trato',a:'¡'+nom(v.p).toUpperCase()+' SÍ VA!',b:pesos(v.w),pie:'Vendió su maletín en la ronda '+v.r,t:d}}
  if(e==='final'){const o=v.libres[0],z=v.c?d-TMP.cruza:d;s.z=z;if(!v.tr)s.par=v.c&&z<0?{otro:v.c,t:99,cruza:d}:{otro:o,t:99};s.pose=z<0?'par':z<.5&&!v.tr?'par':'final';if(z>=0)s.ab={n:v.m,v:v.f,alto:v.f>=300?1:0,final:1,t:z};if(z>TMP.ffin){const bien=v.tr||v.w>=200;s.tono=bien?'fiesta':'mal';if(bien)s.gana=z-TMP.ffin}}
  return s;
 }
 /* Cada sonido suena una vez, justo cuando toca; si la pantalla se abrió tarde, ya no suena */
 const da=(k,t,en,f,lim=1.2)=>{if(t>=en&&!hechos.has(k)){hechos.add(k);if(t<en+lim)f()}},fx=(n,v,t=0)=>()=>suena('foro',n,v,Math.max(0,t));
 function sonidos(s){
  const v=s.v,e=v.e,k=v.g+'/'+v.x,CAM={'':['cama',.34],pres:['cama',.22],mio:['cama',.5],abre:['cama',s.ab?.16:.5],habla:s.d>1?['banco',.62]:[],oferta:['cama',s.d>2.4?.4:0],cambio:['cama',.5]}[e]||[];
  if(s.T>=9||s.T>5&&!e)suena('cama',CAM[0],CAM[1]||0);
  if(e==='pres')da(k+'n',s.d,.1,fx('nombre',.8));if(v.sel)da(k+'s'+v.sel,0,0,fx('sel',.7));else for(const x of hechos)if(x.startsWith(k+'s'))hechos.delete(x);
  if(e==='abre'&&!v.a.length)da(k+'m',s.d,.3,fx('cruza',.6));
  if(s.ab&&!s.ab.final){const q=v.g+'a'+v.a.length;da(q,s.ab.t,0,fx('abre',.85,s.ab.t),1.5);da(q+'r',s.ab.t,3.15,fx(s.ab.alto?'mal':'bien',.85))}
  if(e==='banco'){const n=Math.floor(s.d/2.4);da(k+'t'+n,s.d,n*2.4,fx('timbre',.75))}
  if(e==='habla')da(k+'h',s.d,.05,()=>suena('sello'));if(e==='cuelga')da(k+'u',s.d,0,fx('cuelga',.9,s.d));if(e==='oferta')da(k+'o',s.d,0,fx('oferta',.9,s.d));if(e==='trato')da(k+'w',s.d,.5,fx('trato',.95));
  if(e==='final'){if(v.c)da(k+'c',s.d,.1,fx('cruza',.8));if(s.z>=0){da(k+'f',s.z,0,fx('final',.9,s.z),3);da(k+'g',s.z,6.25,fx(v.tr?v.f>v.w?'mal':'bien':v.w>=200?'trato':v.w<=20?'poco':'bien',.95))}}
 }
 function textos(s){
  const v=s.v,e=v.e,N=v.p?esc(nom(v.p)):'',z=s.ab?.t;let a='',b='',c='';
  if(e==='mio'){a='12 maletines de oro. El mayor trae '+pesos(MALETAS.at(-1));b=v.sel?`Eligió el ${v.sel}. ¿Es tu decisión final?`:N+', elige tu maletín'}
  if(e==='abre'){a='Ronda '+v.r;if(!v.a.length&&s.d<TMP.mio)b=`El ${v.m} se queda con ${N}`;else if(s.ab){a='Maletín '+s.ab.n;b=z<TMP.ve?'¿Qué trae?':s.ab.alto?`Se fueron ${pesos(s.ab.v)}`:`¡Fuera ${pesos(s.ab.v)}!`;c=z<TMP.ve?'':s.ab.alto?'mal':'bien'}else if(v.faltan<1){b='Viene la oferta de La Banca'}else b=v.sel?`¿Abrimos el ${v.sel}?`:v.faltan===1?`${N}, abre uno más`:`${N}, abre ${v.faltan} maletines`}
  if(e==='banco'){b='Está llamando La Banca';c='mal'}if(e==='habla'){b='La Banca está haciendo su oferta';c='mal'}
  if(e==='cuelga'){const y=s.d<TMP.cuelga;b=y?'La Banca colgó':'La Banca ya tiene su oferta';if(y)c='mal';else a='Ronda '+v.r}
  if(e==='oferta'){a='Quedan '+v.quedan.length+' maletines cerrados';b=v.sel?'¿Es tu decisión final?':N+', ¿vas o no vas?'}
  if(e==='cambio'){const o=v.libres[0];a='Ya nada más quedan 2';b=v.sel===QUEDA?`Se queda con el ${v.m}. ¿Es tu decisión final?`:v.sel===CAMBIA?`Lo cambia por el ${o}. ¿Es tu decisión final?`:`¿Te quedas con el ${v.m} o lo cambias por el ${o}?`}
  if(e==='final'){a=v.tr?'¿Qué había en su maletín?':'La hora de la verdad';b=s.z<TMP.ffin?`Vamos a abrir el ${v.m}`:`El ${v.m} traía ${pesos(v.f)}`}
  if(s.T<9&&e)b=a='';cls($('fbar'),(b?'ve ':'')+c+(v.sel&&!s.ab?' duda':''));if(b){set($('ft1'),a);set($('ft2'),b);$('ft2').style.fontSize=Math.min(62,1060/(b.replace(/&#\d+;/g,'x').length*.60))+'px'}
  /* quiénes juegan */
  const L=e||s.T<6?[]:Q.tom(S,'b').q.slice(-4),H=v.yaj;set($('fcand'),L.length?`<p>${L.some(x=>H[x.p])?L.every(x=>H[x.p])?'Ya jugaron':'¿Quién sigue?':v.hist.length?'Ahora juegan':'Esta noche juegan'}</p><div>`+L.map(x=>`<span class="${H[x.p]?'ya':''}"><i>${x.n}</i><b style="font-size:${Math.min(60,(1120/L.length-190)/(nom(x.p).length*.72))}px">${esc(nom(x.p))}</b>${H[x.p]?`<em>${H[x.p].fun?'Por diversión':'Se llevó '+pesos(H[x.p].w)}</em>`:''}</span>`).join('')+'</div>':'');
  set($('fgran'),e==='pres'?`<div><small>${v.fun?'Ronda por diversión':'Es turno de'}</small><b style="font-size:${Math.min(250,1500/(nom(v.p).length*.72))}px">${N}</b></div>`:'');
  set($('fmio'),e==='abre'&&!s.ab&&(v.a.length||s.d>TMP.mio)||e==='oferta'&&s.d>1.4||e==='cuelga'&&s.d>TMP.cuelga+.4?`Maletín<br>de ${N}`:'');
  const r=e==='final'&&s.z>TMP.ffin+1;set($('fres'),r?`<b style="font-size:${Math.min(76,1100/((nom(v.p).length+16)*.64))}px">${N} se lleva ${pesos(v.w)}</b><span>${v.fun?'Esta ronda fue por diversión':v.tr?v.f<v.w?'¡Hizo buen trato con La Banca!':v.f>v.w?'La Banca se salió con la suya':'Quedaron a mano':v.w>=1000?'¡Le ganó a La Banca!':'Se la jugó hasta el final'}</span>`:'');
 }
 /* Sin 3D (aparato muy sencillo): los mismos maletines, en dibujo fijo */
 function plano(s){const v=s.v,x=n=>v.a.find(q=>q.n===n);set($('fplano'),`<div class="fv">${MALETAS.map(m=>`<i class="${s.vals[m]!==undefined?'no':''}">${pesos(m)}</i>`).join('')}</div><div class="fm">${Array.from({length:12},(_,i)=>i+1).map(n=>{const o=x(n),ve=o&&seg(o.t)>TMP.ve;return`<div class="${ve?'ab':''} ${s.sel===n||s.marca===n?'sel':''} ${v.m===n?'mio':''}">${ve?pesos(o.v):`<img src="objetos/maletin.webp?v=1" alt=""><b>${n}</b>`}</div>`}).join('')}</div>${s.pant?`<div class="fp"><small>${esc(s.pant.a)}</small><b>${esc(s.pant.b)}</b></div>`:s.ab?.final&&s.z>TMP.ve?`<div class="fp"><small>Maletín ${v.m}</small><b>${s.z>TMP.final?pesos(v.f):'?'}</b></div>`:''}`)}
 return{
  inicia(o){now=o.now;suena=o.suena},prepara,
  entra(viene,ok){activo=true;saliendo=false;salta=true;const z=$('set'),f=$('foro'),yo=++vez,si=()=>yo===vez&&ok();f.classList.remove('apaga');suena('foroTrae');const va=()=>{if(!si())return;f.hidden=false;
    if(!viene){T0=-1e9;z.hidden=true;return}const corta=!!Q.vas(S).e;T0=performance.now();z.className='tiembla';suena('foro',corta?'cruza':'entra',.95);setTimeout(()=>{if(si())z.className='cae'},950);setTimeout(()=>{if(si()){z.hidden=true;z.className='';if(corta)T0-=9000;f.classList.add('golpe');setTimeout(()=>f.classList.remove('golpe'),500)}},CAIDA*1000)};
   if(F||!viene){prepara();return va()}Promise.race([prepara(),new Promise(r=>setTimeout(r,9000))]).then(va)},
  sale(pon){const yo=++vez,z=$('set'),f=$('foro');saliendo=true;suena('cama',null,0);f.classList.add('apaga');setTimeout(()=>{if(yo!==vez)return;pon();z.hidden=false;z.className='sube';suena('telon')},520);setTimeout(()=>{if(yo!==vez)return;activo=saliendo=false;suena('cama',null,0);f.hidden=true;f.classList.remove('apaga');z.className='';for(const i of['fcand','fgran','fmio','fres'])set($(i),'')},1500)},
  pinta(n){S=n;if(!activo)return;const s=estado();textos(s);if(!F&&!saliendo)sonidos(s);if($('foro').classList.contains('plano'))plano(s)},
  cuadro(t){if(!activo||!F||$('foro').hidden||t-ul<(lento?240:15.2))return;const d=Math.min(.1,(t-ul)/1000);ul=t;const s=estado();if(!saliendo)sonidos(s);F.pinta(s,t/1000,d,salta);salta=false},
  solo:()=>activo&&$('set').hidden,lento(x){lento=x},ocupada(){const v=Q.vas(S),d=seg(v.t);return(performance.now()-T0)/1000<11||d<(v.e==='final'?12:7)||!!v.sel},tres:()=>F,listo:()=>!!F||$('foro').classList.contains('plano'),
 };
})();
