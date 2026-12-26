/* base dos jogos Mundo Game Experience */
(()=>{
const css=`*{box-sizing:border-box}html,body{height:100%;margin:0;overflow:hidden}
body{background:#140a2e;color:#fff;font:700 16px system-ui,sans-serif;display:flex;flex-direction:column;gap:8px;padding:8px;user-select:none;-webkit-user-select:none;touch-action:none}
header{display:flex;align-items:center;gap:10px}header img{height:40px}header span{flex:1;font-size:15px}
button{border:0;border-radius:16px;color:#fff;font:800 20px system-ui;padding:14px 20px;background:linear-gradient(135deg,#1e6bff,#e31ab5);touch-action:none}
header button{padding:6px 10px;font-size:16px}
#area{flex:1;min-height:0;position:relative;border-radius:18px;overflow:hidden}canvas{width:100%;height:100%;display:block}
#botoes{display:flex;gap:8px;justify-content:center}#botoes button{flex:1;height:64px;font-size:26px}#botoes:empty{display:none}
#tela{position:fixed;inset:0;z-index:5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:24px;text-align:center;background:#140a2ef2}
#tela[hidden]{display:none}#tela h1{margin:0;color:#ff3fc4}#tela p{margin:0;max-width:320px;line-height:1.5}#tela img{width:min(75%,300px)}
.linha{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}#fogos{position:fixed;inset:0;z-index:6;pointer-events:none;width:100%;height:100%}`;
document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');
if(/\.netlify\.app$/.test(location.hostname))document.head.insertAdjacentHTML('beforeend','<style>html body{padding-bottom:64px}</style>');
let ac,mudo=false,passo=0,tocando=false;
const audio=()=>{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume()};
function nota(f,d=.15,tipo='triangle',v=.12,em=0){if(!ac||mudo||!f)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+em;o.type=tipo;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}
function palmas(){if(!ac||mudo)return;for(let i=0;i<70;i++){const n=ac.sampleRate*.03,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let k=0;k<n;k++)d[k]=(Math.random()*2-1)*(1-k/n);const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;g.gain.value=.25;s.connect(g).connect(ac.destination);s.start(ac.currentTime+Math.random()*2)}}
function fogos(){const c=document.createElement('canvas');c.id='fogos';document.body.append(c);const x=c.getContext('2d');c.width=innerWidth;c.height=innerHeight;let p=[],n=0;
(function f(){if(!c.isConnected)return;if(n%18==0&&n<150){const cx=Math.random()*c.width,cy=Math.random()*c.height*.5,cor=`hsl(${Math.random()*360},95%,62%)`;for(let i=0;i<45;i++){const a=i/45*6.283,v=1+Math.random()*3.5;p.push({x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:60,cor})}}
x.clearRect(0,0,c.width,c.height);p=p.filter(q=>--q.t>0);for(const q of p){q.x+=q.vx;q.y+=q.vy;q.vy+=.05;x.fillStyle=q.cor;x.beginPath();x.arc(q.x,q.y,3,0,7);x.fill()}
if(++n<230)requestAnimationFrame(f);else c.remove()})()}
window.Jogo=function(cfg){
document.body.insertAdjacentHTML('afterbegin',`<header><img src="../logo.webp" alt="Mundo Game Experience"><span id="info"></span><button id="som" aria-label="Som">🔊</button></header><div id="area"><canvas id="c"></canvas></div><div id="botoes"></div><div id="tela"></div>`);
const $=i=>document.getElementById(i),c=$('c'),x=c.getContext('2d'),tela=$('tela');
const J={x,c,W:400,H:600,fase:1,vidas:3,pontos:0,meta:1,on:false,nota,
 info(){$('info').textContent=`Fase ${J.fase}  ${'❤️'.repeat(Math.max(0,J.vidas))}  ${J.pontos}/${J.meta}`},
 ponto(n=1){J.pontos+=n;nota(880,.1,'square',.08);nota(1320,.12,'square',.08,.07);J.info();if(J.pontos>=J.meta)fim(true)},
 erro(){J.vidas--;nota(150,.3,'sawtooth',.15);J.info();if(J.vidas<=0)fim(false)},
 botao(txt,fn){const b=document.createElement('button');b.textContent=txt;b.onpointerdown=e=>{e.preventDefault();audio();if(J.on)fn()};$('botoes').append(b);return b},
 emoji(e,px,py,t){x.font=t+'px serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillText(e,px,py)}};
function medir(){const r=$('area').getBoundingClientRect(),d=devicePixelRatio||1;c.width=r.width*d;c.height=r.height*d;J.H=J.W*r.height/r.width;x.setTransform(c.width/J.W,0,0,c.width/J.W,0,0)}
function mostrar(html){tela.innerHTML=html;tela.hidden=false}
function iniciar(){audio();tela.hidden=true;$('fogos')?.remove();medir();J.vidas=3;J.pontos=0;J.meta=cfg.meta(J.fase);cfg.iniciar(J);J.info();J.on=true;
 if(!tocando){tocando=true;setInterval(()=>{if(!J.on)return;const f=cfg.musica[passo%cfg.musica.length];nota(f,cfg.ritmo/1000*.9,'triangle',.06);if(passo%4==0)nota((f||262)/2,.3,'sine',.07);passo++},cfg.ritmo)}}
function fim(ganhou){if(!J.on)return;J.on=false;
 if(ganhou){[523,659,784,1047].forEach((f,i)=>nota(f,.3,'square',.1,i*.13));palmas();fogos();
  mostrar(`<img src="../logo.webp" alt="Mundo Game Experience"><h1>Fase ${J.fase} completa!</h1><div class="linha"><button id="prox">Próximo nível</button><button id="rep">Repetir</button></div>`);$('prox').onclick=()=>{J.fase++;iniciar()};$('rep').onclick=iniciar}
 else{mostrar(`<h1>Quase! 💪</h1><p>${J.motivo||'Tente outra vez.'}</p><button id="rep">Repetir</button>`);$('rep').onclick=iniciar}}
$('som').onclick=()=>{mudo=!mudo;$('som').textContent=mudo?'🔇':'🔊'};
const pos=e=>{const r=c.getBoundingClientRect(),k=J.W/r.width;return[(e.clientX-r.left)*k,(e.clientY-r.top)*k]};
c.onpointerdown=e=>{audio();if(J.on&&cfg.toque)cfg.toque(J,...pos(e))};
c.onpointermove=e=>{if(J.on&&cfg.arrasta)cfg.arrasta(J,...pos(e))};
addEventListener('keydown',e=>{if(J.on&&cfg.tecla)cfg.tecla(J,e.key)});
addEventListener('resize',medir);
cfg.montar?.(J);medir();J.meta=cfg.meta(1);cfg.iniciar(J);J.info();
mostrar(`<h1>${cfg.titulo}</h1><p>${cfg.recado}</p><button id="ir" style="visibility:hidden">▶ Play</button>`);$('ir').onclick=iniciar;setTimeout(()=>$('ir').style.visibility='visible',3000);
let ant=performance.now();(function loop(t){const dt=Math.min(.05,(t-ant)/1000)||0;ant=t;if(J.on)cfg.atualizar?.(J,dt);x.clearRect(0,0,J.W,J.H);cfg.desenhar(J);requestAnimationFrame(loop)})(ant);
return J};
})();
