// Login, HUD, progresso, fases do Quitério e física das fases.
// Student, catalogue and progress are supplied by the host library.
const BK={},AU={};DATA.books.forEach(b=>BK[b.id]=b);
const nrm=s=>(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,'').trim();
DATA.authors.forEach(a=>{if(a.m)AU[nrm(a.n)]=a});
let ST=null,PROG={pts:0,done:{}},hintS='';const CVI={};
function cover(u){let i=CVI[u];if(!i){i=CVI[u]=new Image();i.onerror=()=>{i.bad=1};i.src=u}return i.complete&&!i.bad&&i.naturalWidth?i:null}
const $=id=>document.getElementById(id);
let hudSig='',numShow=0,numTarget=0,prevH={score:0,hearts:3,done:0,got:0};
function bump(el,c='bump'){el.classList.remove(c);void el.offsetWidth;el.classList.add(c)}
function hudUpdate(){const done=Object.keys(PROG.done).filter(k=>PROG.done[k]>=0).length,run=phase=='run',p=Math.min(1,cat.x/GOAL_X);
 const sig=[score,hearts,got,done,ST&&ST.name,run,Math.floor(p*20),PROG.bonus||0,curPh,puff?puff.hp+puff.state:'',forestHp,kidsIn].join('|');if(sig==hudSig)return;hudSig=sig;document.body.classList.toggle('mode-run',run);
 $('phn').textContent=run?'Fase '+curPh+' · '+PH.n+(PH.kids?'  🧒 '+kidsIn+'/'+PH.kids:'')+(PH.sonic?'  '+'🌳'.repeat(Math.max(0,forestHp))+'🪵'.repeat(3-Math.max(0,forestHp)):'')+(puff&&puff.state=='follow'?'  🐱'+'💗'.repeat(Math.max(0,puff.hp))+'🤍'.repeat(3-Math.max(0,puff.hp)):''):'';$('n3').textContent=PROG.bonus||0;$('tst').hidden=!(TESTE&&ST);$('pan').hidden=!run;$('bar').hidden=!run;$('mini').hidden=run;$('pad').className='run'+(PH.sonic?' son':'')+(PH.lanes?' lanes':'');$('pad').hidden=!(TOUCH&&run&&ST);$('aI').textContent=run?'⬆️':'✅';$('aT').textContent=run?'PULAR':'ESCOLHER';const nm=ST?ST.name:'',ini=(nm[0]||'?').toUpperCase();$('nm').textContent=nm;$('nm2').textContent=nm;$('av').textContent=ini;$('av2').textContent=ini;
 if(score>prevH.score){bump($('num'));bump($('n2'))}numTarget=score;
 $('c2').textContent=Math.max(0,hearts);if(hearts<prevH.hearts){bump($('c2').parentNode,'hurt');bump($('hh'),'hurt')}
 $('hh').textContent=$('bhh').textContent='❤️'.repeat(Math.max(0,hearts))+'🖤'.repeat(Math.max(0,3-hearts));
 $('c1').textContent=done;if(done>prevH.done)bump($('c1').parentNode);$('c3').textContent=got;if(got>prevH.got)bump($('c3').parentNode);
 [.25,.55,.9].forEach((th,i)=>{const s=$('stars').children[i],on=p>=th;if(on&&!s.classList.contains('on')){s.classList.add('on');bump(s)}else if(!on)s.classList.remove('on')});
 prevH={score,hearts,done,got}}
function hudTick(dt){if(numShow!==numTarget){const d=numTarget-numShow;numShow+=Math.abs(d)<=1?d:Math.sign(d)*Math.max(1,Math.abs(d)*Math.min(1,dt*8));numShow=Math.round(numShow);$('num').textContent=numShow;$('n2').textContent=numShow;$('bnum').textContent=numShow}}
const TOUCH=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
if(TOUCH)document.body.classList.add('touch');
document.querySelectorAll('#pad button').forEach(el=>{const k=el.dataset.k,a=el.dataset.a;
 el.addEventListener('pointerdown',e=>{e.preventDefault();try{el.setPointerCapture(e.pointerId)}catch(_){}el.classList.add('dn');ac();cat.idle=0;hc.idle=0;
  if(k)K[k]=1;if(a=='run')K.ShiftLeft=1;if(a=='swat')swat();if(a=='sonic')sonic();if(a=='jump'){if(phase=='run')jump();else lib.press=true}});
 const up=()=>{el.classList.remove('dn');if(k)K[k]=0;if(a=='run')K.ShiftLeft=0};
 ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>el.addEventListener(ev,up));el.addEventListener('contextmenu',e=>e.preventDefault())});
const LAND=()=>TOUCH&&W>H,padSide=()=>LAND()?Math.min(180,W*.2):0;let rotOK=false;
function checkRot(){const phone=TOUCH&&Math.min(screen.width,screen.height)<=600;$('rot').hidden=!(phone&&innerHeight>innerWidth&&ST&&!rotOK)}
addEventListener('resize',checkRot);addEventListener('orientationchange',checkRot);$('rotok').onclick=()=>{rotOK=true;checkRot()};
function tryLandscape(){if(!TOUCH||Math.min(screen.width,screen.height)>600)return;try{const el=document.documentElement,r=el.requestFullscreen?el.requestFullscreen():null;Promise.resolve(r).then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape')).catch(()=>{})}catch(e){}}
function statStr(){return(ST&&ST.name?'👤 '+ST.name+'   ':'')+'⭐ '+score+'  '+'❤️'.repeat(Math.max(0,hearts))+'🖤'.repeat(Math.max(0,3-hearts))}
const pk=(a,n)=>shuf([...new Set(a)]).slice(0,n);
function genQs(id,n){const b=BK[id],c=[],B=DATA.books;
 const add=(q,r,pool)=>{const w=pk(pool.filter(x=>x&&x!=r),3);if(r&&w.length==3)c.push([q,r,...w])};
 add('Quem escreveu o livro "'+b.t+'"?',b.a,B.map(x=>x.a));
 add('Qual destes livros foi escrito por '+b.a+'?',b.t,B.filter(x=>x.a!=b.a).map(x=>x.t));
 if(b.c&&b.c!='Outros')add('Em qual categoria a biblioteca classifica "'+b.t+'"?',b.c,B.map(x=>x.c).filter(x=>x!='Outros'));
 if(b.y)add('Em que ano foi publicada a edição de "'+b.t+'" que está na biblioteca?',String(b.y),[-3,2,-8,6,-1,4].map(d=>b.y+d).filter(y=>y<=new Date().getFullYear()).map(String));
 if(b.u)add('Qual editora publicou "'+b.t+'"?',b.u,B.map(x=>x.u));
 if(b.s)add('Qual trecho fala sobre o livro "'+b.t+'"?',b.s,B.filter(x=>x.s&&x.id!=b.id).map(x=>x.s));
 const au=AU[nrm(b.a)],AS=DATA.authors;
 if(au){if(au.r)add('Sobre '+au.n+': qual descrição combina com o autor?',au.r,AS.map(x=>x.r));if(au.p)add('Em que período viveu '+au.n+'?',au.p,AS.map(x=>x.p));if(au.q)add('Qual frase é de '+au.n+'?',au.q,AS.map(x=>x.q))}
 return shuf(c).slice(0,n)}
function mixQs(){const all=[];ST.books.slice(0,5).forEach(id=>all.push(...genQs(id,3)));return shuf(all).slice(0,6)}
function hubSay(){const b=PROG.bonus||0;if(!ST)return say('Olá, amigo leitor(a)! Escolha um cartão para começar!',9);
 if(ST.books.length)say('Olá, '+ST.name+'! '+(b>0?'Você tem '+b+' bônus 🎟️! Use o botão "Jogar com o Quitério" ou responda outro desafio.':'Responda a um desafio sobre um livro que você leu e ganhe o bônus de jogar com o Quitério!'),10);
 else say('Olá, '+ST.name+'! '+(ST.pend.length?'Devolva "'+BK[ST.pend[0]].t+'" para liberar as perguntas do seu livro e ganhar bônus! Enquanto isso, treine nestes temas.':'Pegue um livro emprestado, leia e devolva para liberar as perguntas e os bônus! Enquanto isso, treine nestes temas.'),12)}
function startGame(){document.getElementById('login').hidden=true;checkRot();$('hud').hidden=false;score=PROG.pts;hearts=3;enterHub()}
function loadProg(){PROG=INITIAL_PROGRESS;PROG.done=PROG.done||{};PROG.bonus=PROG.bonus||0;PROG.unlocked=PROG.unlocked||1}
function saveProg(){if(!ST||testPh)return;PROG.pts=score;emit('save',{progress:PROG})}
setNav('');

// ===================== FASES DO QUITÉRIO =====================
const PHASES=[
{n:'Fazenda',ico:'🌾',gi:'🏫',goalName:'a Escola',goal:'school',dist:6500,sky:['#1c9cf2','#c4ecfc'],mt:['#6aaec2','#a4d6e0','#59a9a0','#8fcfb0'],tiny:'#4aa83c',g:['#8bdc45','#5fba30'],stripe:'#93dc4a',tuft:'#3f9a28',p:['#e8b46c','#cf9348'],edge:'#6fb82c',
 back:[['tree',150],['house',430],['tree',950],['wind',1350],['tree',1900],['tree',2400]],front:[['rock',700],['barrel',560],['bush',1000],['bush',1650],['cactus',2000],['rock',1950]],fence:1,fg:1,foe:'dog',dogs:.20,gap:[240,220],chase:150},
{n:'Milharal',ico:'🌽',gi:'🏠',goalName:'o Celeiro',goal:'barn',dist:7000,sky:['#2ba3f2','#cdeefc'],mt:['#8fb86a','#bcd98a','#6fa05a','#9cc87a'],cornfar:1,g:['#cfd95a','#9cbb3a'],stripe:'#dbe56a',tuft:'#7a8a1a',p:['#d9a76a','#bf8446'],edge:'#8aa02a',
 back:Array.from({length:14},(_,i)=>['cornrow',80+i*180]),front:[['rock',700],['scarecrow',1300],['rock',1950]],fg:1,items:['corn','corn','milk'],foe:'bird',dogs:.26,gap:[230,200],chase:170},
{n:'Sertão',ico:'🌵',gi:'🛒',goalName:'a Feira',goal:'feira',dist:7500,sky:['#f59a3c','#ffe3b0'],mt:['#c98a5a','#e8b98a','#b8764a','#d9a070'],tiny:'#9c8a3a',g:['#dcc566','#b89a3a'],stripe:'#e6d27e',tuft:'#8a6a20',p:['#e5a56a','#c97f46'],edge:'#b89a3a',
 back:[['dtree',150],['cactus',520],['dtree',980],['cactus',1400],['dtree',1900],['cactus',2300]],front:[['rock',700],['rock',1650],['cactus',1100],['rock',1950]],fence:1,foe:'dog',dogs:.28,gap:[220,190],chase:180},
{n:'Floresta',ico:'🌳',gi:'💦',goalName:'a Cachoeira',goal:'waterfall',dist:8000,sky:['#5fc08a','#d6f5c8'],mt:['#2f8a5a','#58b87a','#217a4a','#43a068'],tiny:'#2e8a3a',g:['#4cb04a','#2f8a38'],stripe:'#5cc058',tuft:'#1f6a28',p:['#b8905a','#8f6a3a'],edge:'#2a7a30',tc:['#237a30','#3a9a44','#5fbf66'],
 back:[['tree',120],['tree',480],['tree',860],['tree',1250],['tree',1650],['tree',2050],['tree',2400]],front:[['bush',650],['rock',1050],['bush',1500],['bush',1900],['rock',2200]],fg:1,foe:'dog',dogs:.12,tractors:.18,sonic:1,gap:[210,180],chase:195,scale:{tree:.95}},
{n:'Cidade à noite',ico:'🌙',gi:'📚',goalName:'a Biblioteca',goal:'library',dist:8500,sky:['#0b1740','#2a3f86'],night:1,city:1,g:['#3b4868','#2a3450'],stripe:'#46557a',tuft:'#2a3450',p:['#4a5575','#39435f'],edge:'#8892b0',
 back:[['lamp',150],['building',430],['lamp',900],['building',1300],['lamp',1800],['building',2250]],front:[['barrel',560],['rock',1300],['bush',1650]],foe:'dog',puff:1,dogs:.28,gap:[200,170],chase:210,scale:{building:1.2,lamp:1.1}},
{n:'Corredor da Escola',ico:'🚪',gi:'🔔',goalName:'a Sala de Aula',goal:'school',dist:7500,hall:1,kids:8,sky:['#f7b8c8','#ee98b0'],mt:['#f7b8c8','#f7b8c8','#f7b8c8','#f7b8c8'],g:['#e0dbd2','#b2aba0'],stripe:'#e0dbd2',tuft:'#b2aba0',p:['#d6d0c6','#b2aba0'],edge:'#8a8278',back:[],front:[],foe:'dog',dogs:0,gap:[300,260],chase:0},
{n:'Corredor Lotado',ico:'🏃',gi:'🍽️',goalName:'o Pote de Ração',goal:'school',dist:7600,hall:2,lanes:1,top:1,crowd:26,sky:['#f7b8c8','#ee98b0'],mt:['#f7b8c8','#f7b8c8','#f7b8c8','#f7b8c8'],g:['#f3b78f','#d98a66'],stripe:'#f3b78f',tuft:'#d98a66',p:['#f3b78f','#d98a66'],edge:'#b86a48',back:[],front:[],foe:'dog',dogs:0,gap:[300,260],chase:0}];
let PH=PHASES[0],curPh=1;
const TC=()=>PH.tc||['#3d9e30','#58c23f','#86dc5a'];
Object.assign(PR,{
palm(x,b,u){shadow(x,b,10*u);ctx.lineCap='round';ctx.strokeStyle=OL;ctx.lineWidth=5.4*u;ctx.beginPath();ctx.moveTo(x,b);ctx.quadraticCurveTo(x+3*u,b-18*u,x+8*u,b-36*u);ctx.stroke();ctx.strokeStyle='#b8864a';ctx.lineWidth=3.6*u;ctx.stroke();
 const tx=x+8*u,ty=b-36*u,T=performance.now()/900;for(let k=0;k<7;k++){ctx.save();ctx.translate(tx,ty);ctx.rotate((k-3)*.62+Math.sin(T+k)*.04);ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(5*u,-9*u,0,-18*u);ctx.quadraticCurveTo(-5*u,-9*u,0,0);ctx.fillStyle=k%2?'#2fa84a':'#27923e';ctx.fill();ol();ctx.restore()}
 fc(tx-1.5*u,ty+1.5*u,2*u,'#7a4a20');fc(tx+2*u,ty+2*u,2*u,'#7a4a20')},
umbrella(x,b,u){shadow(x,b,9*u);rect(x-.7*u,b-24*u,1.4*u,24*u,'#e8e0d0');const cy=b-24*u,r=13*u;for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(x,cy);ctx.arc(x,cy,r,Math.PI+i*Math.PI/5,Math.PI+(i+1)*Math.PI/5);ctx.closePath();ctx.fillStyle=i%2?'#fff':'#ef4b3f';ctx.fill();ol()}
 rect(x-14*u,b-2.2*u,28*u,2.2*u,'#ffd23f',u)},
dtree(x,b,u){shadow(x,b,10*u);poly([[x-2.4*u,b],[x-1.4*u,b-22*u],[x+1.4*u,b-22*u],[x+2.4*u,b]],'#8a5a2b');ctx.lineCap='round';
 [[-13,-33],[13,-35],[1,-40]].forEach(a=>{ctx.strokeStyle=OL;ctx.lineWidth=2.8*u;ctx.beginPath();ctx.moveTo(x,b-21*u);ctx.lineTo(x+a[0]*u,b+a[1]*u);ctx.stroke();ctx.strokeStyle='#8a5a2b';ctx.lineWidth=1.6*u;ctx.stroke()});
 [[-13,-33],[13,-35],[1,-40],[-8,-30],[8,-31]].forEach(a=>fc(x+a[0]*u,b+a[1]*u,3.4*u,'#9aa83a'))},
lamp(x,b,u){shadow(x,b,5*u);rect(x-.9*u,b-30*u,1.8*u,30*u,'#2a2f45',.6*u);rect(x-4*u,b-33*u,8*u,4*u,'#2a2f45',2*u);fc(x,b-30.5*u,2.2*u,'#ffe58a');
 ctx.globalCompositeOperation='lighter';const gr=ctx.createRadialGradient(x,b-30*u,2,x,b-30*u,26*u);gr.addColorStop(0,'rgba(255,220,120,.55)');gr.addColorStop(1,'rgba(255,220,120,0)');ctx.fillStyle=gr;ctx.fillRect(x-30*u,b-58*u,60*u,60*u);ctx.globalCompositeOperation='source-over'},
building(x,b,u,wx){const id=Math.round(wx/50),c=['#ffcf6a','#7fd1f0','#ff9aa8','#9ae6a0','#c9a8ff'][Math.floor(hs(id)*5)],h=(30+hs(id+2)*14)*u,w=26*u;shadow(x,b,18*u);rect(x-w/2,b-h,w,h,c);rect(x-w/2-1.5*u,b-h-3*u,w+3*u,4*u,'#f4f1ea');
 for(let r=0;r<3;r++)for(let q=0;q<2;q++)rect(x-w/2+4*u+q*10*u,b-h+6*u+r*9*u,6*u,6*u,hs(id+r*3+q)<.6?'#ffe58a':'#4a5a85');rect(x-3*u,b-9*u,6*u,9*u,'#6b4a2b',[3*u,3*u,0,0])},
lighthouse(x,b,u){shadow(x,b,16*u);poly([[x-9*u,b],[x-5*u,b-58*u],[x+5*u,b-58*u],[x+9*u,b]],'#f4f1ea');poly([[x-7.7*u,b-14*u],[x-6.8*u,b-24*u],[x+6.8*u,b-24*u],[x+7.7*u,b-14*u]],'#e5483d');poly([[x-6*u,b-38*u],[x-5.4*u,b-48*u],[x+5.4*u,b-48*u],[x+6*u,b-38*u]],'#e5483d');
 rect(x-7*u,b-62*u,14*u,5*u,'#2a3350');rect(x-5*u,b-70*u,10*u,8*u,'#bfe6ff');poly([[x-7*u,b-70*u],[x,b-77*u],[x+7*u,b-70*u]],'#e5483d');
 const a=performance.now()/700;ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(255,240,150,'+(.25+.15*Math.sin(a))+')';ctx.beginPath();ctx.moveTo(x,b-66*u);ctx.lineTo(x+60*u,b-80*u);ctx.lineTo(x+60*u,b-52*u);ctx.fill();ctx.globalCompositeOperation='source-over';
 rect(x-4*u,b-8*u,8*u,8*u,'#2f7fd1',[4*u,4*u,0,0]);rect(x-14*u,b-1.5*u,28*u,1.5*u,'#cfcfcf');PR.palm(x-26*u,b,u*.9);PR.umbrella(x+26*u,b,u*.9)},
feira(x,b,u){shadow(x,b,42*u);[-1,0,1].forEach(i=>{const sx=x+i*26*u,col=['#e5483d','#2f7fd1','#f2a21f'][i+1];rect(sx-10*u,b-12*u,20*u,12*u,'#a8672c');rect(sx-10.5*u,b-24*u,1.2*u,13*u,'#6b4a2b');rect(sx+9.3*u,b-24*u,1.2*u,13*u,'#6b4a2b');
  for(let k=0;k<5;k++){ctx.beginPath();ctx.moveTo(sx-12*u+k*4.8*u,b-30*u);ctx.lineTo(sx-12*u+(k+1)*4.8*u,b-30*u);ctx.lineTo(sx-13*u+(k+1)*5.2*u,b-22*u);ctx.lineTo(sx-13*u+k*5.2*u,b-22*u);ctx.closePath();ctx.fillStyle=k%2?'#fff':col;ctx.fill();ol()}
  ctx.font=6*u+'px system-ui';ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillText(['🍉','🍌','🥭'][i+1],sx-4*u,b-12.5*u);ctx.fillText(['🍍','🥕','🍅'][i+1],sx+4*u,b-12.5*u)});
 rect(x-18*u,b-46*u,36*u,9*u,'#8a5a2b',u);ctx.fillStyle='#fff3d0';ctx.font='900 '+6.2*u+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('FEIRA',x,b-41.4*u);ctx.textBaseline='alphabetic'},
waterfall(x,b,u){shadow(x,b,34*u);poly([[x-36*u,b],[x-32*u,b-30*u],[x-22*u,b-52*u],[x-8*u,b-60*u],[x+8*u,b-60*u],[x+22*u,b-52*u],[x+32*u,b-30*u],[x+36*u,b]],'#7d8794');
 poly([[x-26*u,b],[x-22*u,b-34*u],[x-13*u,b-48*u],[x+13*u,b-48*u],[x+22*u,b-34*u],[x+26*u,b]],'#9aa5b3');
 const T=performance.now()/300;ctx.fillStyle='#8fd8ff';ctx.fillRect(x-8*u,b-56*u,16*u,54*u);ctx.fillStyle='rgba(255,255,255,.75)';for(let i=0;i<9;i++){const yy=((T*3+i*6)%52)*u;ctx.fillRect(x-7*u+((i*5)%12)*u,b-56*u+yy,1.2*u,6*u)}
 ctx.fillStyle='#4cc3f0';ctx.beginPath();ctx.ellipse(x,b-.5*u,24*u,4.8*u,0,0,7);ctx.fill();ol();fc(x,b-3*u,9*u,'rgba(255,255,255,.45)');
 ctx.lineWidth=2.4*u;['#ff6b6b','#ffd23f','#6bdc7a','#5bb8ff'].forEach((c,i)=>{ctx.strokeStyle=c;ctx.globalAlpha=.55;ctx.beginPath();ctx.arc(x+20*u,b-34*u,(26-i*2.6)*u,Math.PI*1.05,Math.PI*1.95);ctx.stroke()});ctx.globalAlpha=1;PR.bush(x-32*u,b,u);PR.bush(x+34*u,b,u)},
library(x,b,u){shadow(x,b,46*u);rect(x-38*u,b-28*u,76*u,28*u,'#f2d9a8');poly([[x-42*u,b-28*u],[x,b-48*u],[x+42*u,b-28*u]],'#b5532f');circ(x,b-37*u,5.4*u,'#fff');ctx.font=7.5*u+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('📖',x,b-36.6*u);ctx.textBaseline='alphabetic';
 [-1,1].forEach(s=>[17,29].forEach(d=>rect(x+s*d*u-2.5*u,b-26*u,5*u,26*u,'#fff3d0',u)));
 rect(x-7*u,b-18*u,14*u,18*u,'#7a3f1c',[7*u,7*u,0,0]);ctx.beginPath();ctx.moveTo(x,b-18*u);ctx.lineTo(x,b);ol();
 rect(x-18*u,b-27*u,36*u,6.4*u,'#8a5a2b',u);ctx.fillStyle='#fff3d0';ctx.font='900 '+4.4*u+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('BIBLIOTECA',x,b-23.8*u);ctx.textBaseline='alphabetic';
 rect(x-11*u,b-2*u,22*u,2*u,'#d0d0d0');rect(x-13*u,b,26*u,2*u,'#bcbcbc');rect(x+50*u,b-48*u,.9*u,48*u,'#888');rect(x+50.9*u,b-48*u,15*u,10.5*u,'#1fa84a');poly([[x+58.4*u,b-47*u],[x+64.5*u,b-42.7*u],[x+58.4*u,b-39*u],[x+52.3*u,b-42.7*u]],'#ffd23f');circ(x+58.4*u,b-42.8*u,2.4*u,'#2556c4');
 PR.lamp(x-52*u,b,u);PR.bush(x+40*u,b,u)}});

const bh=e=>e.fy+Math.sin(performance.now()/330+e.x)*3;
function cornDraw(u){fc(0,-8*u,10*u,'rgba(255,255,170,.18)');ctx.save();ctx.translate(0,-8*u);ctx.rotate(-.25);ell(0,-3*u,3.6*u,8*u,'#ffd23f');
 ctx.strokeStyle='#d9a31a';ctx.lineWidth=Math.max(1,u*.45);ctx.beginPath();for(let k=-2;k<=2;k++){ctx.moveTo(k*1.2*u,-9*u);ctx.lineTo(k*1.2*u,3*u)}for(let k=-3;k<=2;k++){ctx.moveTo(-3*u,k*2.4*u);ctx.lineTo(3*u,k*2.4*u)}ctx.stroke();
 poly([[-.5*u,4*u],[-5.5*u,-1*u],[-3.6*u,-6*u],[0,-1*u]],'#4fb83a');poly([[.5*u,4*u],[5.5*u,-1*u],[3.6*u,-6*u],[0,-1*u]],'#3fa22e');ctx.restore()}
function birdDraw(u,f,T){ctx.save();ctx.scale(f,1);const fl=Math.sin(T*14);
 poly([[-6*u,-1*u],[-14*u,2.5*u],[-13*u,-4*u]],'#1f2745');
 ctx.save();ctx.translate(-1*u,-3*u);ctx.rotate(-.7+fl*.7);ell(0,-6*u,3.6*u,8.5*u,'#34406b');ctx.restore();
 ell(0,0,8.5*u,5*u,'#2b3452');ell(0,1.5*u,5.5*u,2.8*u,'#8d9ac8');circ(7*u,-3*u,4.2*u,'#2b3452');fc(8.6*u,-4*u,1.2*u,'#fff');fc(9*u,-4*u,.55*u,'#000');
 poly([[10.5*u,-3.4*u],[15*u,-2*u],[10.5*u,-.8*u]],'#ffb300');ctx.save();ctx.translate(13*u,1.8*u);ctx.rotate(.5);ell(0,0,1.7*u,3.6*u,'#ffd23f');ctx.restore();ctx.restore()}
Object.assign(PR,{
cornrow(x,b,u,wx){shadow(x,b,10*u);const T=performance.now()/1200;[-6,-2,2,6].forEach((dx,i)=>{const h=(30+hs(Math.round(wx/20)+i)*10)*u,sx=x+dx*u,tp=sx+Math.sin(T+i)*.8*u;ctx.lineCap='round';ctx.strokeStyle=OL;ctx.lineWidth=2.8*u;ctx.beginPath();ctx.moveTo(sx,b);ctx.lineTo(tp,b-h);ctx.stroke();ctx.strokeStyle='#58b83a';ctx.lineWidth=1.6*u;ctx.stroke();
  [.3,.5,.7].forEach((q,k)=>{const ly=b-h*q,d=(k+i)%2?1:-1;ctx.beginPath();ctx.moveTo(sx,ly);ctx.quadraticCurveTo(sx+d*7*u,ly-4*u,sx+d*11*u,ly+4*u);ctx.strokeStyle=OL;ctx.lineWidth=2.6*u;ctx.stroke();ctx.strokeStyle='#4aa832';ctx.lineWidth=1.4*u;ctx.stroke()});
  ell(sx+1.5*u,b-h*.62,2*u,5*u,'#ffd23f');poly([[sx+1.5*u,b-h*.62+5*u],[sx-.8*u,b-h*.62],[sx+1.5*u,b-h*.62+1*u]],'#4fb83a');
  ctx.strokeStyle='#c9a03a';ctx.lineWidth=1*u;ctx.beginPath();[-1,0,1].forEach(k=>{ctx.moveTo(tp,b-h);ctx.lineTo(tp+k*2.5*u,b-h-4*u)});ctx.stroke()})},
scarecrow(x,b,u){shadow(x,b,7*u);ctx.save();ctx.translate(x,b);ctx.rotate(Math.sin(performance.now()/900)*.03);ctx.translate(-x,-b);
 rect(x-1*u,b-30*u,2*u,30*u,'#8a5a2b');rect(x-13*u,b-23*u,26*u,2.2*u,'#8a5a2b');
 poly([[x-5.5*u,b-25*u],[x+5.5*u,b-25*u],[x+6.5*u,b-12*u],[x-6.5*u,b-12*u]],'#3f6fd0');rect(x-3*u,b-21*u,3.4*u,3.4*u,'#ffd23f');
 ctx.strokeStyle='#e8c34a';ctx.lineWidth=1.3*u;ctx.beginPath();[-1,1].forEach(s=>[0,1,2].forEach(k=>{ctx.moveTo(x+s*13*u,b-22*u);ctx.lineTo(x+s*(16+k)*u,b-(25-k*2.4)*u)}));ctx.moveTo(x-3*u,b-12*u);ctx.lineTo(x-4*u,b-8*u);ctx.moveTo(x+3*u,b-12*u);ctx.lineTo(x+4*u,b-8*u);ctx.stroke();
 circ(x,b-31*u,4.6*u,'#f2d9a8');rect(x-9*u,b-35.5*u,18*u,2.4*u,'#c98a3a',u);poly([[x-5*u,b-35.5*u],[x-3.4*u,b-42*u],[x+3.4*u,b-42*u],[x+5*u,b-35.5*u]],'#d9a04a');
 fc(x-1.8*u,b-31.6*u,.7*u,'#222');fc(x+1.8*u,b-31.6*u,.7*u,'#222');ctx.strokeStyle='#5a3a2a';ctx.lineWidth=.9*u;ctx.beginPath();ctx.arc(x,b-29.5*u,1.8*u,.2,Math.PI-.2);ctx.stroke();ctx.restore()},
barn(x,b,u){shadow(x,b,42*u);rect(x-24*u,b-26*u,48*u,26*u,'#c8412b');poly([[x-28*u,b-24*u],[x-20*u,b-40*u],[x+20*u,b-40*u],[x+28*u,b-24*u]],'#8f2a1a');
 rect(x-5*u,b-36*u,10*u,7*u,'#ffe9a8');rect(x-8.5*u,b-20*u,17*u,20*u,'#a8321f');ctx.strokeStyle='#fff3d0';ctx.lineWidth=1.4*u;ctx.beginPath();ctx.moveTo(x-8.5*u,b-20*u);ctx.lineTo(x+8.5*u,b);ctx.moveTo(x+8.5*u,b-20*u);ctx.lineTo(x-8.5*u,b);ctx.moveTo(x,b-20*u);ctx.lineTo(x,b);ctx.stroke();ctx.strokeRect(x-8.5*u,b-20*u,17*u,20*u);
 rect(x-12*u,b-26*u,24*u,5*u,'#fff3d0',u);ctx.fillStyle='#8f2a1a';ctx.font='900 '+3.6*u+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('CELEIRO',x,b-23.4*u);ctx.textBaseline='alphabetic';
 rect(x+30*u,b-40*u,12*u,40*u,'#b8c0cc',3*u);ctx.beginPath();ctx.arc(x+36*u,b-40*u,6*u,Math.PI,0);ctx.fillStyle='#8f99a8';ctx.fill();ol();
 rect(x-36*u,b-7*u,10*u,7*u,'#e8c34a',2*u);rect(x-30*u,b-14*u,10*u,7*u,'#f0cf5c',2*u);rect(x+44*u,b-7*u,10*u,7*u,'#e8c34a',2*u);PR.cornrow(x-52*u,b,u*.8)}});

let puff=null;
const hist=[];
function shoo(e,x,pts){e.dead=1;e.vx=(e.x>x?1:-1)*520;e.vy=720;e.y=0;e.rot=0;e.life=0;if(pts){score+=pts;fl.push({x:e.x,y:0,t:0,s:'+'+pts})}const u=H/125;popFx(e.x,6*u,['#fff','#ffd23f','#ff8a3d']);blip(250,800,.16,'square',.12)}
function puffStep(dt){const u=H/125,P=puff,T=performance.now()/1000;P.t+=dt;P.inv=Math.max(0,P.inv-dt);P.sw=Math.max(0,P.sw-dt);P.cd=Math.max(0,P.cd-dt);P.hurt=Math.max(0,P.hurt-dt);P.free=Math.max(0,P.free-dt);
 hist.push({t:T,y:cat.y});while(hist.length>2&&T-hist[0].t>1)hist.shift();
 if(P.state=='wait'){P.y=0;if(Math.abs(cat.x-P.x)<75){P.state='follow';P.free=.9;P.start=P.x;blip(700,1300,.2);burst(W/2+P.x-cat.x,H*.62,['#ff6fae','#ffd0e4','#fff']);fl.push({x:P.x,y:0,t:0,s:'💕'});hintS='😺 Você achou a Puff! Ela corre com você e dá patadas, mas proteja-a!';hintT=5}return}
 if(P.happy)return;
 const tx=cat.x-110*(cat.dir||1),d=tx-P.x,old=P.x;P.x+=d*Math.min(1,dt*3.6);P.speed=Math.abs(P.x-old)/Math.max(dt,.001);if(Math.abs(d)>6)P.face=d>0?1:-1;
 let ly=0;for(let i=0;i<hist.length;i++){if(T-hist[i].t<=.28){ly=hist[i].y;break}}P.y=ly;
 P.rt+=dt*Math.max(.6,P.speed/50);P.idle=(P.speed<20&&P.y<4)?P.idle+dt:0;
 [500,1500,2600,3700].forEach((th,i)=>{if(!P.rear[i]&&cat.x>=P.start+th){P.rear[i]=1;ents.push({t:'dog',x:cat.x-W*.7,h:0,face:1,spawn:1});if(!i){hintS='🐶 Cachorro vindo por trás! Vire e proteja a Puff!';hintT=4}}});
 if(P.cd<=0&&P.hp>0&&P.free<=0&&P.hurt<=0){const k=ents.find(e=>e.t=='dog'&&!e.dead&&!e.gone&&e.fy==null&&Math.abs(e.x-P.x)<17*u);if(k){P.face=k.x>P.x?1:-1;P.sw=.4;P.cd=2.8;shoo(k,P.x,5)}}
 ents.forEach(e=>{if(e.gone||e.dead||!(e.t=='milk'||e.t=='food'||e.t=='corn'))return;if(Math.abs(e.x-P.x)<7*u&&Math.abs(e.h*u-P.y)<14*u){e.gone=true;const pts=e.t=='milk'?10:e.t=='corn'?8:5;score+=pts;got++;fl.push({x:e.x,y:0,t:0,s:'+'+pts});popFx(e.x,e.h*u+6*u,['#ff9bd0','#fff','#ffd23f']);blip(800,1300,.1)}});
 ents.forEach(e=>{if(e.t!='dog'||e.dead||e.gone||e.fy!=null)return;if(!over&&P.inv<=0&&P.sw<=0&&P.y<9*u&&Math.abs(e.x-P.x)<10*u){puffHit();e.dead=1;e.vx=(e.x>P.x?1:-1)*520;e.vy=720;e.y=0;e.rot=0;e.life=0}})}
function puffHit(){const P=puff;P.hp--;P.inv=1.6;P.hurt=.7;fl.push({x:P.x,y:0,t:0,s:'💔'});blip(300,90,.3,'sawtooth',.18);
 if(P.hp<=0){over=true;card('😿 A Puff se assustou!','Os cachorros assustaram a gatinha Puff… Tente de novo!','Tentar de novo',restart,'Voltar à biblioteca',()=>go(enterHub))}}
function pfDraw(u,P,T){let n='pf1',bob=0,rot=0;const sleep=cat.idle>120,air=P.y>4;
 if(sleep)n='pf9';
 else if(P.happy){n=Math.floor(T*3)%2?'pf8':'pf3';if(n=='pf3')bob=-Math.abs(Math.sin(T*6))*4*u}
 else if(P.hurt>0)n='pf7';
 else if(P.sw>0){n='pf3';rot=.12}
 else if(P.free>0){n='pf3';bob=-Math.sin((.9-P.free)/.9*Math.PI)*9*u}
 else if(air)n='pf3';
 else if(P.speed>25){n=Math.floor(P.rt)%2?'pf3':'pf2';bob=-Math.abs(Math.sin(P.rt*Math.PI))*2.6*u}
 else if(P.idle>2.5)n=Math.floor((P.idle-2.5)/2.5)%2?'pf8':'pf5';
 const ds=21*u/S.pf1.h,s=S[n],w=s.w*ds,h=s.h*ds;ctx.save();
 ctx.fillStyle='rgba(30,20,10,.2)';ctx.beginPath();ctx.ellipse(0,u,w*.38*(1-Math.min(.4,P.y/200)),2.2*u,0,0,7);ctx.fill();
 ctx.translate(0,-P.y+bob);if(P.face<0)ctx.scale(-1,1);ctx.rotate(rot);ctx.drawImage(img[n],-w/2,-h,w,h);
 if(P.sw>0){ctx.strokeStyle='rgba(255,255,255,'+(P.sw/.4)+')';ctx.lineWidth=2.4*u;ctx.lineCap='round';ctx.beginPath();ctx.arc(8*u,-10*u,11*u,-1.2,1.0);ctx.stroke()}
 ctx.restore()}
function puffDraw(u,f,T,mode){const s=S.puff,im=img.puff,h=24*u,w=h*s.w/s.h;ctx.save();ctx.scale(f,1);
 ctx.fillStyle='rgba(30,20,10,.2)';ctx.beginPath();ctx.ellipse(0,u,w*.4,2.2*u,0,0,7);ctx.fill();
 let bob=0,rot=0,sq=1;
 if(mode==0){const q=Math.abs(Math.sin(T*9));bob=-q*5*u;rot=Math.sin(T*9)*.07;sq=1+(1-q)*.03}
 else if(mode==1){rot=Math.sin(T*35)*.025;bob=-Math.abs(Math.sin(T*3))*1.2*u}
 else{bob=-Math.abs(Math.sin(T*6))*7*u;rot=Math.sin(T*12)*.1}
 ctx.translate(0,bob);ctx.rotate(rot);ctx.scale(1,sq);ctx.drawImage(im,-w/2,-h,w,h);ctx.restore()}
const TESTE=true;let testPh=0;
(function(){const box=document.querySelector('#tp>div'),x=$('tpx');PHASES.forEach((f,i)=>{const b=document.createElement('button');b.textContent='Fase '+(i+1)+' · '+f.ico+' '+f.n;b.onclick=()=>{$('tp').hidden=true;go(()=>{testPh=i+1;restart()})};box.insertBefore(b,x)});x.onclick=()=>{$('tp').hidden=true};$('tst').onclick=()=>{ac();$('tp').hidden=false}})();

let forestHp=3,falls=[],waves=[],sonicCd=0,shk=0;
function treeFall(e){forestHp--;falls.push({x:e.x-20,t:0});fl.push({x:e.x,y:0,t:0,s:'🌳💥'});blip(160,60,.3,'sawtooth',.25);shk=.5;
 if(forestHp<=0){over=true;card('🌲 A floresta foi derrubada!','Os tratores derrubaram as árvores… Use o Miado Sônico para destruí-los!','Tentar de novo',restart,'Voltar à biblioteca',()=>go(enterHub))}}
function sonic(){if(phase!='run'||!ST||!PH.sonic||over||arrived||sonicCd>0)return;sonicCd=1.6;const u=H/125;waves.push({x:cat.x+cat.dir*10*u,y:cat.y,dir:cat.dir,t:0});shk=.45;meow();blip(160,900,.35,'sawtooth',.22);
 ents.forEach(e=>{if(e.dead||e.gone||!(e.t=='tractor'||e.t=='dog'))return;const dx=e.x-cat.x;if(Math.sign(dx)==cat.dir&&Math.abs(dx)<62*u){shoo(e,cat.x,e.t=='tractor'?20:10);if(e.t=='tractor'){e.passed=1;popFx(e.x,10*u,['#ffd23f','#ff8a3d','#777','#fff'])}}})}
function sonicFx(){if(phase!='run')return;const u=H/125,g=gY();
 waves.forEach(w=>{const k=w.t/.6,sx=W/2+w.x-cat.x,sy=g+8-w.y-16*u;ctx.save();ctx.translate(sx,sy);if(w.dir<0)ctx.scale(-1,1);ctx.globalAlpha=1-k;
  for(let i=0;i<3;i++){const r=(10+k*60+i*9)*u*Math.min(1,.4+k);ctx.strokeStyle=i%2?'#fff':'#7fe7ff';ctx.lineWidth=(4-i)*u*.5;ctx.beginPath();ctx.arc(-r*.5,0,r,-.75,.75);ctx.stroke()}ctx.restore();
  ctx.save();ctx.globalAlpha=1-k;ctx.font='900 '+8*u+'px system-ui';ctx.fillStyle='#fff';ctx.strokeStyle='#1d2b53';ctx.lineWidth=4;ctx.lineJoin='round';ctx.textAlign='center';const tx=sx+w.dir*(22+k*50)*u;ctx.strokeText('MIAAAU!',tx,sy-10*u);ctx.fillText('MIAAAU!',tx,sy-10*u);ctx.restore()});
 if(PH.sonic&&ST){const x=W/2,y=g+34,w=76,p=1-Math.min(1,sonicCd/1.6);ctx.fillStyle='rgba(20,30,70,.6)';ctx.beginPath();ctx.roundRect(x-w/2,y,w,10,5);ctx.fill();ctx.fillStyle=p>=1?'#7fe7ff':'#ffb300';ctx.beginPath();ctx.roundRect(x-w/2,y,w*Math.max(.02,p),10,5);ctx.fill();ctx.fillStyle='#fff';ctx.font='700 11px system-ui';ctx.textAlign='center';ctx.fillText(TOUCH?'MIADO':'X · MIADO SÔNICO',x,y+23)}}
function tractorDraw(u,f,T){ctx.save();ctx.scale(f,1);ctx.fillStyle='rgba(30,20,10,.22)';ctx.beginPath();ctx.ellipse(0,u,17*u,2.4*u,0,0,7);ctx.fill();
 rect(-14*u,-6.5*u,28*u,6.5*u,'#2f343f',3.2*u);[-9,0,9].forEach(x=>{circ(x*u,-3.2*u,2.7*u,'#6b7280');ctx.strokeStyle=OL;ctx.lineWidth=1*u;ctx.beginPath();const a=T*6+x;ctx.moveTo(x*u+Math.cos(a)*2*u,-3.2*u+Math.sin(a)*2*u);ctx.lineTo(x*u-Math.cos(a)*2*u,-3.2*u-Math.sin(a)*2*u);ctx.stroke()});
 rect(1*u,-15*u,14*u,9*u,'#f2b81c',1.6*u);ctx.strokeStyle=OL;ctx.lineWidth=.9*u;ctx.beginPath();[4,7,10,13].forEach(x=>{ctx.moveTo(x*u,-13*u);ctx.lineTo(x*u,-8*u)});ctx.stroke();
 rect(-11*u,-24*u,13*u,18*u,'#f2b81c',2*u);rect(-9.6*u,-22.4*u,9.6*u,8*u,'#bfe6fa',1*u);fc(-6.8*u,-18.4*u,1*u,'#222');fc(-3.2*u,-18.4*u,1*u,'#222');ctx.strokeStyle='#222';ctx.lineWidth=1.1*u;ctx.beginPath();ctx.moveTo(-8.4*u,-20.4*u);ctx.lineTo(-5.6*u,-19.2*u);ctx.moveTo(-1.6*u,-20.4*u);ctx.lineTo(-4.4*u,-19.2*u);ctx.stroke();
 rect(10*u,-22*u,2.4*u,8*u,'#555',.6*u);for(let i=0;i<3;i++){const q=(T*.8+i/3)%1;fc((11.2+q*4)*u,(-23-q*12)*u,(1.4+q*2.4)*u,'rgba(210,210,210,'+(1-q)*.65+')')}
 poly([[16*u,-3*u],[20.4*u,-17*u],[22.6*u,-17*u],[19*u,-1.6*u]],'#9aa3b0');rect(12*u,-10*u,6*u,2.2*u,'#6b7280',.6*u);fc(15.2*u,-11.4*u,1.4*u,'#fff4a8');ctx.restore()}
function crabDraw(u,f,T){ctx.save();const w=Math.sin(T*10)*.25;ctx.fillStyle='rgba(30,20,10,.2)';ctx.beginPath();ctx.ellipse(0,u,11*u,2*u,0,0,7);ctx.fill();
 ctx.strokeStyle=OL;ctx.lineCap='round';ctx.lineWidth=2.2*u;[-1,1].forEach(s=>[0,1,2].forEach(i=>{ctx.beginPath();ctx.moveTo(s*5*u,-4*u);ctx.lineTo(s*(9+i*1.5)*u,-u+(i%2?w:-w)*u);ctx.stroke()}));
 ell(0,-6*u,8.5*u,5.5*u,'#e8452c');[-1,1].forEach(s=>{ctx.strokeStyle=OL;ctx.lineWidth=2.2*u;ctx.beginPath();ctx.moveTo(s*7*u,-8*u);ctx.lineTo(s*11*u,(-14+w*4)*u);ctx.stroke();circ(s*12*u,(-16+w*4)*u,3.4*u,'#e8452c');
  ctx.strokeStyle=OL;ctx.lineWidth=1.4*u;ctx.beginPath();ctx.moveTo(s*2.6*u,-10*u);ctx.lineTo(s*2.6*u,-14*u);ctx.stroke();circ(s*2.6*u,-14.6*u,1.7*u,'#fff');fc(s*2.6*u,-14.6*u,.7*u,'#222')});
 ctx.strokeStyle='#7a1a0a';ctx.lineWidth=1.2*u;ctx.beginPath();ctx.arc(0,-6*u,3*u,.2,Math.PI-.2);ctx.stroke();ctx.restore()}
function cloud(x,y,s){ctx.beginPath();[[0,0,28],[30,-10,34],[64,0,28],[34,8,30]].forEach(a=>{ctx.moveTo(x+a[0]*s+a[2]*s,y+a[1]*s);ctx.arc(x+a[0]*s,y+a[1]*s,a[2]*s,0,7)});ctx.fill()}
function hills(off,g,col,amp,fq){ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(0,g);
 for(let x=0;x<=W;x+=10)ctx.lineTo(x,g-amp-Math.sin((x+off)*fq)*amp*.6-Math.sin((x+off)*fq*2.3)*amp*.3);
 ctx.lineTo(W,g);ctx.fill()}
startLoop();