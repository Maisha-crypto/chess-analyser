import {parse,sample} from './game.js';
const database=new Promise((resolve,reject)=>{
  const request=indexedDB.open('board-notes',1);
  request.onupgradeneeded=()=>request.result.createObjectStore('games',{keyPath:'key'});
  request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);
});
async function access(mode,action){
  const db=await database;
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('games',mode),request=action(tx.objectStore('games'));
    tx.oncomplete=()=>resolve(request?.result);
    tx.onabort=()=>reject(tx.error);tx.onerror=()=>reject(tx.error);
  });
}
export const list=()=>access('readonly',s=>s.getAll());
export function record(g,end=0){return {key:g.key,pgn:g.pgn,white:g.h.White,black:g.h.Black,date:g.h.Date,end}}
export const save=rows=>access('readwrite',s=>{for(const row of rows)s.put(row)});
export async function seed(){const g=parse(sample);if(!await access('readonly',s=>s.get(g.key)))await save([record(g)]);}
async function json(url){
  const res=await fetch(url,{signal:AbortSignal.timeout(25000)});
  if(!res.ok)throw Error(res.status===404?'Player or archive not found.':res.status===429?'Chess.com is busy. Try syncing later.':'Chess.com returned '+res.status+'.');
  return res.json();
}
export async function sync(user,notify){
  const prefix='https://api.chess.com/pub/player/'+encodeURIComponent(user.toLowerCase())+'/games/';
  const {archives}=await json(prefix+'archives');
  const checkpoint=localStorage.getItem('archive:'+user.toLowerCase());
  const months=archives.map(u=>u.slice(-7)).filter(m=>/^\d{4}\/\d{2}$/.test(m)&&(!checkpoint||m>=checkpoint)).sort().reverse();
  let count=0,skipped=0;
  for(const month of months){
    notify('Checking '+month+'…');
    const {games}=await json(prefix+month);
    const rows=[];
    for(const game of games){if(game.rules!=='chess'||!game.end_time||!game.pgn)continue;
      try{rows.push(record(parse(game.pgn),game.end_time))}catch{skipped++}
    }
    await save(rows);count+=rows.length;
  }
  if(months.length)localStorage.setItem('archive:'+user.toLowerCase(),months[0]);
  return count+' completed games checked.'+(skipped?' '+skipped+' unreadable games skipped.':'');
}

