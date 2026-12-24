/* Sonidos hechos al momento y las pistas de villancicos de la carpeta musica */
function hazSonido(ac){
 const sal=ac.createDynamicsCompressor(),tot=ac.createGain(),fx=ac.createGain(),mus=ac.createGain(),red=ac.createGain();
 sal.threshold.value=-14;sal.ratio.value=5;fx.connect(tot);red.connect(tot);mus.connect(tot);tot.connect(sal);sal.connect(ac.destination);mus.gain.value=.5;
 const T=()=>ac.currentTime+.01,H=m=>440*2**((m-69)/12);
 const rb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);{const d=rb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 const nota=(f,t,d,v,o={})=>{const s=ac.createOscillator(),g=ac.createGain();s.type=o.tipo||'sine';s.frequency.setValueAtTime(f,t);if(o.a)s.frequency.exponentialRampToValueAtTime(o.a,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+(o.at||.004));if(o.sos)g.gain.setValueAtTime(v,t+d*o.sos);g.gain.exponentialRampToValueAtTime(.0004,t+d);let n=s;if(o.lp){const l=ac.createBiquadFilter();l.type='lowpass';l.frequency.setValueAtTime(o.lp*.5,t);l.frequency.linearRampToValueAtTime(o.lp,t+.07);n.connect(l);n=l}n.connect(g);g.connect(o.en||fx);s.start(t);s.stop(t+d+.03)};
 const ruido=(t,d,v,f,o={})=>{const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=rb;s.loop=true;b.type=o.tipo||'bandpass';b.Q.value=o.q||1;b.frequency.setValueAtTime(f,t);if(o.a)b.frequency.exponentialRampToValueAtTime(o.a,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+(o.at||.003));g.gain.exponentialRampToValueAtTime(.0004,t+d);s.connect(b);b.connect(g);g.connect(o.en||fx);s.start(t,Math.random()*1.5);s.stop(t+d+.03)};
 const campana=(m,t,d,v,en)=>{const f=H(m);nota(f,t,d,v,{en});nota(f*2.76,t,d*.5,v*.35,{en});nota(f*5.4,t,d*.22,v*.18,{en})};
 const cascabel=(t,v=.05,en)=>{for(const f of[5200,6700,8100])ruido(t,.09,v,f,{q:14,en})};
 const metal=(m,t,d,v)=>{for(const k of[-4,5])nota(H(m)*2**(k/1200),t,d,v,{tipo:'sawtooth',lp:2400,at:.025,sos:.7})};
 const timbal=(t,v=.5,m=43)=>{nota(H(m)*1.5,t,.55,v,{a:H(m)});ruido(t,.06,v*.3,300)};
 const lim={};const cada=(k,ms)=>{const n=performance.now();if(n-(lim[k]||0)<ms)return false;lim[k]=n;return true};
 const X={ac,nodos:{fx,mus,red,tot},
  llega(n){const t=T(),e=[72,74,76,79,81,84];nota(300,t,.16,.2,{a:720});campana(e[n%6],t+.13,.7,.16);cascabel(t+.14,.04)},
  moneda(){if(!cada('mo',130))return;const t=T();campana(90,t,.16,.12);campana(97,t+.07,.34,.14)},
  canje(){if(!cada('ca',160))return;const t=T();campana(76,t,.4,.1);campana(83,t+.09,.5,.1);ruido(t,.12,.05,2600)},
  record(){const t=T();[72,76,79,84].forEach((m,i)=>metal(m,t+i*.1,i===3?.7:.14,.07));cascabel(t+.32,.08)},
  aviso(){const t=T();campana(79,t,1.3,.22);campana(72,t+.32,1.6,.22)},
  telon(){ruido(T(),.6,.7,380,{a:2400,at:.18});},
  puertas(){const t=T();ruido(t,.9,.12,200,{a:900,at:.3});[60,64,67,72].forEach((m,i)=>{metal(m,t+.35+i*.13,i===3?1.5:.18,.09)});for(const m of[64,67,76])metal(m,t+.74,1.5,.05);timbal(t+.74,.5,36);for(let i=0;i<14;i++)campana(84+[0,2,4,7,9,12][i%6],t+.8+i*.06,.6,.05);cascabel(t+.74,.12)},
  reloj(i){const t=T();nota(i%2?900:1250,t,.06,.5,{tipo:'triangle'});ruido(t,.03,.3,3000)},
  cierre(){const t=T();for(const k of[0,.9,1.8])campana(55,t+k,2.4,.3)},
  lugar(n){const t=T();timbal(t,.5,n===1?36:43);const a={3:[60,64,67],2:[62,67,71],1:[64,67,72,76]}[n];a.forEach(m=>metal(m,t+.05,n===1?1.8:.7,.07));if(n===1){cascabel(t+.05,.12);X.aplauso(2.6,.5)}},
  sello(){if(!cada('se',90))return;const t=T();ruido(t,.05,.5,1700);nota(520,t,.1,.3,{tipo:'triangle',a:780})},
  voltea(n){const t=T();ruido(t,.05,.45,2400);campana(64+n%20,t+.03,.4,.2)},
  tic(k,v=.2){const t=T();nota(k,t,.055,v*1.7,{tipo:'triangle',a:k*.7});ruido(t,.025,v,4200)},
  redoble(d){const t=T(),n=Math.floor(d*19);red.gain.cancelScheduledValues(t);red.gain.setValueAtTime(1,t);for(let i=0;i<n;i++){const u=i/n;ruido(t+i/19+Math.random()*.008,.075,.14+.75*u*u,230+90*(i%2),{q:.8,en:red})}},
  latido(){timbal(T(),.55,33)},
  calla(){const t=ac.currentTime;red.gain.cancelScheduledValues(t);red.gain.setValueAtTime(red.gain.value,t);red.gain.linearRampToValueAtTime(0,t+.06)},
  para(){X.calla();const t=T();ruido(t,1.5,.2,7000,{tipo:'highpass'});timbal(t,.7,36)},
  gana(){const t=T(),s=[[67,0,.13],[67,.15,.13],[67,.3,.13],[72,.45,.45],[67,.92,.2],[72,1.15,1.9]];for(const[m,k,d]of s){metal(m,t+k,d,.1);metal(m-5,t+k,d,.05)}for(const m of[60,64,76,79])metal(m,t+1.15,1.9,.05);timbal(t+.45,.5,36);timbal(t+1.15,.7,36);ruido(t+1.15,1.8,.12,7000,{tipo:'highpass'});for(let i=0;i<20;i++)campana([84,88,91,96][i%4],t+1.25+i*.07,.6,.045);X.aplauso(5,1)},
  /* Bolitas dando vueltas: madera contra vidrio, más rápido al arrancar */
  bolas(d=3.6){const t=T(),n=Math.floor(d*17);red.gain.cancelScheduledValues(t);red.gain.setValueAtTime(1,t);for(let i=0;i<n;i++){const u=i/n,k=t+u*d+Math.random()*.05,f=900+Math.random()*1300;nota(f,k,.05,.13*(1-.45*u),{tipo:'triangle',a:f*.6,en:red});ruido(k,.03,.16*(1-.4*u),2600+Math.random()*1800,{q:3,en:red})}},
  sale(){const t=T();nota(240,t,.22,.35,{a:980});ruido(t,.09,.3,1500);[72,76,79,84,88].forEach((m,i)=>campana(m,t+.2+i*.085,.9,.13));cascabel(t+.62,.1)},
  aplauso(d=4,v=1){const t=T();for(let i=0;i<d*55;i++){const u=Math.random();ruido(t+.2+u*d,.03+Math.random()*.02,v*(.14+.22*Math.random())*Math.min(1,(1-u)*2.2),900+Math.random()*1500,{q:1.4})}ruido(t+.1,d,v*.16,900,{q:.6,at:.5})},
 };
 /* Villancicos de siempre en cajita de música: [nota, tiempos] y acordes por compás */
 const C={c:[48,55,60],f:[53,57,60],g:[55,59,62],d:[50,57,62],a:[57,60,64]},E=.5;
 const cas=[[76,1],[76,1],[76,2],[76,1],[76,1],[76,2],[76,1],[79,1],[72,1.5],[74,E],[76,4],[77,1],[77,1],[77,1.5],[77,E],[77,1],[76,1],[76,1],[76,E],[76,E]];
 const CANTOS=[
  {bpm:176,com:4,n:[...cas,[76,1],[74,1],[74,1],[76,1],[74,2],[79,2],...cas,[79,1],[79,1],[77,1],[74,1],[72,4]],ac:'c c c c f c d g c c c c f c g c'},
  {bpm:150,com:4,n:(()=>{const a=[[79,1.5],[77,E],[76,1],[74,1],[72,1],[74,1],[76,1],[72,1],[74,E],[76,E],[77,E],[74,E],[76,1.5],[74,E],[72,1],[71,1],[72,2]];return[...a,...a,[74,1.5],[76,E],[77,1],[74,1],[76,1.5],[77,E],[79,1],[74,1],[76,E],[78,E],[79,1],[81,E],[83,E],[84,1],[83,1],[81,1],[79,2],[79,1.5],[77,E],[76,1],[74,1],[72,1],[74,1],[76,1],[72,1],[81,E],[81,E],[81,E],[81,E],[79,1.5],[77,E],[76,1],[74,1],[72,2]]})(),ac:'c c g c c c g c g c g g c c f c'},
  {bpm:112,com:3,n:(()=>{const a=[[79,1.5],[81,E],[79,1],[76,3]],b=[[81,2],[81,1],[84,1.5],[83,E],[81,1],...a];return[...a,...a,[86,2],[86,1],[83,3],[84,2],[84,1],[79,3],...b,...b,[86,2],[86,1],[89,1.5],[86,E],[83,1],[84,3],[88,3],[84,1.5],[79,E],[76,1],[79,1.5],[77,E],[74,1],[72,6]]})(),ac:'c c c c g g c c f f c c f f c c g g c c c g c c'}];
 let ci=0,ni=0,tn=0,bi=0,tb=0,vivo=false,caja=!!ac.startRendering;
 /* La cajita de música solo toca si las pistas no se pudieron bajar */
 const sigue=()=>{if(!vivo||!caja)return;const lim=ac.currentTime+.5;while(tn<lim||tb<lim){const s=CANTOS[ci],q=60/s.bpm;if(ni<s.n.length&&(tn<=tb||bi>=s.a.length)){const[m,d]=s.n[ni++];campana(m,tn,Math.min(2,.5+d*q),.1,mus);tn+=d*q}
   else if(bi<s.a.length){const a=C[s.a[bi++]];nota(H(a[0]),tb,q*1.6,.13,{tipo:'triangle',en:mus});for(let k=1;k<s.com;k++){if(s.com===4&&k===2)nota(H(a[0]+7),tb+k*q,q*1.2,.09,{tipo:'triangle',en:mus});for(const m of a.slice(1))nota(H(m),tb+k*q,q*.9,.03,{en:mus})}if(s.com===4)for(let k=0;k<4;k++)cascabel(tb+k*q,.018,mus);tb+=q*s.com}
   else{ci=(ci+1)%CANTOS.length;ni=bi=0;tn=tb=Math.max(tn,tb)+1.2}}};
 CANTOS.forEach(s=>s.a=s.ac.split(' '));
 let sus=true,kb=1,kv=1,el=null,cual=-1,puesta=-1,espera=0;const urls=[];
 const nivel=(s=.3)=>{mus.gain.setTargetAtTime(vivo?.36*kb*kv:0,ac.currentTime,s);X.nodos.cama?.gain.setTargetAtTime(vivo&&sus?Math.min(1.3,kv):0,ac.currentTime,s)};
 X.musica=on=>{vivo=on;const t=ac.currentTime;mus.gain.cancelScheduledValues(t);nivel(.15);if(on&&tn<t){ni=bi=0;tn=tb=t+.15}if(!on)el?.pause()};
 X.suspenso=v=>{if(sus!==v){sus=v;nivel(.4)}};X.camas=()=>Object.keys(fl);
 X.baja=k=>{if(kb!==k){kb=k;nivel(.4)}};
 /* Pistas: se bajan completas para que un corte de internet no las pare */
 const trae=i=>urls[i]??=fetch('musica/'+CANCIONES[i][0]+'.mp3?v=1').then(r=>{if(!r.ok)throw Error(r.status);return r.blob()}).then(b=>URL.createObjectURL(b)).catch(e=>{urls[i]=undefined;throw e});
 let bajando=false;const todas=async i=>{if(bajando)return;bajando=true;for(let k=1;k<CANCIONES.length;k++)for(let v=0;v<20;v++)try{await trae((i+k)%CANCIONES.length);break}catch(e){await new Promise(r=>setTimeout(r,6000))}};
 X.lista=q=>{ /* q = Q.son: qué canción va y en qué segundo */
  const v=(q.v/70)**1.5;if(kv!==v){kv=v;nivel()}if(!el){if(!ac.createMediaElementSource)return;el=new Audio();ac.createMediaElementSource(el).connect(mus)}
  if(!vivo||!q.on){el.pause();caja=false;return}const d=CANCIONES[q.i][3];
  if(cual!==q.i){if(performance.now()<espera)return;const i=cual=q.i;el.pause();trae(i).then(u=>{if(cual!==i)return;caja=false;puesta=i;el.src=u;el.load();todas(i)}).catch(()=>{if(cual===i){cual=-1;espera=performance.now()+5000;caja=true}});return}
  if(puesta!==q.i||el.readyState<1)return;if(q.t<d-.4){if(Math.abs(el.currentTime-q.t)>1.2)el.currentTime=q.t;if(el.paused)el.play().catch(()=>{})}
 };X.pista=()=>({cual,t:el?.currentTime,suena:!!el&&!el.paused,caja,bajadas:urls.filter(Boolean).length});
 /* Foro de «Vas o no vas»: golpes, público y camas que se repiten. Se bajan completos antes de usarse. */
 const FORO=['cama','entra','nombre','sel','abre','bien','mal','timbre','banco','oferta','trato','final','poco','cruza','cuelga'],fb={},fl={},DUR={cama:36.923,banco:9.6},gfx=ac.createGain(),gca=ac.createGain();gfx.connect(tot);gca.connect(tot);
 const trF=n=>fb[n]??=fetch('musica/foro/'+n+'.mp3?v=1').then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(b=>ac.decodeAudioData(b)).catch(e=>{delete fb[n];return null}),nace=(b,v,g,lazo,en=0)=>{const s=ac.createBufferSource(),k=ac.createGain();s.buffer=b;if(lazo){s.loop=true;s.loopEnd=Math.min(b.duration,lazo)}k.gain.value=v;s.connect(k);k.connect(g);s.start(ac.currentTime+.01,en);return{s,k}};
 X.foroTrae=()=>FORO.reduce((p,n)=>p.then(()=>trF(n)),Promise.resolve());
 X.foro=(n,v=1,en=0)=>{const t=performance.now();trF(n).then(b=>{const q=en+(performance.now()-t)/1000;if(b&&q-en<1.5&&q<b.duration)nace(b,v,gfx,0,q)})};
 X.cama=(n,v)=>{for(const k in fl)if(k!==n||!v){const x=fl[k];delete fl[k];x.no=1;if(x.k){x.k.gain.setTargetAtTime(0,ac.currentTime,.3);x.s.stop(ac.currentTime+1.8)}}if(!n||!v)return;const x=fl[n];if(x){if(x.v!==v){x.v=v;x.k?.gain.setTargetAtTime(v,ac.currentTime,.35)}return}const y=fl[n]={v};trF(n).then(b=>{if(!b||y.no)return;Object.assign(y,nace(b,.0001,gca,DUR[n]));y.k.gain.setTargetAtTime(y.v,ac.currentTime,.5)})};
 X.nodos.foro=gfx;X.nodos.cama=gca;
 X.volumen=v=>tot.gain.setTargetAtTime(v,ac.currentTime,.03);X.sigue=sigue;if(typeof setInterval!=='undefined'&&!ac.startRendering)setInterval(sigue,120);
 return X;
}
