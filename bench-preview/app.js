import {createGame,dispatch,names,storage,notesFromClerk} from './state.mjs?v=2';
const $=s=>document.querySelector(s),key='night-laboratory-bench-study-v1';
let s=createGame(),view='bench',which=null,review=0,ready=false,sceneCapture=null;
let staged=false;
let muted=true,weather=!matchMedia('(prefers-reduced-motion: reduce)').matches;
try{const v=JSON.parse(localStorage.getItem(key));if(v?.version===1&&v.slots&&v.arrived&&Array.isArray(v.tape)&&Array.isArray(v.notes))s=v;}catch{}
const escape=v=>String(v??'').replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]));
const button=(a,t,k)=>'<button data-do="'+a+'">'+(k?'<kbd>'+k+'</kbd> ':'')+t+'</button>';
function persist(){try{localStorage.setItem(key,JSON.stringify(s));}catch{}}
let context,rainBuffer,rainNode,rainGain;
function connect(){
 const A=window.AudioContext??window.webkitAudioContext;if(!A)return;
 if(!context){
  context=new A();
  rainBuffer=context.createBuffer(1,context.sampleRate*3,context.sampleRate);let ar=rainBuffer.getChannelData(0),x=0;for(let i=0;i<ar.length;i++){x=.94*x+(Math.random()*2-1)*.06;ar[i]=x;}
  rainNode=context.createBufferSource();rainNode.buffer=rainBuffer;rainNode.loop=true;
  rainGain=context.createGain();rainGain.gain.value=0;rainNode.connect(rainGain).connect(context.destination);rainNode.start();
 }
 context.resume().catch(()=>{});
}
function rainLevel(amount=.5){if(rainGain)rainGain.gain.setTargetAtTime(!muted&&weather?amount*.16:0,context.currentTime,.24);}
function sound(id){
 if(muted||!id)return;connect();if(!context)return;
 let when=context.currentTime+.022;
 const n=(freq,dur,gain,at=0,type='sine')=>{const osc=context.createOscillator(),vol=context.createGain();osc.type=type;osc.frequency.value=freq;osc.frequency.exponentialRampToValueAtTime(Math.max(freq*.58,40),when+at+dur);vol.gain.value=.0001;vol.gain.setValueAtTime(.0001,when+at);vol.gain.exponentialRampToValueAtTime(gain,when+at+.015);vol.gain.exponentialRampToValueAtTime(.0001,when+at+dur);osc.connect(vol).connect(context.destination);osc.start(when+at);osc.stop(when+at+dur+.02);};
 if(id==='knocks')for(let i=0;i<3;i++)n(77,.16,.17,i*.26,'triangle');
 else if(id==='clink'){n(980,.24,.07);n(1571,.17,.027);}
 else if(id==='switch')n(111,.075,.07,0,'triangle');
 else if(id==='close'||id==='distant'){const x=context.createBufferSource(),g=context.createGain(),f=context.createBiquadFilter();x.buffer=rainBuffer;f.type='lowpass';f.frequency.value=id==='close'?178:88;const t=when+(id==='close'?.27:1.52);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(id==='close'?.24:.12,t+.25);g.gain.exponentialRampToValueAtTime(.001,t+2.4);x.connect(f).connect(g).connect(context.destination);x.start(t);x.stop(t+2.45);}
}
function choose(v){view=v;document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===v)));render();}
function send(a,v){const prev=s;s=dispatch(s,a,v);if(s===prev)return;
 if(sceneCapture&&s.tape!==prev.tape&&s.tape.length&&s.recording){
   try{
     const image=sceneCapture();if(image?.startsWith('data:image/jpeg;base64,'))s.tape[s.tape.length-1].image=image;
     for(let i=0;i<s.tape.length-34;i++)delete s.tape[i].image;
   }catch{}
 }
 persist();sound(s.sound);render();if(s.done&&!prev.done)show('ending');}
function objective(){
 const current=s.shift===1?'bell':'spoon';
 if(s.done)return 'Both shifts complete';
 if(!s.arrived[current])return '1. Open the crate';
 if(!s.slots[current]){
   if(view==='rack')return '3. Choose a storage spot';
   return '2. Test the artefact and review your notes';
 }
 return '4. End shift when you’re ready';
}
function render(){
 const drafts=s.pending??[];
 $('#objective').textContent=objective();
 $('#pending-count').textContent=drafts.length?drafts.length+' to review':'';
 $('#pending-count').hidden=!drafts.length;
 $('#shift').textContent='Shift 0'+s.shift;$('#event').textContent=s.event;
 $('#context').textContent=s.done?'Shift report':s.shift===1?'Shift log':'Handover log';
 $('#sound').textContent=muted?'Sound off':'Sound on';$('#sound').setAttribute('aria-pressed',String(!muted));
 $('#weather').setAttribute('aria-pressed',String(weather));$('#tape-flag').hidden=!s.recording;$('#rec-label').textContent=s.recording?'● REC':'';
 $('#end').disabled=s.done;
 const id=s.shift===1?'bell':'spoon',sel=s.active,placed=s.slots[sel];
 $('#location').textContent=s.done?'Handover filed':s.arrived[sel]?names[sel]+'  ·  '+(storage[placed]??'On the bench'):'Awaiting intake';
 const items=Object.keys(names).filter(k=>s.arrived[k]).map(k=>'<button data-do="select:'+k+'" aria-pressed="'+(sel===k)+'">'+names[k]+'</button>').join('');
 let actions='';
 if(s.done)actions=button('ending','Read handover')+button('reset','Start again');
 else {
  if(!s.arrived[id])actions+=button('receive','Open crate','E');
  if(items&&s.shift===2)actions+=items;
  if(s.arrived[sel]){
   if(view==='rack')actions+=Object.entries(storage).map(([k,v])=>button('store:'+k,v)).join('')+(placed?button('retrieve','Bring to bench'):'');
   else actions+=button('inspect','Inspect','E')+button('ring',sel==='bell'?'Press bell':'Tap spoon')+button('cool','Cool on ice')+button('warm','Room air')+button('storage','Choose storage');
  }
 }
 if($('#actions').dataset.html!==actions){$('#actions').innerHTML=actions;$('#actions').dataset.html=actions;}
 if(which==='hi8')panel();
}
const dialog=$('#panel');
dialog.addEventListener('close',()=>{if(!dialog.open)which=null;});
function show(type){which=type;if(type==='hi8')collectFrame();panel();if(!dialog.open)dialog.showModal();}
function collectFrame(){s=dispatch(s,'reviewTape',review);persist();render();}
function panel(){
 const body=$('#panel-body'), h=$('#panel-title'), k=$('#panel-kicker');
 if(which==='hi8'){
  h.textContent='Hi8 camcorder';k.textContent='Equipment • tape deck';
  review=Math.max(0,Math.min(review,s.tape.length-1));const f=s.tape[review];const ch=f?String(review+1).padStart(2,'0'):'00'; const frame=f?.image?.match(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/)?'<img class="tape-frame" alt="Still from the recorded bench view" src="'+f.image+'">':'';
  body.innerHTML='<div class="buttonbar buttons-first">'+button('record',s.recording?'Stop recording':'Start recording')+'</div><div class="tape-screen"><small>'+ (s.recording?'● REC':'PLAYBACK')+' &nbsp; FRAME '+ch+' / '+String(s.tape.length).padStart(2,'0')+'</small>'+frame+'<output>'+escape(f?.text??'No tape recorded. Start recording, then work at the bench.')+'</output></div>'+
   '<div class="buttonbar"><button data-do="rewind" '+(!f?'disabled':'')+'>Rewind</button><button data-do="prev" '+(review===0?'disabled':'')+'>Previous frame</button><button data-do="next" '+(review>=s.tape.length-1?'disabled':'')+'>Next frame</button><button data-do="hear" '+(!f?.sound?'disabled':'')+'>Play sound</button>'+button('notebook','Review notes')+'</div>'+
   '<p id="tape-feedback" class="panel-copy" aria-live="polite"></p><p class="panel-copy">Reviewing a recorded frame adds a draft observation. Keep it from the notebook if you want it to survive the shift.</p>';
 }else if(which==='notebook'){
  h.textContent='Handover notebook';k.textContent='Draft observations and kept notes';
  const old=notesFromClerk.slice(0,s.shift).map(x=>'<article class="scratch"><h3>'+escape(x.title)+'</h3><p>'+escape(x.text)+'</p></article>').join('');
  const picks=s.notes.length?'<ol class="notes-list">'+s.notes.map(x=>'<li><small>Shift 0'+x.shift+(x.source?' · '+escape(x.source):'')+'</small> '+escape(x.text)+'</li>').join('')+'</ol>':'<p class="panel-copy">No kept notes yet.</p>';
  const drafts=(s.pending??[]).map((x,i)=>'<article class="draft"><small>'+escape(x.source)+'</small><p>'+escape(x.text)+'</p><button data-do="keep:'+i+'" aria-label="Keep observation '+(i+1)+'">Keep</button></article>').join('');
  body.innerHTML='<p class="panel-copy">The notebook drafts what you observe during tests. Tap Keep on anything you want to carry forward. Unconfirmed observations go away when you end the shift.</p><h3>To review</h3>'+(drafts||'<p class="panel-copy">No drafts to review. Try a test at the bench.</p>')+'<h3>Kept notes</h3>'+picks+'<h3>Notes the last clerk left</h3>'+old;
 }else if(which==='help'){
  h.textContent='Your job tonight';k.textContent='Receivals • quick guide';
  body.innerHTML='<ol class="guide"><li><strong>Open the crate.</strong> Read what the field report claims.</li><li><strong>Test the object.</strong> Inspect it, then try the bench controls. Compare what changes. The notebook drafts what you observe without explaining it.</li><li><strong>Choose storage.</strong> Use Ambient for ordinary conditions, Cold to keep something chilled, or Isolation if you’re not sure. Review and keep any notes you want to take with you.</li><li><strong>End the shift when ready.</strong> On the next shift you can reopen a case. Select the old object and move it, or bring it back to the bench.</li></ol><p class="panel-copy">The Hi8 is optional. Start recording before a test, then rewind to review it. The warehouse weather is atmosphere, not a clue.</p>';
 }else if(which==='end'||which==='ending'){
  h.textContent=which==='ending'?'End of the first playable':'Hand over the desk';k.textContent='Office of Residual Conditions';
  body.innerHTML='<p class="panel-copy">'+escape(which==='ending'?s.event:s.shift===1?'Nothing closes the shift except you. File the new arrival first. If you’re unsure, isolation is always available.':'Before you sign off, both arrivals need a storage spot. You can still move either one.')+'</p>'+(which==='end'&&s.pending?.length?'<p class="panel-copy"><strong>'+s.pending.length+' unconfirmed '+(s.pending.length===1?'observation will':'observations will')+' be left behind.</strong></p>':'')+'<div class="buttonbar">'+(which==='ending'?button('reset','Start again'):((s.pending?.length?button('notebook','Review notes first'):'')+button('doEnd',s.shift===1?'Start shift two':'File handover')))+'</div>';
 }else if(which==='intercom'){
  h.textContent='The intercom';k.textContent='Dennis • dispatch';
  body.innerHTML='<article class="scratch"><p>'+escape(s.shift===1?'“Receiving? Evening. That bell came out of an old switchboard. The report says cold storage, but the report also says it’s a lamp.”':'“You got the spoon, then? Don’t lend it upstairs. And if there’s a second mug on the bench, just leave it.”')+'</p></article>';
 }
}
function action(a){
 const [k,arg]=a.split(':');
 switch(k){
  case 'art': {staged=!staged;const a=$('#art-view');a.setAttribute('aria-pressed',String(staged));a.textContent=staged?'Return to shift':'Stage props';choose('bench');break;}
  case 'close':dialog.close();break;
  case 'sound':muted=!muted;if(!muted)connect();rainLevel();render();break;
  case 'weather':weather=!weather;rainLevel();render();break;
  case 'storage':choose('rack');break;
  case 'receive':send('receive');choose('bench');break;
  case 'store':send('place',arg);break;
  case 'select':send('select',arg);break;
  case 'inspect':case 'ring':case 'cool':case 'warm':case 'retrieve':send(k);break;
  case 'notebook':case 'help':case 'hi8':case 'intercom':show(k);break;
  case 'record':send('record');if(s.recording){dialog.close();}else{review=s.tape.length-1;collectFrame();}break;
  case 'rewind':review=0;collectFrame();break;
  case 'prev':review=Math.max(0,review-1);collectFrame();break;
  case 'next':review=Math.min(s.tape.length-1,review+1);collectFrame();break;
  case 'hear':{const f=s.tape[review];if(f?.sound){if(muted){muted=false;connect();rainLevel();}sound(f.sound);$('#tape-feedback').textContent='Playing recorded sound.';}break;}
  case 'keep':send('keep',arg);panel();($('#panel-body [data-do^="keep:"]')??$('.close')).focus();break;
  case 'end':case 'ending':show(k);break;
  case 'doEnd':{const before=s.shift;dialog.close();send('end');if(s.shift!==before){choose('bench');}break;}
  case 'reset':if(confirm('Start a fresh shift? This replaces the saved prototype run.')){dialog.close();s=createGame();review=0;persist();choose('bench');}break;
 }
}
document.addEventListener('click',e=>{const a=e.target.closest('button');if(!a)return;if(a.dataset.view)choose(a.dataset.view);if(a.dataset.do)action(a.dataset.do);});
document.addEventListener('keydown',e=>{if(e.repeat||dialog.open||e.ctrlKey||e.metaKey||e.altKey||/TEXTAREA|INPUT|BUTTON/.test(e.target.tagName))return;
 const id=s.shift===1?'bell':'spoon';
 const keys={e:!s.arrived[id]?'receive':'inspect',r:'notebook',v:'hi8',n:'notebook',Enter:'end'};
 if(keys[e.key]){e.preventDefault();action(keys[e.key]);}
 if(e.key==='1')choose('hatch');if(e.key==='2')choose('bench');if(e.key==='3')choose('rack');
});
render();
import('./scene.js?v=bench1').then(({launchScene})=>{
 const game=launchScene($('#viewport'),{onHit:id=>{
   if(staged)return;
   if(Object.hasOwn(storage,id)){choose('rack');if(s.arrived[s.active])send('place',id);}
   else if(id==='bell'||id==='spoon'){send('select',id);send('inspect');}
   else if(id==='ice')send('cool');
   else if(id==='receive'&&s.arrived[s.shift===1?'bell':'spoon'])choose('hatch');
   else action(id);
 },onDrop:(id,slot)=>{if(!staged){send('select',id);send('place',slot);}},getView:()=>view,getGame:()=>staged?{...s,arrived:{bell:true,spoon:true},slots:{}}:s,weather:()=>weather,onWeather:w=>{rainLevel(w.rain);if(w.thunder)sound(w.close?'close':'distant');}});
 sceneCapture=game.snapshot;ready=!!game.canvas;$('#art-view').hidden=!ready;document.documentElement.dataset.webgl=ready?'ready':'fallback';
}).catch(err=>{$('#webgl-notice').hidden=false;document.documentElement.dataset.webgl='fallback';console.error('The laboratory 3D renderer did not start:',err);});
