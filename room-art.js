import * as T from './three.module.min.js';
const mix=(a,b,z)=>a+(b-a)*z;
const fade=t=>t*t*(3-2*t);
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export function noise(x,y,seed=0){
 const k=(a,b)=>{
  let n=Math.imul(a+1171,374761393)^Math.imul(b+1499,668265263)^seed;
  n=Math.imul(n^(n>>>13),1274126177);
  return ((n^(n>>>16))>>>0)/4294967296;
 };
 const a=Math.floor(x),b=Math.floor(y),u=fade(x-a),v=fade(y-b);
 return mix(mix(k(a,b),k(a+1,b),u),mix(k(a,b+1),k(a+1,b+1),u),v);
}
function grain(x,y,s){
 return noise(x*6,y*15,s)*.45+noise(x*17,y*43,s)*.32+noise(x*35,y*123,s)*.16+noise(x*126,y*357,s)*.07;
}
const palettes={
 oak:[[68,42,26],[175,123,77]],
 metal:[[43,48,44],[131,134,115]],
 enamel:[[88,75,58],[205,188,149]],
 brass:[[68,45,24],[229,169,87]],
 concrete:[[48,55,58],[132,139,137]],
 rubber:[[26,28,26],[87,89,83]]
};
export function createFinish(kind,tex,seed=7){
 const pale=palettes[kind],w=kind==='oak'?1024:512,h=kind==='oak'?512:512;
 const height=new Uint8Array(w*h),rough=new Uint8Array(w*h),rgb=new Uint8Array(w*h*3);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const x=i/w,y=j/h,n=j*w+i;
  const coarse=noise(x*8,y*9,seed), p=noise(x*83,y*114,seed+500), pin=noise(x*455,y*432,seed+821);
  let c=.53,relief=.5,r=.59,stain=.0;
  if(kind==='oak'){
   const board=Math.min(4,Math.floor(y*5)),py=y*5-board,u=x+(board-2)*.17;
   const swell=(noise(u*2,py*2,seed+board)-.5)*.105;
   const bands=grain(u,py+swell,seed+board);
   const seasonal=Math.sin((py+swell)*270+noise(u*5,py*3,seed)*10)*.5+.5;
   const scratch=noise(u*4,py*315,seed+board)> .84?.12:0;
   const seam=Math.min(py,1-py)<.008;
   c=seam?.07:clamp(.35+bands*.55+seasonal*.12+(coarse-.5)*.32+scratch);
   relief=seam?.24:.41+bands*.32+seasonal*.07;r=clamp(.45+(.5-bands)*.22+scratch+coarse*.12);
  }else if(kind==='enamel'){
   const chip=coarse>.47&&p>.77&&pin>.58;
   c=chip?.14:.86+(coarse-.5)*.30+(p-.5)*.16;
   relief=chip?.2:.53+(pin-.5)*.15;r=chip?.85:.48+coarse*.13;
  }else if(kind==='brass'){
   const wipe=noise(x*52,y*5,seed),tarnish=clamp((coarse-.48)*2.15+(p-.50)*.68);
   c=.67+wipe*.22-tarnish*.66+(pin-.5)*.072;stain=tarnish*.10;
   relief=.5+(wipe-.5)*.1+(pin-.5)*.11;r=.28+tarnish*.42+p*.11;
  }else if(kind==='concrete'){
   c=.23+coarse*.46+p*.15+pin*.08;
   relief=.38+p*.16+pin*.22;r=coarse>.53?.36+p*.15:.66+p*.22;
  }else{
   const scratch=noise(x*3,y*340,seed)>.89?.22:0;
   const worn=coarse>.61&&p>.66;
   c=.32+coarse*.38+(p-.5)*.24+scratch+(worn?.08:0);
   relief=.42+p*.19+pin*.11;r=kind==='rubber'?.82+p*.14:.47+(worn?.17:.07)+p*.24;
  }
  height[n]=Math.round(clamp(relief)*255);rough[n]=Math.round(clamp(r)*255);
  for(let a=0;a<3;a++)rgb[n*3+a]=Math.round(mix(pale[0][a],pale[1][a],clamp(c+(a===1?stain:0))));
 }
 const bitmap=(source,chan,gain=1)=>tex(g=>{
   const d=g.createImageData(w,h);
   for(let q=0;q<w*h;q++){for(let a=0;a<3;a++)d.data[4*q+a]=source[q*chan+(chan===1?0:a)]*gain;d.data[q*4+3]=255;}
   g.putImageData(d,0,0);
 },w,h);
 const map=bitmap(rgb,3),bump=bitmap(height,1),roughMap=bitmap(rough,1);
 bump.colorSpace=T.NoColorSpace;roughMap.colorSpace=T.NoColorSpace;
 // Repeat only along the scene's UVs when explicitly cloned by a caller.
 return {map,bumpMap:bump,roughnessMap:roughMap};
}
export function warmRoomEnvironment(renderer){
 const room=new T.Scene();
 room.background=new T.Color().setRGB(.055,.073,.084);
 const card=(x,y,z,w,h,v)=>{
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color().setRGB(...v),side:T.DoubleSide,toneMapped:false}));
  m.position.set(x,y,z);m.lookAt(0,0,0);room.add(m);
 };
 card(-1.85,2.2,1.35,1.9,1.35,[3.8,2.18,1.02]);
 card(0,1.6,-3.1,4.2,2.3,[.27,.49,.85]);
 card(1.2,2.7,.7,1.6,.42,[.88,.87,.69]);
 card(0,-3.3,0,6,6,[.21,.13,.078]);
 const gen=new T.PMREMGenerator(renderer);
 try{return gen.fromScene(room,.075,.12,16,{size:128}).texture;}
 finally{gen.dispose();room.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});}
}
export function roundBlock(w,h,d,rad=.025,segments=2){
 rad=Math.min(rad,w*.245,h*.245,d*.245);
 const x=w*.5-rad,y=h*.5-rad;
 const sh=new T.Shape();
 sh.moveTo(-x,-y);sh.lineTo(x,-y);sh.lineTo(x,y);sh.lineTo(-x,y);sh.closePath();
 const geo=new T.ExtrudeGeometry(sh,{steps:1,depth:d-2*rad,bevelEnabled:true,bevelThickness:rad,bevelSize:rad,bevelSegments:segments,curveSegments:1});
 geo.center();
 const pos=geo.attributes.position,n=geo.attributes.normal,uv=geo.attributes.uv;
 for(let i=0;i<pos.count;i++){
   const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
   if(ay>ax&&ay>az)uv.setXY(i,.5+x/w,.5+z/d);
   else if(ax>az)uv.setXY(i,.5+z/d,.5+y/h);
   else uv.setXY(i,.5+x/w,.5+y/h);
 }
 uv.needsUpdate=true;
 return geo;
}
