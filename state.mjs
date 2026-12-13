export const storage={ambient:'Ambient rack',cold:'Cold cabinet',isolation:'Lined isolation'};
export const names={bell:'Service bell',spoon:'Teaspoon'};
export const notesFromClerk=[
 {title:'Aisle handover · 17 October',text:'The cold cabinet keeps the sandwiches fresh and the bell loud. Have moved my sandwich. Still deciding about the bell.'},
 {title:'Unfiled scrap · no date',text:'Three knocks again. It goes quiet when the little spoon is nearby. Must remember: quiet and safe are not the same. If you find this in my drawer, leave it there. I am coming back.'}
];
export const createGame=()=>({version:1,shift:1,arrived:{bell:false,spoon:false},slots:{bell:null,spoon:null},active:'bell',temperature:'room',charged:false,echo:false,firstEcho:false,handoff:'',recording:false,tape:[],notes:[],pending:[],event:'The intercom clicks. A crate waits in the hatch.',sound:'',done:false});
export function reading(s){
 if(!s.arrived[s.active])return 'The inspection tray is empty. There is a crate at receivals.';
 if(s.active==='spoon'&&s.temperature==='cold')return 'The teaspoon still feels warm against your glove.';
 if(s.active==='spoon')return 'A dull teaspoon, warm to the touch. Someone filed the initials off the handle.';
 if(s.temperature==='cold')return 'The bell shivers faintly in the cold. There is a hollow space beneath it.';
 return 'The brass is worn smooth where people expected to be served.';
}
const isEcho=s=>s.shift===2&&s.charged&&s.slots.bell==='cold'&&s.slots.spoon!=='cold';
function shot(s){return {shift:s.shift,text:s.event,sound:s.sound,active:s.active,echo:s.echo,temperature:s.temperature};}
function draft(s,text,source){
 const entry={shift:s.shift,text,source};
 const same=x=>x.shift===entry.shift&&x.text===entry.text&&x.source===entry.source;
 if(s.notes.some(same)||(s.pending??[]).some(same))return s;
 return {...s,pending:[...(s.pending??[]),entry]};
}
export function dispatch(s,action,value){
 if(action==='reset')return createGame();
 if(s.done)return s;
 let n={...s,arrived:{...s.arrived},slots:{...s.slots},sound:''};
 const ready=s.arrived[s.active], current=s.shift===1?'bell':'spoon';
 switch(action){
  case 'receive':
   if(s.arrived[current])return s;
   n.active=current;n.arrived[current]=true;n.temperature='room';
   if(current==='bell')n.charged=true;
   n.event=current==='bell'?'Crate R-347. Field report: “Silent. Store cold.” Someone underlined silent twice.':'Crate R-348. One unremarkable teaspoon. The delivery ticket is signed in her handwriting.';
   break;
  case 'select':
   if(!s.arrived[value])return s;
   n.active=value;n.temperature='room';n.event=names[value]+' selected. Its filed location is still marked.';break;
  case 'inspect':
   n.event=reading(n);
   if(s.echo){n.event+=' From the cold cabinet: three soft knocks.';n.sound='knocks';}
   break;
  case 'ring':
   if(!ready)return s;
   if(s.active==='spoon'){n.event='The spoon makes a tiny clink against the enamel tray.';n.sound='clink';}
   else{n.event='You press the striker. For a beat, even the room goes quiet.';n.charged=true;}
   break;
  case 'cool':
   if(!ready)return s;n.temperature='cold';
   if(s.active==='bell'&&s.charged){n.event='Three soft knocks come from the bell. They sound as if someone is on the other side of a door.';n.sound='knocks';}
   else n.event=reading(n);
   break;
  case 'warm':
   if(!ready)return s;n.temperature='room';n.event=reading(n);break;
  case 'place':
   if(!ready||!Object.hasOwn(storage,value))return s;
   n.slots[s.active]=value;n.event=names[s.active]+' settles into '+storage[value].toLowerCase()+'.';
   break;
  case 'retrieve':
   if(!ready||!s.slots[s.active])return s;n.slots[s.active]=null;n.temperature='room';n.event=names[s.active]+' is back on the bench.';break;
  case 'record':
   if(s.recording)return {...s,recording:false};
   return {...s,recording:true,tape:[...s.tape,shot(s)].slice(-120)};
  case 'keep': {
   const i=Number(value),pending=s.pending??[],entry=pending[i];
   if(!Number.isInteger(i)||!entry)return s;
   return {...s,notes:[...s.notes,entry],pending:pending.filter((_,j)=>j!==i)};
  }
  case 'reviewTape': {
   const f=s.tape[value];if(!f)return s;
   return draft(s,f.text,'Tape '+String(Number(value)+1).padStart(2,'0'));
  }
  case 'end':
   if(!s.arrived[current]||!s.slots[current]||!s.slots.bell)return {...s,event:'File the current artefact before closing. Use isolation if you need to leave a case unresolved.'};
   n.pending=[];
   if(s.shift===1){
    n.shift=2;n.temperature='room';n.firstEcho=isEcho({...n,shift:2});n.echo=n.firstEcho;
    n.handoff=n.echo?'The overnight log says the cabinet was opened at 02:17. No key was signed out. Behind the cold door: three soft knocks.':'A quiet night in your bay. A note about the previous clerk has appeared under your blotter.';
    n.event=n.handoff;n.sound=n.echo?'knocks':'';
   }else{
    n.done=true;n.event=s.echo?'You leave a note about the knocks. At receivals, the latch moves three times, slowly.':s.slots.bell==='cold'?'The cold cabinet is quiet again. On her old tape, you find your own work order, filed one day early.':'The bench is quiet. The last entry in her notebook reads: “If you’re new, check under the second mug.”';
   }
   break;
  default:return s;
 }
 n.echo=isEcho(n);
 if(s.shift===2&&action==='place'&&n.echo!==s.echo){
   n.event+=n.echo?' A minute later, three knocks return from the cabinet.':' As the room settles, the knocks don’t return.';
   if(n.echo)n.sound='knocks';
 }
 if(n.recording)n.tape=[...s.tape,shot(n)].slice(-120);
 return ready&&['inspect','ring','cool','warm'].includes(action) ? draft(n,n.event,'Bench') : n;
}
