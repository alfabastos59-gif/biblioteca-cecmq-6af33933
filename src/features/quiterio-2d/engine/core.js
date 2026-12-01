// Núcleo: canvas, entrada, gato, laço de jogo, desenho do cenário/entidades.
const cv=document.getElementById('c'),ctx=cv.getContext('2d');let W,H,D=1;
function rs(){D=devicePixelRatio||1;W=innerWidth;H=innerHeight;cv.width=W*D;cv.height=H*D}
addEventListener('resize',rs);rs();
const K={};
addEventListener('keydown',e=>{if(e.target&&e.target.tagName=='INPUT')return;K[e.code]=1;cat.idle=0;hc.idle=0;ac();if(phase!='run'&&(e.code=='Space'||e.code=='Enter'))lib.press=true;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
 if(e.code=='KeyZ')swat();if(e.code=='KeyX')sonic();if(e.repeat)return;if(PH&&PH.lanes&&phase=='run'){if(e.code=='Space')jump();else if(/Arrow(Up|Down)|Key[WS]/.test(e.code))cat.lt=null}else if(['Space','ArrowUp','KeyW'].includes(e.code))jump()});
addEventListener('keyup',e=>K[e.code]=0);
const cat={ly:1,lt:1,x:0,y:0,vx:0,vy:0,dir:1,t:0,swat:0,roll:0,rot:0,idle:0};
let target=null,mouseDown=false,mx=0;
const gY=()=>H*0.85, SC=()=>Math.min(1.25,Math.max(.55,Math.min(W/900,H/560)));
function jump(){if(phase=='run'&&!over&&cat.y<=0){cat.vy=900;cat.y=.01}}
function swat(){if(phase!='run'){hc.sw=.4;return}if(!over&&cat.swat<=0&&cat.y<=0)cat.swat=.4}
cv.addEventListener('pointerdown',e=>{mouseDown=true;mx=e.clientX;cat.idle=0;ac();aim(e);cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{mx=e.clientX;if(mouseDown)aim(e)});
cv.addEventListener('pointerup',()=>{mouseDown=false});
cv.addEventListener('dblclick',swat);
function aim(e){if(phase!='run'){hc.tx=e.clientX;hc.ty=e.clientY+40*hsc();hc.idle=0;return}target=cat.x+(e.clientX-W/2);if(PH&&PH.lanes){if(e.clientY<H*.42){if(cat.y<=0)jump()}else cat.lt=Math.max(0,Math.min(2,(e.clientY/H-.58)/.15))}else if(e.clientY<gY()-260*SC()&&cat.y<=0)jump()}
let AC=null,MASTER_GAIN=null,meowT=0;
function ac(){try{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(!MASTER_GAIN&&AC){MASTER_GAIN=AC.createGain();MASTER_GAIN.gain.value=GAME_MUTED?0:1;MASTER_GAIN.connect(AC.destination)};if(AC.state=='suspended')AC.resume()}catch(e){}}
const MEOW=new Audio(assetUrl("assets/audio/meow.mp3"));MEOW.preload='auto';
const PURR=new Audio(assetUrl("assets/audio/purr.mp3"));PURR.loop=true;PURR.volume=.7;
function meow(){if(GAME_MUTED)return;meowT=1.8;try{MEOW.currentTime=0;MEOW.play().catch(()=>{})}catch(e){}}
let GOAL_X=6500;let arrived=false,got=0,conf=[],score=0,hearts=3,over=false,ents=[],fl=[],hintT=0,hinted=false,lastStat='';
function cheer(){ac();if(AC&&AC.state=='running')[523,659,784,1047].forEach((f,i)=>{const t=AC.currentTime+i*.13,o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.25,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.35);o.connect(g);g.connect(MASTER_GAIN);o.start(t);o.stop(t+.4)});
 for(let i=0;i<160;i++)conf.push({x:Math.random()*W,y:-20-Math.random()*H*.5,vx:(Math.random()-.5)*120,vy:60+Math.random()*120,a:Math.random()*6,va:(Math.random()-.5)*10,c:['#f08a24','#ff5c7a','#ffd23f','#4cc9f0','#7ed957'][i%5]})}
let act=null,act2=null;
function card(a,b,c,fn,c2,fn2){document.getElementById('dt').textContent=a;document.getElementById('dd').textContent=b;document.getElementById('again').textContent=c;act=fn||restart;const b2=document.getElementById('b2');if(c2){b2.textContent=c2;b2.hidden=false;act2=fn2}else b2.hidden=true;document.getElementById('done').hidden=false}
function restart(){curPh=testPh||Math.min(PROG.unlocked||1,PHASES.length);PH=PHASES[curPh-1];GOAL_X=PH.dist;phase='run';hinted=false;puff=PH.puff?{x:2400,y:0,state:'wait',hp:3,inv:0,t:0,rear:[0,0,0,0],face:1,start:2400,happy:0,sw:0,cd:0,hurt:0,free:0,rt:0,speed:0,idle:0}:null;hist.length=0;document.getElementById('prog').style.display='';
 setNav('📚 Ir para a biblioteca',()=>go(()=>{document.getElementById('done').hidden=true;enterHub()}));cat.x=0;cat.ly=cat.lt=1;cat.vx=0;cat.vy=0;cat.y=0;cat.inv=0;cat.dir=1;arrived=false;over=false;hearts=3;score=PROG.pts;got=0;conf=[];fl=[];forestHp=3;falls=[];waves=[];sonicCd=0;shk=0;gen();
 document.getElementById('done').hidden=true;cat.idle=0;$('pi1').textContent=PH.ico;$('pi2').textContent=PH.gi;hintS=PH.lanes?(TOUCH?'Fase '+curPh+' · '+PH.n+': toque no chão para andar por todo o corredor e desvie dos alunos! Chegue ao pote de ração 🍽️':'Fase '+curPh+' · '+PH.n+': ← → ↑ ↓ andam pelo corredor, Espaço pula. Desvie dos alunos e chegue ao pote de ração! 🍽️'):PH.kids?'Fase '+curPh+' · '+PH.n+': leve os '+PH.kids+' alunos até a porta da sala! Encoste neles 🧒➡️🚪':PH.sonic?'Fase '+curPh+' · '+PH.n+': 🚜 tratores querem derrubar as árvores! Use o MIADO SÔNICO '+(TOUCH?'(botão 📢)':'(tecla X)'):PH.puff?'Fase '+curPh+' · '+PH.n+': encontre a gatinha Puff e proteja-a dos cachorros!':'Fase '+curPh+' · '+PH.n+': leve o Quitério até '+PH.goalName+'!';hintT=4.5;ac()}
function phaseDone(){arrived=true;cheer();
 if(testPh){const nx=curPh<PHASES.length;card('🧪 Fase '+curPh+' concluída!','Modo de teste: nada foi gravado.',nx?'Próxima fase ▶':'Voltar à biblioteca',()=>go(()=>{if(nx){testPh=curPh+1;restart()}else enterHub()}),'Voltar à biblioteca',()=>go(enterHub));return}
const last=curPh>=PHASES.length,first=(PROG.unlocked||1)<=curPh;if(!chain)PROG.bonus=Math.max(0,(PROG.bonus||0)-1);if(first)PROG.unlocked=curPh+1;score+=50;saveProg();
 const nx=PHASES[curPh];if(puff){puff.happy=1;for(let q=0;q<4;q++)setTimeout(()=>burst(W/2+Math.random()*200-100,H*.5,['#ff6fae','#ffd0e4','#fff']),q*250)}
 const ttl=PH.kids?'👏 Todos os alunos na sala!':last?'🏆 O Quitério chegou ao pote de ração!':puff?'🏆 Puff está a salvo!':'🎉 Fase '+curPh+' concluída!',base='⭐ '+score+' pontos (+50 de bônus)! ';
 if(last)card(ttl,base+'O Quitério desviou de todos os alunos e matou a fome com muita ração! 😻 Você terminou todas as fases!','Voltar à biblioteca 📚',()=>go(()=>{chain=false;enterHub()}));
 else card(ttl,base+(puff?'Quitério e Puff chegaram juntos à Biblioteca Maria Quitéria! 💗 ':PH.kids?'A aula pode começar! 🔔 ':'')+'Próxima: Fase '+(curPh+1)+' · '+nx.n+' '+nx.ico,'Próxima fase ▶',()=>go(()=>{chain=true;testPh=0;restart()}),'Voltar à biblioteca 📚',()=>go(()=>{chain=false;enterHub()}))}
function foeHint(){if(PH.sonic)return TOUCH?'🚜 Tratores! Use o MIADO SÔNICO (botão 📢) para destruí-los':'🚜 Tratores! Use o MIADO SÔNICO (tecla X) para destruí-los';if(PH.foe=='bird')return TOUCH?'🐦 Pássaros roubando milho! Use a PATADA para espantar':'🐦 Pássaros roubando milho! Dê uma patada (Z) para espantar';return PH.foe=='crab'?(TOUCH?'🦀 Caranguejo! Pule por cima ou use a PATADA':'🦀 Caranguejo! Pule por cima ou dê uma patada (Z)'):(TOUCH?'🐶 Cachorro bravo! Pule por cima ou use a PATADA':'🐶 Cachorro bravo! Pule por cima ou dê uma patada (Z)')}
document.getElementById('again').onclick=()=>{document.getElementById('done').hidden=true;act&&act()};document.getElementById('b2').onclick=()=>{document.getElementById('done').hidden=true;act2&&act2()};
let kidsIn=0,chain=false;
function gen(){kidsIn=0;let s=7+curPh*13;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};ents=[];const F=PH.dogs,sp=PH.gap;
 for(let x=750;x<GOAL_X-700;x+=sp[0]+r()*sp[1]){const v=r();
  if(v<.22){ents.push({t:'rock',x,h:0});if(r()<.6)ents.push({t:'milk',x,h:26})}
  else if(v<.22+F){ents.push(PH.foe=='bird'?{t:'dog',x,h:0,face:-1,fy:9+r()*16}:{t:'dog',x,h:0,face:-1});if(r()<.5)ents.push({t:'food',x:x-40,h:26})}
  else if(v<.22+F+(PH.tractors||0)){ents.push({t:'tractor',x,h:0,face:-1});if(r()<.5)ents.push({t:'milk',x:x-40,h:26})}
  else{const k=PH.items?PH.items[Math.floor(r()*PH.items.length)]:(v<.7?'food':'milk'),hi=r()<.4;ents.push({t:k,x,h:hi?22:0});if(hi||r()<.4)ents.push({t:k,x:x+60,h:hi?26:0})}}
 if(PH.lanes)ents.forEach(e=>{if(e.ly==null)e.ly=r()*2});
 if(PH.crowd)for(let i=0;i<PH.crowd;i++){const x=900+(GOAL_X-1900)*(i+.5)/PH.crowd+(r()-.5)*120,cr=r()<.35,l=cr?1:Math.floor(r()*3),v=(r()<.72?-1:1)*(55+r()*70),id=[0,1,2,3,4,7,8][i%7];ents.push({t:'stu',stu:1,x,h:0,ly:l,l0:l,cross:cr,vy:cr||r()<.55?0:(r()-.5)*.8,ph:r()*6,v,face:Math.sign(v),id,rid:id,st:'idle',col:i,wk:r()*7})}
 if(PH.kids)for(let i=0;i<PH.kids;i++){const x=900+(GOAL_X-1900)*(i+.5)/PH.kids+(r()-.5)*160;ents.push({t:'kid',x,h:0,st:'idle',v:(i%2?1:-1)*40,tm:r()*2,col:i,face:1,t0:0,id:KID_IDLE[i%8],rid:[0,2,4,7,8].includes(KID_IDLE[i%8])?KID_IDLE[i%8]:KID_RUN[i%3],lazy:KID_IDLE[i%8]==5||KID_IDLE[i%8]==6})}}
function blip(a,b,d=.15,ty='sine',v=.2){if(!AC||AC.state!='running')return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(MASTER_GAIN);o.start(t);o.stop(t+d+.02)}
function popFx(wx,hp,cols){const x=W/2+wx-cat.x,y=gY()+8-hp;for(let i=0;i<16;i++)conf.push({x,y,vx:(Math.random()-.5)*320,vy:-Math.random()*300,a:Math.random()*6,va:(Math.random()-.5)*12,c:cols[i%cols.length]})}
function hit(){hearts--;cat.inv=1.6;cat.vx=-cat.dir*380;cat.vy=520;cat.y=.01;blip(300,80,.3,'sawtooth',.2);
 if(hearts<=0){over=true;card('😿 Ops!','O Quitério se assustou… mas ele consegue! ⭐ '+score,'Tentar de novo',restart,'Voltar à biblioteca',()=>go(enterHub))}}
function game(dt){const u=H/125;if(puff)puffStep(dt);cat.inv=Math.max(0,(cat.inv||0)-dt);hintT=Math.max(0,hintT-dt);sonicCd=Math.max(0,sonicCd-dt);shk=Math.max(0,shk-dt*3);waves.forEach(w=>w.t+=dt);waves=waves.filter(w=>w.t<.6);falls.forEach(f=>f.t+=dt);falls=falls.filter(f=>f.t<2.2);
 ents.forEach(e=>{
  if(e.dead){e.x+=e.vx*dt;e.y+=e.vy*dt;e.vy-=1800*dt;e.rot+=12*dt;e.life+=dt;if(e.life>1.2)e.gone=true;return}
  if(e.gone)return;
  if(e.t=='kid'){kidStep(e,dt,u);return}
  if(e.t=='stu'){stuStep(e,dt,u);return}
  if(e.t=='tractor'){if(!e.on&&Math.abs(cat.x-e.x)<820){e.on=1;if(!hinted){hinted=true;hintT=4.5;hintS=foeHint()}}if(e.on)e.x-=PH.chase*.72*dt;e.face=-1;if(!e.passed&&e.x<cat.x-10*u){e.passed=1;treeFall(e)}if(e.x<cat.x-1500){e.gone=true;return}}
  if(e.t=='dog'){const pf=puff&&puff.state=='follow'&&Math.abs(puff.x-e.x)<Math.abs(cat.x-e.x)+250,d=(pf?puff.x:cat.x)-e.x;if(Math.abs(d)<(e.spawn?900:520)&&Math.abs(d)>30)e.x+=Math.sign(d)*PH.chase*dt;e.face=Math.sign(d)||1;if(!hinted&&!puff&&Math.abs(cat.x-e.x)<650){hinted=true;hintT=4.5;hintS=foeHint()}}
  const dx=e.x-cat.x;
  if(e.t=='milk'||e.t=='food'||e.t=='corn'){
   if(!over&&Math.abs(dx)<9*u&&(e.ly==null||Math.abs(e.ly-cat.ly)<.6)&&Math.abs((cat.y+7*u)-(e.h*u+5*u))<10*u){e.gone=true;const pts=e.t=='milk'?10:e.t=='corn'?8:5;score+=pts;got++;fl.push({x:e.x,y:0,t:0,s:'+'+pts});popFx(e.x,e.h*u+6*u,['#ffd23f','#fff','#ff9bb0']);blip(660,1200,.14)}
  }else{
   const sw=e.t!='tractor'&&cat.swat>0&&Math.sign(dx)==cat.dir&&Math.abs(dx)<24*u&&(e.fy==null||Math.abs(cat.y+10*u-bh(e)*u)<16*u);
   if(sw){if(e.fy!=null)ents.push({t:'corn',x:e.x,h:0});e.dead=1;e.vx=(dx>0?1:-1)*520;e.vy=720;e.y=0;e.rot=0;e.life=0;const pts=e.t=='dog'?10:3;score+=pts;fl.push({x:e.x,y:0,t:0,s:'+'+pts});popFx(e.x,6*u,['#fff','#ffd23f','#ff8a3d']);blip(250,800,.16,'square',.12)}
   else if(!over&&cat.inv<=0&&(e.ly==null||Math.abs(e.ly-cat.ly)<.55)&&Math.abs(dx)<(e.t=='tractor'?20:e.t=='dog'?10:7)*u&&(e.fy!=null?Math.abs(cat.y+8*u-bh(e)*u)<11*u:cat.y<(e.t=='tractor'?24:e.t=='dog'?11:7)*u)){if(e.t=='tractor')e.passed=1;hit()}
  }});
 fl.forEach(f=>{f.t+=dt;f.y=f.t*60});fl=fl.filter(f=>f.t<1);
 hudUpdate();}
function dogDraw(u,f,T){ctx.save();ctx.scale(f,1);const w=Math.sin(T*14)*1.5*u,B='#a8713a',D='#7a4b22';
 ctx.fillStyle='rgba(30,20,10,.2)';ctx.beginPath();ctx.ellipse(0,1*u,11*u,2*u,0,0,7);ctx.fill();
 ctx.lineCap='round';ctx.strokeStyle=OL;ctx.lineWidth=3.4*u;ctx.beginPath();ctx.moveTo(-8*u,-9*u);ctx.quadraticCurveTo(-13*u,-14*u+w,-12*u,-18*u);ctx.stroke();ctx.strokeStyle=B;ctx.lineWidth=2*u;ctx.stroke();
 rect(-6.5*u,-6*u,3*u,6*u,B,u);rect(4*u,-6*u,3*u,6*u,B,u);ell(0,-9.5*u,9.5*u,5.5*u,B);
 ell(5*u,-19*u,2.2*u,3.4*u,D);circ(8*u,-14.5*u,5.8*u,B);ell(11.5*u,-19*u,1.9*u,3.2*u,D);
 ell(12.8*u,-12.8*u,3.2*u,2.3*u,'#e6b98a');fc(15*u,-13.6*u,1.2*u,'#222');
 fc(9.3*u,-15.5*u,1.2*u,'#222');ctx.strokeStyle='#222';ctx.lineWidth=1.4*u;ctx.beginPath();ctx.moveTo(6.8*u,-18*u);ctx.lineTo(10.8*u,-16.4*u);ctx.stroke();
 rect(4.6*u,-10.6*u,5.2*u,1.8*u,'#e53935',.5*u);ctx.restore()}
function milkDraw(u){fc(0,-9*u,10*u,'rgba(255,255,170,.18)');rect(-3.4*u,-13*u,6.8*u,13*u,'#fff',1.8*u);rect(-3.4*u,-9*u,6.8*u,4.4*u,'#4aa3f0');rect(-2*u,-17.5*u,4*u,4.6*u,'#fff',1.2*u);rect(-2.6*u,-19.6*u,5.2*u,2.6*u,'#e53935',u);ctx.fillStyle='rgba(120,180,255,.55)';ctx.fillRect(-2.5*u,-12.4*u,u,2.4*u)}
function foodDraw(u){fc(0,-7*u,10*u,'rgba(255,255,170,.18)');poly([[-7*u,-6*u],[7*u,-6*u],[5*u,0],[-5*u,0]],'#e5533d');ell(0,-6*u,7*u,1.8*u,'#c63f2c');
 [[-3,-8.4],[0,-9.6],[3,-8.4],[-1.6,-7.2],[1.6,-7.4]].forEach(a=>{fc(a[0]*u,a[1]*u,1.9*u,'#9a5b2e')})}

function drawConf(){conf.forEach(p=>{ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a);ctx.fillStyle=p.c;ctx.fillRect(-4,-2,8,4);ctx.restore()});
 ctx.textAlign='center';ctx.lineJoin='round';
 fl.forEach(f=>{ctx.globalAlpha=1-f.t;ctx.font='bold 28px system-ui,sans-serif';ctx.lineWidth=5;ctx.strokeStyle=OL;ctx.fillStyle='#ffd23f';const x=W/2+f.x-cat.x,y=gY()-90-f.y;ctx.strokeText(f.s,x,y);ctx.fillText(f.s,x,y);ctx.globalAlpha=1});
 if(hintT>0){ctx.globalAlpha=Math.min(1,hintT);ctx.font='bold 14px system-ui,sans-serif';const lines=wrap(hintS,W-54),height=lines.length*18+18,y=H*.22;ctx.fillStyle='rgba(255,255,255,.93)';ctx.beginPath();ctx.roundRect(12,y,W-24,height,8);ctx.fill();ctx.fillStyle='#3a2a1a';ctx.textAlign='center';lines.forEach((line,i)=>ctx.fillText(line,W/2,y+22+i*18));ctx.globalAlpha=1}
 sonicFx()}
const OL='#3b2412';
function ol(){ctx.lineWidth=Math.max(1.5,H/260);ctx.strokeStyle=OL;ctx.lineJoin='round';ctx.stroke()}
function rect(x,y,w,h,c,r=0){ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();ol()}
function poly(a,c){ctx.fillStyle=c;ctx.beginPath();a.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.closePath();ctx.fill();ol()}
function circ(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ol()}
const hs=i=>{const r=Math.sin(i*12.9898)*43758.5453;return r-Math.floor(r)};
function fc(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
function blob(a,c){ctx.fillStyle=c;ctx.strokeStyle=OL;ctx.lineWidth=Math.max(3,H/130);ctx.lineJoin='round';a.forEach(q=>{ctx.beginPath();ctx.arc(q[0],q[1],q[2],0,7);ctx.stroke()});a.forEach(q=>{ctx.beginPath();ctx.arc(q[0],q[1],q[2],0,7);ctx.fill()})}
function lg(y0,y1,c0,c1){const q=ctx.createLinearGradient(0,y0,0,y1);q.addColorStop(0,c0);q.addColorStop(1,c1);return q}
function shadow(x,b,w){ctx.fillStyle='rgba(30,80,20,.25)';ctx.beginPath();ctx.ellipse(x,b+H*.008,w,w*.15,0,0,7);ctx.fill()}
function mount(off,b,c0,c1,amp,f1,f2){ctx.fillStyle=lg(b-amp*1.6,b,c0,c1);ctx.beginPath();ctx.moveTo(0,b);for(let x=0;x<=W;x+=8){const s=x+off;ctx.lineTo(x,b-amp*(.55+.35*Math.sin(s*f1)+.25*Math.sin(s*f2+1.3)))}ctx.lineTo(W,b);ctx.fill()}
function clump(x,y,u){[-.8,-.4,0,.4,.8].forEach((a,i)=>{const L=(15+(i%2)*7)*u;ctx.save();ctx.translate(x,y);ctx.rotate(a);poly([[0,0],[-3*u,-L*.55],[0,-L],[3*u,-L*.55]],i%2?'#3fae3c':'#55c84a');ctx.restore()})}
const PR={
tree(x,b,u){shadow(x,b,18*u);rect(x-3*u,b-26*u,6*u,26*u,'#9a6431',u);ctx.fillStyle='#7a4a20';ctx.fillRect(x+.5*u,b-24*u,2*u,24*u);
 blob([[x,b-38*u,17*u],[x-13*u,b-30*u,12*u],[x+13*u,b-30*u,12*u],[x-6*u,b-48*u,11*u],[x+8*u,b-46*u,11*u]],TC()[0]);
 [[x-8*u,b-42*u,9*u],[x-16*u,b-31*u,6*u],[x+2*u,b-50*u,7*u],[x+6*u,b-38*u,8*u]].forEach(q=>fc(q[0],q[1],q[2],TC()[1]));
 [[x-10*u,b-46*u,4*u],[x,b-53*u,3.5*u],[x-17*u,b-34*u,2.5*u]].forEach(q=>fc(q[0],q[1],q[2],TC()[2]))},
house(x,b,u){shadow(x,b,30*u);rect(x-22*u,b-22*u,44*u,22*u,'#f4efe4');ctx.fillStyle='#e2d9c6';ctx.fillRect(x+12*u,b-21*u,9.5*u,20*u);
 rect(x+10*u,b-40*u,5*u,12*u,'#b5532f');poly([[x-27*u,b-20*u],[x-9*u,b-41*u],[x+9*u,b-41*u],[x+27*u,b-20*u]],'#d9552b');
 ctx.strokeStyle='#a83e1c';ctx.lineWidth=Math.max(1,H/400);for(let i=1;i<4;i++){const yy=b-20*u-i*5*u,k=i*4.2*u;ctx.beginPath();ctx.moveTo(x-27*u+k,yy);ctx.lineTo(x+27*u-k,yy);ctx.stroke()}
 rect(x-5*u,b-15*u,10*u,15*u,'#2f7fd1',[5*u,5*u,0,0]);fc(x+3*u,b-7*u,.7*u,'#ffd23f');rect(x-3*u,b-12*u,6*u,4.5*u,'#bfe6fa',u);
 [-1,1].forEach(s=>{const wx=x+s*14*u;rect(wx-4*u,b-17*u,8*u,9*u,'#bfe6fa');ctx.beginPath();ctx.moveTo(wx,b-17*u);ctx.lineTo(wx,b-8*u);ctx.moveTo(wx-4*u,b-12.5*u);ctx.lineTo(wx+4*u,b-12.5*u);ol();rect(wx-6.2*u,b-17*u,2*u,9*u,'#2f7fd1');rect(wx+4.2*u,b-17*u,2*u,9*u,'#2f7fd1');rect(wx-4.5*u,b-8*u,9*u,2.2*u,'#8a5a2b');[-2.5,0,2.5].forEach((d,i)=>fc(wx+d*u,b-8.6*u,1.1*u,['#ff7aa8','#ffd23f','#fff'][i]))});
 rect(x-8*u,b-1.5*u,16*u,1.5*u,'#cfcfcf')},
wind(x,b,u){shadow(x,b,11*u);poly([[x-8*u,b],[x-2.2*u,b-46*u],[x+2.2*u,b-46*u],[x+8*u,b]],'#b0733a');
 ctx.strokeStyle='#6f4420';ctx.lineWidth=Math.max(1.5,H/300);const pw=h=>(8-5.8*h/46)*u;[8,18,28,38].forEach(h=>{ctx.beginPath();ctx.moveTo(x-pw(h),b-h*u);ctx.lineTo(x+pw(h),b-h*u);ctx.moveTo(x-pw(h),b-h*u);ctx.lineTo(x+pw(h+10),b-(h+10)*u);ctx.stroke()});
 poly([[x+2*u,b-47*u],[x+16*u,b-44*u],[x+16*u,b-51*u]],'#9b7a5b');
 const r=performance.now()/2500;for(let k=0;k<8;k++){ctx.save();ctx.translate(x,b-46*u);ctx.rotate(r+k*Math.PI/4);poly([[2*u,-1*u],[15*u,-2.4*u],[15*u,2.4*u],[2*u,1*u]],k%2?'#a68a6a':'#8a6b4d');ctx.restore()}circ(x,b-46*u,2.6*u,'#6b4a2b')},
cactus(x,b,u){shadow(x,b,10*u);const c='#35a844';rect(x-12*u,b-18*u,10*u,4.6*u,c,2.3*u);rect(x-12*u,b-30*u,4.6*u,16*u,c,2.3*u);rect(x+2*u,b-24*u,10*u,4.6*u,c,2.3*u);rect(x+7.4*u,b-35*u,4.6*u,15*u,c,2.3*u);rect(x-3.8*u,b-40*u,7.6*u,40*u,c,3.8*u);
 ctx.strokeStyle='#27883a';ctx.lineWidth=Math.max(1.2,H/450);ctx.beginPath();[-1.5,1.5].forEach(d=>{ctx.moveTo(x+d*u,b-37*u);ctx.lineTo(x+d*u,b-3*u)});ctx.stroke();ctx.fillStyle='#6fd57a';ctx.fillRect(x-3*u,b-37*u,1*u,32*u);fc(x,b-41*u,2.2*u,'#ff7aa8')},
bush(x,b,u){shadow(x,b,10*u);blob([[x-6*u,b-4*u,5.5*u],[x+6*u,b-4*u,5.5*u],[x,b-7*u,7*u]],'#37a232');fc(x-2*u,b-9*u,3*u,'#58c23f');fc(x+6*u,b-6*u,2*u,'#58c23f');[[-5,-2],[4,-3],[1,-10]].forEach((d,i)=>fc(x+d[0]*u,b+d[1]*u-3*u,.9*u,['#ffd23f','#ff7aa8','#fff'][i]))},
rock(x,b,u){shadow(x,b,6*u);ctx.fillStyle='#a2a6ab';ctx.beginPath();ctx.ellipse(x,b-1.5*u,5.5*u,3.4*u,0,0,7);ctx.fill();ol();ctx.fillStyle='#c4c8cc';ctx.beginPath();ctx.ellipse(x-1.5*u,b-2.8*u,2.8*u,1.4*u,-.2,0,7);ctx.fill()},
barrel(x,b,u){shadow(x,b,6*u);rect(x-4.5*u,b-9*u,9*u,9*u,'#a8672c',2*u);ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1.2,H/400);ctx.beginPath();ctx.moveTo(x-4.5*u,b-6.5*u);ctx.lineTo(x+4.5*u,b-6.5*u);ctx.moveTo(x-4.5*u,b-2.5*u);ctx.lineTo(x+4.5*u,b-2.5*u);ctx.stroke()},
school(x,b,u){rect(x-36*u,b-26*u,72*u,26*u,'#f7d56f');poly([[x-40*u,b-26*u],[x-12*u,b-38*u],[x+12*u,b-38*u],[x+40*u,b-26*u]],'#d9552b');
 rect(x-12*u,b-50*u,24*u,36*u,'#f3c75a');poly([[x-15*u,b-50*u],[x,b-64*u],[x+15*u,b-50*u]],'#d9552b');circ(x,b-42*u,5*u,'#fff');
 ctx.beginPath();ctx.moveTo(x,b-42*u);ctx.lineTo(x,b-45.5*u);ctx.moveTo(x,b-42*u);ctx.lineTo(x+2.5*u,b-42*u);ol();
 [-1,1].forEach(s=>[20,30].forEach(d=>{rect(x+s*d*u-4*u,b-20*u,8*u,10*u,'#a9dcf6');ctx.beginPath();ctx.moveTo(x+s*d*u,b-20*u);ctx.lineTo(x+s*d*u,b-10*u);ctx.moveTo(x+s*d*u-4*u,b-15*u);ctx.lineTo(x+s*d*u+4*u,b-15*u);ol()}));
 rect(x-7*u,b-17*u,14*u,17*u,'#2f7fd1',7*u);ctx.beginPath();ctx.moveTo(x,b-17*u);ctx.lineTo(x,b);ol();
 rect(x-16*u,b-26*u,32*u,6.5*u,'#8a5a2b',u);ctx.fillStyle='#fff';ctx.font='bold '+4.8*u+'px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('ESCOLA',x,b-22.7*u);ctx.textBaseline='alphabetic';
 rect(x-11*u,b-2*u,22*u,2*u,'#d0d0d0');rect(x-13*u,b,26*u,2*u,'#bcbcbc');
 rect(x+50*u,b-48*u,.9*u,48*u,'#888');rect(x+50.9*u,b-48*u,15*u,10.5*u,'#1fa84a');poly([[x+58.4*u,b-47*u],[x+64.5*u,b-42.7*u],[x+58.4*u,b-39*u],[x+52.3*u,b-42.7*u]],'#ffd23f');circ(x+58.4*u,b-42.8*u,2.4*u,'#2556c4');
 PR.bush(x-46*u,b,u);PR.bush(x+40*u,b,u)}};
let last=0;
function loop(ts){if(GAME_PAUSED){last=ts;requestAnimationFrame(loop);return}const dt=Math.min(.05,(ts-last)/1000||0);last=ts;
 if(tr.dir==1){tr.p+=dt*2.4;if(tr.p>=1){tr.p=1;const cb=tr.cb;tr.dir=-1;if(cb)cb()}}else if(tr.dir==-1){tr.p-=dt*2.4;if(tr.p<=0){tr.p=0;tr.dir=0}}
 hudTick(dt);const pz=!$('rot').hidden;if(phase=='run'){if(ST&&!pz)step(dt);draw()}else if(!pz)libStep(dt);drawConf();drawTr();requestAnimationFrame(loop)}
function step(dt){
 const L=K.ArrowLeft||K.KeyA,R=K.ArrowRight||K.KeyD,run=K.ShiftLeft||K.ShiftRight;
 let ax=(R?1:0)-(L?1:0);
 if(ax)target=null;
 if(!ax&&target!==null){const d=target-cat.x;if(Math.abs(d)>12)ax=Math.sign(d);else target=null}
 cat.roll=(!PH.lanes&&(K.ArrowDown||K.KeyS))?1:0;if(over)ax=0;
 const max=(run||(target!==null&&Math.abs(target-cat.x)>500)?620:330)*(cat.roll?.8:1);
 if(cat.swat>0){cat.swat-=dt;ax=0}
 const acc=ax?1800:1400;
 cat.vx+=ax*acc*dt;
 if(!ax){const f=acc*dt;cat.vx=Math.abs(cat.vx)<=f?0:cat.vx-Math.sign(cat.vx)*f}
 cat.vx=Math.max(-max,Math.min(max,cat.vx));
 if(ax)cat.dir=ax;
 cat.x+=cat.vx*dt;
 cat.x=Math.max(0,Math.min(GOAL_X+500,cat.x));
 if(!arrived&&cat.x>=GOAL_X-20){if(PH.kids&&kidsIn<PH.kids){cat.x=GOAL_X-21;cat.vx=0;if(hintT<=0){hintT=3;hintS='🚪 Ainda faltam '+(PH.kids-kidsIn)+' aluno(s) fora da sala! Volte e encontre-os'}}else phaseDone()}
 conf.forEach(q=>{q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=260*dt;q.a+=q.va*dt});conf=conf.filter(q=>q.y<H+30);
 document.getElementById('pf').style.width=Math.min(100,cat.x/GOAL_X*100)+'%';
 game(dt);
 if(PH.lanes&&!over){const uy=((K.ArrowDown||K.KeyS)?1:0)-((K.ArrowUp||K.KeyW)?1:0);const o0=cat.ly;if(uy)cat.ly+=uy*dt*2.6;else if(cat.lt!=null){const d=cat.lt-cat.ly;cat.ly+=Math.sign(d)*Math.min(Math.abs(d),dt*3)}cat.ly=Math.max(0,Math.min(2,cat.ly));cat.lv=(cat.ly-o0)/Math.max(dt,.001)}
 if(cat.y>0||cat.vy>0){cat.vy-=2400*dt;cat.y+=cat.vy*dt;if(cat.y<=0){cat.y=0;cat.vy=0}}
 cat.tw=(cat.tw||0)+(Math.abs(cat.vx)+Math.abs(cat.lv||0)*H*.15)*dt*.008;cat.ax=ax;cat.t+=dt*(Math.abs(cat.vx)/330+.0001)*7;
 cat.rot=cat.roll&&Math.abs(cat.vx)>20?cat.rot+Math.sign(cat.vx)*dt*14:0;
 cat.idle=(!ax&&!cat.vx&&cat.y<=0&&cat.swat<=0)?cat.idle+dt:0;
 meowT=Math.max(0,meowT-dt);
 if(cat.idle>60&&cat.idle<120){cat.mt=(cat.mt||0)-dt;if(cat.mt<=0){meow();cat.mt=9}}else cat.mt=0;
 const slp=cat.idle>120;if(slp!==cat.slp){cat.slp=slp;if(slp)cat.dir=1;if(slp&&!GAME_MUTED){PURR.currentTime=0;PURR.play().catch(()=>{})}else PURR.pause()}
}
function pick(){
 const sp=Math.abs(cat.vx);
 if(cat.y>0)return 'jump';
 if(cat.swat>0)return 'swat';
 if(cat.roll)return 'roll';
 if(!cat.ax&&sp>140)return 'skid';
 if(sp<8)return cat.idle>120?'sleep'+(Math.floor(performance.now()/450)%9):cat.idle>60?'lick'+(Math.floor((cat.idle-60)/.22)%8):'trot';
 const run=sp>450;
 const seq=run?['fast','stretch']:['trot','run'];
 return seq[Math.floor(cat.t)%2];
}
function draw(){
 ctx.setTransform(D,0,0,D,0,0);
 if(shk>0)ctx.translate((Math.random()-.5)*shk*14,(Math.random()-.5)*shk*14);
 const g=gY(),sc=SC(),cx=cat.x,u=H/125,by=H*.70,py=H*.76,T0=performance.now()/1000;
 if(PH.hall==2)drawHall2(cx,u,H*.42,T0);else if(PH.hall)drawHall(cx,u,by,T0);else{
 ctx.fillStyle=lg(0,by,PH.sky[0],PH.sky[1]);ctx.fillRect(0,0,W,H);
 if(PH.night){for(let i=0;i<70;i++){ctx.globalAlpha=.4+.6*Math.abs(Math.sin(T0*1.4+i));ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(hs(i)*W,hs(i+5)*by*.8,1+hs(i+9)*1.4,0,7);ctx.fill()}ctx.globalAlpha=1;
  const mg=ctx.createRadialGradient(W*.82,H*.14,5,W*.82,H*.14,H*.4);mg.addColorStop(0,'rgba(255,250,210,.5)');mg.addColorStop(1,'rgba(255,250,210,0)');ctx.fillStyle=mg;ctx.fillRect(0,0,W,H);fc(W*.82,H*.14,H*.05,'#fff7d6')}
 else{const sg=ctx.createRadialGradient(W*.85,H*.06,10,W*.85,H*.06,H*.65);sg.addColorStop(0,'rgba(255,248,200,.8)');sg.addColorStop(1,'rgba(255,248,200,0)');ctx.fillStyle=sg;ctx.fillRect(0,0,W,H);
  for(let i=-1;i<8;i++){const o=((i*420-cx*.1)%3360+3360)%3360-420,y=H*(.07+((i%3+3)%3)*.08),s=.7+((i%2+2)%2)*.35;ctx.fillStyle='#cfe5f6';cloud(o,y+5*s,s);ctx.fillStyle='#fff';cloud(o,y,s)}}
 if(PH.sea){const hy=by-16*u;mount(cx*.05,hy,'#4d9fb0','#8fd0d8',9*u,.003,.002);ctx.fillStyle=lg(hy,by,PH.sea[0],PH.sea[1]);ctx.fillRect(0,hy,W,16*u+2*u);
  ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=2;for(let i=0;i<7;i++){const y=hy+(i+.7)*2.1*u,ph=T0*1.2+i*1.3;ctx.beginPath();for(let x=0;x<=W;x+=20){const yy=y+Math.sin(x*.025+ph-cx*.003)*1.3;x?ctx.lineTo(x,yy):ctx.moveTo(x,yy)}ctx.stroke()}}
 else if(PH.city){for(let i=Math.floor((cx*.15-W/2)/70)-1;i<=Math.ceil((cx*.15+W/2)/70)+1;i++){const x=W/2+i*70-cx*.15,w=40+hs(i)*28,h=(26+hs(i+3)*40)*u*.8;ctx.fillStyle=hs(i+8)<.5?'#16265a':'#1c3070';ctx.fillRect(x,by-h,w,h);ctx.fillStyle='rgba(255,224,120,.85)';for(let yy=0;yy<h-8;yy+=14)for(let xx=6;xx<w-6;xx+=12)if(hs(i*7+yy+xx)<.4)ctx.fillRect(x+xx,by-h+6+yy,5,7)}}
 else{mount(cx*.06,by,PH.mt[0],PH.mt[1],26*u,.0034,.0021);mount(cx*.12+400,by,PH.mt[2],PH.mt[3],16*u,.005,.0029)}
 if(PH.cornfar)for(let i=Math.floor((cx*.45-W/2)/22)-1;i<=Math.ceil((cx*.45+W/2)/22)+1;i++){const x=W/2+i*22-cx*.45,h=(8+hs(i)*4)*u;ctx.strokeStyle='#5fae3a';ctx.lineWidth=1.4*u;ctx.beginPath();ctx.moveTo(x,by);ctx.lineTo(x,by-h);ctx.moveTo(x,by-h*.5);ctx.lineTo(x+3*u,by-h*.7);ctx.moveTo(x,by-h*.4);ctx.lineTo(x-3*u,by-h*.62);ctx.stroke();fc(x+1.2*u,by-h*.55,1.1*u,'#ffd23f')}
 if(PH.tiny)for(let i=Math.floor((cx*.4-W/2)/110)-2;i<=Math.ceil((cx*.4+W/2)/110)+2;i++){const x=W/2+i*110-cx*.4+hs(i)*50,s=(6+hs(i+7)*6)*u;rect(x-.7*u,by-s*.9,1.4*u,s,'#7a5a30');blob([[x,by-s*1.2,s*.55],[x-s*.35,by-s*.9,s*.4],[x+s*.35,by-s*.9,s*.4]],PH.tiny)}
 ctx.fillStyle=lg(by-2*u,py,PH.g[0],PH.g[1]);ctx.fillRect(0,by-2*u,W,py-by+2*u);
 for(let i=Math.floor((cx-W/2)/48)-1;i<Math.ceil((cx+W/2)/48)+1;i++){const x=W/2+i*48-cx+hs(i)*30,y=by+u*1.5+hs(i+3)*(py-by-u*3);
  if(hs(i+11)<.4){ctx.strokeStyle=PH.tuft;ctx.lineWidth=Math.max(1.5,H/330);ctx.beginPath();[-1,0,1].forEach(d=>{ctx.moveTo(x+d*1.5*u,y);ctx.lineTo(x+d*2.4*u,y-3.2*u)});ctx.stroke()}
  else if(hs(i+5)<.3&&!PH.city)fc(x,y,.9*u,['#ffd23f','#ff7aa8','#fff'][i&1?0:(i&2?1:2)])}
 const P=2600,K0=Math.floor((cx-W/2-500)/P),K1=Math.floor((cx+W/2+500)/P),SM=Object.assign({tree:.72,house:1.3,wind:1.15,cactus:1.1,palm:1.1,building:1.2,lamp:1.1},PH.scale||{});
 const lay=(items)=>{for(let k=K0;k<=K1;k++)for(const [n,x0] of items){const wx=k*P+x0;if(wx>GOAL_X-750&&wx<GOAL_X+850)continue;const sx=W/2+wx-cx;if(sx<-300||sx>W+300)continue;PR[n](sx,by+u*(n=='tree'?1:0),u*(SM[n]||1),wx)}};
 lay(PH.back);
 if(Math.abs(GOAL_X-cx)<W/2+80*u)PR[PH.goal](W/2+GOAL_X-cx,by,u);
 if(PH.fence){const sp=14*u,f0=Math.floor((cx-W/2)/sp)-1,f1=Math.ceil((cx+W/2)/sp)+1,sk=w=>w>GOAL_X-420&&w<GOAL_X+420;
  [[cx-W/2-40,Math.min(cx+W/2+40,GOAL_X-420)],[Math.max(cx-W/2-40,GOAL_X+420),cx+W/2+40]].filter(s=>s[1]>s[0]).forEach(s=>[9.5,5.5].forEach(h=>{rect(W/2+s[0]-cx,by-h*u,s[1]-s[0],2.2*u,'#c88a46');ctx.fillStyle='#e0a763';ctx.fillRect(W/2+s[0]-cx,by-h*u+.3*u,s[1]-s[0],.6*u)}));
  for(let i=f0;i<=f1;i++){const w=i*sp;if(sk(w))continue;const x=W/2+w-cx;rect(x-1.7*u,by-13*u,3.4*u,14.5*u,'#b27237',1.3*u);ctx.fillStyle='#d9a066';ctx.fillRect(x-1.1*u,by-12*u,1*u,12*u)}}
 lay(PH.front);
 ctx.fillStyle=lg(py,H,PH.p[0],PH.p[1]);ctx.fillRect(0,py,W,H-py);
 ctx.fillStyle=PH.edge;ctx.fillRect(0,py-1,W,u*.9);ctx.fillStyle=PH.p[1];ctx.fillRect(0,py+u*.9,W,2);
 for(let i=Math.floor((cx-W/2)/64)-1;i<Math.ceil((cx+W/2)/64)+1;i++){const r=hs(i),r2=hs(i+9),x=W/2+i*64-cx,y=py+u*3+r*(H-py-u*7);
  ctx.fillStyle=r2<.5?'rgba(0,0,0,.14)':'rgba(255,255,255,.22)';ctx.beginPath();ctx.ellipse(x,y,7+r*14,2+r*2.4,0,0,7);ctx.fill();
  if(r2>.8){ctx.fillStyle='rgba(90,60,30,.5)';ctx.beginPath();ctx.ellipse(x+20,y+6,4,2.2,0,0,7);ctx.fill()}}
 }
 if(PH.city){ctx.fillStyle='rgba(255,230,120,.75)';const y=py+(H-py)*.62;for(let x=-((cx%140)+140)%140;x<W;x+=140)ctx.fillRect(x,y,70,5)}
 if(PH.fg)for(let i=Math.floor((cx*1.35-W/2)/1600)-1;i<=Math.ceil((cx*1.35+W/2)/1600)+1;i++){const x=W/2+i*1600+300-cx*1.35;clump(x,H+u*3,u*1.1);if(i&1)clump(x+40*u,H+u*4,u*.9)}
 const TT=T0;
 const drawEnts=f=>ents.forEach(e=>{if(e.gone||!f(e))return;const sx=W/2+e.x-cx;if(sx<-120||sx>W+120)return;ctx.save();const ln=PH.lanes&&e.ly!=null;ctx.translate(sx,(ln?LY(e.ly):g)+8-(e.dead?e.y:0));if(ln){const q=LS(e.ly);ctx.scale(q,q)}if(e.dead)ctx.rotate(e.rot*(e.vx>0?1:-1));
  if(e.t=='stu')tdDraw(e,u,TT);else if(e.t=='kid')kidDraw(u*1.3,e,TT,g);else if(e.t=='milk'||e.t=='food'||e.t=='corn'){ctx.translate(0,-e.h*u+Math.sin(TT*3+e.x)*-1.5*u);({milk:milkDraw,food:foodDraw,corn:cornDraw})[e.t](u*1.3)}
  else if(e.t=='rock')PR[PH.hall?'wet':'rock'](0,0,u*1.5);else if(e.t=='tractor')tractorDraw(u*1.3,e.face||-1,TT);else if(e.fy!=null){ctx.translate(0,-bh(e)*u);birdDraw(u*1.3,e.face||1,TT)}else (PH.foe=='crab'?crabDraw:dogDraw)(u*1.3,e.face||1,TT);
  ctx.restore()});
 drawEnts(e=>!PH.lanes||e.ly==null||e.ly<=cat.ly);
 falls.forEach(f=>{const sx=W/2+f.x-cx,k=Math.min(1,f.t/.9);ctx.save();ctx.translate(sx,by+u);ctx.rotate(-(k*k)*Math.PI/2);ctx.globalAlpha=f.t>1.6?Math.max(0,1-(f.t-1.6)/.6):1;PR.tree(0,0,u*.95);ctx.restore()});
 if(puff){const sx=W/2+puff.x-cx;if(sx>-140&&sx<W+140){ctx.save();if(puff.inv>0&&Math.floor(puff.inv*12)%2)ctx.globalAlpha=.4;ctx.translate(sx,g+8);
  if(puff.state=='wait'){rect(-10*u,-10*u,20*u,10*u,'#a8672c',u);ctx.strokeStyle=OL;ctx.lineWidth=1.2*u;ctx.beginPath();ctx.moveTo(-10*u,-10*u);ctx.lineTo(10*u,0);ctx.moveTo(10*u,-10*u);ctx.lineTo(-10*u,0);ctx.stroke();ctx.translate(0,-10*u);puffDraw(u*1.2,1,TT,1);
   const a=.5+.5*Math.sin(TT*4);ctx.globalAlpha=1;ctx.fillStyle='#fff';ctx.strokeStyle=OL;ctx.lineWidth=2.4;ctx.beginPath();ctx.roundRect(-34,-46*u+a*3,68,26,11);ctx.fill();ctx.stroke();ctx.fillStyle='#d6246e';ctx.font='900 15px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('Socorro!',0,-46*u+13+a*3)}
  else pfDraw(u*1.2,puff,TT);
  ctx.restore()}}
 if(target!==null){const tx=W/2+target-cx;ctx.strokeStyle='rgba(255,90,90,.85)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(tx,g+22,10,0,7);ctx.stroke()}
 // gato
 const gc=PH.lanes?LY(cat.ly):g,scc=sc*(PH.lanes?LS(cat.ly):1);
 const n=pick(),sl=n=='sleep',s=sl?{w:200,h:100}:S[n],im_=sl?null:img[n],w=s.w*scc,h=s.h*scc;
 const air=cat.y*scc*.6;
 ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.ellipse(W/2,gc+14,(PH.top?H*.085:w*.4)*(1-Math.min(.4,air/400)),9,0,0,7);ctx.fill();
 if(cat.inv>0&&Math.floor(cat.inv*12)%2)ctx.globalAlpha=.35;ctx.save();ctx.translate(W/2,gc+8-air);
 let bob=0,sq=1;
 if(n=='trot'&&Math.abs(cat.vx)<8){sq=1+Math.sin(performance.now()/450)*.015;}
 else if(Math.abs(cat.vx)>8&&cat.y<=0)bob=-Math.abs(Math.sin(cat.t*Math.PI))*10*scc;
 if(cat.dir<0)ctx.scale(-1,1);
 if(n=='roll'){ctx.translate(0,-h/2);ctx.rotate(cat.rot);ctx.translate(0,h/2)}
 ctx.scale(1,sq);
 if(PH.top)catTopDraw(scc,T0);else if(sl)sleepCat(scc);else ctx.drawImage(im_,-w/2,-h+bob,w,h);
 ctx.restore();ctx.globalAlpha=1;
 drawEnts(e=>PH.lanes&&e.ly!=null&&e.ly>cat.ly);
 if(meowT>0){const bx=W/2,by=gc-h-24-(1.2-meowT)*10,tx='Miau! 🐱';ctx.globalAlpha=Math.min(1,meowT*2);ctx.font='bold 22px system-ui,sans-serif';const tw=ctx.measureText(tx).width+28;ctx.fillStyle='#fff';ctx.beginPath();ctx.roundRect(bx-tw/2,by-34,tw,38,14);ctx.fill();ctx.beginPath();ctx.moveTo(bx-8,by+3);ctx.lineTo(bx,by+14);ctx.lineTo(bx+8,by+3);ctx.fill();ctx.fillStyle='#3a2a1a';ctx.textAlign='center';ctx.fillText(tx,bx,by-8);ctx.globalAlpha=1}
}
function ell(x,y,rx,ry,c){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,7);ctx.fill();ol()}
function sleepCat(s){
 const T=performance.now()/1000,br=1+Math.sin(T*1.6)*.03,O='#f08a1c',C='#fbeedd',D='#2a2a2a';
 ctx.save();ctx.translate(-10*s,0);ctx.scale(s,s);ctx.lineCap='round';
 ctx.strokeStyle=OL;ctx.lineWidth=19;ctx.beginPath();ctx.moveTo(-85,-30);ctx.bezierCurveTo(-130,-30,-125,4,-80,4);ctx.lineTo(-40,4);ctx.stroke();
 ctx.strokeStyle=O;ctx.lineWidth=13;ctx.stroke();
 ctx.strokeStyle=C;ctx.beginPath();ctx.moveTo(-62,4);ctx.lineTo(-40,4);ctx.stroke();
 ctx.save();ctx.translate(-10,-40);ctx.scale(1,br);
 ctx.fillStyle=O;ctx.beginPath();ctx.ellipse(0,0,85,40,0,0,7);ctx.fill();
 ctx.save();ctx.clip();ctx.strokeStyle='#c8650f';ctx.lineWidth=6;
 for(let x=-60;x<=50;x+=22){ctx.beginPath();ctx.moveTo(x,-42);ctx.quadraticCurveTo(x+3,-28,x+8,-16);ctx.stroke()}
 ctx.fillStyle=C;ctx.beginPath();ctx.ellipse(10,36,60,14,0,0,7);ctx.fill();ctx.restore();
 ctx.beginPath();ctx.ellipse(0,0,85,40,0,0,7);ol();ctx.restore();
 ell(50,-7,17,8,C);ell(76,-6,16,8,C);
 poly([[38,-48],[40,-76],[60,-58]],O);poly([[68,-58],[86,-78],[88,-48]],O);
 ctx.fillStyle='#f6a1b0';ctx.beginPath();ctx.moveTo(43,-53);ctx.lineTo(44,-68);ctx.lineTo(54,-59);ctx.fill();ctx.beginPath();ctx.moveTo(72,-59);ctx.lineTo(82,-69);ctx.lineTo(83,-53);ctx.fill();
 circ(62,-32,30,O);
 ctx.fillStyle=C;ctx.beginPath();ctx.ellipse(62,-19,17,11,0,0,7);ctx.fill();
 ctx.strokeStyle='#c8650f';ctx.lineWidth=3;ctx.beginPath();[54,62,70].forEach(x=>{ctx.moveTo(x,-60);ctx.lineTo(x,-52)});ctx.stroke();
 [50,74].forEach(x=>{ctx.fillStyle='rgba(255,255,255,.25)';ctx.beginPath();ctx.arc(x,-36,12,0,7);ctx.fill();ctx.strokeStyle=D;ctx.lineWidth=3;ctx.stroke();
  ctx.lineWidth=2.6;ctx.beginPath();ctx.arc(x,-39,6,.2*Math.PI,.8*Math.PI);ctx.stroke()});
 ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(38,-37);ctx.lineTo(30,-40);ctx.moveTo(86,-37);ctx.lineTo(94,-40);ctx.stroke();
 ctx.fillStyle='#f27c8d';ctx.beginPath();ctx.ellipse(62,-24,3.6,2.6,0,0,7);ctx.fill();
 ctx.strokeStyle='#5a3a2a';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(62,-21.5);ctx.lineTo(62,-18);ctx.moveTo(56,-16.5);ctx.quadraticCurveTo(62,-12.5,68,-16.5);ctx.stroke();
 poly([[62,-1],[48,-7],[48,5]],'#e53935');poly([[62,-1],[76,-7],[76,5]],'#e53935');circ(62,-1,4,'#c62828');
 for(let i=0;i<3;i++){const q=(T*.35+i/3)%1;ctx.save();ctx.translate(56+i*9+Math.sin(q*5+i)*5,-88-q*55-i*4);if(cat.dir<0)ctx.scale(-1,1);ctx.globalAlpha=Math.sin(q*Math.PI);ctx.font='bold '+(19+i*6)+'px system-ui,sans-serif';ctx.lineWidth=4;ctx.lineJoin='round';ctx.strokeStyle=OL;ctx.fillStyle='#fff';ctx.strokeText('Z',0,0);ctx.fillText('Z',0,0);ctx.restore()}
 ctx.restore()}


// ===== Fase 6: corredor da escola =====
const DOORX=k=>420+k*480,DOORMAX=()=>Math.max(0,Math.floor((GOAL_X-900-420)/480));
function kidStep(e,dt,u){const dx=e.x-cat.x;
 if(e.st=='idle'){e.tm-=dt;if(e.tm<=0){e.tm=1.5+Math.random()*2;e.v=(Math.random()<.5?-1:1)*(35+Math.random()*30)}
  const near=!e.lazy&&Math.abs(dx)<230&&Math.abs(dx)>13*u,sp=e.lazy?0:near?Math.sign(dx)*115:e.v;e.x=Math.max(700,Math.min(GOAL_X-600,e.x+sp*dt));e.face=Math.sign(sp)||e.face;e.wk=(e.wk||0)+Math.abs(sp)*dt*.05;
  if(!over&&Math.abs(dx)<13*u&&cat.y<14*u){e.st='go';e.door=Math.max(0,Math.min(DOORMAX(),Math.round((e.x-420)/480)));blip(500,900,.12,'triangle',.15);fl.push({x:e.x,y:0,t:0,s:'Valeu! 🏃'})}}
 else if(e.st=='go'){const d=DOORX(e.door)-e.x;e.face=Math.sign(d)||e.face;e.wk=(e.wk||0)+dt*15;
  if(Math.abs(d)<4){e.x=DOORX(e.door);e.st='in';e.t0=0;kidsIn++;score+=10;got++;fl.push({x:e.x,y:0,t:0,s:'+10 🎒'});popFx(e.x,10*u,['#ffd23f','#fff','#7ed957']);blip(600,1300,.2)}
  else e.x+=Math.sign(d)*Math.min(300*dt,Math.abs(d))}
 else{e.t0+=dt;if(e.t0>.5)e.gone=true}}
const KI=[assetUrl("assets/sprites/kid0.png"),assetUrl("assets/sprites/kid1.png"),assetUrl("assets/sprites/kid2.png"),assetUrl("assets/sprites/kid3.png"),assetUrl("assets/sprites/kid4.png"),assetUrl("assets/sprites/kid5.png"),assetUrl("assets/sprites/kid6.png"),assetUrl("assets/sprites/kid7.png"),assetUrl("assets/sprites/kid8.png")].map(s=>{const i=new Image();i.src=s;return i});
const KW=new Image();KW.src=assetUrl("assets/sprites/walk.png");const KW2=new Image();KW2.src=assetUrl("assets/sprites/walk2.png");const WK={4:[KW,12],8:[KW2,8]};
const KID_IDLE=[1,5,3,4,6,8,2,0],KID_RUN=[0,7,2];
function kidDraw(s,e,T,g){const sp=e.st=='idle'?e.id:e.rid,mv=e.st=='go'||(e.st=='idle'&&!e.lazy&&Math.abs(e.v)>0),wk_=WK[sp],wl=mv&&!!wk_&&wk_[0].complete&&wk_[0].naturalWidth>0,im=wl?wk_[0]:KI[sp];if(!im||!im.complete||!im.naturalWidth)return;
 const u=s/1.3,k=39*u/270*(wl?(KI[sp].naturalHeight||268)/im.naturalHeight:1),sw=wl?im.naturalWidth/wk_[1]:im.naturalWidth,w=sw*k,h=im.naturalHeight*k,ph=(e.wk||0)*2,fr=wl?Math.floor((((e.wk||0)/7.5)%1+1)%1*wk_[1]):0;
 ctx.save();if(e.st=='in'){const q=Math.min(1,e.t0/.5);ctx.translate(0,-q*(g+8-H*.70));ctx.scale(1-.3*q,1-.3*q);ctx.globalAlpha=1-q}
 ctx.fillStyle='rgba(30,20,10,.22)';ctx.beginPath();ctx.ellipse(0,1*u,Math.min(w*.42,12*u),2*u,0,0,7);ctx.fill();
 ctx.scale(e.face||1,1);
 const hop=mv&&!wl?-Math.abs(Math.sin(ph))*3.5*u:0,br=!mv?1+Math.sin(T*2+e.col)*.012:1;
 ctx.translate(0,hop);if(mv&&!wl)ctx.rotate(Math.sin(ph)*.06);ctx.scale(1,br);
 if(wl)ctx.drawImage(im,fr*sw,0,sw,im.naturalHeight,-w/2,-h+1*u,w,h);else ctx.drawImage(im,-w/2,-h+1*u,w,h);ctx.restore();
 if(e.st=='idle'&&!e.stu&&Math.abs(e.x-cat.x)<420){const tx=Math.floor(T/2+e.col)%2?'Cadê minha sala?':'Me ajuda?';ctx.font='bold 13px system-ui,sans-serif';ctx.textAlign='center';const tw=ctx.measureText(tx).width+18,y=-h-8*u;ctx.fillStyle='#fff';ctx.strokeStyle=OL;ctx.lineWidth=1.8;ctx.beginPath();ctx.roundRect(-tw/2,y-22,tw,24,9);ctx.fill();ctx.stroke();ctx.fillStyle='#3a2a1a';ctx.fillText(tx,0,y-5)}}
PR.wet=function(x,b,u){ctx.fillStyle='rgba(120,180,230,.45)';ctx.beginPath();ctx.ellipse(x,b-.4*u,9*u,1.6*u,0,0,7);ctx.fill();poly([[x-5.5*u,b],[x-1.5*u,b-13*u],[x+1.5*u,b-13*u],[x+5.5*u,b]],'#ffd23f');ctx.fillStyle='#3a2412';ctx.font='900 '+5*u+'px system-ui,sans-serif';ctx.textAlign='center';ctx.fillText('!',x,b-3.4*u)};
function hallDoor(x,u,by,k,open,big){const w=(big?30:24)*u,h=(big?64:58)*u,t=by-h;rect(x-w/2-1.6*u,t-1.6*u,w+3.2*u,h+1.6*u,'#5b3a1c',u);
 if(open){ctx.fillStyle=lg(t,by,'#fff3b8','#ffd877');ctx.fillRect(x-w/2,t,w,h);[-1,1].forEach(s=>{rect(x+s*w*.22-4*u,by-14*u,8*u,5*u,'#b5793a',u);rect(x+s*w*.22-4*u,by-9*u,1.2*u,9*u,'#7a4b22')});rect(x-w*.15,t+8*u,w*.3,10*u,'#2f7a4a',u);poly([[x-w/2,t],[x-w/2+6*u,t+3*u],[x-w/2+6*u,by-3*u],[x-w/2,by]],'#3f8fd8')}
 else{rect(x-w/2,t,w,h,big?'#e8a21a':'#3f8fd8',u);ctx.strokeStyle='rgba(0,0,0,.18)';ctx.lineWidth=u;ctx.strokeRect(x-w/2+3*u,t+3*u,w-6*u,h-6*u);rect(x-5*u,t+8*u,10*u,16*u,'#bfe6fa',u);ctx.fillStyle='rgba(255,255,255,.55)';ctx.fillRect(x-3.6*u,t+9.4*u,2*u,13*u);fc(x+w/2-4*u,by-26*u,1.4*u,'#ffd23f')}
 {const pw=big?26*u:16*u;rect(x-pw/2,t-9*u,pw,5.6*u,'#fff',u)}ctx.fillStyle='#3a2a1a';ctx.font='bold '+3.6*u+'px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(big?'SALA DE AULA':'Sala '+(k+1),x,t-6.1*u);ctx.textBaseline='alphabetic'}
function drawHall(cx,u,by,T0){
 ctx.fillStyle=lg(0,by,'#f7b8c8','#ee98b0');ctx.fillRect(0,0,W,by);
 ctx.fillStyle='#ebe4f2';ctx.fillRect(0,0,W,6*u);ctx.fillStyle='#cdbfe0';ctx.fillRect(0,6*u,W,.8*u);
 for(let i=Math.floor((cx-W/2)/300)-1;i<=Math.ceil((cx+W/2)/300);i++){const x=W/2+i*300+150-cx;ctx.fillStyle='rgba(255,255,230,.9)';ctx.fillRect(x-30*u,1.2*u,60*u,2.6*u);const q=ctx.createRadialGradient(x,6*u,2,x,6*u,34*u);q.addColorStop(0,'rgba(255,255,220,.30)');q.addColorStop(1,'rgba(255,255,220,0)');ctx.fillStyle=q;ctx.fillRect(x-40*u,0,80*u,50*u)}
 ctx.fillStyle='#7d5cab';ctx.fillRect(0,by-20*u,W,20*u);ctx.fillStyle='#a687d6';ctx.fillRect(0,by-20*u,W,1.5*u);
 const op={};ents.forEach(e=>{if(e.t=='kid'&&(e.st=='go'||e.st=='in'))op[e.door]=1});
 const k0=Math.floor((cx-W/2-400)/480),k1=Math.ceil((cx+W/2+400)/480),km=DOORMAX();
 for(let k=Math.max(0,k0);k<=k1;k++){const dx=DOORX(k),sx=W/2+dx-cx;if(k<=km)hallDoor(sx,u,by,k,op[k],0);
  const mx=sx+240*1,wx=dx+240;if(wx>GOAL_X-700)continue;const ty=Math.floor(hs(k+3)*5);
  if(ty==0)for(let i=0;i<4;i++){const c=hs(k*3+i)<.5?'#f2c230':'#2fb5a8',lx=mx-12*u+i*6*u;rect(lx,by-46*u,6*u,46*u,c,.6*u);ctx.fillStyle='rgba(0,0,0,.25)';[0,1,2].forEach(j=>ctx.fillRect(lx+1.2*u,by-43*u+j*1.2*u,3.6*u,.5*u));fc(lx+4.4*u,by-24*u,.6*u,'#fff')}
  else if(ty==1){rect(mx-9*u,by-42*u,18*u,42*u,'#e8453c',1.5*u);rect(mx-6.5*u,by-38*u,10*u,28*u,'#bfe6fa',u);[0,1,2].forEach(j=>[0,1,2].forEach(i=>fc(mx-4.5*u+i*3.4*u,by-34*u+j*8*u,1.2*u,['#ffd23f','#3f8fd8','#7ed957','#fff'][(i+j)%4])));rect(mx+5*u,by-36*u,2.6*u,16*u,'#7a1f1a',.5*u);rect(mx-6*u,by-7*u,12*u,3*u,'#222',.5*u)}
  else if(ty==2){rect(mx-14*u,by-60*u,28*u,26*u,'#c98d52',u);[[-11,-57,'#fff'],[-3,-56,'#ffd23f'],[5,-57,'#9be3ff'],[-9,-46,'#ff9bb0'],[1,-46,'#fff'],[8,-45,'#c8f58b']].forEach(a=>rect(mx+a[0]*u,by+a[1]*u,6*u,8*u,a[2],.3*u))}
  else if(ty==3){circ(mx,by-66*u,6*u,'#fff');ctx.strokeStyle=OL;ctx.lineWidth=u;const a=T0*.3+k;ctx.beginPath();ctx.moveTo(mx,by-66*u);ctx.lineTo(mx+Math.cos(a)*4.5*u,by-66*u+Math.sin(a)*4.5*u);ctx.moveTo(mx,by-66*u);ctx.lineTo(mx,by-70*u);ctx.stroke();
   rect(mx-6*u,by-8*u,12*u,8*u,'#c0562b',u);[-1,0,1].forEach(d=>{ctx.save();ctx.translate(mx+d*3*u,by-8*u);ctx.rotate(d*.5);poly([[0,0],[-3*u,-14*u],[3*u,-14*u]],'#43a047');ctx.restore()});rect(mx-9*u,by-76*u,18*u,5.5*u,'#2e9f4f',u);ctx.fillStyle='#fff';ctx.font='bold '+3.4*u+'px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('SAÍDA',mx,by-73.2*u);ctx.textBaseline='alphabetic'}
  else{rect(mx-11*u,by-62*u,22*u,32*u,'#a9dcf6',u);ctx.strokeStyle=OL;ctx.lineWidth=u;ctx.beginPath();ctx.moveTo(mx,by-62*u);ctx.lineTo(mx,by-30*u);ctx.moveTo(mx-11*u,by-46*u);ctx.lineTo(mx+11*u,by-46*u);ctx.stroke();ctx.fillStyle='rgba(255,255,255,.4)';ctx.fillRect(mx-9*u,by-60*u,4*u,28*u)}}
 ctx.fillStyle='#4a3472';ctx.fillRect(0,by-2.4*u,W,2.4*u);
 if(Math.abs(GOAL_X-cx)<W/2+80*u)hallDoor(W/2+GOAL_X-cx,u,by,0,kidsIn>=PH.kids,1);
 ctx.fillStyle=lg(by,H,'#e0dbd2','#b2aba0');ctx.fillRect(0,by,W,H-by);
 ctx.strokeStyle='rgba(90,80,70,.28)';ctx.lineWidth=Math.max(1,u*.35);ctx.beginPath();
 for(let i=Math.floor((cx-W/2)/110)-2;i<=Math.ceil((cx+W/2)/110)+2;i++){const x=W/2+i*110-cx;ctx.moveTo(x,by);ctx.lineTo(W/2+(x-W/2)*1.7,H)}
 [.18,.42,.75].forEach(t=>{const y=by+(H-by)*t;ctx.moveTo(0,y);ctx.lineTo(W,y)});ctx.stroke();
 const sh=ctx.createLinearGradient(0,by,0,H);sh.addColorStop(0,'rgba(255,255,255,.28)');sh.addColorStop(.35,'rgba(255,255,255,0)');ctx.fillStyle=sh;ctx.fillRect(0,by,W,H-by)}

// ===== Fase 7: corredor lotado (3 pistas) =====
const LY=l=>H*(.58+.15*l),LS=l=>PH.top?1:.66+.06*l;
const HW=new Image();HW.src=assetUrl("assets/bg/hall2.jpg");
function stuStep(e,dt,u){e.x+=e.v*dt;if(e.x<650){e.x=650;e.v=Math.abs(e.v)}if(e.x>GOAL_X-550){e.x=GOAL_X-550;e.v=-Math.abs(e.v)}
 e.face=Math.sign(e.v)||e.face;e.wk+=(Math.abs(e.v)+Math.abs(e.lv||0)*H*.15)*dt*.09;
 if(e.vy){e.ly+=e.vy*dt;if(e.ly<0||e.ly>2){e.ly=Math.max(0,Math.min(2,e.ly));e.vy=-e.vy}}
 e.lv=e.cross?Math.cos(e.ph)*.9:(e.vy||0);
 if(e.cross){e.ph+=dt*.9;e.ly=Math.max(0,Math.min(2,e.l0+Math.sin(e.ph)))}
 if(!over&&cat.inv<=0&&Math.abs(e.x-cat.x)<9*u&&Math.abs(e.ly-cat.ly)<.42&&cat.y<17*u){hit();fl.push({x:cat.x,y:0,t:0,s:'Ai! 💥'})}}
PR.bowl=function(x,b,u){const t=performance.now()/1000;ctx.fillStyle='rgba(30,20,10,.25)';ctx.beginPath();ctx.ellipse(x,b,17*u,3.4*u,0,0,7);ctx.fill();
 ctx.fillStyle='#8a5a2b';[[-9,-11,3.6],[-4,-14,3.8],[2,-14.5,3.8],[8,-11.5,3.6],[-1,-17.5,3.8],[-7,-15,3.4],[5,-17,3.4],[0,-12,4]].forEach(a=>{ctx.beginPath();ctx.arc(x+a[0]*u,b+a[1]*u,a[2]*u,0,7);ctx.fill()});
 poly([[x-15*u,b-12*u],[x+15*u,b-12*u],[x+11*u,b-1*u],[x-11*u,b-1*u]],'#e8453c');rect(x-16*u,b-14*u,32*u,3.4*u,'#fff',u);
 ctx.fillStyle='#fff';[[-4,-7],[0,-8.4],[4,-7]].forEach(a=>{ctx.beginPath();ctx.arc(x+a[0]*u,b+a[1]*u,1.2*u,0,7);ctx.fill()});ctx.beginPath();ctx.ellipse(x,b-4.2*u,3*u,2.2*u,0,0,7);ctx.fill();
 ctx.fillStyle='#fff';ctx.strokeStyle=OL;ctx.lineWidth=u;ctx.font='900 '+4.4*u+'px system-ui,sans-serif';ctx.textAlign='center';ctx.lineWidth=1.6*u;ctx.strokeStyle='#7a2a14';ctx.strokeText('RAÇÃO',x,b-24*u);ctx.fillText('RAÇÃO',x,b-24*u);ctx.lineWidth=u;
 ctx.font=5*u+'px serif';[0,1,2].forEach(i=>{const a=.5+.5*Math.sin(t*3+i*2);ctx.globalAlpha=a;ctx.fillText('✨',x+(i-1)*14*u,b-30*u-a*3*u)});ctx.globalAlpha=1};
function drawHall2(cx,u,by,T0){
 if(HW.complete&&HW.naturalWidth){const th=by,tw=HW.naturalWidth/HW.naturalHeight*th;for(let i=Math.floor((cx-W/2)/tw);W/2+i*tw-cx<W;i++){const x=W/2+i*tw-cx;ctx.save();ctx.translate(x+(i&1?tw+1:0),0);if(i&1)ctx.scale(-1,1);ctx.drawImage(HW,0,0,tw+1,th);ctx.restore()}}
 else{ctx.fillStyle='#f4b0b8';ctx.fillRect(0,0,W,by)}
 ctx.fillStyle=lg(by,H,'#f3b78f','#d98a66');ctx.fillRect(0,by,W,H-by);
 const ts=H*.18,hl=Math.max(1,u*.4);ctx.strokeStyle='rgba(214,128,92,.55)';ctx.lineWidth=hl;ctx.beginPath();
 for(let i=Math.floor((cx-W/2)/ts)-1;i<=Math.ceil((cx+W/2)/ts)+1;i++){const x=W/2+i*ts-cx;ctx.moveTo(x,by);ctx.lineTo(x,H)}
 for(let y=by+ts*.55;y<H;y+=ts){ctx.moveTo(0,y);ctx.lineTo(W,y)}ctx.stroke();
 for(let i=Math.floor((cx-W/2)/ts)-1;i<=Math.ceil((cx+W/2)/ts)+1;i++)for(let k=0;k<3;k++){const h=hs(i*7+k);if(h<.35&&k>0){ctx.fillStyle=h<.17?'rgba(255,225,190,.22)':'rgba(190,100,70,.10)';ctx.fillRect(W/2+i*ts-cx+hl,by+ts*.55+(k-1)*ts+hl,ts-2*hl,ts-2*hl)}}
 const sh=ctx.createLinearGradient(0,by,0,by+14*u);sh.addColorStop(0,'rgba(90,40,60,.35)');sh.addColorStop(1,'rgba(90,40,60,0)');ctx.fillStyle=sh;ctx.fillRect(0,by,W,14*u);
 if(Math.abs(GOAL_X-cx)<W/2+120*u)PR.bowl(W/2+GOAL_X-cx,LY(1)+8,u*LS(1)*1.5)}

const GI=["girl_bun","girl_pink","red","glasses","dark","cat"].map(n=>{const i=new Image();i.src=n=="girl_bun"?assetUrl("assets/sprites/g_girl_bun.png"):n=="girl_pink"?assetUrl("assets/sprites/g_girl_pink.png"):n=="red"?assetUrl("assets/sprites/g_red.png"):n=="glasses"?assetUrl("assets/sprites/g_glasses.png"):n=="dark"?assetUrl("assets/sprites/g_dark.png"):assetUrl("assets/sprites/g_cat.png");return i});
function tdDraw(e,u,T){const im=GI[e.col%5];if(!im.complete||!im.naturalWidth)return;const fw=im.naturalWidth/9,fh=im.naturalHeight,k=24*u/232,w=fw*k,h=fh*k,f=Math.floor((((e.wk/6.5)%1)+1)%1*9);
 ctx.fillStyle='rgba(70,30,20,.22)';ctx.beginPath();ctx.ellipse(0,-.5*u,6.5*u,2.6*u,0,0,7);ctx.fill();
 const hx=e.v,hy=(e.lv||0)*H*.15,tilt=Math.max(-.55,Math.min(.55,Math.atan2(hy,Math.abs(hx)+50)*(hx<0?-1:1)));
 ctx.translate(0,-h*.42);if(hx<0)ctx.scale(-1,1);ctx.rotate(tilt*(hx<0?-1:1));ctx.drawImage(im,f*fw,0,fw,fh,-w/2,-h/2,w,h)}
function catTopDraw(s,T){const im=GI[5];if(!im.complete||!im.naturalWidth)return;const fw=im.naturalWidth/9,fh=im.naturalHeight,w=H*.2*s*(1+cat.y/500),h=w*fh/fw,mv=Math.abs(cat.vx)>8||Math.abs(cat.lv||0)>.05,f=mv?Math.floor((((cat.tw||0)%1)+1)%1*9):0,tilt=Math.max(-.6,Math.min(.6,Math.atan2((cat.lv||0)*H*.15,Math.abs(cat.vx)+140)));
 ctx.translate(0,-h*.42);ctx.rotate(tilt);ctx.drawImage(im,f*fw,0,fw,fh,-w/2,-h/2,w,h)}
