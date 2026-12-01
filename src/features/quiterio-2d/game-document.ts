import sprites from './engine/sprites.js?raw';
import core from './engine/core.js?raw';
import library from './engine/library.js?raw';
import main from './engine/main.js?raw';
import styles from './engine/style.css?raw';
import body from './engine/body.html?raw';
import themeKeys from './theme-keys.json';

const pointers = import.meta.glob<{ url: string }>('/src/assets/quiterio-2d/*.asset.json', { eager: true, import: 'default' });
const assets: Record<string, string> = {};
for (const [path, asset] of Object.entries(pointers)) {
  const name = path.split('/').at(-1)?.replace('.asset.json', '');
  if (name) assets[`assets/${name.endsWith('.mp3') ? 'audio' : name.endsWith('.jpg') ? 'bg' : 'sprites'}/${name}`] = asset.url;
}
const scriptTag = (source: string) => `<script>${source.replace(/<\/script/gi, '<\\/script')}</script>`;

export function gameDocument() {
  const computed = getComputedStyle(document.documentElement);
  const theme = `:root{${themeKeys.map(key => `${key}:${computed.getPropertyValue(key)};`).join('')}}`;
  const absoluteAssets = Object.fromEntries(Object.entries(assets).map(([path, url]) => [path, new URL(url, window.location.origin).href]));
  const bootstrap = `
    const ASSETS=${JSON.stringify(absoluteAssets)};
    const assetUrl=path=>ASSETS[path]||'';
    const DATA={books:[],authors:[]};
    let INITIAL_PROGRESS={pts:0,done:{},bonus:0,unlocked:1},GAME_PAUSED=false,GAME_MUTED=false;
    const emit=(type,payload={})=>parent.postMessage({channel:'quiterio-2d',type,...payload},'*');
  `;
  const bridge = `
    let initialized=false;
    addEventListener('message',event=>{
      if(event.source!==parent||event.data?.channel!=='quiterio-2d')return;
      const message=event.data;
      if(message.type==='init'&&!initialized){
        initialized=true;DATA.books=message.data.books;DATA.authors=message.data.authors;
        DATA.books.forEach(b=>BK[b.id]=b);DATA.authors.forEach(a=>AU[nrm(a.n)]=a);
        ST=message.data.student;INITIAL_PROGRESS=message.progress;loadProg();startGame();emit('started');
      }
      if(message.type==='pause'){GAME_PAUSED=message.paused;Object.keys(K).forEach(k=>K[k]=0);PURR.pause();MEOW.pause();if(AC){if(GAME_PAUSED)AC.suspend();else AC.resume()}}
      if(message.type==='mute'){GAME_MUTED=message.muted;MEOW.muted=PURR.muted=GAME_MUTED;if(MASTER_GAIN)MASTER_GAIN.gain.value=GAME_MUTED?0:1}
    });
    addEventListener('blur',()=>{Object.keys(K).forEach(k=>K[k]=0);mouseDown=false});
    addEventListener('pagehide',()=>{PURR.pause();MEOW.pause();if(AC)AC.close()});
    emit('ready');
  `;
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Missão Quitério — Gatinho de Óculos</title><style>${theme}\n${styles}</style></head><body>${body}${[bootstrap, sprites, core, library, main, bridge].map(scriptTag).join('')}</body></html>`;
}