import {Chess} from './vendor/chess.js';
export {Chess};
export const sample = `[Event "Live Chess"]
[Site "Chess.com"]
[Date "2026.12.03"]
[White "MaishaSam"]
[Black "Martintedys"]
[WhiteElo "456"]
[BlackElo "485"]
[Result "0-1"]
[TimeControl "600"]
[Termination "Martintedys won on time"]
[Link "https://www.chess.com/game/live/188624054006"]

1. e4 (1. Nf3 d5 2. d4 Nf6 3. c4 dxc4 4. e3 c5 5. Bxc4 e6 6. O-O a6 7. Nc3 b5 8. Be2 Bb7 9. dxc5 Qxd1 10. Rxd1 {+0.29}) c6 2. d3 e5 3. Nf3 f6 4. Be2 d5 5. O-O Bc5 6. b3 Ne7 7. c4 f5 8. Nxe5 dxe4 9. Bh5+ g6 10. Be2 Qd4 11. Bb2 Qxb2 12. Nd2 Qxe5 13. d4 Bxd4 14. Rc1 f4 15. b4 c5 16. a3 cxb4 17. axb4 a5 18. b5 Nd7 19. b6 Nxb6 20. Nxe4 Qxe4 21. Bf3 Qe5 22. Qe1 Qf5 23. Rd1 Bc5 24. Qd2 Bd7 25. Bxb7 Rd8 26. Bc6 Nxc4 27. Bxd7+ Kf7 28. Bxf5 Nxf5 29. Qc3 Nfd6 30. Rxd6 Nxd6 31. Qxc5 Rhe8 32. h3 Re6 33. Qc7+ Ke8 34. Qxh7 Nf7 35. Qh4 Red6 36. Qxf4 Rd1 37. Rxd1 Rxd1+ 38. Kh2 Rd6 39. Qe3+ Kd7 40. Qa7+ Ke6 41. Qxa5 Ng5 42. Qxg5 Kd7 43. Qxg6 Rxg6 0-1`;
export function parse(raw){
  const pgn=raw.trim().replace(/\\[ \t]*(?=\r?\n|$)/g,'').replace(/\\([.:])/g,'$1');
  const board=new Chess(); board.loadPgn(pgn);
  const h=board.getHeaders(), moves=board.history({verbose:true});
  if(!moves.length || !['1-0','0-1','1/2-1/2'].includes(h.Result)) throw Error('Use a completed game with moves and a final result.');
  const id=h.Link?.match(/(?:live|daily)\/(\d+)/);
  return {key:id?id[0]:[h.White,h.Black,h.Date,moves[0].before,moves.map(m=>m.lan).join(' ')].join('|'),pgn,h,moves,fens:[moves[0].before,...moves.map(m=>m.after)]};
}
export function notation(fen){const parts=fen.split(' ');return parts[5]+(parts[1]==='w'?'.':'…')}
export const names={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'};
export function fromUci(board,uci){return board.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]})}

