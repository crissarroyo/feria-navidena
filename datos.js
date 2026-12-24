/* Datos y cuentas. Todo lo que decide moneditas, stock y rifa vive aquí y se valida otra vez en las reglas de la base. */
const PER=3,BASE=10,IDS=['sobre','dulce','b1','b2','b3'],RIFAS=['b1','b2','b3'];
const NOMBRE={sobre:'Sobre negro',dulce:'Bolsita de dulces',b1:'Boleto rifa chica',b2:'Boleto rifa mediana',b3:'Boleto rifa grande'};
const SOBRES=40;
const CFG0=()=>({phase:'lobby',min:60,join:true,items:{sobre:{p:30,l:2,s:SOBRES},dulce:{p:20,l:1,s:25},b1:{p:10,l:3,s:69},b2:{p:20,l:3,s:69},b3:{p:30,l:3,s:69}},gift:{b1:'Regalo chico',b2:'Regalo mediano',b3:'Regalo grande'}});
/* Escenario según cuántos son: si no alcanzan 2 sobres por persona, empieza en 1 */
const escenario=(it,n,t=n)=>({...it,sobre:{...it.sobre,l:it.sobre.s>=n*2?2:1},b1:{...it.b1,s:t*3},b2:{...it.b2,s:t*3},b3:{...it.b3,s:t*3}});
/* Canciones para la tele: archivo, título, título en inglés y segundos. Melodías tradicionales, tocadas para la feria. */
const CANCIONES=[['cascabeles','Cascabeles','Jingle Bells',88.9],['posada','Para pedir posada','',70.0],['entren','Entren, santos peregrinos','',69.9],['campana','Campana sobre campana','',95.2],['deseamos','Te deseamos feliz Navidad','We Wish You a Merry Christmas',53.2],['peces','Los peces en el río','',97.5],['noche','Noche de paz','',87.0],['alegria','Ya llegó la Navidad','Deck the Halls',71.9],['pinata','Dale, dale, dale','La piñata',66.2],['nino','Qué niño es este','Greensleeves',56.8],['nicolas','Viejito Nicolás','Jolly Old Saint Nicholas',75.2],['angeles','Ángeles cantando están','Gloria in excelsis',81.9],['mundo','Al mundo paz','Joy to the World',64.8],['noel','La primera Navidad','The First Noel',58.7],['wenceslao','El buen rey Wenceslao','Good King Wenceslas',83.3],['arbol','Oh, árbol de Navidad','O Tannenbaum',64.8],['descanse','Dios os dé paz, señores','God Rest Ye Merry',66.9],['adeste','Adeste fideles','O Come, All Ye Faithful',91.6],['heraldos','Escuchad el son triunfal','Hark! The Herald Angels Sing',81.8]],ENTRE=1;
/* ---- Vas o no vas ---- */
const MALETAS=[5,10,20,50,100,200,300,500,750,1000,1500,2000],ABREN=[4,3,2,1],pesos=v=>'$'+Number(v||0).toLocaleString('en-US');
/* Segundos desde que producción confirma: cuándo se ve lo de adentro y cuándo se puede seguir. La tele y los celulares usan los mismos. */
const TMP={mio:2.6,ve:3.5,abre:6.3,ofrece:1.4,cuelga:2.35,cruza:2.2,ffin:6.7};
/* Claves de lo que puede ordenar quien dirige sin ser el organizador */
const ORD={quita:201,empieza:202,ok:203,llama:204,contesta:205,cuelga:206,ofrece:207,ver:208,otro:209,otros:210,saca:211,regresa:212,tombola:213,juego:214};
const VOY=101,NOVOY=102,QUEDA=103,CAMBIA=104,azar=n=>crypto.getRandomValues(new Uint32Array(1))[0]%n;
const up10=v=>Math.ceil(v/10)*10,TS={'.sv':'timestamp'};
const Q={
 name:(S,p)=>(S.names||{})[p]||'?',
 plays:(S,p,d)=>Object.values(S.plays?.[p]?.[d]||{}).length,
 total:(S,p)=>DOORS.reduce((a,d)=>a+Q.plays(S,p,d.id),0),
 end:S=>S.cfg?.startAt?S.cfg.startAt+S.cfg.min*6e4:0,
 over:(S,now)=>S.cfg?.phase==='final'||S.cfg?.phase==='play'&&now>=Q.end(S),
 money(S,p,now){const w=S.wallet?.[p]||{},e=w.e||0,s=w.sp||0,fin=Q.total(S,p)>=DOORS.length*PER||Q.over(S,now);return{e,s,fin,have:Math.max(0,(fin?up10(e):e)-s)}},
 sold:(S,i)=>S.sold?.[i]?.c||0,
 mine:(S,p,i)=>Object.values(S.buys?.[p]?.[i]||{}),
 best:(S,p,d)=>Math.max(0,...Object.values(S.plays?.[p]?.[d]||{}).map(x=>x.s)),
 ladder:S=>Object.keys(S.players||{}).filter(p=>S.names?.[p]).map(p=>({p,t:DOORS.reduce((a,d)=>a+Q.best(S,p,d.id),0)})).sort((a,b)=>b.t-a.t||(a.p<b.p?-1:1)),
 tickets(S,r){const a=[];for(const p in S.buys||{})for(const b of Object.values(S.buys[p][r]||{}))a[b.num-1]=p;return a},
 /* Número de la noche: el lugar en que quedó cada quien en la ladder */
 num:(S,p)=>S.num?.[p]||0,
 /* Reparte los números. Los que ya existen no cambian; quien llega tarde sigue después del último */
 numeros(S){const u={};let m=Math.max(0,...Object.values(S.num||{}));for(const{p,t}of Q.ladder(S))if((t||S.players[p].uid)&&!S.num?.[p])u['num/'+p]=++m;return u},
 /* Tómbola: q en el orden en que salieron, faltan los que siguen adentro. Los jugadores de «Vas o no vas» salen por tandas:
    ahí q trae solo los de la tanda de ahorita (los que salieron después de vas/dt) y todas los trae a todos */
 tom(S,v){const T=S.tom||{},todas=Object.entries(T[v]||{}).filter(x=>x[1]?.p).sort((a,b)=>a[0]-b[0]).map(([k,x])=>({k:+k,...x})),q=v==='b'?todas.filter(x=>x.t>(S.vas?.dt||0)):todas,ya=new Set(todas.map(x=>x.p)),todos=Object.keys(S.num||{}).filter(p=>S.names?.[p]).sort((a,b)=>S.num[a]-S.num[b]);return{q,u:q.at(-1),todas,k:todas.at(-1)?.k||0,todos,faltan:todos.filter(p=>!ya.has(p)&&!T.x?.[p])}},
 /* Qué canción va y en qué segundo: la tele y el panel sacan la misma cuenta */
 son(S,now){const s=S.cfg?.son||{},n=CANCIONES.length,L=CANCIONES.map(c=>c[3]+ENTRE),T=L.reduce((a,b)=>a+b,0),on=s.on!==false;let i=Math.max(0,CANCIONES.findIndex(c=>c[0]===s.k)),t=((on?now:s.p||now)-(s.t||0))/1000;t=(t%T+T)%T;while(t>=L[i]){t-=L[i];i=(i+1)%n}return{i,t,on,v:s.v??70}},
 /* Cómo va el juego. La elección del jugador llega en su propio renglón (players/p/t) como paso × 1000 + lo que eligió; la de producción, en vas/s */
 vas(S){
  const v=S.vas||{},hist=Object.entries(v.h||{}).map(([g,x])=>({g,...x})).sort((x,y)=>(x.t||0)-(y.t||0)),a=Object.entries(v.a||{}).filter(x=>x[1]).map(([k,x])=>({k:+k.slice(1),...x})).sort((x,y)=>x.k-y.k),r=v.r||1,antes=ABREN.slice(0,r-1).reduce((s,n)=>s+n,0),ya=new Set(a.map(x=>x.n)),fue=new Set(a.map(x=>x.v)),quedan=MALETAS.filter(m=>!fue.has(m)),libres=Array.from({length:12},(_,i)=>i+1).filter(n=>n!==v.m&&!ya.has(n));
  const cod=t=>{const c=Math.round((t||0)-(v.x||0)*1000);return(v.e==='mio'||v.e==='abre'&&libres.length>1)&&libres.includes(c)||v.e==='oferta'&&(c===VOY||c===NOVOY)||v.e==='cambio'&&(c===QUEDA||c===CAMBIA)?c:0},s1=cod(v.s),s2=v.p?cod(S.players?.[v.p]?.t):0;
  return{...v,e:v.p?v.e||'':'',a,u:a.at(-1),r,faltan:ABREN[r-1]-(a.length-antes),quedan,libres,sel:s1||s2,mia:!s1&&!!s2,of:v.o?.['r'+r]?.m,hist,yaj:Object.fromEntries(hist.filter(h=>h.t>(v.dt||0)&&!h.fun).map(h=>[h.p,h])),nuevos:Q.tom(S,'b').q.filter(x=>x.t>(v.j||0))}},
 /* Quién dirige: la persona a quien el organizador le pasó el control, mientras siga adentro con su celular */
 dir(S){const p=S.cfg?.pres,j=S.players?.[p];return p&&S.names?.[p]&&j?.uid&&j.uid!=='bot'?p:''},
 /* Orden pendiente de quien dirige. Llega como la elección del jugador: en su renglón (players/p/t), como paso × 1000 + clave */
 orden(S){const D=Q.dir(S),x=S.vas?.x||0,c=D?Math.round((S.players[D].t||0)-x*1000):0,q=n=>'p'+String(n).padStart(2,'0');if(!(c>200&&c<500))return null;if(c>300)return{x,c,D,a:'juega',p:q(c%100),fun:c>400};if(c>240)return c<245?{x,c,D,a:'elige',n:c-140}:null;if(c>220)return c<233?{x,c,D,a:'elige',n:c-220}:null;const a=Object.keys(ORD).find(k=>ORD[k]===c);return a?{x,c,D,a}:null},
 /* Oferta del banco: el promedio de lo que queda, cada ronda más cerca de lo justo, con un regateo que sale del propio juego */
 oferta(v){const q=v.quedan,x=q.reduce((a,b)=>a+b,0)/q.length*[.4,.58,.78,.94][v.r-1]*(.94+.12*parseInt(sha256(v.g+'|'+v.r).slice(0,6),16)/0xffffff),p=x<10?1:x<150?5:x<1000?10:50;return Math.max(q[0],Math.min(q.at(-1),Math.round(x/p)*p))},
 result(S,r){ /* suma de los números revelados que coinciden con su sello */
  const R=S.raffle?.[r]||{},l=[];for(const p of Object.keys(R.commit||{}).sort()){const v=R.reveal?.[p];if(v&&sha256(p+'|'+v.n+'|'+v.s)===R.commit[p].h)l.push({p,n:v.n})}
  /* N se congela al girar: reabrir la tienda después no cambia al ganador */
  const sum=l.reduce((a,x)=>a+x.n,0),t=Q.tickets(S,r).slice(0,R.N??1e9),N=t.length;return{l,sum,t,N,win:N&&sum?(sum-1)%N+1:0}},
};
/* Cada acción arma un solo paquete de cambios que la base acepta completo o rechaza completo */
const W={
 play(S,p,d,s,c){const n=Q.plays(S,p,d)+1,w=S.wallet?.[p]||{};return{['plays/'+p+'/'+d+'/'+n]:{s,c,t:TS},['wallet/'+p+'/e']:(w.e||0)+c,['wallet/'+p+'/le']:d+'/'+n}},
 buy(S,p,i){const k=Q.mine(S,p,i).length+1,w=S.wallet?.[p]||{},it=S.cfg.items[i],num=Q.sold(S,i)+1;
  return{['buys/'+p+'/'+i+'/'+k]:{num,p:it.p,t:TS},['wallet/'+p+'/sp']:(w.sp||0)+it.p,['wallet/'+p+'/ls']:i+'/'+k,['sold/'+i]:{c:num,by:p+'/'+i+'/'+k}}},
 /* Pasos de «Vas o no vas»: todos los da producción */
 vas(S,k,d={}){
  const v=Q.vas(S),b={'vas/x':(v.x||0)+1,'vas/t':TS,'vas/s':null},n=v.sel,sale=(w,e,f={})=>({...b,'vas/e':e,'vas/w':w,['vas/h/'+v.g]:{p:v.p,w,t:TS,...(v.fun?{fun:true}:{})},...f}),cual=()=>v.quedan[azar(v.quedan.length)];
  if(k==='juega')return{...b,'vas/g':Math.random().toString(36).slice(2,10),'vas/p':d.p,'vas/fun':d.fun||null,'vas/e':'pres','vas/r':1,'vas/m':null,'vas/a':null,'vas/o':null,'vas/w':null,'vas/f':null,'vas/c':null,'vas/tr':null,'vas/j':TS};
  /* Tanda nueva: se regresa a la tómbola en limpio. Si ya casi no quedan números, vuelven a entrar todos. */
  if(k==='otros')return{...b,'vas/e':null,'vas/p':null,'vas/dt':TS,'cfg/ver':'b','cfg/raf':null,...(Q.tom(S,'b').faltan.length<2?{'tom/b':null}:{})};
  /* Al pasar de la tómbola al juego: si salieron jugadores nuevos, lo anterior ya no cuenta */
  if(k==='entra')return v.nuevos.length?{...b,'vas/e':null,'vas/p':null,'vas/dt':Math.min(...v.nuevos.map(x=>x.t))-1}:null;
  if(k==='quita')return{'vas/x':b['vas/x'],'vas/s':null};
  if(k==='elige')return{'vas/s':(v.x||0)*1000+d.c};
  if(k==='otro')return{...b,'vas/e':null,'vas/p':null};
  if(k==='empieza')return v.e==='pres'&&{...b,'vas/e':'mio'};
  if(k==='llama')return v.e==='abre'&&v.faltan<1&&{...b,'vas/e':'banco'};
  if(k==='contesta')return v.e==='banco'&&{...b,'vas/e':'habla'};
  if(k==='cuelga')return v.e==='habla'&&{...b,'vas/e':'cuelga'};
  if(k==='ofrece')return(v.e==='cuelga'||v.e==='habla')&&{...b,'vas/e':'oferta',['vas/o/r'+v.r]:{m:Q.oferta(v),t:TS}};
  if(k==='ver')return v.e==='trato'&&{...b,'vas/e':'final','vas/tr':true,'vas/f':cual()};
  if(k!=='ok'||!n)return null;
  if(v.e==='mio')return{...b,'vas/e':'abre','vas/m':n};
  if(v.e==='abre'&&v.faltan>0)return{...b,['vas/a/a'+(v.a.length+1)]:{n,v:cual(),t:TS}};
  if(v.e==='oferta')return n===VOY?sale(v.of,'trato'):{...b,...(v.r<ABREN.length?{'vas/e':'abre','vas/r':v.r+1}:{'vas/e':'cambio'})};
  if(v.e==='cambio'){const f=cual();return sale(f,'final',{'vas/f':f,...(n===CAMBIA?{'vas/m':v.libres[0],'vas/c':v.m}:{})})}
  return null},
 /* Saca un número de la tómbola, todos con la misma oportunidad */
 saca(S,v){const o=Q.tom(S,v),p=o.faltan[azar(o.faltan.length)];return{['tom/'+v+'/'+(o.k+1)]:{p,n:S.num[p],t:TS}}},
 /* Lo que puede hacer quien dirige. Solo con permiso (cfg/presx) saca más jugadores; sin él, las rondas extra son por diversión.
    El paso siempre avanza, así que una orden nunca se cumple dos veces. */
 orden(S,o,now){
  const v=Q.vas(S),x=(v.x||0)+1,ex=!!S.cfg.presx,T=Q.tom(S,'b'),en=S.cfg.ver,quieta=!T.u||now-T.u.t>5000,suelto=['','final','trato'].includes(v.e);
  if(S.cfg.phase!=='final'||o.x!==x-1)return null;
  if(o.a==='otros')return ex&&(en==='v'||en==='b'&&quieta)?W.vas(S,'otros'):null;
  if(en==='b')return!ex||!quieta?null:o.a==='saca'?T.faltan.length?{...W.saca(S,'b'),'vas/x':x}:null:o.a==='regresa'?T.u?{['tom/b/'+T.u.k]:null,'vas/x':x}:null:o.a==='juego'?{'cfg/ver':'v','cfg/raf':null,...W.vas(S,'entra'),'vas/x':x}:null;
  if(en!=='v')return null;
  if(o.a==='tombola')return ex?{'cfg/ver':'b','cfg/raf':null,'vas/x':x}:null;
  if(o.a==='juega')return suelto&&S.names?.[o.p]&&(S.players?.[o.p]?.uid||T.q.some(w=>w.p===o.p))?W.vas(S,'juega',{p:o.p,fun:o.fun||!T.q.some(w=>w.p===o.p&&!v.yaj[w.p])}):null;
  if(o.a==='elige')return(['mio','abre'].includes(v.e)?v.libres.includes(o.n):v.e==='oferta'?o.n===VOY||o.n===NOVOY:v.e==='cambio'&&(o.n===QUEDA||o.n===CAMBIA))?{'vas/x':x,'vas/s':x*1000+o.n}:null;
  return['quita','empieza','ok','llama','contesta','cuelga','ofrece','ver','otro'].includes(o.a)?W.vas(S,o.a):null},
 why(S,p,i,now){const it=S.cfg.items[i],m=Q.money(S,p,now),n=Q.mine(S,p,i).length;
  return S.cfg.phase!=='play'?'Cerrado':Q.sold(S,i)>=it.s?'Agotado':n>=it.l?'Ya llevas '+n:m.have<it.p?'Faltan '+(it.p-m.have):''},
};
/* Relevo: cumple las órdenes de quien dirige. Corre donde está abierta la cuenta del organizador: la PC de la tele (de inmediato)
   y su celular (un poquito después, por si la PC no contesta) */
function relevo(db,lee,espera=0){
 let hecho='',yo='',t=0;const clave=o=>o?o.D+'/'+o.x+'/'+o.c:'';
 const cumple=async k=>{if(espera)try{await db.fresco()}catch(e){yo='';return}const S=lee(),o=S?.cfg?Q.orden(S):null;yo='';if(!o||clave(o)!==k||k===hecho)return;const u=W.orden(S,o,db.now());if(!u)return;hecho=k;try{await db.update(u)}catch(e){console.warn('relevo',e?.message||e);hecho=''}};
 return()=>{const S=lee();if(!S?.cfg||!db.admin())return;const k=clave(Q.orden(S));if(!k||k===hecho||k===yo)return;yo=k;clearTimeout(t);if(espera)t=setTimeout(cumple,espera,k);else cumple(k)};
}
/* SHA-256 corto (sirve igual en todos los celulares) */
function sha256(s){
 const K=[],H=[];let n=2;const fr=x=>(x-Math.floor(x))*4294967296|0;for(;K.length<64;n++){let ok=1;for(let i=2;i*i<=n;i++)if(n%i===0){ok=0;break}if(ok){if(H.length<8)H.push(fr(Math.sqrt(n)));K.push(fr(Math.cbrt(n)))}}
 const b=[...new TextEncoder().encode(s)],L=b.length*8;b.push(128);while(b.length%64!==56)b.push(0);for(let i=7;i>=0;i--)b.push(i>3?0:L>>>i*8&255);
 const r=(x,k)=>x>>>k|x<<32-k;
 for(let o=0;o<b.length;o+=64){const w=[];for(let i=0;i<64;i++)w[i]=i<16?b[o+i*4]<<24|b[o+i*4+1]<<16|b[o+i*4+2]<<8|b[o+i*4+3]:w[i-16]+(r(w[i-15],7)^r(w[i-15],18)^w[i-15]>>>3)+w[i-7]+(r(w[i-2],17)^r(w[i-2],19)^w[i-2]>>>10)|0;
  let[a,B,c,d,e,f,g,h]=H;for(let i=0;i<64;i++){const t=h+(r(e,6)^r(e,11)^r(e,25))+(e&f^~e&g)+K[i]+w[i]|0,u=(r(a,2)^r(a,13)^r(a,22))+(a&B^a&c^B&c)|0;h=g;g=f;f=e;e=d+t|0;d=c;c=B;B=a;a=t+u|0}
  [a,B,c,d,e,f,g,h].forEach((v,i)=>H[i]=H[i]+v|0)}
 return H.map(v=>(v>>>0).toString(16).padStart(8,'0')).join('');
}
const LS={get(k,d){try{const v=localStorage.getItem('feria-'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('feria-'+k,JSON.stringify(v))}catch(e){}}};

/* Base local para el modo de prueba: vive en este navegador */
function localDB(){
 let st=LS.get('demo',{}),cb=()=>{};const ch=typeof BroadcastChannel!=='undefined'?new BroadcastChannel('feria'):null;
 let uid=LS.get('uid');if(!uid){uid='u'+Math.random().toString(36).slice(2,9);LS.set('uid',uid)}
 if(ch)ch.onmessage=e=>{st=e.data;cb(st)};
 const ts=v=>v&&typeof v==='object'?v['.sv']?Date.now():Object.fromEntries(Object.entries(v).map(([k,x])=>[k,ts(x)])):v;
 return{demo:true,uid:()=>uid,admin:()=>true,now:()=>Date.now(),on(f){cb=f;f(st)},online:()=>true,async fresco(){},
  async update(u){st=JSON.parse(JSON.stringify(st));for(const k in u){const p=k.split('/');let o=st;for(let i=0;i<p.length-1;i++)o=o[p[i]]=o[p[i]]&&typeof o[p[i]]==='object'?o[p[i]]:{};if(u[k]===null)delete o[p.at(-1)];else o[p.at(-1)]=ts(u[k])}LS.set('demo',st);if(ch)ch.postMessage(st);cb(st)},
  async login(){}};
}
/* Base real en Firebase */
async function fireDB(conf){
 const v='https://www.gstatic.com/firebasejs/12.7.0/',[A,U,D]=await Promise.all([import(v+'firebase-app.js'),import(v+'firebase-auth.js'),import(v+'firebase-database.js')]);
 const app=A.initializeApp(conf),au=U.getAuth(app),db=D.getDatabase(app),root=D.ref(db,'feria24');let off=0,adm=false,net=false,cb=()=>{},st={},un=null;
 D.onValue(D.ref(db,'.info/serverTimeOffset'),s=>off=s.val()||0);D.onValue(D.ref(db,'.info/connected'),s=>{net=!!s.val();cb(st)});
 const check=async()=>{try{await D.get(D.ref(db,'adm'));adm=true}catch(e){adm=false}cb(st)};
 const listen=()=>{if(un)un();un=D.onValue(root,s=>{st=s.val()||{};cb(st)},()=>setTimeout(listen,2000))};
 await au.authStateReady();if(!au.currentUser)await U.signInAnonymously(au);if(!au.currentUser.isAnonymous)await check();
 return{uid:()=>au.currentUser?.uid,admin:()=>adm,now:()=>Date.now()+off,online:()=>net,on(f){cb=f;listen()},update:u=>D.update(root,u),
  /* Pregunta algo a la base: cuando contesta, ya llegó todo lo anterior */
  fresco:()=>D.get(D.ref(db,'adm')),
  async login(){const g=new U.GoogleAuthProvider();
   try{au.currentUser?.isAnonymous?await U.linkWithPopup(au.currentUser,g):await U.signInWithPopup(au,g)}
   catch(e){const c=U.GoogleAuthProvider.credentialFromError(e);if(e.code==='auth/credential-already-in-use'&&c)await U.signInWithCredential(au,c);else throw e}
   await au.currentUser.getIdToken(true);await new Promise(r=>setTimeout(r,600));listen();await check();if(!adm)throw new Error('Esa cuenta no es la del administrador.')}};
}
