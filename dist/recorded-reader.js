let context,assets,source,revision=0;
export function unlockReader(){
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return;
  context??=new Audio();
  if(context.state==='suspended')context.resume().catch(()=>{});
}
export function stopRecording(){
  revision++;
  if(source){source.stop();source=null}
}
async function fetchAsset(name){
  const response=await fetch(new URL(name,import.meta.url));
  if(!response.ok)throw Error('Voice recording unavailable');
  return response;
}
export async function playRecording(words){
  const id=revision;
  if(context?.state!=='running')throw Error('Audio needs a click');
  assets??=Promise.all([
    fetchAsset('reader-audio.json').then(r=>r.json()),
    fetchAsset('reader-audio.pcm').then(r=>r.arrayBuffer()).then(b=>new Int16Array(b))
  ]).catch(e=>{assets=null;throw e});
  const [index,samples]=await assets;
  if(id!==revision)return;
  const clips=words.map(word=>index[word]);
  if(clips.some(c=>!c))throw Error('Unknown recording');
  const gap=800;
  const buffer=context.createBuffer(1,clips.reduce((n,c)=>n+c[1]+gap,0),16000);
  const out=buffer.getChannelData(0);let offset=0;
  for(const [start,size] of clips){
    for(let i=0;i<size;i++)out[offset+i]=samples[start+i]/32768;
    offset+=size+gap;
  }
  const node=context.createBufferSource();
  node.buffer=buffer;node.connect(context.destination);
  node.onended=()=>{if(source===node)source=null;node.disconnect()};
  source=node;node.start();
}
