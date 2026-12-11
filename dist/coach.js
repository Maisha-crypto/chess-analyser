import {Chess,names,fromUci} from './game.js';

// Describe effects we can verify on the two boards. The engine supplies the example line.
export function explain(fen,best,pv=[]){
  const before=new Chess(fen),after=new Chess(fen),m=fromUci(after,best);
  const enemy=after.turn(), label=names[m.piece], facts=[];
  if(after.isCheckmate())return 'This is checkmate. The king is in check and has no legal escape.';
  if(m.promotion)facts.push('The pawn promotes to a '+names[m.promotion]+'.');
  if(before.isCheck())facts.push('This gets the king out of check.');
  if(m.captured)facts.push('It removes the opposing '+names[m.captured]+' '+(m.isEnPassant()?'by en passant':'on '+m.to)+'.');
  if(after.isCheck())facts.push('It gives check, so the opponent must answer the threat to the king.');
  if(m.isKingsideCastle()||m.isQueensideCastle())facts.push('Castling moves the king away from the centre and brings a rook closer to the central files.');
  if(before.isAttacked(m.from,enemy)&&!after.isAttacked(m.to,enemy))facts.push('The '+label+' leaves an attacked square and lands beyond the opponent’s immediate reach.');
  const fresh=after.board().flat().filter(p=>p&&after.attackers(p.square,m.color).includes(m.to)&&!before.attackers(p.square,m.color).includes(m.from));
  const targets=fresh.filter(p=>p.color===enemy&&p.type!=='k').sort((a,b)=>'pnbrq'.indexOf(b.type)-'pnbrq'.indexOf(a.type));
  if(targets.length)facts.push('From '+m.to+', the '+(names[m.promotion]||label)+' puts pressure on the '+names[targets[0].type]+' on '+targets[0].square+'.');
  const centres=['e4','d4','e5','d5'].filter(s=>after.attackers(s,m.color).includes(m.to)&&!before.attackers(s,m.color).includes(m.from));
  if(centres.length)facts.push('From '+m.to+' it adds control over '+centres.join(' and ')+'.');
  const guarded=fresh.find(p=>p.color===m.color&&p.type!=='k');
  if(guarded)facts.push('It adds protection to the friendly '+names[guarded.type]+' on '+guarded.square+'.');
  if(!facts.length&&m.piece==='p')facts.push('The pawn advances to '+m.to+', bringing it closer to promotion and changing the squares it controls.');
  if(!facts.length){
    const reach=after.board().flatMap((row,i)=>row.map((_,j)=>'abcdefgh'[j]+(8-i))).filter(s=>after.attackers(s,m.color).includes(m.to)&&!before.attackers(s,m.color).includes(m.from));
    if(reach.length)facts.push('The '+label+' gains influence over '+reach.slice(0,3).join(', ')+', changing which squares the opponent can use safely.');
  }
  const line=[];
  if(pv[0]===best)for(const u of pv.slice(1,4)){try{line.push(fromUci(after,u).san)}catch{break}}
  if(line.length)facts.splice(2,Infinity);
  if(line.length)facts.push('One continuation after '+m.san+' is '+line.join(' ')+'.');
  return facts.slice(0,3).join(' ')||'The move repositions the piece. Check which captures and checks the opponent now has.';
}
