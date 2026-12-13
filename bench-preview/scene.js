import * as T from '../three.module.min.js';
import {createFinish,warmRoomEnvironment,roundBlock} from './room-art.js?v=bench1';
import {look,pageSpread} from './bench-look.mjs';
import trayMesh from './tray-mesh.mjs';
export function launchScene(host,{onHit,onDrop,getView,getGame,weather,onWeather}) {
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(48,1,.05,42);
 const r=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
 const desktop=matchMedia('(pointer: fine)').matches;
 r.setPixelRatio(Math.min(devicePixelRatio,desktop?1.6:1.45));r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=look.exposure;
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true;
 r.domElement.setAttribute('aria-label','3D receivals desk');host.prepend(r.domElement);
 sc.background=new T.Color(0x121920);sc.fog=new T.FogExp2(0x16222d,.040);
 sc.add(new T.HemisphereLight(0x9dabb5,0x4b3226,1.02));
 try{sc.environment=warmRoomEnvironment(r);sc.environmentIntensity=.49;}catch(e){console.warn('Room reflection cache unavailable:',e);}
 const warm=new T.SpotLight(look.keyColour,look.keyPower,8,.78,.57,2);warm.position.set(-1.58,2.62,.10);
 warm.target.position.set(-.54,1.57,.26);sc.add(warm,warm.target);
 warm.castShadow=true;warm.shadow.mapSize.set(desktop?2048:1024,desktop?2048:1024);
 warm.shadow.camera.near=.24;warm.shadow.camera.far=5;warm.shadow.bias=-.00026;warm.shadow.normalBias=.016;
 const fill=new T.DirectionalLight(0xf3c999,.29);fill.position.set(-3,4,3);sc.add(fill);
 const spill=new T.PointLight(0xce8148,3.6,5,1.8);spill.position.set(-1.40,2.43,.65);sc.add(spill);
 const rim=new T.PointLight(0x95b6d9,10,6,1.7);rim.position.set(.2,2.92,-1.47);sc.add(rim);
 const cool=new T.PointLight(0x7ebcff,30,23,1.55);cool.position.set(.75,3.35,-6.4);sc.add(cool);
 const back=new T.PointLight(0x94bac9,28,22,1.5);back.position.set(-.2,3.1,-12);sc.add(back);
 const rng=(seed)=>()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}; const rand=rng(564);
 function texture(draw,w=512,h=256){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(4,r.capabilities.getMaxAnisotropy());return t;}
 const oak=createFinish('oak',texture,21),iron=createFinish('metal',texture,38),
 hatchFinish=createFinish('brass',texture,39),ceramic=createFinish('enamel',texture,45),
 wetFloor=createFinish('concrete',texture,51),bakelite=createFinish('rubber',texture,71);
 const mat=(color,roughness=.65,metalness=.03,finish,bumpScale=.024)=>new T.MeshStandardMaterial({color,roughness,metalness,bumpScale,...(finish??{})});
 const deskBake=new T.TextureLoader().load(new URL('./desk-bake.webp',import.meta.url).href);deskBake.colorSpace=T.SRGBColorSpace;deskBake.channel=1;
 const m={
  desk:mat(0xc3a287,.78,.01,{...oak,lightMap: deskBake,lightMapIntensity:.85},.014),crate:mat(0xb98c60,1,0,oak,.035),
  frame:mat(0x938475,1,.44,iron,.014),wall:mat(0x92a6a1,1,.08,iron,.06),rack:mat(0x778783,1,.35,iron,.01),dark:mat(0x20272a,.77),
  chrome:mat(0xbeb9aa,.29,.88),brass:mat(0xe4bb7d,.92,.81,hatchFinish,.010),gold:mat(0xf6c77d,.66,.76,hatchFinish,.007),
  paper:mat(0xf4d8a8,.91),black:mat(0x7f8190,.81,.09,bakelite,.009),enamel:mat(0xfcead2,1,.05,ceramic,.015),
  floor:mat(0x9bacae,1,.13,wetFloor,.024),tag:mat(0xc3a87d,.8),glass:mat(0x21343e,.23,.16),
  gasket:mat(0x2e2b27,.92),
 };
 const slots={},hits=[], props={}; const V=(x,y,z)=>new T.Vector3(x,y,z); const add=(geo,ma,x,y,z,parent=sc)=>{const o=new T.Mesh(geo,ma);o.position.set(x,y,z);parent.add(o);return o;};
 const box=(x,y,z,w,h,d,ma,parent)=>add(new T.BoxGeometry(w,h,d),ma,x,y,z,parent);
 const bevel=(x,y,z,w,h,d,ma,parent,radius=.024)=>add(roundBlock(w,h,d,radius),ma,x,y,z,parent);
 const shaded=o=>{o.traverse(q=>{if(q.isMesh&&(Array.isArray(q.material)?q.material.some(m=>m.isMeshStandardMaterial):q.material.isMeshStandardMaterial)){q.castShadow=true;q.receiveShadow=true;}});return o;};
 const cyl=(x,y,z,rt,rb,h,ma,parent,n=24)=>add(new T.CylinderGeometry(rt,rb,h,n),ma,x,y,z,parent);
 const group=(x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);sc.add(g);return g;};
 const tagmat=(a,bg='#d4bd93',fg='#2f281e')=>new T.MeshBasicMaterial({map:texture((g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle='#1d160d2b';g.lineWidth=3;g.strokeRect(6,6,w-12,h-12);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font='700 58px monospace';g.fillText(a,w/2,h/2);},512,128)});
 function label(text,x,y,z,w=.8,h=.18,parent=sc,bg,fg){return add(new T.PlaneGeometry(w,h),tagmat(text,bg,fg),x,y,z,parent);}
 function hotspot(o,id){o.traverse(q=>{if(q.isMesh){q.userData.id=id;hits.push(q);}});return o;}
 // Deep aisle beyond the glass, with repeating steel shelves and battered cartons.
 const aisleFloor=m.floor.clone();aisleFloor.roughness=.59;
 const floor=box(0,.02,-5,23,.1,28,aisleFloor);floor.receiveShadow=true;
 for(let k=0;k<8;k++)box(0,.071,-2.2-k*1.8,7.1,.002,.017,m.frame);
 for(const x of [-1.4,1.4])box(x,.074,-9.7,.023,.002,14.75,m.tag);
 for(const x of [-1.7,1.7])box(x,3.58,-9.3,.09,.085,15.7,m.rack);
 box(0,3.85,-9,18,.14,22,m.dark);
 box(0,2,-17,12,4,.18,m.wall);
 const shelfBatches=new Map();
 function shelfBox(x,y,z,w,h,d,ma){
   if(!shelfBatches.has(ma))shelfBatches.set(ma,[]);
   shelfBatches.get(ma).push(new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z));
 }
 for(let side of [-1,1]){
   for(let k=0;k<7;k++){
     const x=side*(2.3+(k%2)*.18),z=-4.1-k*1.72;
     for(let dx of [-.46,.46])for(let dz of [-.72,.72])shelfBox(x+dx,1.77,z+dz,.075,3.5,.079,m.rack);
     for(let j=0;j<4;j++){
       const y=.38+j*.82;shelfBox(x,y,z,1.03,.075,1.54,m.rack);
       for(let i=0;i<3;i++)if(rand()>.22){
         const h=.20+rand()*.36,d=.32+rand()*.12;
         shelfBox(x+(rand()-.5)*.25,y+h*.5+.04,z+(i-1)*.48,.65+rand()*.18,h,d,[m.crate,m.frame,m.enamel][Math.floor(rand()*3)]);
       }
     }
   }
 }
 for(const [material,places] of shelfBatches){
   const mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),material,places.length);
   places.forEach((p,i)=>mesh.setMatrixAt(i,p));
   mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();sc.add(mesh);
 }
 // The receiving booth closes on both sides, including from the rack camera.
 for(const x of [-4.64,4.64]){
   box(x,2.27,.72,.20,4.58,5.73,m.wall);
   box(x-Math.sign(x)*.11,1.49,.72,.035,.14,5.7,m.frame);
   box(x-Math.sign(x)*.11,.22,.72,.035,.17,5.7,m.dark);
   for(const z of [-1.28,.39,2.26])box(x-Math.sign(x)*.118,2.7,z,.028,2.85,.065,m.frame);
 }
 box(0,5.40,.72,9.45,.16,5.73,m.dark);
 const notice=label('KEEP BAY CLEAR',4.499,2.56,-.15,.94,.18,sc,'#b3a393','#1a2221');notice.rotation.y=-Math.PI/2;
 const duct=cyl(4.42,3.98,.62,.096,.096,5.2,m.rack,sc,16);duct.rotation.x=Math.PI/2;
 for(const z of [-1.55,-.1,1.32,2.8]){const collar=cyl(4.42,3.98,z,.121,.121,.052,m.frame,sc,16);collar.rotation.x=Math.PI/2;}
 const sideSpill=new T.PointLight(0xffe0b1,4.1,5,1.7);sideSpill.position.set(3.56,3.02,.38);sc.add(sideSpill);
 const bulb=new T.MeshBasicMaterial({color:0xcbdada});
 for(let i=0;i<3;i++){
  const z=-5.5-4.7*i;box(.05,3.755,z,.62,.055,.21,m.frame);box(.05,3.72,z,.52,.038,.16,bulb);
  for(const x of [-.25,.35])box(x,3.81,z,.025,.14,.025,m.rack);
 }
 // Half wall, wired glazing, transom and hatch.
 box(0,1.0,-1.92,11,2,.25,m.wall);
 box(0,4.54,-1.93,11,.23,.29,m.frame);
 for(let x of [-5,-2.35,-.41,1.49,3.33,5.4])box(x,3.2,-1.9,.105,2.83,.18,m.frame);
 box(0,3.54,-1.87,11,.073,.15,m.frame);
 box(0,2.07,-1.79,11,.08,.28,m.frame);
 for(let x of [-2.35,-.41,1.49,3.33]){box(x+.059,3.22,-1.817,.02,2.75,.02,m.gasket);box(x-.059,3.22,-1.817,.018,2.75,.02,m.gasket);}
 const wired=texture((g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#53738b1e';g.fillRect(0,0,w,h);g.lineWidth=1.45;
 for(let x=-h;x<w+h;x+=35){for(let s of [-1,1]){g.strokeStyle='#6d8a983d';g.beginPath();g.moveTo(x,0);g.lineTo(x+s*h,h);g.stroke();}}
 for(let i=0;i<1630;i++){
  const x=rand()*w,y=rand()*h,rr=.38+rand()*1.7,ry=1.1+rand()*3.7;
  g.fillStyle='#15222a5d';g.beginPath();g.ellipse(x,y,rr+1,ry,0,0,Math.PI*2);g.fill();
  g.fillStyle=rand()<.35?'#d2edfab0':'#8ea6bd5d';g.beginPath();g.ellipse(x-.36,y-.31,rr*.55,ry*.66,0,0,Math.PI*2);g.fill();
 }
 for(let i=0;i<39;i++){const x=rand()*w,y=rand()*h,len=12+rand()*96;const b=g.createLinearGradient(x,y,x+1,y+len);b.addColorStop(0,'#b0c2d900');b.addColorStop(.81,'#aac6da30');b.addColorStop(1,'#cfecffa0');g.strokeStyle=b;g.lineWidth=.6+rand();g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+1,y+len*.28,x-1,y+len*.68,x+1,y+len);g.stroke();}
 const glare=g.createLinearGradient(0,0,w,0);glare.addColorStop(0,'#f8ae5326');glare.addColorStop(.27,'#e1a56b0d');glare.addColorStop(.39,'#9e9a7200');glare.addColorStop(1,'#7298c618');g.fillStyle=glare;g.fillRect(0,0,w,h);
 },1536,768);
 const glass=new T.MeshBasicMaterial({map:wired,transparent:true,opacity:.78,depthWrite:false});
 add(new T.PlaneGeometry(10.72,2.59),glass,0,3.19,-1.93);
 const hatch=group(-1.38,2.04,-1.43);
 bevel(0,0,-.105,1.79,1.02,.18,m.frame,hatch,.028);box(0,-.067,.002,1.51,.76,.024,m.dark,hatch);
 for(const x of [-.803,.803]){bevel(x,-.021,.096,.13,.88,.255,m.frame,hatch,.025);box(x*.93,-.11,.229,.016,.62,.011,m.gasket,hatch);}
 bevel(0,.345,.108,1.59,.18,.22,m.frame,hatch,.022);
 box(0,-.41,.28,1.59,.12,.53,m.rack,hatch);label('RECEIVALS',0,.371,.225,.76,.125,hatch,'#a98e6e','#231d16');
 for(let j=0;j<5;j++)box(0,.26-.023*j,.236,1.49,.014,.016,m.rack,hatch);
 for(let j=0;j<3;j++){const t=bevel(.964,.151-.161*j,.264,.238,.257,.018,m.tag,hatch,.008);t.rotation.z=(j-1)*.035;label('A–'+(118+j),.965,.137-.161*j,.275,.186,.106,hatch,'#ae8d62','#2c2017');}
 for(const x of [-.76,.76])for(const y of [-.34,.33]){const bolt=cyl(x,y,.125,.028,.028,.026,m.chrome,hatch,10);bolt.rotation.x=Math.PI/2;}
 const crate=group(-1.38,1.69,-1.11);crate.rotation.y=-.10;
 box(0,.047,0,.90,.095,.55,m.crate,crate);
 for(const x of [-.44,.44])box(x,.16,0,.051,.31,.55,m.crate,crate);
 for(const z of [-.25,.25])for(let j=0;j<3;j++)bevel(0,.074+j*.084,z,.88,.079,.044,m.crate,crate,.005);
 for(let x of [-.36,.36])for(let z of [-.27,.27])for(let j=0;j<3;j++){const pin=cyl(x,.08+.084*j,z,.009,.009,.009,m.frame,crate,8);pin.rotation.x=Math.PI/2;}
 label('R–347',0,.19,.278,.33,.08,crate);
 hotspot(hatch,'receive');hotspot(crate,'receive');
 const inter=group(-2.54,2.06,-1.57);box(0,0,0,.39,.57,.16,m.brass,inter);
 for(let i=0;i<7;i++)box((i-3)*.035,.09,.084,.013,.26,.01,m.dark,inter);
 const ib=cyl(0,-.18,.088,.043,.043,.027,m.gold,inter);ib.rotation.x=Math.PI/2;hotspot(inter,'intercom');
 const memo=texture((g,w,h)=>{g.fillStyle='#af9169';g.fillRect(0,0,w,h);g.fillStyle='#6b4e32';g.fillRect(12,12,w-24,3);g.fillStyle='#211a14';g.textAlign='center';g.font='bold 37px sans-serif';g.fillText('MAINTENANCE',w/2,65);g.font='italic 26px serif';g.fillText('Intercom · serviced',w/2,108);g.fillText('14 Oct 1998',w/2,145);},355,180);
 const noticePlate=add(new T.PlaneGeometry(.62,.32),mat(0xf7d9ad,.94,0,{map:memo}),-2.55,3.36,-1.66);noticePlate.rotation.z=-.037;
 box(-2.55,3.08,-1.84,1.17,2.55,.29,m.wall);
 const pipe=cyl(2.05,2.91,-1.65,.031,.031,2.55,m.frame,sc,16);
 for(const y of [1.95,2.58,3.28,4.09])cyl(2.05,y,-1.65,.046,.046,.044,m.rack,sc,16);
 // Worktop, tray, lamp, two mugs, notebook and cassette recorder.
 const table=shaded(bevel(0,1.48,.34,7.3,.19,3.45,m.desk,sc,.047));
 table.geometry.setAttribute('uv1',table.geometry.attributes.uv.clone());
 box(0,1.36,1.96,7.3,.18,.16,m.frame);
 for(let x of [-3.1,3.1])for(let z of [-1,1.78])box(x,.67,z,.14,1.38,.13,m.frame);
 const tray=group(.02,1.58,.55);tray.scale.set(.91,1,1.07);
 const pressed=new T.BufferGeometry(),positions=trayMesh.positions.flat();
 pressed.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 pressed.setAttribute('uv',new T.Float32BufferAttribute(trayMesh.positions.flatMap(([x,y,z])=>[(x+.855)/1.71,(z+.56)/1.12]),2));
 pressed.setIndex(trayMesh.triangles.flat());pressed.computeVertexNormals();
 const chipped=mat(0xffe8be,.79,.08,ceramic,.009);
 add(pressed,chipped,0,0,0,tray);shaded(tray);
 const traytag=label('R–347',-.41,.025,.235,.235,.135,tray,'#ab8853','#292013');traytag.rotation.set(-Math.PI/2,0,-.19);
 const lamp=group(-1.99,1.58,.55);cyl(0,.036,0,.285,.31,.072,m.brass,lamp);
 cyl(.10,.074,.15,.07,.075,.026,m.dark,lamp);
 const bend=new T.CatmullRomCurve3([V(0,.06,0),V(-.10,.37,0),V(-.10,.89,-.08),V(.10,1.24,-.25),V(.38,1.27,-.42)]);
 add(new T.TubeGeometry(bend,22,.034,8,false),m.gold,0,0,0,lamp);
 const hood=new T.Group();hood.position.set(.41,1.23,-.43);hood.rotation.z=.37;hood.rotation.x=-.23;hood.scale.setScalar(1.20);lamp.add(hood);
 add(new T.LatheGeometry([new T.Vector2(.294,-.114),new T.Vector2(.307,-.105),new T.Vector2(.296,-.079),new T.Vector2(.269,-.006),new T.Vector2(.223,.072),new T.Vector2(.155,.118),new T.Vector2(.083,.134),new T.Vector2(.055,.161)],40),m.brass,0,0,0,hood);
 const diffuser=cyl(0,-.098,0,.283,.284,.008,new T.MeshBasicMaterial({color:0xbf7132}),hood);
 const lampGlass=add(new T.SphereGeometry(.12,24,14),new T.MeshBasicMaterial({color:0xffcf88}),0,-.105,.018,hood);lampGlass.scale.y=.27;
 cyl(0,.157,0,.065,.071,.072,m.gold,hood);
 for(let i=0;i<26;i++){const t=i/26,pos=bend.getPoint(t),ring=add(new T.TorusGeometry(.035,.004,4,10),m.brass,pos.x,pos.y,pos.z,lamp);ring.quaternion.setFromUnitVectors(V(0,0,1),bend.getTangent(t));}
 const cord=new T.CatmullRomCurve3([V(-2.08,1.605,.72),V(-2.60,1.608,.81),V(-2.76,1.605,.49),V(-3.15,1.57,.25),V(-3.48,1.21,-.05)]);
 add(new T.TubeGeometry(cord,22,.012,7,false),m.black,0,0,0);
 function mug(x,z){const o=group(x,1.59,z);cyl(0,.12,0,.106,.091,.24,m.paper,o);cyl(0,.238,0,.09,.09,.007,m.dark,o);let t=add(new T.TorusGeometry(.065,.012,8,21),m.enamel,.117,.125,0,o);return o;}
 mug(-2.02,-.12);
 const book=group(-1.35,1.603,1.15);book.rotation.y=.16;book.scale.set(1.25,1,1.25);
 bevel(0,0,0,.91,.038,.63,m.crate,book,.009);
 const pg=pageSpread;
 const paperSide=mat(0xcaad78,.92);
 for(const side of [-1,1]){
  const page=texture((g,w,h)=>{
   const fill=g.createLinearGradient(0,0,w,0);fill.addColorStop(0,side===-1?'#e6ca98':'#ba985f');fill.addColorStop(.14,'#e2c495');fill.addColorStop(.88,'#dcca9c');fill.addColorStop(1,side===-1?'#b49a71':'#e0c294');g.fillStyle=fill;g.fillRect(0,0,w,h);
   g.strokeStyle='#705b3e40';g.lineWidth=1.1;
   for(let y=46;y<h-10;y+=23){g.beginPath();g.moveTo(18,y);g.lineTo(w-16,y);g.stroke();}
   g.fillStyle='#6b5435';g.font='italic 22px Georgia';
   if(side===1){g.fillText('Handover observations',24,31);g.fillText('• Heavier than expected.',27,87);g.fillText('• Faint, irregular rattle.',28,113);}
   else{g.fillText('Office of Residual Conditions',23,31);g.fillText('Bay 2     /     Night shift',24,82);}
   g.fillStyle='#694b3930';g.beginPath();g.ellipse(side===1?w-29:34,h-26,8,3,-.3,0,Math.PI*2);g.fill();
  },340,420);
  const top=mat(0xffeed3,.94,0,{map:page});
  box(side*pg.centreX,pg.centreY,0,pg.width,pg.thickness,pg.depth,[paperSide,paperSide,top,paperSide,paperSide,paperSide],book);
 }
 box(0,.037,0,.010,.017,.58,m.crate,book);
 const clip=add(new T.TorusGeometry(.035,.0038,8,20),m.chrome,.302,.048,-.245,book);clip.rotation.x=-Math.PI/2;clip.scale.set(.61,1.08,1);
 hotspot(book,'notebook');
 const hi=group(1.45,1.60,.66);hi.rotation.y=-.32;hi.scale.setScalar(1.46);
 bevel(.11,.167,-.03,.48,.31,.36,m.black,hi,.037);bevel(.11,.188,-.211,.32,.24,.058,m.dark,hi,.015);
 bevel(.095,.334,-.021,.29,.062,.125,m.black,hi,.017);
 bevel(.316,.155,.043,.072,.154,.23,m.frame,hi,.025);
 for(let j=0;j<5;j++)box(.334,.097+j*.017,.084,.008,.008,.13,m.dark,hi);
 const lens=cyl(.12,.175,-.25,.117,.12,.17,m.frame,hi);lens.rotation.x=Math.PI/2;
 const lens2=cyl(.12,.175,-.339,.085,.085,.012,m.glass,hi);lens2.rotation.x=Math.PI/2;
 bevel(-.24,.161,.10,.31,.228,.039,m.dark,hi,.012);
 for(let i=0;i<5;i++)bevel(-.357+.055*i,.059,.124,.032,.013,.008,m.frame,hi,.001);
 const lensRim=cyl(.277,.165,.15,.115,.13,.064,m.black,hi,36);lensRim.rotation.x=Math.PI/2;
 const optic=cyl(.277,.165,.186,.078,.078,.012,m.glass,hi,32);optic.rotation.x=Math.PI/2;
 for(let i=0;i<6;i++)bevel(.12,.344,-.16+.041*i,.207,.014,.017,m.frame,hi,.002);
 const strap=new T.CatmullRomCurve3([V(.36,.105,-.16),V(.49,.063,-.11),V(.55,.014,.07),V(.49,.008,.22),V(.34,.032,.24)]);
 const strapMesh=add(new T.TubeGeometry(strap,22,.013,7),m.black,0,0,0,hi);strapMesh.scale.y=1;const camScreen=label('STBY',-.24,.16,.124,.267,.171,hi,'#18222a','#d8decf');
 const crt=document.createElement('canvas');crt.width=224;crt.height=138;const display=crt.getContext('2d');
 const cameraTape=new T.CanvasTexture(crt);cameraTape.colorSpace=T.SRGBColorSpace;
 let nextMonitor=0;
 function updateMonitor(now,state,activeView){
   const w=r.domElement.width,h=r.domElement.height;if(!w||!h||activeView!=='bench'||now<nextMonitor)return;
   nextMonitor=now+900;const wide=w/h>1.3;
   const sw=w*(wide?.365:.70),sh=h*(wide?.31:.33);
   display.fillStyle='#151e24';display.fillRect(0,0,224,138);
   display.filter='saturate(.56) brightness(.68) contrast(.88)';
   display.drawImage(r.domElement,(w-sw)*.5,h*(wide?.57:.52),sw,sh,0,16,224,122);
   display.filter='none';display.fillStyle='#202930';display.fillRect(0,0,224,20);
   display.fillStyle=state.recording?'#e7ac98':'#e2d8c1';display.font='bold 13px monospace';
   display.fillText(state.recording?'● REC':'STBY',9,14);display.fillText('Hi8 SP',164,14);
   if(camScreen.material.map!==cameraTape){camScreen.material.map.dispose();camScreen.material.map=cameraTape;camScreen.material.toneMapped=false;camScreen.material.needsUpdate=true;}
   cameraTape.needsUpdate=true;
 }
 label('Hi8',.065,.132,.157,.118,.057,hi,'#28282a','#cba366');
 cyl(-.06,.06,.095,.021,.021,.022,m.gold,hi);hotspot(hi,'hi8');
 // Storage on the right: full-sized bays with distinct liners.
 const rack=group(2.85,1.455,-1.02);rack.rotation.y=-.15;
 box(0,1.16,-.27,1.62,2.35,.14,m.frame,rack);
 for(let x of [-.81,.81])box(x,1.17,0,.074,2.36,.61,m.rack,rack);
 for(let y of [0,.65,1.31,1.98,2.34])box(0,y,0,1.65,.066,.64,m.rack,rack);
 for(const x of [-.785,.785])for(let y=.17;y<2.28;y+=.16)box(x,y,.31,.018,.035,.009,m.dark,rack);
 for(const [i,k] of ['isolation','cold','ambient'].entries()){
    const y=.04+i*.66;const pad=box(0,y,.045,1.22,.045,.42,[m.dark,m.floor,m.crate][i],rack);
    label(['ISOLATION','COLD','AMBIENT'][i],-.375,y+.491,.328,.63,.125,rack,'#a59073','#1a1812');
    const tin=bevel(.14,y+.174,-.09,.62,.28,.36,[m.frame,m.dark,m.rack][i],rack,.035);
    bevel(.14,y+.305,-.09,.64,.052,.38,m.frame,rack,.018);
    bevel(.12,y+.251,.109,.105,.080,.026,m.brass,rack,.008);
    for(const x of [-.65,-.54,-.43]){cyl(x,y+.138,-.02,.032,.035,.19,m.glass,rack,12);cyl(x,y+.249,-.02,.034,.034,.027,m.brass,rack,12);}
    const pick=box(0,y+.242,.02,1.55,.51,.59,new T.MeshBasicMaterial({visible:false}),rack);
    hotspot(pick,k);slots[k]=rack.localToWorld(V(0,y+.067,.12));
    bevel(.60,y+.14,-.14,.245,.218,.25,[m.dark,m.enamel,m.crate][i],rack,.023);
   bevel(-.66,y+.22,-.13,.196,.36,.28,[m.rack,m.floor,m.enamel][i],rack,.028);
   box(.60,y+.165,-.009,.074,.043,.025,m.chrome,rack);
   for(let q=0;q<4;q++)box(-.72+q*.038,y+.16,.016,.009,.11,.006,m.gasket,rack);
 }
 for(const o of [crate,book,hi,inter])shaded(o);
 const bell=group(0,1.593,.51);
 cyl(0,.030,0,.242,.249,.06,m.crate,bell);
 add(new T.LatheGeometry([new T.Vector2(.22,.06),new T.Vector2(.23,.086),new T.Vector2(.20,.155),new T.Vector2(.156,.218),new T.Vector2(.091,.268),new T.Vector2(.012,.278)],56),m.gold,0,0,0,bell);
 cyl(0,.296,0,.043,.046,.058,m.brass,bell);cyl(0,.335,0,.066,.073,.026,m.gold,bell);hotspot(bell,'bell');shaded(bell);props.bell=bell;
 const spoon=group(.38,1.597,.65); const scoop=add(new T.LatheGeometry([V(.001,.006),V(.030,.009),V(.055,.017),V(.064,.026),V(.064,.029),V(.056,.027),V(.034,.016),V(.001,.012)].map(q=>new T.Vector2(q.x,q.y)),32),m.chrome,0,.004,-.11,spoon);scoop.scale.set(.93,1,1.55);
 const handle=bevel(0,.013,.066,.05,.017,.227,m.chrome,spoon,.004);handle.rotation.y=.03;hotspot(spoon,'spoon');shaded(spoon);props.spoon=spoon;
 const ice=group(1.08,1.611,-1.07);box(0,0,0,.50,.037,.31,m.dark,ice);
 const frost=mat(0x96acb5,.47,.05); for(let i=0;i<6;i++)box((i%3-1)*.124,.053,(Math.floor(i/3)-.5)*.125,.093,.10,.092,frost,ice);
 hotspot(ice,'ice');label('ICE',1.09,1.677,-.90,.29,.070);
 // Contact shadows on the bench are cheap, fixed, and don't turn weather into a clue.
 const stain=texture((g,w,h)=>{g.clearRect(0,0,w,h);for(let j=0;j<4;j++){g.strokeStyle=['#2a1b1552','#35221638','#5a322a44','#5a322a20'][j];g.lineWidth=2+j;g.beginPath();g.ellipse(w/2,h/2,w*.38+j*1.9,h*.34+j*.7,-.18,.55-j*.2,6.1+j*.1);g.stroke();}},144,144);
 const ringStain=add(new T.PlaneGeometry(.44,.38),new T.MeshBasicMaterial({map:stain,transparent:true,depthWrite:false}),1.05,1.578,-.13);ringStain.rotation.x=-Math.PI/2;
 const shadow=texture((g,w,h)=>{const q=g.createRadialGradient(w/2,h/2,1,w/2,h/2,w/2);q.addColorStop(0,'#0e0806aa');q.addColorStop(1,'#0e080600');g.fillStyle=q;g.fillRect(0,0,w,h);},128,128);
 for(const [x,z,w,d] of [[0,.55,1.87,1.0],[-1.99,.56,.76,.6],[1.45,.66,.85,.57],[-1.35,1.15,1.10,.79]]){let a=add(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}),x,1.577,z);a.rotation.x=-Math.PI/2;}
 const rainGeom=new T.BufferGeometry(),rainArr=new Float32Array(390*6);
 const stream=Array.from({length:390},()=>({x:(rand()-.5)*11,y:1.6+rand()*3,z:-2.09-rand()*5,v:1.2+rand()*4}));
 rainGeom.setAttribute('position',new T.BufferAttribute(rainArr,3));const rainMat=new T.LineBasicMaterial({color:0xa4c8de,opacity:.25,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 const rainLine=new T.LineSegments(rainGeom,rainMat);rainLine.frustumCulled=false;sc.add(rainLine);
 const views={
   bench:{p:V(.06,2.70,3.30),t:V(.05,2.14,-.47),f:48},
   hatch:{p:V(-.53,2.69,2.93),t:V(-1.44,2.01,-.99),f:46},
   rack:{p:V(.83,2.73,2.91),t:V(2.53,2.41,-1.06),f:45}
 };
 let target=views.bench.t.clone();cam.position.copy(views.bench.p);cam.lookAt(target);
 let dirty=true;
 const resize=new ResizeObserver(()=>{const w=host.clientWidth,h=host.clientHeight;if(w&&h){r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();dirty=true;}});resize.observe(host);
 const caster=new T.Raycaster(),xy=new T.Vector2();let down=null;
 function pick(e){const a=r.domElement.getBoundingClientRect();xy.set((e.clientX-a.left)/a.width*2-1,-(e.clientY-a.top)/a.height*2+1);caster.setFromCamera(xy,cam);return caster.intersectObjects(hits.filter(o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;}),false)[0]?.object.userData.id;}
 r.domElement.addEventListener('pointerdown',e=>{down={id:pick(e),x:e.clientX,y:e.clientY};r.domElement.setPointerCapture?.(e.pointerId);});
 r.domElement.addEventListener('pointerup',e=>{if(!down)return;const id=pick(e),dist=Math.hypot(e.clientX-down.x,e.clientY-down.y);if(dist>15&&['bell','spoon'].includes(down.id)&&slots[id])onDrop(down.id,id);else if(dist<15&&id)onHit(id);down=null;});
 r.domElement.addEventListener('pointercancel',()=>{down=null;});
 let last=performance.now(),phase=0,next=19,wx={rain:.47,thunder:false,close:false};
 const mode=[{rain:.13,thunder:false},{rain:.64,thunder:false},{rain:0,thunder:true},{rain:.69,thunder:true},{rain:1,thunder:true},{rain:0,thunder:false}];
 function frame(now){
   const dt=Math.min(.05,(now-last)/1000); last=now; phase+=dt;const v=views[getView()]??views.bench;const s=getGame();
   let castingChanged=dirty;dirty=false;
   const blend=1-Math.exp(-dt*8);cam.position.lerp(v.p,blend);target.lerp(v.t,blend);cam.lookAt(target);
   const f=v.f+(cam.aspect<.85?13:0);if(Math.abs(cam.fov-f)>.1){cam.fov=f;cam.updateProjectionMatrix();}
   for(const k of Object.keys(props)){
     const o=props[k];o.visible=!!s.arrived[k];
     const spot=s.slots[k]&&slots[s.slots[k]];const end=spot?spot.clone().add(V(k==='bell'?-.22:.25,0,0)):V(k==='bell'?-.10:.38,k==='bell'?1.593:1.598,k==='bell'?.51:.65);
     if(o.visible&&o.position.distanceToSquared(end)>.000001)castingChanged=true;
     o.position.lerp(end,blend);o.rotation.y=k==='spoon'?.24:0;
   }
   const hasCrate=true; // Empty crate stays in its hatch after intake.
   if(crate.visible!==hasCrate)castingChanged=true;crate.visible=hasCrate;
   if(weather()&&phase>=next){
     wx={...mode[Math.floor(rand()*mode.length)],close:rand()<.38};
     next=phase+9+rand()*19;onWeather(wx);
   }
   // Distant thunder is audible only in this preview; no flash or exposure swings.
   const rs=weather()?wx.rain:0;
   rainLine.visible=rs>0;rainGeom.setDrawRange(0,Math.floor(stream.length*rs)*2);
   for(let i=0;i<stream.length*rs;i++){const p=stream[i];p.y-=p.v*dt;if(p.y<1.83)p.y=4.67;const j=i*6;rainArr[j]=p.x;rainArr[j+1]=p.y;rainArr[j+2]=p.z;rainArr[j+3]=p.x-.022;rainArr[j+4]=p.y+.09+p.v*.017;rainArr[j+5]=p.z;}
   rainGeom.attributes.position.needsUpdate=true;glass.opacity=.55+rs*.37;
   if(castingChanged)r.shadowMap.needsUpdate=true;
   r.render(sc,cam);updateMonitor(now,s,getView());requestAnimationFrame(frame);
 }
 const tapeCanvas=document.createElement('canvas');tapeCanvas.width=256;tapeCanvas.height=144;
 const tg=tapeCanvas.getContext('2d');
 function snapshot(){
   r.render(sc,cam);const source=r.domElement;
   const w=source.width,h=source.height,sw=Math.min(w,h*16/9),sh=Math.min(h,w*9/16);
   if(!sw||!sh)return null;
   tg.filter='saturate(.63) contrast(.91) sepia(.11)';
   tg.drawImage(source,(w-sw)/2,(h-sh)/2,sw,sh,0,0,256,144);
   return tapeCanvas.toDataURL('image/jpeg',.60);
 }
 requestAnimationFrame(frame);return {canvas:r.domElement,snapshot};
}
