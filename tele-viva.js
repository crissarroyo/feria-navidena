/* Conecta la pantalla de la tele con la feria. Solo lee: desde aquí no se juega ni se cambia nada. */
(async()=>{
 const $=i=>document.getElementById(i);
 const mide=()=>{const k=Math.min(innerWidth/1920,innerHeight/1080);$('tv').style.transform=`scale(${k})`;$('marco').style.width=1920*k+'px';$('marco').style.height=1080*k+'px'};
 addEventListener('resize',mide);document.addEventListener('fullscreenchange',mide);mide();
 /* Al Chromecast se manda pantalla.html, que trae esta página en un marco: allá se enciende sola y obedece a la computadora */
 const VER=(document.currentScript.src.match(/v=(\d+)/)||[])[1],DENTRO=parent!==self&&/[?&]marco/.test(location.search),ENVIA=!DENTRO&&'PresentationRequest'in window;let con=null,tv=null;
 const SS={get(k){try{return sessionStorage.getItem('feria-'+k)}catch(e){return null}},set(k,v){try{sessionStorage.setItem('feria-'+k,v)}catch(e){}}};
 /* Sonido */
 let son=null,mu=LS.get('tele-mu',true),fx=LS.get('tele-fx',true),vol=LS.get('tele-vol',80);
 const suena=()=>{if(!son){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;son=hazSonido(new A())}son.volumen(con?0:vol/100);son.nodos.fx.gain.value=son.nodos.red.gain.value=son.nodos.foro.gain.value=fx?1:0;if(son.ac.state!=='running')son.ac.resume();son.musica(mu);Tele.sonido(son);manda()};
 const manda=()=>{if(con?.state==='connected')con.send(JSON.stringify({wf:LS.get('tele-wifi'),mu,fx,vol}))};
 /* Mientras se transmite, aquí se calla y suena allá */
 const estado=()=>{const si=!!con,b=$('mando').querySelector('[data-t]');if(b){b.textContent=si?'Dejar de transmitir':'Transmitir a la tele';b.setAttribute('aria-pressed',si)}$('pasa').hidden=!si;$('pasa').textContent=si&&tv?.s&&tv.s!=='running'?'Se está viendo en la tele, pero sin sonido. Deja abierta esta pestaña.':'Se está viendo en la tele. Deja abierta esta pestaña.';$('pasa').dataset.tv=si&&tv?JSON.stringify(tv):'';if(son)son.volumen(si?0:vol/100);Foro.lento(si)};
 const URLP=new URL('pantalla.html',location.href).href,liga=c=>{con=c;tv=null;SS.set('tele-con',c.id||'');c.onmessage=e=>{try{tv=JSON.parse(e.data);estado()}catch(z){}};const fin=()=>{if(con===c){con=null;SS.set('tele-con','');estado()}};c.onconnect=()=>{manda();estado()};c.onclose=c.onterminate=fin;if(c.state==='connected')manda();estado()};
 const transmite=async()=>{if(con){const c=con;con=null;SS.set('tele-con','');estado();try{c.terminate()}catch(e){}return}try{liga(await new PresentationRequest([URLP]).start());$('prende').hidden=true}catch(e){console.warn('transmitir:',e.name)}};
 /* Pantalla completa y que no se apague */
 const entera=async()=>{try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch(e){}};
 let luz=null;const vela=async()=>{try{if(!luz||luz.released)luz=await navigator.wakeLock.request('screen')}catch(e){}};
 $('prende').onclick=()=>{$('prende').hidden=true;SS.set('tele-on',1);suena();vela();if(!document.fullscreenElement)entera()};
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
 if(DENTRO){$('prende').hidden=true;addEventListener('message',e=>{if(e.origin!==location.origin)return;if(e.data==='va'){suena();return vela()}try{const m=JSON.parse(e.data);LS.set('tele-wifi',m.wf);mu=m.mu;fx=m.fx;vol=m.vol;if(son)suena()}catch(z){}});parent.postMessage('listo',location.origin);const n0=Date.now();let cu=0;(function g(){cu++;requestAnimationFrame(g)})();setInterval(()=>{parent.postMessage({est:{v:VER,e:Tele.escena()||'',s:son?.ac.state||'no',c:son?.pista?.()?.cual??-1,f:Math.round(cu/3),n:n0,w:innerWidth+'x'+innerHeight+'@'+devicePixelRatio}},location.origin);cu=0},3000)}
 /* Si ya estaba encendida y solo se recargó, sigue sola. Si Chrome no deja sonar sin un toque, lo pide en chiquito y no tapa la pantalla. */
 else if(SS.get('tele-on')){$('prende').hidden=true;suena();vela();setTimeout(()=>{$('toca').hidden=son?.ac.state==='running'||!!con},900);const ya=()=>{suena();$('toca').hidden=true;for(const e of['pointerdown','keydown'])removeEventListener(e,ya)};for(const e of['pointerdown','keydown'])addEventListener(e,ya)}
 /* Versión nueva: la pantalla se cambia sola, sin cortar la transmisión y nunca a media rifa */
 const actualiza=()=>{if(DENTRO)parent.postMessage('recarga',location.origin);else if(!con)location.reload()};
 setInterval(async()=>{try{const v=(await(await fetch('version.txt?n='+Date.now(),{cache:'no-store'})).text()).trim(),[p,h]=(SS.get('tele-int')||'').split('|');if(!/^\d+$/.test(v)||v===VER||Tele.ocupada()||p===v&&Date.now()-h<9e4)return;SS.set('tele-int',v+'|'+Date.now());actualiza()}catch(e){}},20000);
 /* Si se refresca esta pestaña mientras se transmite, se vuelve a ligar sola */
 if(ENVIA&&SS.get('tele-con'))new PresentationRequest([URLP]).reconnect(SS.get('tele-con')).then(c=>{liga(c);$('prende').hidden=$('toca').hidden=true}).catch(()=>SS.set('tele-con',''));
 let t=0;const mueve=()=>{document.body.classList.add('mueve');clearTimeout(t);t=setTimeout(()=>document.body.classList.remove('mueve'),3500)};for(const e of['pointermove','pointerdown','keydown'])addEventListener(e,mueve);
 /* La feria */
 let db;for(;;){try{db=location.search.includes('prueba')?localDB():await fireDB(window.FERIA);break}catch(e){console.warn(e);$('red').hidden=false;await new Promise(r=>setTimeout(r,4000))}}
 /* Esta pantalla no juega ni cambia nada por su cuenta. Solo si aquí está abierta la cuenta del organizador, cumple las órdenes de quien dirige el «Vas o no vas». */
 let ult=null;const rel=relevo(db,()=>ult);setInterval(()=>{rel();$('pasa').dataset.adm=db.admin()?1:0},1500);
 Tele.inicia({now:()=>db.now()});let r0;db.on(s=>{if(!s?.cfg||!s.names)return;ult=s;try{rel()}catch(e){console.warn(e)}Tele.recibe(s);const r=s.cfg.tele||0;if(r0!==undefined&&r!==r0)setTimeout(actualiza,300);r0=r});
 let sin=0;setInterval(()=>{sin=db.online()?0:sin+1;$('red').hidden=sin<6},1000);
})();
