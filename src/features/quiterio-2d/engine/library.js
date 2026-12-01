// ===================== BIBLIOTECA / QUIZ =====================
const CATS=[
{n:'Autores e Escritores',i:'🪶',c:'#3b8fe8',q:[
['Quem escreveu o romance "Dom Casmurro"?','Machado de Assis','José de Alencar','Monteiro Lobato','Clarice Lispector'],
['Quem criou o Sítio do Picapau Amarelo?','Monteiro Lobato','Ziraldo','Ruth Rocha','Cecília Meireles'],
['Quem escreveu "Vidas Secas"?','Graciliano Ramos','Jorge Amado','Carlos Drummond de Andrade','Erico Verissimo'],
['Qual escritor baiano escreveu "Capitães da Areia"?','Jorge Amado','Castro Alves','Machado de Assis','Ariano Suassuna']]},
{n:'Livros e Histórias',i:'📖',c:'#3fbf5a',q:[
['Em "Pinóquio", o que cresce quando ele mente?','O nariz','As orelhas','O cabelo','Os dedos'],
['Em qual história uma menina cai na toca de um coelho?','Alice no País das Maravilhas','Peter Pan','O Mágico de Oz','Chapeuzinho Vermelho'],
['Quem escreveu "O Pequeno Príncipe"?','Antoine de Saint-Exupéry','Monteiro Lobato','Hans Christian Andersen','Charles Perrault'],
['Em "Os Três Porquinhos", qual casa resiste ao lobo?','A de tijolos','A de palha','A de madeira','A de papelão']]},
{n:'Personagens',i:'🎭',c:'#9b59d6',q:[
['Quem é a boneca de pano do Sítio do Picapau Amarelo?','Emília','Narizinho','Cuca','Tia Nastácia'],
['Qual personagem usa capa vermelha e visita a vovó?','Chapeuzinho Vermelho','Branca de Neve','Rapunzel','Cinderela'],
['Quem perdeu o sapatinho de cristal no baile?','Cinderela','Branca de Neve','Rapunzel','Bela Adormecida'],
['Quem é o menino que não quer crescer e vive na Terra do Nunca?','Peter Pan','Mogli','Pinóquio','Aladim']]},
{n:'Gêneros Literários',i:'📚',c:'#f39a2b',q:[
['Qual gênero é escrito em versos e estrofes?','Poesia','Notícia','Receita','Bilhete'],
['Qual gênero conta uma história curta com personagens, tempo e lugar?','Conto','Bula de remédio','Anúncio','Lista de compras'],
['Qual gênero do Nordeste é escrito em versos e vendido pendurado em barbantes?','Cordel','Fábula','Crônica','Romance'],
['Qual gênero tem animais que falam e termina com uma lição?','Fábula','Notícia','Biografia','Receita']]},
{n:'Clássicos da Literatura',i:'📜',c:'#2fb5c9',q:[
['Quem escreveu "Os Lusíadas"?','Luís de Camões','Fernando Pessoa','Eça de Queirós','Machado de Assis'],
['Quem escreveu "O Guarani"?','José de Alencar','Castro Alves','Aluísio Azevedo','Graciliano Ramos'],
['Dom Quixote lutou contra o que, achando que eram gigantes?','Moinhos de vento','Montanhas','Navios','Castelos'],
['Qual poeta baiano ficou conhecido como "Poeta dos Escravos"?','Castro Alves','Gregório de Matos','Cruz e Sousa','Olavo Bilac']]},
{n:'Curiosidades Literárias',i:'❓',c:'#c05bd6',q:[
['Maria Quitéria, heroína da Independência, nasceu na região de qual cidade baiana?','Feira de Santana','Salvador','Ilhéus','Vitória da Conquista'],
['O Dia Internacional do Livro Infantil homenageia qual escritor?','Hans Christian Andersen','Monteiro Lobato','Irmãos Grimm','Charles Perrault'],
['Qual animal é símbolo de sabedoria?','Coruja','Leão','Sapo','Cobra'],
['Onde podemos pegar livros emprestados?','Na biblioteca','Na padaria','Na farmácia','No posto de gasolina']]}];
const QC=['#3b8fe8','#3fbf5a','#f39a2b','#c05bd6'];
const lib={kind:'hub',mode:'hub',t:0,cards:[],sel:-1,cat:0,order:[],qi:0,right:0,picked:-1,question:'',press:false,went:false,bubble:{s:'',t0:0,dur:6},done:[-1,-1,-1,-1,-1,-1],bg:null,books:[],lf:[]};
const hc={x:0,y:0,vx:0,vy:0,dir:1,t:0,idle:0,sw:0,happy:0,sad:0,tx:null,ty:null,mt:0};
let phase='run',tr={p:0,dir:0,cb:null,x:0,y:0},navFn=null;
const hsc=()=>Math.max(.5,Math.min(.85,Math.min(W/1000,H/760)));
const eb=x=>{const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)};
function say(s,d=6){lib.bubble={s,t0:performance.now()/1000,dur:d}}
function go(cb){tr={p:0,dir:1,cb,x:phase=='run'?W/2:hc.x,y:phase=='run'?H*.7:hc.y}}
function shuf(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function setNav(t,f){const n=document.getElementById('nav');n.textContent=t;n.hidden=!t;navFn=f}
document.getElementById('nav').onclick=()=>{ac();navFn&&navFn()};
function burst(x,y,cols){for(let i=0;i<30;i++)conf.push({x,y,vx:(Math.random()-.5)*420,vy:-Math.random()*430,a:Math.random()*6,va:(Math.random()-.5)*12,c:cols[i%cols.length]})}
function cheerS(){ac();[523,659,784,1047].forEach((f,i)=>setTimeout(()=>blip(f,f*1.02,.18,'triangle',.22),i*110))}
const HC=['#3b8fe8','#3fbf5a','#9b59d6','#f39a2b','#2fb5c9'];
function mkHub(){lib.kind='hub';
 if(ST&&ST.books.length){const bs=ST.books.slice(0,5).map((id,i)=>({key:'b'+id,title:BK[id].t,sub:BK[id].a,icon:['📕','📗','📘','📙'][i%4],col:HC[i%5],book:id,cv:BK[id].cv,hv:0,dw:0}));
  if(bs.length>1)bs.push({key:'mix',title:'Desafio Surpresa',sub:'Todos os seus livros',icon:'🎲',col:'#e0457b',mix:1,hv:0,dw:0});lib.cards=bs}
 else lib.cards=CATS.map((c,i)=>({key:'c'+i,title:c.n,icon:c.i,col:c.c,cat:i,hv:0,dw:0}));
 lib.hubKeys=lib.cards.map(c=>c.key)}
function enterHub(){if(testPh)score=PROG.pts;chain=false;testPh=0;hintT=0;lib.at=0;phase='hub';over=false;lib.mode='hub';lib.t=0;lib.sel=-1;lib.went=false;mkHub();hc.x=W*.12;hc.y=H*.94;hc.vx=hc.vy=0;hc.tx=null;hc.dir=1;hc.idle=0;
 document.getElementById('prog').style.display='none';hearts=3;setNav((PROG.bonus||0)>0?'🎮 Jogar com o Quitério · Fase '+Math.min(PROG.unlocked||1,PHASES.length)+' (🎟️ '+PROG.bonus+')':'',()=>go(restart));hubSay();saveProg()}
function backHub(){document.getElementById('done').hidden=true;enterHub()}
function startQuiz(i){const c=lib.cards[i];let qs;
 if(c.cat!=null)qs=shuf(CATS[c.cat].q);else if(c.mix)qs=mixQs();else qs=genQs(c.book,4);
 hearts=3;if(!qs.length){say('Ainda não há perguntas suficientes para este livro. Escolha outro desafio.',6);return backHub()}lib.quiz={key:c.key,n:c.title,i:c.icon,c:c.col,qs,bonus:!!(c.book||c.mix)};lib.qi=0;lib.right=0;nextQ(true)}
function nextQ(first){lib.at=0;const q=lib.quiz.qs[lib.qi],N=lib.quiz.qs.length;lib.kind='quiz';lib.question=q[0];lib.mode='ask';lib.t=0;lib.picked=-1;hc.tx=null;hc.x=W*.5;hc.y=H*.95;hc.vx=hc.vy=0;
 lib.cards=shuf([0,1,2,3]).map((k,j)=>({title:q[1+k],ok:k==0,col:QC[j],l:'ABCD'[j],hv:0,dw:0}));
 setNav('🏠 Início',()=>go(backHub));say(lib.qi==N-1?'Última pergunta! Força!':['Guie-me até a resposta certa! 🐾','Pense bem, leitor(a)!','Você está indo muito bem!'][Math.min(lib.qi,2)],2.6)}
function choose(i){const cs=lib.cards[i];
 if(lib.mode=='hub'){lib.mode='zoom';lib.sel=i;lib.t=0;lib.went=false;blip(500,1000,.2);burst(cs.cx,cs.cy,[cs.col,'#ffd23f','#fff']);say('Ótima escolha! 📖',2)}
 else if(lib.mode=='ask'){lib.mode='reveal';lib.t=0;lib.picked=i;
  if(cs.ok){score+=10;lib.right++;hc.happy=1.5;burst(cs.cx,cs.cy,['#7ed957','#ffd23f','#fff']);lib.lf.push({x:cs.cx,y:cs.cy,t:0,s:'+10'});cheerS();say(['Muito bem! 🎉','Isso! Você é demais! ⭐','Acertou! 😺','Sensacional! 📚'][lib.qi%4],2.5)}
  else{hearts--;hc.sad=1.3;lib.lf.push({x:cs.cx,y:cs.cy,t:0,s:'💔'});blip(220,70,.35,'sawtooth',.2);say('Quase! A resposta era: '+lib.cards.find(c=>c.ok).title,3.6)}emit('answer',{correct:!!cs.ok,book:lib.quiz.n});saveProg()}}
function finishQuiz(){const N=lib.quiz.qs.length,r=lib.right,st=r>=N?3:r>=N*.75?2:r>=N*.5?1:0,k=lib.quiz.key,prev=PROG.done[k]??-1;PROG.done[k]=Math.max(prev,st);
 emit('quiz-complete',{book:lib.quiz.n});let won=0;if(lib.quiz.bonus&&st>prev&&st>=1){PROG.bonus=(PROG.bonus||0)+1;won=1}saveProg();lib.mode='end';hc.happy=4;
 for(let q=0;q<6;q++)setTimeout(()=>burst(Math.random()*W,H*.25,['#ffd23f','#ff5c7a','#4cc9f0','#7ed957']),q*220);cheer();
 const msg='Acertou '+r+' de '+N+'   '+'⭐'.repeat(st)+'☆'.repeat(3-st)+'   (⭐ '+score+')'+(won?'\n🎟️ Você ganhou 1 bônus: jogar com o Quitério!':(lib.quiz.bonus?'':'\n(Treino não vale bônus)'));
 if((PROG.bonus||0)>0)card('🎉 Desafio concluído!',msg,'Jogar com o Quitério 🎮',()=>go(restart),'Escolher outro desafio',()=>go(backHub));
 else card('🎉 Desafio concluído!',msg,'Escolher outro desafio',()=>go(backHub))}
function wrap(s,mw){const ws=s.split(' '),ls=[];let l='';ws.forEach(w=>{const q=l?l+' '+w:w;if(ctx.measureText(q).width>mw&&l){ls.push(l);l=w}else l=q});ls.push(l);return ls}
function layoutCards(){const n=lib.cards.length,hub=lib.kind=='hub',gap=Math.max(8,W*.014),cols=hub?3:2,rows=Math.ceil(n/cols),gw=Math.min(W-24,hub?800:780),cw=(gw-gap*(cols-1))/cols,top=hub?H*.26:H*.43,av=hub?H*.52:H*.42,ch=Math.min(hub?cw*.8:cw*.42,(av-gap*(rows-1))/rows),x0=(W-gw)/2;
 lib.cards.forEach((c,i)=>{c.w=cw;c.h=ch;c.x=x0+(i%cols)*(cw+gap);c.y=top+Math.floor(i/cols)*(ch+gap);c.cx=c.x+cw/2;c.cy=c.y+ch/2})}
function libStep(dt){const T=performance.now()/1000;ctx.setTransform(D,0,0,D,0,0);lib.t+=dt;lib.at=(lib.at||0)+dt;const s=hsc();
 const L=K.ArrowLeft||K.KeyA,R=K.ArrowRight||K.KeyD,U=K.ArrowUp||K.KeyW,Dn=K.ArrowDown||K.KeyS,run=K.ShiftLeft||K.ShiftRight;
 let ax=(R?1:0)-(L?1:0),ay=(Dn?1:0)-(U?1:0);if(ax||ay)hc.tx=null;
 if(!ax&&!ay&&hc.tx!=null){const dx=hc.tx-hc.x,dy=hc.ty-hc.y,d=Math.hypot(dx,dy);if(d>10){ax=dx/d;ay=dy/d}else hc.tx=null}
 const m=Math.hypot(ax,ay);if(m>1){ax/=m;ay/=m}
 const locked=lib.mode=='zoom'||lib.mode=='end'||tr.dir==1;if(locked){ax=0;ay=0}
 const sp=(run?560:380),k=Math.min(1,dt*10);hc.vx+=(ax*sp-hc.vx)*k;hc.vy+=(ay*sp-hc.vy)*k;
 hc.x=Math.max(W*.04,Math.min(W*.96,hc.x+hc.vx*dt));hc.y=Math.max(H*.3,Math.min(H*.97,hc.y+hc.vy*dt));
 if(Math.abs(hc.vx)>20)hc.dir=Math.sign(hc.vx);
 const spd=Math.hypot(hc.vx,hc.vy);if(spd>25){hc.t+=dt*spd/330*7;hc.idle=0}else hc.idle+=dt;
 hc.sw=Math.max(0,hc.sw-dt);hc.happy=Math.max(0,hc.happy-dt);hc.sad=Math.max(0,hc.sad-dt);
 if(hc.idle>6){hc.mt-=dt;if(hc.mt<=0){meow();hc.mt=11}}else hc.mt=0;
 conf.forEach(q=>{q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=260*dt;q.a+=q.va*dt});conf=conf.filter(q=>q.y<H+30);
 lib.lf.forEach(f=>f.t+=dt);lib.lf=lib.lf.filter(f=>f.t<1.3);
 layoutCards();const px=hc.x,py=hc.y-40*s;let hov=-1;
 lib.cards.forEach((c,i)=>{const inn=!locked&&(lib.mode=='hub'||lib.mode=='ask')&&px>c.x&&px<c.x+c.w&&py>c.y&&py<c.y+c.h;if(inn&&hov<0)hov=i;c.hv+=((i==hov?1:0)-c.hv)*Math.min(1,dt*10)});
 lib.cards.forEach((c,i)=>{if(i==hov)c.dw+=dt/.9;else c.dw=Math.max(0,c.dw-dt*2.5)});
 if(hov>=0&&(lib.cards[hov].dw>=1||lib.press))choose(hov);lib.press=false;
 if(lib.mode=='zoom'&&lib.t>.85&&!lib.went){lib.went=true;go(()=>startQuiz(lib.sel))}
 if(lib.mode=='reveal'&&lib.t>1.9){if(hearts<=0){lib.mode='end';card('😿 Ops!','Acabaram as vidas! ⭐ '+score,'Tentar de novo',()=>{hearts=3;go(backHub)})}else if(lib.qi<lib.quiz.qs.length-1){lib.qi++;nextQ()}else finishQuiz()}
 hudUpdate();
 // ---- desenho
 layoutCards();drawLib(T);if(lib.kind=='hub'){drawSign(T);drawBanner(T)}else drawQ(T);
 lib.cards.forEach((c,i)=>drawCard(c,i,T));drawLibCat(T);drawBubble(T);
 lib.lf.forEach(f=>{ctx.save();ctx.globalAlpha=Math.max(0,1-f.t/1.3);ctx.font='900 34px system-ui';ctx.textAlign='center';ctx.lineWidth=6;ctx.strokeStyle='#1d2b53';ctx.fillStyle='#ffd23f';ctx.strokeText(f.s,f.x,f.y-f.t*70);ctx.fillText(f.s,f.x,f.y-f.t*70);ctx.restore()});
}

function mkBg(){const c=document.createElement('canvas');c.width=W*D;c.height=H*D;const x=c.getContext('2d');x.scale(D,D);lib.books=[];
 const wl=x.createLinearGradient(0,0,0,H);wl.addColorStop(0,'#7a4a24');wl.addColorStop(1,'#4d2c14');x.fillStyle=wl;x.fillRect(0,0,W,H);
 const top=H*.1,fl=H*.76,rows=4,rh=(fl-top)/rows,unit=Math.max(150,W/7),pal=['#d9534f','#f0ad4e','#5bc0de','#5cb85c','#9b59b6','#e67e22','#3498db','#e74c3c','#1abc9c','#f1c40f'];
 for(let ux=0;ux<W;ux+=unit){x.fillStyle='#5b3414';x.fillRect(ux,top-8,unit,fl-top+8);x.fillStyle='#3c210c';x.fillRect(ux,top-8,6,fl-top+8);
  for(let r=0;r<rows;r++){const sy=top+r*rh;x.fillStyle='#2c1808';x.fillRect(ux+6,sy+4,unit-6,rh-8);let bx=ux+10;
   while(bx<ux+unit-24){const k=ux*13+r*7+bx,bw=(9+hs(k)*14)*H/720,bh=rh*(.55+hs(k+3)*.35),by=sy+rh-8-bh;
    if(hs(k+9)<.07){x.font=rh*.45+'px system-ui';x.textAlign='left';x.textBaseline='alphabetic';x.fillText(['🪴','🌍','🦉','🕯️'][Math.floor(hs(k+2)*4)],bx,sy+rh-8);bx+=rh*.5;continue}
    const col=pal[Math.floor(hs(k+5)*pal.length)];x.fillStyle=col;x.fillRect(bx,by,bw,bh);x.fillStyle='rgba(255,255,255,.25)';x.fillRect(bx+bw*.15,by+6,bw*.2,bh-12);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(bx,by+bh*.2,bw,3);
    lib.books.push({x:bx,y:by,w:bw,h:bh,c:col});bx+=bw+1}
   x.fillStyle='#7d4a1c';x.fillRect(ux+6,sy+rh-8,unit-6,6)}}
 const fg=x.createLinearGradient(0,fl,0,H);fg.addColorStop(0,'#b8763a');fg.addColorStop(1,'#7a4a22');x.fillStyle=fg;x.fillRect(0,fl,W,H-fl);x.strokeStyle='rgba(60,30,10,.35)';x.lineWidth=2;
 for(let p=0;p<W;p+=70){x.beginPath();x.moveTo(p,fl);x.lineTo(p+(p-W/2)*.35,H);x.stroke()}
 x.fillStyle='#3a1f0a';x.fillRect(0,fl-4,W,8);
 x.fillStyle='#2a5fc0';x.beginPath();x.ellipse(W/2,H*.9,W*.4,H*.085,0,0,7);x.fill();x.strokeStyle='#ffd23f';x.lineWidth=4;x.beginPath();x.ellipse(W/2,H*.9,W*.37,H*.07,0,0,7);x.stroke();
 return c}
function drawLib(T){if(!lib.bg||lib.bw!=W||lib.bh!=H||lib.bd!=D){lib.bg=mkBg();lib.bw=W;lib.bh=H;lib.bd=D}
 ctx.drawImage(lib.bg,0,0,W,H);
 const B=lib.books;if(B.length){const p=(T*.8)%1,b=B[(Math.floor(T*.8)*7919)%B.length],o=p<.6?Math.sin(p/.6*Math.PI)*14:0;ctx.fillStyle='#1d0f04';ctx.fillRect(b.x,b.y,b.w,b.h);ctx.fillStyle=b.c;ctx.fillRect(b.x,b.y-o,b.w,b.h)}
 [.2,.5,.8].forEach((f,i)=>{const len=H*.1,an=Math.sin(T*1.2+i*2)*.06;ctx.save();ctx.translate(W*f,0);ctx.rotate(an);ctx.strokeStyle='#2a1808';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,len);ctx.stroke();
  ctx.fillStyle='#ffcf5a';ctx.strokeStyle='#8a5a10';ctx.beginPath();ctx.moveTo(-16,len+22);ctx.lineTo(-8,len);ctx.lineTo(8,len);ctx.lineTo(16,len+22);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(0,len+24,2,0,len+24,H*.3);g.addColorStop(0,'rgba(255,200,90,.34)');g.addColorStop(1,'rgba(255,200,90,0)');ctx.fillStyle=g;ctx.fillRect(-W,len-H*.1,2*W,H*.7);ctx.globalCompositeOperation='source-over';ctx.restore()});
 ctx.fillStyle='rgba(255,240,200,.07)';[0,1].forEach(i=>{const x=W*(.15+i*.45)+Math.sin(T*.4+i)*30;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+W*.12,0);ctx.lineTo(x+W*.4,H);ctx.lineTo(x+W*.22,H);ctx.fill()});
 for(let i=0;i<34;i++){const x=((hs(i)*W+T*(8+hs(i+3)*12))%W),y=hs(i+9)*H*.8+Math.sin(T*.6+i)*14;ctx.globalAlpha=.2+.25*Math.max(0,Math.sin(T*1.3+i));ctx.fillStyle='#fff3c0';ctx.beginPath();ctx.arc(x,y,1.5+hs(i+5)*2,0,7);ctx.fill()}ctx.globalAlpha=1}
function drawSign(T){const bw=Math.min(W*.72,460),sx=W/2-bw/2-210;if(W<960||sx<12)return;ctx.save();ctx.translate(sx,0);ctx.rotate(Math.sin(T*1.3)*.03);ctx.strokeStyle='#2a1808';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(14,0);ctx.lineTo(14,30);ctx.moveTo(186,0);ctx.lineTo(186,30);ctx.stroke();
 ctx.fillStyle='#b5712d';ctx.strokeStyle='#4a2a0c';ctx.lineWidth=4;ctx.beginPath();ctx.roundRect(0,30,200,56,12);ctx.fill();ctx.stroke();ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff3d0';ctx.font='800 16px system-ui';ctx.fillText('Biblioteca',100,50);ctx.fillStyle='#ffd23f';ctx.font='900 18px system-ui';ctx.fillText('Maria Quitéria',100,70);ctx.restore()}
function drawBanner(T){const w=Math.min(W*(LAND()?.58:.72),460),h=Math.min(H*.17,110),y=(W<960&&H>500?58:H*.02)+Math.sin(T*1.5)*3;ctx.save();ctx.translate(W/2,y+h/2);
 ctx.shadowColor='rgba(0,0,0,.35)';ctx.shadowBlur=12;ctx.shadowOffsetY=5;ctx.fillStyle='#1f5fc2';ctx.beginPath();ctx.roundRect(-w/2,-h/2,w,h,h*.3);ctx.fill();ctx.shadowColor='transparent';ctx.strokeStyle='#0d2f6e';ctx.lineWidth=4;ctx.stroke();
 ctx.fillStyle='#2f7fe8';ctx.beginPath();ctx.roundRect(-w/2+6,-h/2+6,w-12,h*.42,h*.22);ctx.fill();ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
 ctx.font='900 '+Math.min(h*.34,w*.1)+'px system-ui';ctx.lineWidth=6;ctx.strokeText('Missão Quitério',0,-h*.1);ctx.fillStyle='#fff';ctx.fillText('Missão Quitério',0,-h*.1);
 ctx.font='800 '+Math.min(h*.22,w*.07)+'px system-ui';ctx.fillStyle='#ffd23f';ctx.strokeText('Desafio Literário',0,h*.24);ctx.fillText('Desafio Literário',0,h*.24);
 [-1,1].forEach(s=>{const k=1+Math.sin(T*4+s)*.2;ctx.save();ctx.translate(s*(w/2+h*.1),0);ctx.rotate(Math.sin(T*2+s)*.3);ctx.scale(k,k);ctx.font=h*.4+'px system-ui';ctx.fillText('⭐',0,0);ctx.restore()});ctx.restore()}
function drawQ(T){const w=Math.min(W-24,780),h=H*.2,y=H*.17,ap=eb(Math.min(1,lib.at/.6)),cc=lib.quiz;ctx.save();ctx.translate(W/2,y+h/2-(1-ap)*160+Math.sin(T*1.4)*3);ctx.scale(Math.max(.01,ap),Math.max(.01,ap));
 ctx.shadowColor='rgba(0,0,0,.35)';ctx.shadowBlur=14;ctx.shadowOffsetY=6;ctx.fillStyle='#fff';ctx.beginPath();ctx.roundRect(-w/2,-h/2,w,h,22);ctx.fill();ctx.shadowColor='transparent';
 ctx.fillStyle=cc.c;ctx.beginPath();ctx.roundRect(-w/2,-h/2,w,h*.28,[22,22,0,0]);ctx.fill();ctx.fillStyle='#fff';ctx.font='800 '+Math.min(h*.17,W*.035)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(cc.i+'  '+cc.n+'  ·  Pergunta '+(lib.qi+1)+'/'+lib.quiz.qs.length,0,-h*.36);
 let fs=Math.min(h*.2,w*.045),ls;while(fs>11){ctx.font='700 '+fs+'px system-ui';ls=wrap(lib.question,w*.9);if(ls.length*fs*1.25<=h*.66)break;fs--}ctx.fillStyle='#1d2b53';let rem=Math.floor(lib.at*38);ls.forEach((l,k,a)=>{ctx.fillText(l.slice(0,Math.max(0,rem)),0,h*.1+(k-(a.length-1)/2)*fs*1.25);rem-=l.length+1});ctx.restore()}
function drawCard(c,i,T){const hub=lib.kind=='hub';let ap=eb(Math.min(1,Math.max(0,(lib.at-i*.09)/.55)));if(lib.mode=='zoom')ap=1;
 let sc=Math.max(.01,ap)*(1+c.hv*.07),al=Math.min(1,ap*1.5),dy=(1-ap)*80,rot=Math.sin(T*1.1+i*1.7)*.018,ox=0,st=0;
 if(lib.mode=='zoom'){const z=Math.min(1,lib.t/.85);if(i==lib.sel){sc*=1+z*.9;al=1-z*z*.9;rot*=1-z}else{dy+=z*z*500;al=1-z;rot+=z*(i%2?.4:-.4)}}
 if(lib.mode=='reveal'||lib.mode=='end'){if(c.ok)st=1;else if(i==lib.picked)st=2;if(!st)al*=.55;if(st==2)ox=Math.sin(lib.t*45)*8*Math.max(0,1-lib.t*1.4);if(st==1)sc*=1+Math.sin(Math.min(lib.t,1)*14)*.04*Math.max(0,1-lib.t)}
 const w=c.w,h=c.h,r=Math.min(w,h)*.14,col=st==1?'#2fbf4f':st==2?'#e5483d':c.col,b=Math.max(5,w*.025),hl=c.hv>.05;
 ctx.save();ctx.globalAlpha=Math.max(0,al);ctx.translate(c.cx+ox,c.cy+dy+Math.sin(T*1.6+i*1.3)*4);ctx.rotate(rot);ctx.scale(sc,sc);
 ctx.shadowColor=hl?col:'rgba(0,0,0,.35)';ctx.shadowBlur=hl?10+30*c.hv:14;ctx.shadowOffsetY=hl?0:6;ctx.fillStyle=col;ctx.beginPath();ctx.roundRect(-w/2,-h/2,w,h,r);ctx.fill();ctx.shadowColor='transparent';ctx.shadowBlur=0;ctx.shadowOffsetY=0;
 const g=ctx.createLinearGradient(0,-h/2,0,h/2);g.addColorStop(0,'#fff');g.addColorStop(1,st==1?'#c9f5d0':st==2?'#ffd2cd':'#dbe9ff');ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(-w/2+b,-h/2+b,w-2*b,h-2*b,r*.7);ctx.fill();
 ctx.save();ctx.clip();const sx=((T*.45+i*.37)%2.2-.6)*w;ctx.fillStyle='rgba(255,255,255,.6)';ctx.transform(1,0,-.35,1,0,0);ctx.fillRect(-w/2+sx,-h/2,w*.12,h);ctx.restore();
 ctx.textAlign='center';ctx.textBaseline='middle';
 if(hub){const pu=1+c.hv*.2+Math.sin(T*2+i)*.04,cvi=c.cv&&cover(c.cv),sub=c.sub;ctx.save();ctx.translate(0,-h*.16);ctx.rotate(Math.sin(T*3+i)*.08*(1+c.hv*2));ctx.scale(pu,pu);
  if(cvi){const ih=h*.5,iw=Math.min(w*.4,ih*cvi.naturalWidth/cvi.naturalHeight);ctx.drawImage(cvi,-iw/2,-ih/2,iw,ih)}else{ctx.font=h*.34+'px system-ui';ctx.fillText(c.icon,0,0)}ctx.restore();
  let fs=Math.min(w*.095,h*.15),ls;const mh=h*(sub?.25:.34);while(fs>10){ctx.font='800 '+fs+'px system-ui';ls=wrap(c.title,w*.86);if(ls.length*fs*1.12<=mh)break;fs--}
  ctx.fillStyle='#1d2b53';const cy=h*(sub?.245:.31);ls.forEach((l,k,a)=>ctx.fillText(l,0,cy+(k-(a.length-1)/2)*fs*1.12));
  if(sub){const sf=Math.min(fs*.78,h*.085);ctx.font='600 '+sf+'px system-ui';ctx.fillStyle='#4a5a85';let s2=sub;while(s2.length>4&&ctx.measureText(s2).width>w*.84)s2=s2.slice(0,-2);ctx.fillText(s2==sub?sub:s2+'…',0,h*.44)}
  const d=PROG.done[c.key]??-1;if(d>=0){ctx.font=h*.13+'px system-ui';ctx.fillText('✅',w/2-b-h*.12,-h/2+b+h*.14);ctx.font=h*.09+'px system-ui';ctx.fillText('⭐'.repeat(d)||'·',w/2-b-h*.12,-h/2+b+h*.3)}}
 else{let fs=Math.min(h*.26,w*.065),ls;const tw=w-b*2-h*.95,bx=-w/2+b+h*.32;while(fs>10){ctx.font='700 '+fs+'px system-ui';ls=wrap(c.title,tw);if(ls.length*fs*1.15<=h-b*2-8)break;fs--}
  ctx.fillStyle=col;ctx.beginPath();ctx.arc(bx,0,h*.24,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.font='800 '+h*.28+'px system-ui';ctx.fillText(c.l,bx,2);
  ctx.fillStyle='#1d2b53';ctx.font='700 '+fs+'px system-ui';ctx.textAlign='left';ls.forEach((l,k,a)=>ctx.fillText(l,bx+h*.38,(k-(a.length-1)/2)*fs*1.15));
  if(st){ctx.textAlign='center';ctx.font=h*.34+'px system-ui';ctx.fillText(st==1?'✅':'❌',w/2-b-h*.3,0)}}
 if(c.dw>.02&&(lib.mode=='hub'||lib.mode=='ask')){ctx.lineWidth=Math.max(5,h*.05);ctx.lineCap='round';ctx.strokeStyle='#ffb300';ctx.beginPath();ctx.arc(0,0,Math.min(w,h)*.42,-Math.PI/2,-Math.PI/2+Math.min(1,c.dw)*Math.PI*2);ctx.stroke()}
 ctx.restore()}
function drawLibCat(T){const s=hsc(),sp=Math.hypot(hc.vx,hc.vy);let n='trot',bob=0,sq=1,ox=0,oy=0,rot=0;
 if(hc.sw>0)n='swat';else if(hc.happy>0){n='jump';oy=-Math.abs(Math.sin(hc.happy*9))*38*s;rot=Math.sin(hc.happy*14)*.12}
 else if(hc.sad>0){n='skid';ox=Math.sin(hc.sad*40)*5}
 else if(sp>25){n=(sp>450?['fast','stretch']:['trot','run'])[Math.floor(hc.t)%2];bob=-Math.abs(Math.sin(hc.t*Math.PI))*8*s}
 else if(hc.idle>6)n='lick'+(Math.floor((hc.idle-6)/.22)%8);else sq=1+Math.sin(T*2)*.015;
 const sd=S[n],im_=img[n],w=sd.w*s,h=sd.h*s;ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(hc.x,hc.y+4,w*.38,7*s+3,0,0,7);ctx.fill();
 ctx.save();ctx.translate(hc.x+ox,hc.y+oy);if(hc.dir<0)ctx.scale(-1,1);ctx.rotate(rot);ctx.scale(1,sq);ctx.drawImage(im_,-w/2,-h+bob,w,h);ctx.restore()}
function drawBubble(T){const b=lib.bubble;if(!b.s)return;const el=T-b.t0;if(el>b.dur)return;const s=hsc(),fs=Math.max(11,Math.min(18,W*.022,H*.04));ctx.font='700 '+fs+'px system-ui';
 const mw=Math.min(250,W*.6),ls=wrap(b.s,mw),bw=Math.max(...ls.map(l=>ctx.measureText(l).width))+26,bh=ls.length*fs*1.25+18,bx=Math.max(bw/2+8,Math.min(W-bw/2-8,hc.x)),by=Math.max(bh+8,hc.y-150*s-16),al=Math.max(0,Math.min(1,(b.dur-el)*2,el*6));
 ctx.save();ctx.globalAlpha=al;ctx.translate(0,Math.sin(T*3)*2);ctx.fillStyle='#fff';ctx.strokeStyle='#1d2b53';ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(bx-bw/2,by-bh,bw,bh,14);ctx.fill();ctx.stroke();
 ctx.beginPath();ctx.moveTo(hc.x-9,by-2);ctx.lineTo(hc.x,by+14);ctx.lineTo(hc.x+9,by-2);ctx.fillStyle='#fff';ctx.fill();ctx.beginPath();ctx.moveTo(hc.x-9,by);ctx.lineTo(hc.x,by+14);ctx.lineTo(hc.x+9,by);ctx.stroke();
 ctx.fillStyle='#fff';ctx.fillRect(hc.x-8,by-4,16,5);ctx.fillStyle='#1d2b53';ctx.textAlign='center';ctx.textBaseline='middle';let rem=Math.floor(el*42);ls.forEach((l,k)=>{ctx.fillText(l.slice(0,Math.max(0,rem)),bx,by-bh+9+fs*.65+k*fs*1.25);rem-=l.length+1});ctx.restore()}
function drawTr(){if(!tr.dir&&!tr.p)return;ctx.save();ctx.setTransform(D,0,0,D,0,0);const R=Math.hypot(W,H)*(1-tr.p);ctx.beginPath();ctx.rect(0,0,W,H);ctx.arc(tr.x,tr.y,Math.max(0,R),0,Math.PI*2);ctx.fillStyle='#16224a';ctx.fill('evenodd');
 if(tr.p>.6){ctx.globalAlpha=Math.min(1,(tr.p-.6)*3);ctx.font='64px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('📚',W/2,H/2+Math.sin(performance.now()/150)*6)}ctx.restore()}

