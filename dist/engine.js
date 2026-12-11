export class Engine {
  constructor(){this.worker=null;this.task=null}
  close(reason='Analysis interrupted'){
    this.worker?.terminate();this.worker=null;this.task?.fail(Error(reason));this.task=null;
  }
  search(fen,depth,rootMove){
    if(this.task)throw Error('Engine is busy');
    if(!this.worker){
      this.worker=new Worker(new URL('./vendor/stockfish-17.1-lite-single-03e3232.js',import.meta.url));
      this.worker.onerror=()=>this.close('Stockfish could not start. Reload to retry.');
    }
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>this.close('Engine timed out. Please retry.'),60000);
      this.task={fail:e=>{clearTimeout(timer);reject(e)}};
      let score=null,pv=[];
      this.worker.onmessage=({data})=>{
        const line=String(data);
        if(line==='readyok'){
          this.worker.postMessage('position fen '+fen);
          this.worker.postMessage('go depth '+depth+(rootMove?' searchmoves '+rootMove:''));
        }
        const info=line.match(/ score (cp|mate) (-?\d+) .*?pv (.+)/);
        if(info){const n=Number(info[2]);score=info[1]==='cp'?n:Math.sign(n)*(10000-Math.abs(n));pv=info[3].trim().split(/\s+/)}
        if(line.startsWith('bestmove ')){clearTimeout(timer);this.task=null;resolve({best:line.split(' ')[1],score,pv})}
      };
      this.worker.postMessage('isready');
    });
  }
}

