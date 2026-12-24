/* Conecta la pantalla de la tele con la feria. Solo lee: desde aquí no se juega ni se cambia nada. */
(async()=>{
 const $=i=>document.getElementById(i);
 const mide=()=>{const k=Math.min(innerWidth/1920,innerHeight/1080);$('tv').style.transform=`scale(${k})`;$('marco').style.width=1920*k+'px';$('marco').style.height=1080*k+'px'};
 addEventListener('resize',mide);document.addEventListener('fullscreenchange',mide);mide();
 /* Cuando Chrome manda esta página a un Chromecast, allá no hay a quién darle clic: se enciende sola y obedece a la computadora */
 const REC=navigator.presentation?.receiver,ENVIA=!REC&&'PresentationRequest'in window;let con=null;
 /* Sonido */
 let son=null,mu=LS.get('tele-mu',true),fx=LS.get('tele-fx',true),vol=LS.get('tele-vol',80);
 const suena=()=>{if(!son){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;son=hazSonido(new A())}son.volumen(con?0:vol/100);son.nodos.fx.gain.value=son.nodos.red.gain.value=fx?1:0;if(son.ac.state!=='running')son.ac.resume();son.musica(mu);Tele.sonido(son);manda()};
 const manda=()=>{if(con?.state==='connected')con.send(JSON.stringify({wf:LS.get('tele-wifi'),mu,fx,vol}))};
 const recibe=c=>{c.onmessage=e=>{try{const m=JSON.parse(e.data);LS.set('tele-wifi',m.wf);mu=m.mu;fx=m.fx;vol=m.vol;suena()}catch(z){}}};
 /* Mientras se transmite, aquí se calla y suena allá */
 const estado=()=>{const si=!!con,b=$('mando').querySelector('[data-t]');if(b){b.textContent=si?'Dejar de transmitir':'Transmitir a la tele';b.setAttribute('aria-pressed',si)}$('pasa').hidden=!si;if(son)son.volumen(si?0:vol/100)};
 const liga=c=>{con=c;const fin=()=>{if(con===c){con=null;estado()}};c.onconnect=()=>{manda();estado()};c.onclose=c.onterminate=fin;if(c.state==='connected')manda();estado()};
 const transmite=async()=>{if(con){const c=con;con=null;estado();try{c.terminate()}catch(e){}return}try{liga(await new PresentationRequest([location.origin+location.pathname]).start());$('prende').hidden=true}catch(e){console.warn('transmitir:',e.name)}};
 /* Pantalla completa y que no se apague */
 const entera=async()=>{try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch(e){}};
 let luz=null;const vela=async()=>{try{if(!luz||luz.released)luz=await navigator.wakeLock.request('screen')}catch(e){}};
 $('prende').onclick=()=>{$('prende').hidden=true;suena();vela();if(!document.fullscreenElement)entera()};
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&$('prende').hidden)vela()});
 $('mando').innerHTML=`<button data-u="1" aria-pressed="${mu}">Música</button><button data-s="1" aria-pressed="${fx}">Efectos</button><label>Volumen <input id="vo" type="range" min="0" max="100" value="${vol}"></label><button data-w="abre">Wi-Fi</button><button data-f="1">Pantalla completa</button>${ENVIA?'<button data-t="1" aria-pressed="false">Transmitir a la tele</button>':''}`;
 $('mando').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.f)return entera();if(d.w)return ventana(1);if(d.t)return transmite();$('prende').hidden=true;if(d.u)b.setAttribute('aria-pressed',mu=!mu);if(d.s)b.setAttribute('aria-pressed',fx=!fx);LS.set('tele-mu',mu);LS.set('tele-fx',fx);suena()};
 $('vo').oninput=e=>{vol=+e.target.value;LS.set('tele-vol',vol);if(son)son.volumen(con?0:vol/100);manda()};
 /* QR del Wi-Fi: se arma y se guarda en esta computadora. No se manda a la base ni a la página. */
 const F=$('wifi'),dice=(x,mal)=>{$('wm').textContent=x;$('wm').className=mal?'mal':''},ventana=v=>{F.hidden=!v;dice('');F.reset()};
 const libs=()=>window.qrcode&&window.jsQR?Promise.resolve():new Promise((a,b)=>{const s=document.createElement('script');s.src='qr.js?v=14';s.onload=a;s.onerror=()=>b(Error('qr'));document.head.append(s)});
 const guarda=x=>{qrcode.stringToBytes=s=>[...new TextEncoder().encode(s)];const q=qrcode(0,'M');q.addData(x);q.make();const n=q.getModuleCount();let d='';for(let y=0;y<n;y++)for(let i=0;i<n;i++)if(q.isDark(y,i)){let w=1;while(i+w<n&&q.isDark(y,i+w))w++;d+=`M${i} ${y}h${w}v1h-${w}z`;i+=w}LS.set('tele-wifi',{n,d});F.reset();dice('Listo. Ya sale en la pantalla de espera.');manda()};
 const lee=async f=>{const b=await createImageBitmap(f),c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true}),L=Math.min(b.width,b.height),z=[[0,0,b.width,b.height]];for(let k=0;k<=6;k++)z.push([(b.width-L)*k/6,(b.height-L)*k/6,L,L]);
  for(const m of[900,1400,600])for(const[l,t,w,h]of z){const s=Math.min(1,m/Math.max(w,h));c.width=w*s;c.height=h*s;x.drawImage(b,l,t,w,h,0,0,c.width,c.height);const r=jsQR(x.getImageData(0,0,c.width,c.height).data,c.width,c.height,{inversionAttempts:'attemptBoth'});if(r?.data)return r.data}return''};
 F.onclick=e=>{const w=e.target.dataset?.w;if(w==='cierra')ventana(0);if(w==='quita'){LS.set('tele-wifi',null);dice('Quitado.');manda()}};
 $('wa').onchange=async e=>{const f=e.target.files[0];if(!f)return;dice('Leyendo…');try{await libs();const x=await lee(f);if(!x)return dice('No se pudo leer ese QR. Escribe la red y la contraseña.',1);if(!/^WIFI:/i.test(x))return dice('Ese QR no es de un Wi-Fi.',1);guarda(x)}catch(z){console.warn('wifi');dice('No se pudo leer esa imagen.',1)}};
 F.onsubmit=async e=>{e.preventDefault();const q=s=>s.replace(/([\\;,":])/g,'\\$1'),n=$('wn').value.trim(),c=$('wc').value;if(!n)return dice('Escribe el nombre de la red.',1);try{await libs();guarda(`WIFI:T:${c?'WPA':'nopass'};S:${q(n)};${c?`P:${q(c)};`:''};`)}catch(z){dice('No se pudo. Revisa el internet.',1)}};
 if(REC){$('prende').hidden=true;suena();REC.connectionList.then(l=>{l.connections.forEach(recibe);l.onconnectionavailable=e=>recibe(e.connection)})}
 let t=0;const mueve=()=>{document.body.classList.add('mueve');clearTimeout(t);t=setTimeout(()=>document.body.classList.remove('mueve'),3500)};for(const e of['pointermove','pointerdown','keydown'])addEventListener(e,mueve);
 /* La feria */
 let db;for(;;){try{db=location.search.includes('prueba')?localDB():await fireDB(window.FERIA);break}catch(e){console.warn(e);$('red').hidden=false;await new Promise(r=>setTimeout(r,4000))}}
 Tele.inicia({now:()=>db.now()});db.on(s=>{if(s?.cfg&&s.names)Tele.recibe(s)});
 let sin=0;setInterval(()=>{sin=db.online()?0:sin+1;$('red').hidden=sin<6},1000);
})();
