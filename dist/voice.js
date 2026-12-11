import {unlockReader,stopRecording,playRecording} from './recorded-reader.js';
import {names} from './game.js';

const files=['ay','bee','see','dee','ee','eff','gee','aitch'];
function square(s){return files[s.charCodeAt(0)-97]+' '+s[1]}

function moveWords(m){
  const words=[];
  if(m.isKingsideCastle())words.push('Castle kingside');
  else if(m.isQueensideCastle())words.push('Castle queenside');
  else{
    words.push('Move the '+names[m.piece]+' from',square(m.from),'to',square(m.to));
    if(m.captured)words.push('capturing the '+names[m.captured]);
    if(m.isEnPassant())words.push('en passant');
    if(m.promotion)words.push('promoting to a '+names[m.promotion]);
  }
  if(m.san.endsWith('#'))words.push('Checkmate');
  else if(m.san.endsWith('+'))words.push('Check');
  return words;
}
export function spokenMove(m){return moveWords(m).join(' ')+'.'}
function hintWords(text){
  const pattern=/^(Look for a move with the [a-z]+ on) ([a-h][1-8])[.]$/;
  const match=text.match(pattern);
  return match?[match[1],square(match[2])]:[text];
}
const controls=document.getElementById('voiceControls');
const toggle=document.getElementById('voiceToggle');
const repeat=document.getElementById('repeatMove');
const status=document.getElementById('voiceStatus');
const synth=window.speechSynthesis;
const supported=Boolean(synth && window.SpeechSynthesisUtterance);
const picker=document.getElementById('readerVoice');
let savedVoice='';
try{savedVoice=localStorage.getItem('readerVoice')||''}catch{}
let voices=[],preferred=null;
function loadVoices(){
  voices=supported?synth.getVoices().filter(v=>/^en\b/i.test(v.lang.replaceAll('_','-'))):[];
  // Published English male voices for South Africa, Nigeria, Kenya and Tanzania.
  preferred=null;
  for(const [region,name] of [['ZA','Luke'],['NG','Abeo'],['KE','Chilemba'],['TZ','Elimu']]){
    preferred=voices.find(v=>v.lang.replace('_','-').toUpperCase()==='EN-'+region &&
      (new RegExp('\\b'+name+'(?:Neural)?\\b','i').test(v.name)||/\bmale\b/i.test(v.name)));
    if(preferred)break;
  }
  let automatic;
  if(preferred)automatic='Automatic · '+preferred.name;
  else{
    preferred=voices.find(v=>/\b(?:David|Mark|George|male)\b/i.test(v.name));
    automatic=(preferred?preferred.name:'Browser default')+' · African male voice unavailable';
  }
  picker.replaceChildren(new Option(automatic,''),...voices.map(v=>new Option(v.name+' · '+v.lang,v.voiceURI)));
  picker.value=voices.some(v=>v.voiceURI===savedVoice)?savedVoice:'';
  picker.disabled=!voices.length;
}
loadVoices();
if(supported)synth.addEventListener('voiceschanged',loadVoices);
picker.onchange=()=>{
  if(toggle.checked)unlockReader();
  savedVoice=picker.value;
  try{localStorage.setItem('readerVoice',savedVoice)}catch{}
  if(toggle.checked)speak();
};
let key='',current=null,utterance=null,startTimer,request=0;
const hasReader=supported||Boolean(window.AudioContext||window.webkitAudioContext);
toggle.disabled=!hasReader;
if(!hasReader)status.textContent='Voice playback is unavailable in this browser.';

function stop(){
  request++;clearTimeout(startTimer);stopRecording();
  if(utterance){utterance=null;synth.cancel()}
}
function speak(){
  if(!current||!hasReader)return;
  stop();
  status.textContent='';
  const id=request;
  const backup=async()=>{
    if(id!==request)return;
    clearTimeout(startTimer);
    if(utterance){utterance=null;synth.cancel()}
    try{await playRecording(current);if(id===request)status.textContent='Using the offline reader.'}
    catch{if(id===request)status.textContent='Select Read again to start audio playback.'}
  };
  if(!supported){backup();return}
  const speech=new SpeechSynthesisUtterance(current.join(' '));
  const voice=voices.find(v=>v.voiceURI===picker.value)||preferred;
  if(voice)speech.voice=voice;
  speech.lang=voice?.lang||'en';speech.rate=.92;utterance=speech;
  speech.onstart=()=>{if(utterance===speech)clearTimeout(startTimer)};
  speech.onend=()=>{if(utterance===speech){clearTimeout(startTimer);utterance=null}};
  speech.onerror=()=>{if(utterance===speech)backup()};
  startTimer=setTimeout(backup,3000);
  try{synth.speak(speech)}catch{backup()}
}
toggle.onchange=()=>{if(toggle.checked){unlockReader();speak()}else stop()};
repeat.onclick=()=>{unlockReader();speak()};
window.addEventListener('pagehide',stop);

export function updateVoice(active,move=null,fen='',clue=''){
  controls.hidden=!active;
  current=move?moveWords(move):clue?hintWords(clue):null;
  repeat.disabled=!hasReader||!current;
  const next=current?fen+' '+current.join(' '):'';
  if(key===next)return;
  key=next;stop();
  if(hasReader)status.textContent='';
  if(current&&toggle.checked)speak();
}
