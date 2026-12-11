import {updateVoice} from './voice.js?v=3';
import {lessons} from './openings.js';
import {explain} from './coach.js';
import {Chess,parse,sample,names,notation,fromUci} from './game.js';
import {Engine} from './engine.js';
import {seed,list,record,save,sync} from './library.js';
const $=id=>document.getElementById(id);
function el(tag,text,cls){const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e}
function btn(text,fn,cls){const e=el('button',text,cls);e.onclick=fn;return e}
const sampleGame=parse(sample),analysis=new Engine(),opponent=new Engine();
const glyph={p:'♟',n:'♞',b:'♝',r:'♜',q:'♛',k:'♚'};
const curated=[
  {i:84,title:'Keep the queen safe',hint:'Which squares does the rook on d6 control?'},
  {i:20,title:'Spot the double threat',hint:'Trace the diagonals from the black queen on d4.'},
  {i:52,title:'Find the forcing check',hint:'Which checking capture also lines up the enemy queen?'}
];
let game,side,ply,mode,practice,start,selected,hintLevel,message,busy=false,generation=0,reviewId=0;
let practiceSuggestion=null,practiceClue='',moveNotes=[];
let cards=[],reviewStatus='',reviewFailed=false,connected='',syncing=false;
try{connected=localStorage.getItem('player')||''}catch{/* Opening lessons also work with browser storage disabled. */}
const reviews=new Map();
let lesson=lessons[0],lessonBoard=new Chess(),lessonIndex=0,lessonFeedback='';
let lessonSide=lesson.side,replyTimer;
function lessonTurn(){
  return lessonIndex<lesson.steps.length && lessonBoard.turn()===lessonSide;
}
function advanceOpening(){
  lessonBoard.move(lesson.steps[lessonIndex][0]);lessonIndex++;
}
function showOpeningPosition(){
  selected=null;lessonFeedback='';render();
  if(lessonIndex<lesson.steps.length && !lessonTurn()){
    replyTimer=setTimeout(()=>{advanceOpening();render()},550);
  }
}
function enterLesson(chosen=lesson,color=chosen.side){
  resetPractice();mode='openings';lesson=chosen;lessonSide=color;lessonBoard=new Chess();lessonIndex=0;
  showOpeningPosition();
}
function stepLesson(back=false){
  if(back){
    if(lessonIndex<=(lessonSide==='b'?1:0))return;
    clearTimeout(replyTimer);
    do{lessonBoard.undo();lessonIndex--}while(lessonBoard.turn()!==lessonSide);
  }else{
    if(!lessonTurn())return;
    advanceOpening();
  }
  showOpeningPosition();
}
function lessonPanel(p){
  const select=el('select');select.setAttribute('aria-label','Choose an opening');
  for(const item of lessons){const opt=el('option',item.name);opt.selected=item===lesson;select.append(opt)}
  select.onchange=()=>enterLesson(lessons[select.selectedIndex]);
  const color=el('select');color.setAttribute('aria-label','Training side');
  for(const [value,label] of [['w','Play as White'],['b','Play as Black']]){
    const opt=el('option',label);opt.value=value;color.append(opt);
  }
  color.value=lessonSide;color.onchange=()=>enterLesson(lesson,color.value);
  const controls=el('div',null,'actions');controls.append(select,color);
  const planOwner=lesson.side===lessonSide?'Your opening plan':'Opponent’s opening plan';
  p.append(controls,el('h2',lesson.line),el('h3',planOwner),el('p',lesson.plan));
  if(lessonIndex){
    const [san,reason]=lesson.steps[lessonIndex-1];
    p.append(el('hr'),el('h3',(lessonBoard.turn()===lessonSide?'Opponent played ':'You played ')+san),el('p',reason));
  }
  const step=lesson.steps[lessonIndex];
  if(step && !lessonTurn()){
    p.append(el('p','Opponent is moving…','meta'));
  }else if(step){
    const who=lessonBoard.turn()==='w'?'White':'Black';
    p.append(el('hr'),el('small','YOUR MOVE AS '+who.toUpperCase()),el('h2',notation(lessonBoard.fen())+' '+step[0]),el('p',step[1]));
    p.append(el('p',lessonFeedback||'Play the move on the board or select Show move to see it played.','meta'));
  }else{
    p.append(el('hr'),el('h3','Line complete'),el('p',lesson.steps.map(([san],i)=>(i%2?'':(i/2+1)+'. ')+san).join(' ')),btn('Replay opening',()=>enterLesson(lesson,lessonSide),'green'));
  }
}
function boardNow(){if(mode==='openings')return lessonBoard;return mode==='practice'?practice:new Chess(game.fens[ply])}
function endText(b){
  if(b.isCheckmate())return 'Checkmate.';
  if(b.isStalemate())return 'Stalemate.';
  if(b.isDraw())return 'Draw.';
  return '';
}
function resetPractice(){clearTimeout(replyTimer);generation++;opponent.close();busy=false;selected=null;hintLevel=0;practiceSuggestion=null;practiceClue='';moveNotes=[];message=''}
function startPractice(i){
  resetPractice();start=i;ply=i;practice=new Chess(game.fens[i]);mode='practice';render();
}
function go(i){
  resetPractice();ply=Math.max(0,Math.min(game.moves.length,i));mode='review';render();if(!reviewStatus)analyze();
}
function openGame(g){
  game=g;side=(g.h.Black||'').toLowerCase()===(connected||'MaishaSam').toLowerCase()?'b':'w';
  cards=[];reviewStatus='';go(g.key===sampleGame.key?84:0);
}
async function analyze(){
  const id=++reviewId;analysis.close();reviewFailed=false;
  const key=game.key+side;
  const guides=game.key===sampleGame.key&&side==='w'?curated:[];
  cards=[...guides];reviewStatus='Stockfish is reviewing your moves…';panel();
  if(reviews.has(key)){cards=reviews.get(key);reviewStatus='Stockfish review complete · depth 9';panel();return}
  const found=[];
  try{
    for(const [i,m] of game.moves.entries()){
      if(m.color!==side)continue;
      const a=await analysis.search(game.fens[i],9);
      if(a.best!==m.lan){
        const played=await analysis.search(game.fens[i],9,m.lan);
        if(a.score!=null&&played.score!=null)found.push({i,loss:a.score-played.score,best:a.best});
      }
      reviewStatus='Reviewing move '+notation(game.fens[i])+' · Stockfish';
      if(mode==='review'&&$('progress'))$('progress').textContent=reviewStatus;
    }
    found.sort((a,b)=>b.loss-a.loss);
    cards=[...guides,...found.filter(f=>f.loss>=50&&!guides.some(g=>g.i===f.i)).slice(0,3)];
    reviews.set(key,cards);reviewStatus='Stockfish review complete · depth 9';
  }catch(e){if(id!==reviewId)return;reviewStatus=e.message;reviewFailed=true}
  if(id===reviewId)panel();
}
function playerLine(id,color){
  const n=color==='w'?'White':'Black';if(mode==='openings'){$(id).textContent=(color===lessonSide?'You':'Opponent')+' · '+n;return}$(id).replaceChildren(el('strong',game.h[n]||n),el('span',n+' · '+(game.h[n+'Elo']||'Unrated')));
}
function showPage(home){
  if(home)updateVoice(false);
  $('home').hidden=!home;$('study').hidden=home;
}
function drawSuggestion(move,files,ranks){
  const layer=document.createElementNS('http://www.w3.org/2000/svg','svg');
  layer.setAttribute('viewBox','0 0 8 8');
  layer.setAttribute('class','suggestion-arrow');
  layer.setAttribute('aria-hidden','true');
  const x=files.indexOf(move.from[0])+.5,y=ranks.indexOf(move.from[1])+.5;
  const dx=files.indexOf(move.to[0])+.5-x,dy=ranks.indexOf(move.to[1])+.5-y;
  const length=Math.hypot(dx,dy);
  const arrow=document.createElementNS(layer.namespaceURI,'path');
  arrow.setAttribute('transform',`translate(${x} ${y}) rotate(${Math.atan2(dy,dx)*180/Math.PI})`);
  arrow.setAttribute('d',`M .22 -.065 H ${length-.44} V -.19 L ${length-.08} 0 L ${length-.44} .19 V .065 H .22 Z`);
  layer.append(arrow);$('board').append(layer);
}
function render(){
  showPage(false);
  if(location.hash!=='#'+mode)history.pushState(null,'','#'+mode);
  const b=boardNow(),orientation=mode==='openings'?lessonSide:mode==='practice'?game.fens[start].split(' ')[1]:side;
  playerLine('player',orientation);playerLine('opponent',orientation==='w'?'b':'w');
  const files=orientation==='w'?'abcdefgh':'hgfedcba',ranks=orientation==='w'?'87654321':'12345678';
  const last=mode==='openings'?lessonBoard.history({verbose:true}).at(-1):mode==='practice'?practice.history({verbose:true}).at(-1):game.moves[ply-1];
  const legal=selected?b.moves({square:selected,verbose:true}).map(m=>m.to):[];
  const squares=[];
  for(const rank of ranks)for(const file of files){
    const s=file+rank,p=b.get(s);const dark=(file.charCodeAt(0)-97+Number(rank))%2===1;
    const e=btn(p?glyph[p.type]:'',()=>clickSquare(s),'sq'+(dark?' dark':'')+(p?.color==='w'?' white':''));
    e.setAttribute('aria-label',s+(p?' '+(p.color==='w'?'White ':'Black ')+names[p.type]:' empty'));
    e.classList.toggle('last',!!last&&[last.from,last.to].includes(s));e.classList.toggle('chosen',selected===s);e.classList.toggle('target',legal.includes(s));
    if(file===files[0])e.append(el('i',rank));if(rank===ranks.at(-1))e.append(el('i',file,'filemark'));squares.push(e);
  }
  $('board').replaceChildren(...squares);
  let suggestion=mode==='practice'?practiceSuggestion:null;
  if(mode==='openings'&&lessonTurn()){
    suggestion=b.moves({verbose:true}).find(m=>m.san===lesson.steps[lessonIndex][0]);
  }
  if(suggestion)drawSuggestion(suggestion,files,ranks);
  updateVoice(mode==='openings'||mode==='practice',suggestion,b.fen(),mode==='practice'?practiceClue:'');
  $('prev').disabled=mode==='practice'||ply===0;$('next').disabled=mode==='practice'||ply===game.moves.length;
  $('position').textContent=mode==='practice'?'Practice from move '+notation(game.fens[start]):ply?notation(game.fens[ply-1])+' '+game.moves[ply-1].san:'Starting position';
  if(mode==='openings'){
    $('prev').disabled=lessonIndex<=(lessonSide==='b'?1:0);$('next').disabled=!lessonTurn();
    $('position').textContent=lesson.name+' · '+lessonIndex+' / '+lesson.steps.length;
  }
  $('next').textContent=mode==='openings'?'Show move':'Next';
  document.querySelector('#study h1').textContent=mode==='openings'?'Opening trainer':'Analysis board';
  panel();
}
function panel(){
  const p=$('panel');p.replaceChildren();$('reviewTab').classList.toggle('active',mode==='review');$('practiceTab').classList.toggle('active',mode==='practice');
  $('openingTab').classList.toggle('active',mode==='openings');
  if(mode==='openings'){lessonPanel(p);return}
  if(mode==='practice'){
    const topic=cards.find(c=>c.i===start);
    p.append(el('small','POSITION PRACTICE'),el('h2',topic?.title||'Play out the position'));
    p.append(el('p',endText(practice)|| (busy?'Stockfish is thinking…':'Select a piece, then its destination.')));
    const feedback=el('p',message);feedback.setAttribute('role','status');p.append(feedback);
    const actions=el('div',null,'actions'),hint=btn(hintLevel?'Show move':'Get a hint',showHint,'green');
    hint.disabled=busy||practice.isGameOver()||hintLevel>=2||practice.turn()!==game.fens[start].split(' ')[1];
    actions.append(hint,btn('Retry position',()=>startPractice(start)));p.append(actions);
    for(const [i,note] of moveNotes.entries()){
      const entry=el('details');entry.open=i===moveNotes.length-1;
      entry.append(el('summary',note.label),el('p',note.reason));
      if(note.alternative)entry.append(el('p',note.alternative));
      if(note.reply)entry.append(el('p',note.reply));
      p.append(entry);
    }
    if(practice.history().length)p.append(el('hr'),el('h3','Practice line'),el('p',practice.history().join('  ')));
    return;
  }
  const progress=el('p',reviewStatus,'meta');progress.id='progress';
  p.append(el('small','GAME REVIEW'),el('h2','Positions to practice'),progress);
  if(reviewFailed)p.append(btn('Retry analysis',analyze));
  for(const c of cards){
    const b=btn('',()=>startPractice(c.i),'card');b.append(el('strong','Move '+notation(game.fens[c.i])+'  '+(c.title||'Try another continuation')),el('span',c.title?'Practice position':'Played '+game.moves[c.i].san+' · compare your choice'));p.append(b);
  }
  if(!cards.length&&reviews.has(game.key+side))p.append(el('p','No large evaluation drops found. Choose any move below to practice.'));
  const practiceBtn=btn('Practice this position',()=>startPractice(ply),'green');practiceBtn.disabled=ply===game.moves.length||boardNow().isGameOver();p.append(practiceBtn,el('hr'),el('h3','Game moves'));
  const moves=el('div',null,'moves');for(const [i,m] of game.moves.entries()){moves.append(btn(notation(game.fens[i])+' '+m.san,()=>go(i+1),ply===i+1?'active':''))}p.append(moves,el('hr'));
  const color=el('select');color.setAttribute('aria-label','Review side');
  for(const [value,label] of [['w','Review White'],['b','Review Black']]){const opt=el('option',label);opt.value=value;color.append(opt)}color.value=side;
  color.onchange=()=>{side=color.value;render();analyze()};p.append(color,el('p',game.h.Termination||game.h.Result,'meta'));
}
async function showHint(){
  if(busy)return;
  const coach=practice.history().length===0&&cards.find(c=>c.i===start)?.hint;
  if(!hintLevel&&coach){message=practiceClue=coach;hintLevel=1;render();return}
  const id=generation;busy=true;panel();
  try{
    const {best,pv}=await opponent.search(practice.fen(),11);if(id!==generation)return;
    const m=fromUci(new Chess(practice.fen()),best);
    if(hintLevel)practiceSuggestion=m;
    message=hintLevel?'Try '+m.san+'. '+explain(practice.fen(),best,pv):'Look for a move with the '+names[m.piece]+' on '+m.from+'.';practiceClue=hintLevel?'':message;hintLevel++;
  }catch(e){if(id===generation)message=e.message}finally{if(id===generation){busy=false;render()}}
}
function clickSquare(s){
  if(mode==='openings'){
    if(!lessonTurn())return;
    const move=selected&&lessonBoard.moves({square:selected,verbose:true}).find(m=>m.to===s);
    if(move?.san===lesson.steps[lessonIndex][0]){stepLesson();return}
    if(move){lessonFeedback=move.san+' is legal. This line continues with '+lesson.steps[lessonIndex][0]+'.';selected=null}
    else selected=s!==selected&&lessonBoard.get(s)?.color===lessonBoard.turn()?s:null;
    render();return;
  }
  if(mode!=='practice'||busy||practice.isGameOver())return;
  if(practice.turn()!==game.fens[start].split(' ')[1])return;
  const choices=selected?practice.moves({square:selected,verbose:true}).filter(m=>m.to===s):[];
  if(choices.length){
    if(choices.length===1){play(choices[0]);return}
    $('pieces').replaceChildren(...choices.map(m=>btn(names[m.promotion],()=>{$('promote').close();play(m)})));$('promote').showModal();return;
  }
  selected=s!==selected&&practice.get(s)?.color===practice.turn()?s:null;render();
}
async function play(move){
  const fen=practice.fen(),label=notation(fen)+' '+move.san;
  practice.move(move);selected=null;hintLevel=0;practiceSuggestion=null;practiceClue='';
  const note={label,reason:explain(fen,move.lan)};
  moveNotes.push(note);message='';
  if(practice.isGameOver()){note.label=label+' · '+endText(practice);render();return}
  busy=true;const id=generation;render();
  try{
    const baseline=await opponent.search(fen,11);
    if(id!==generation)return;
    const result=await opponent.search(practice.fen(),11);
    if(id!==generation)return;
    const loss=baseline.score===null||result.score===null?null:baseline.score+result.score;
    const best=baseline.best===move.lan;
    let verdict='Engine alternative';
    if(best)verdict='Engine’s first choice';
    else if(loss!==null)verdict=loss<50?'Comparable move':loss<150?'Room to improve':'Missed opportunity';
    note.label=label+' · '+verdict;
    if(!best){
      const alternative=fromUci(new Chess(fen),baseline.best);
      note.alternative='Consider '+alternative.san+'. '+explain(fen,baseline.best,baseline.pv);
    }
    const reply=fromUci(practice,result.best);
    if(!best&&reply.captured&&reply.to===move.to&&loss>=150){
      note.reason='After '+move.san+', the '+names[reply.piece]+' on '+reply.from+' can immediately capture your '+names[reply.captured]+' on '+reply.to+'.';
    }
    note.reply='Stockfish replied '+reply.san+'.';
    if(reply.captured)note.reply+=' It takes your '+names[reply.captured]+' on '+reply.to+'.';
    else note.reply+=' '+explain(reply.before,result.best);
  }catch(e){if(id===generation)message=e.message+' Retry the position to continue.'}finally{if(id===generation){busy=false;render()}}
}
$('prev').onclick=()=>mode==='openings'?stepLesson(true):go(ply-1);$('next').onclick=()=>mode==='openings'?stepLesson():go(ply+1);
$('openingTab').onclick=()=>{if(mode!=='openings')enterLesson()};
function followLocation(){
  const destination=location.hash.slice(1);
  if(destination===mode)return;
  switch(destination){
    case 'openings':enterLesson();break;
    case 'practice':startPractice(Math.min(ply,game.moves.length-1));break;
    case 'review':go(ply);break;
    default:resetPractice();mode='home';showPage(true);
  }
}
window.addEventListener('hashchange',followLocation);
$('reviewTab').onclick=()=>go(ply);$('practiceTab').onclick=()=>{if(mode!=='practice')startPractice(Math.min(ply,game.moves.length-1))};
async function library(){
  try{const rows=await list();rows.sort((a,b)=>b.date.localeCompare(a.date)||b.end-a.end);
    $('games').replaceChildren(...rows.map(r=>btn(r.white+' vs '+r.black+' · '+r.date,()=>{$('library').close();openGame(parse(r.pgn))})));
  }catch(e){$('importStatus').textContent='Local library unavailable: '+e.message}
}
function showLibrary(){library();$('library').showModal()}
$('homeLibrary').onclick=showLibrary;$('libraryBtn').onclick=showLibrary;$('importBtn').onclick=showLibrary;
document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close());
async function importPgn(raw){
  try{const g=parse(raw);await save([record(g)]);$('pgn').value='';$('importStatus').textContent='';$('library').close();openGame(g)}
  catch(e){$('importStatus').textContent='Could not import game. '+e.message}
}
$('pasteBtn').onclick=()=>importPgn($('pgn').value);
$('file').onchange=async()=>{if($('file').files[0])await importPgn(await $('file').files[0].text());$('file').value=''};
async function refresh(user,manual){
  if(syncing||!user)return;syncing=true;$('connect').querySelector('button').disabled=true;
  const status=t=>$('syncStatus').textContent=t;status('Connecting to Chess.com…');
  try{const result=await sync(user,status);connected=user;localStorage.setItem('player',user);status(result+' Auto-sync is on while this app is open.');await library();
    if(manual){const rows=(await list()).filter(r=>[r.white,r.black].some(n=>n.toLowerCase()===user.toLowerCase())).sort((a,b)=>b.end-a.end);
      if(rows.length)openGame(parse(rows[0].pgn))}
  }catch(e){status('Sync failed. '+e.message+' You can still import a PGN.')}
  finally{syncing=false;$('connect').querySelector('button').disabled=false}
}
$('connect').onsubmit=e=>{e.preventDefault();refresh($('username').value.trim(),true)};
$('username').value=connected||'MaishaSam';game=sampleGame;side='w';ply=84;cards=[...curated];followLocation();
seed().then(()=>{if(connected)refresh(connected,false)}).catch(e=>$('importStatus').textContent=e.message);
setInterval(()=>{if(!document.hidden&&connected)refresh(connected,false)},15*60*1000);


