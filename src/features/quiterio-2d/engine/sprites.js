// Sprites do Quitério e da Puff (recortados das folhas de poses). w/h = tamanho de referência usado pelo jogo.
const S={
 "jump":{"src":assetUrl("assets/sprites/jump.png"),"w":186,"h":233},
 "run":{"src":assetUrl("assets/sprites/run.png"),"w":248,"h":178},
 "skid":{"src":assetUrl("assets/sprites/skid.png"),"w":198,"h":173},
 "fast":{"src":assetUrl("assets/sprites/fast.png"),"w":245,"h":149},
 "swat":{"src":assetUrl("assets/sprites/swat.png"),"w":186,"h":194},
 "roll":{"src":assetUrl("assets/sprites/roll.png"),"w":222,"h":146},
 "stretch":{"src":assetUrl("assets/sprites/stretch.png"),"w":297,"h":144},
 "trot":{"src":assetUrl("assets/sprites/trot.png"),"w":200,"h":174},
 "lick0":{"src":assetUrl("assets/sprites/lick0.png"),"w":138,"h":156},
 "lick1":{"src":assetUrl("assets/sprites/lick1.png"),"w":138,"h":156},
 "lick2":{"src":assetUrl("assets/sprites/lick2.png"),"w":138,"h":156},
 "lick3":{"src":assetUrl("assets/sprites/lick3.png"),"w":138,"h":156},
 "lick4":{"src":assetUrl("assets/sprites/lick4.png"),"w":138,"h":156},
 "lick5":{"src":assetUrl("assets/sprites/lick5.png"),"w":138,"h":156},
 "lick6":{"src":assetUrl("assets/sprites/lick6.png"),"w":138,"h":156},
 "lick7":{"src":assetUrl("assets/sprites/lick7.png"),"w":138,"h":156},
 "sleep0":{"src":assetUrl("assets/sprites/sleep0.png"),"w":254,"h":168},
 "sleep1":{"src":assetUrl("assets/sprites/sleep1.png"),"w":254,"h":168},
 "sleep2":{"src":assetUrl("assets/sprites/sleep2.png"),"w":254,"h":168},
 "sleep3":{"src":assetUrl("assets/sprites/sleep3.png"),"w":254,"h":168},
 "sleep4":{"src":assetUrl("assets/sprites/sleep4.png"),"w":254,"h":168},
 "sleep5":{"src":assetUrl("assets/sprites/sleep5.png"),"w":254,"h":168},
 "sleep6":{"src":assetUrl("assets/sprites/sleep6.png"),"w":254,"h":168},
 "sleep7":{"src":assetUrl("assets/sprites/sleep7.png"),"w":254,"h":168},
 "sleep8":{"src":assetUrl("assets/sprites/sleep8.png"),"w":254,"h":168},
 "puff":{"src":assetUrl("assets/sprites/puff.png"),"w":209,"h":270},
 "pf1":{"src":assetUrl("assets/sprites/pf1.png"),"w":198,"h":219},
 "pf2":{"src":assetUrl("assets/sprites/pf2.png"),"w":224,"h":225},
 "pf3":{"src":assetUrl("assets/sprites/pf3.png"),"w":203,"h":223},
 "pf4":{"src":assetUrl("assets/sprites/pf4.png"),"w":223,"h":197},
 "pf5":{"src":assetUrl("assets/sprites/pf5.png"),"w":194,"h":204},
 "pf6":{"src":assetUrl("assets/sprites/pf6.png"),"w":206,"h":187},
 "pf7":{"src":assetUrl("assets/sprites/pf7.png"),"w":239,"h":199},
 "pf8":{"src":assetUrl("assets/sprites/pf8.png"),"w":156,"h":201},
 "pf9":{"src":assetUrl("assets/sprites/pf9.png"),"w":214,"h":169}
};

const img={};let loaded=0;const names=Object.keys(S);
names.forEach(n=>{const i=new Image();i.onload=()=>{++loaded;startLoop()};i.src=S[n].src;img[n]=i});
// O loop só começa quando as imagens E o código do jogo (core.js) estiverem prontos.
let _started=false;function startLoop(){if(!_started&&loaded==names.length&&typeof loop==='function'){_started=true;requestAnimationFrame(loop)}}
