/* Conecta la pantalla de la tele con la feria. Solo lee: desde aquí no se juega ni se cambia nada. */
(async()=>{
 const $=i=>document.getElementById(i);
 const mide=()=>{const k=Math.min(innerWidth/1920,innerHeight/1080);$('tv').style.transform=`scale(${k})`;$('marco').style.width=1920*k+'px';$('marco').style.height=1080*k+'px'};
 addEventListener('resize',mide);document.addEventListener('fullscreenchange',mide);mide();
 /* Sonido */
 let son=null,mu=LS.get('tele-mu',true),fx=LS.get('tele-fx',true),vol=LS.get('tele-vol',80);
 const suena=()=>{if(!son){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;son=hazSonido(new A())}son.volumen(vol/100);son.nodos.fx.gain.value=son.nodos.red.gain.value=fx?1:0;if(son.ac.state!=='running')son.ac.resume();son.musica(mu);Tele.sonido(son)};
 /* Pantalla completa y que no se apague */
 const entera=async()=>{try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch(e){}};
 let luz=null;const vela=async()=>{try{if(!luz||luz.released)luz=await navigator.wakeLock.request('screen')}catch(e){}};
 $('prende').onclick=()=>{$('prende').hidden=true;suena();vela();if(!document.fullscreenElement)entera()};
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&$('prende').hidden)vela()});
 $('mando').innerHTML=`<button data-u="1" aria-pressed="${mu}">Música</button><button data-s="1" aria-pressed="${fx}">Efectos</button><label>Volumen <input id="vo" type="range" min="0" max="100" value="${vol}"></label><button data-f="1">Pantalla completa</button>`;
 $('mando').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.f)return entera();$('prende').hidden=true;if(d.u)b.setAttribute('aria-pressed',mu=!mu);if(d.s)b.setAttribute('aria-pressed',fx=!fx);LS.set('tele-mu',mu);LS.set('tele-fx',fx);suena()};
 $('vo').oninput=e=>{vol=+e.target.value;LS.set('tele-vol',vol);if(son)son.volumen(vol/100)};
 let t=0;const mueve=()=>{document.body.classList.add('mueve');clearTimeout(t);t=setTimeout(()=>document.body.classList.remove('mueve'),3500)};for(const e of['pointermove','pointerdown','keydown'])addEventListener(e,mueve);
 /* La feria */
 let db;for(;;){try{db=await fireDB(window.FERIA);break}catch(e){console.warn(e);$('red').hidden=false;await new Promise(r=>setTimeout(r,4000))}}
 Tele.inicia({now:()=>db.now()});db.on(s=>{if(s?.cfg&&s.names)Tele.recibe(s)});
 let sin=0;setInterval(()=>{sin=db.online()?0:sin+1;$('red').hidden=sin<6},1000);
})();
