/* Lightweight native WebGL city renderer: batched static city meshes, animated traffic, street and orbit cameras. */
(function(root){
'use strict';
const E=root.Empire, V=(x,y,z)=>[x,y,z], add=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i]), mul=(a,n)=>a.map(v=>v*n), dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0), cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], norm=a=>mul(a,1/(Math.hypot(...a)||1));
const hex=h=>typeof h==='string'?[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255]:h;
const shade=(c,n)=>hex(c).map(x=>Math.max(0,Math.min(1,x*n)));
const B=20; // each lot 20 world units; grid uses a mixed district topology and irregular building footprints
class Mesh{
 constructor(){this.a=[];}
 tri(a,b,c,col){let n=norm(cross(sub(b,a),sub(c,a))),k=hex(col);for(let p of [a,b,c])this.a.push(...p,...n,...k);}
 quad(a,b,c,d,col){this.tri(a,b,c,col);this.tri(a,c,d,col);}
 box(x,y,z,w,h,d,c,roof){let l=x-w/2,r=x+w/2,f=z-d/2,b=z+d/2,t=y+h;
 this.quad(V(l,y,f),V(l,t,f),V(r,t,f),V(r,y,f),shade(c,.86));
 this.quad(V(r,y,b),V(r,t,b),V(l,t,b),V(l,y,b),shade(c,.98));
 this.quad(V(l,y,b),V(l,t,b),V(l,t,f),V(l,y,f),shade(c,.78));
 this.quad(V(r,y,f),V(r,t,f),V(r,t,b),V(r,y,b),shade(c,.94));
 this.quad(V(l,t,f),V(l,t,b),V(r,t,b),V(r,t,f),roof||shade(c,1.12));}
 flat(x,z,w,d,c,y=.03){this.quad(V(x-w/2,y,z-d/2),V(x-w/2,y,z+d/2),V(x+w/2,y,z+d/2),V(x+w/2,y,z-d/2),c);}
 pyramid(x,y,z,w,h,d,c){let a=V(x-w/2,y,z-d/2),b=V(x-w/2,y,z+d/2),cc=V(x+w/2,y,z+d/2),dd=V(x+w/2,y,z-d/2),t=V(x,y+h,z);
 this.tri(a,b,t,c);this.tri(b,cc,t,c);this.tri(cc,dd,t,c);this.tri(dd,a,t,c);}
 roof(x,y,z,w,h,d,c){let l=x-w/2,r=x+w/2,f=z-d/2,b=z+d/2,t=y+h;
 this.quad(V(l,y,f),V(l,y,b),V(x,t,b),V(x,t,f),c);this.quad(V(x,t,f),V(x,t,b),V(r,y,b),V(r,y,f),shade(c,.8));this.tri(V(l,y,f),V(x,t,f),V(r,y,f),shade(c,.82));this.tri(V(r,y,b),V(x,t,b),V(l,y,b),c);}
 tree(x,z,size,r){this.box(x,0,z,.3,size*.7,.3,'#77573c');this.pyramid(x,size*.25,z,size*.9,size*.96,size*.9,r()<.5?'#346f49':'#4c8458');this.pyramid(x,size*.65,z,size*.7,size*.75,size*.7,'#64935b');}
}
function perspective(fov,aspect,n,f){let t=1/Math.tan(fov/2);return new Float32Array([t/aspect,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]);}
function lookAt(eye,target){let z=norm(sub(eye,target)),x=norm(cross([0,1,0],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1]);}
function matmul(a,b){let o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o;}
function transform(m,v){return [0,1,2,3].map(r=>m[r]*v[0]+m[4+r]*v[1]+m[8+r]*v[2]+m[12+r]);}
const colorByType={house:'#d5b79c',apartments:'#c49a83',office:'#a9c0c9',retail:'#b2a99d',warehouse:'#b5b7b1',hotel:'#d4b9a7',mixed:'#9bb6b8'};
const styles={'Brick':'#b78d78','Modern glass':'#86adb9','Stone':'#d1c5aa','Contemporary':'#c4caca'};
function facade(m,x,z,w,d,h,floors,style,type,col,r){
 m.box(x,0.18,z,w,h,d,col,'#9aa7a7');
 const rows=Math.max(1,Math.min(floors,32)),cols=Math.max(2,Math.floor(w/1.65)),sideCols=Math.max(2,Math.floor(d/1.75)), glass=style==='Modern glass'||type==='office'||type==='mixed';
 for(let a=0;a<rows;a++){let y=.18+(a+.48)*h/rows,wh=Math.min(.8,h/rows*.55),ww=glass?Math.min(1.25,w/cols*.82):Math.min(.72,w/cols*.65);
  for(let j=0;j<cols;j++){let xx=x-w/2+(j+.5)*w/cols,c=r()<.11?'#e8cc8b':glass?'#466b7a':'#526873';m.box(xx,y-wh/2,z+d/2+.018,ww,wh,.045,c);m.box(xx,y-wh/2,z-d/2-.018,ww,wh,.045,c);}
  for(let j=0;j<sideCols;j++){let zz=z-d/2+(j+.5)*d/sideCols,c=r()<.12?'#c4b885':'#3c5c6b';m.box(x+w/2+.022,y-wh/2,zz,.045,wh,ww,c);m.box(x-w/2-.022,y-wh/2,zz,.045,wh,ww,c);}
  if(type==='apartments'||glass)m.box(x,y+h/rows*.48,z,w+.13,.09,d+.13,shade(col,1.12));
 }
 m.box(x,.18,z+d/2+.08,1.2,Math.min(1.7,h*.7),.15,'#3c4c50');
 if(type==='house'){m.roof(x,h+.18,z,w+.55,1.45,d+.55,r()<.6?'#51565b':'#875850');m.box(x+w*.27,h+.7,z-d*.17,.65,1.4,.7,'#a07862');m.box(x,.15,z+d/2+.7,3,.16,1.7,'#b9b2a0');}
 else{m.box(x,h+.18,z,w+.1,.25,d+.1,'#d5d7d2');m.box(x-w*.22,h+.43,z-d*.18,w*.28,.65,d*.32,'#829292');if(type==='office'&&floors>10){m.box(x,h+.38,z,w*.5,1.8,d*.5,shade(col,.8));m.box(x,h+2,z,.12,1.9,.12,'#7c898e');}}
}
function cityMesh(c,state,layer,selected,night){
 const m=new Mesh(), r=E.rng(c.seed), side=c.size*B, range=side+200;
 m.flat(side/2-B/2,side/2-B/2,range,range,'#71846e',-.12);
 // river and landscaped riverbank, outside the developed blocks
 m.flat(-24,side/2-B/2,20,side+110,'#397d98',-.05);
 for(let i=0;i<32;i++){const zz=-35+i*(side+70)/32; m.flat(-24+(r()-.5)*8,zz,18+r()*3,.17,'#86b5c3',-.02);}
 m.flat(-10,side/2-B/2,7,side+25,'#5a855d',-.04);
 m.flat(side/2-B/2,side/2-B/2,side+5,side+5,'#4e5558',-.03);
 // road markings on repeatable street segments; sidewalks follow lot edges
 for(let i=-1;i<c.size;i++){let road=i*B+B/2;for(let j=-1;j<c.size*3;j++){let z=j*B/3; m.flat(road,z,.105,2.3,'#d5c898',.015);m.flat(z,road,2.3,.105,'#d5c898',.015);}
 for(let j=0;j<c.size;j++){let u=j*B;for(let k=-2;k<=2;k++){m.flat(road+k*.7,u+7.85,.32,1.25,'#dedfda',.02);m.flat(u+7.85,road+k*.7,1.25,.32,'#dedfda',.02);}}}
 for(let p of c.lots){let x=p.x*B,z=p.z*B,rr=E.rng(c.seed+p.x*131+p.z*761+30), t=E.types[p.type], owned=p.owned||p.mergedTo, selectedLot=selected===p.id;
 let land=p.type==='park'?'#80a376':p.type==='land'?'#a3ad79':'#a8ada2';
 m.box(x,.005,z,15.9,.18,15.9,'#b9bcb3');m.flat(x,z,14.9,14.9,land,.205);
 if(layer==='zoning')m.flat(x,z,14.8,14.8,({Residential:'#76ac81',Commercial:'#719ab6','Mixed-use':'#9c82b6',Industrial:'#c5a474',Public:'#458b59'})[p.zone]||land,.22);
 if(layer==='value'||layer==='demand'){let v=layer==='value'?E.clamp(E.value(state,p)/320000,0,1):p.desirability/100;m.flat(x,z,14.8,14.8,[.18+v*.65,.5+v*.32,.56-v*.36],.22);}
 if(owned||p.listed&&layer==='deals'||selectedLot){let col=selectedLot?'#f7e1a3':owned?'#2bd8b3':'#e6b665';for(let [dx,dz,w,d] of [[0,-7.55,15.4,.25],[0,7.55,15.4,.25],[-7.55,0,.25,15.4],[7.55,0,.25,15.4]])m.flat(x+dx,z+dz,w,d,col,.26);}
 if(p.mergedTo){m.flat(x,z,12,12,'#83c3aa',.23);continue;}
 if(p.project?.kind==='build'){
  let progress=E.clamp((state.day-p.project.start)/(p.project.end-p.project.start),.025,1);
  m.flat(x,z,13.5,13.5,'#7f7868',.24);
  let h=p.project.floors*1.35*progress, w=10,d=10;
  m.box(x,.2,z,w,Math.max(.25,h),d,'#87918e');
  for(let fy=.6;fy<h+1;fy+=1.5){m.box(x,fy,z,w+.3,.13,d+.3,'#c3c6be');for(let dx of [-4.4,4.4])for(let dz of [-4.4,4.4])m.box(x+dx,.2,z+dz,.33,Math.max(.5,h),.33,'#b6a68b');}
  // tower crane
  let ch=Math.max(h+3,8);m.box(x+5.6,.2,z-4.5,.38,ch,.38,'#e7b653');m.box(x+1.8,ch,z-4.5,10,.31,.38,'#e7b653');m.box(x-2,ch-2,z-4.5,.055,2,.055,'#545550');m.box(x-2,ch-2,z-4.5,.65,.17,.65,'#d6a646');
  for(let dx of [-6.7,6.7])for(let dz of [-6.7,6.7])m.box(x+dx,.2,z+dz,.35,.85,.35,'#dfba69');
 }else if(p.type==='park'){
  m.flat(x,z,2,14,'#c5bd9e',.25);m.flat(x,z,14,2,'#c5bd9e',.25);if(rr()<.5){m.box(x,.2,z,3.4,.13,3.4,'#d3d5c8');m.flat(x,z,2.7,2.7,'#4c9cad',.35);}
  for(let i=0;i<9;i++){let xx=x+(rr()-.5)*12,zz=z+(rr()-.5)*12;if(Math.abs(xx-x)>1.5&&Math.abs(zz-z)>1.5)m.tree(xx,zz,1.7+rr()*1.6,rr);}
 }else if(p.type==='land'){for(let i=0;i<3;i++)m.tree(x+(rr()-.5)*12,z+(rr()-.5)*12,.9+rr()*.9,rr);m.flat(x,z+5.1,7,2,'#b3aa8e',.24);}
 else{
  let w=p.type==='house'?6+rr()*2:9+rr()*4,d=p.type==='house'?7+rr()*2:9+rr()*3,h=Math.max(1.8,p.floors*(p.type==='house'?1.5:1.4)),bx=x+(rr()-.5)*(p.type==='house'?2.6:1.3),bz=z-1.2+(rr()-.5)*1.3;
  let col=shade(styles[p.style]||colorByType[p.type]||'#c4bdb1',.86+rr()*.21);
  if(p.condition<55)col=shade(col,.82);
  // ground-level gardens, driveway, retail plaza
  if(p.type==='house'){m.flat(bx,bz+d/2+2.5,2.2,4.5,'#c5c8bd',.25);m.flat(x+5.5,z+2.5,2.6,8,'#a5aba6',.24);m.tree(x-5.5,z+5.5,2.2+rr(),rr);if(rr()<.7)m.tree(x+5.7,z-5.5,2.1,rr);m.box(x-4.7,.23,z+.5,1.4,.27,.7,'#7e9867');}
  else {m.flat(x,z+5.6,13,3.2,'#858e8d',.23);for(let j=0;j<4;j++)m.flat(x-4.8+j*3.05,z+5.7,.12,2.6,'#d3d8d0',.24);if(p.type==='retail'||p.type==='mixed')m.box(bx,.35,bz+d/2+.35,w*.87,1.7,.9,'#9a9688');}
  facade(m,bx,bz,w,d,h,p.floors,p.style,p.type,col,rr);
  if(p.project?.kind==='renovation'){for(let i=0;i<4;i++)m.box(x-5+i*3,.22,z+6.4,.6,.9,.6,'#efb95f');}
 }
 // street furniture and trees only in some parcels to keep mesh lightweight
 if((p.x+p.z)%3===0){let xx=x-7.2,zz=z+7.1;m.box(xx,.2,zz,.13,2.6,.13,'#6d7775');m.box(xx+.35,2.72,zz,.8,.15,.19,'#d7d9c6');}
 }
 return m;
}
function interiorMesh(p){let m=new Mesh();m.flat(0,0,13,12,'#ad8f72',.04);for(let i=-6;i<=6;i++)m.flat(i,0,.035,12,'#8e745b',.05);
 m.box(0,0,-6,13,3,.3,'#dbd6c8');m.box(-6.5,0,0,.3,3,12,'#d5d0c1');m.box(6.5,0,0,.3,3,12,'#d5d0c1');
 m.box(-4.3,.02,-2.9,3.2,.5,1.4,'#677a7c');m.box(-4.3,.52,-3.5,3.2,.7,.28,'#788d8d');m.box(-5.8,.5,-2.9,.25,.55,1.4,'#788d8d');m.box(-2.8,.5,-2.9,.25,.55,1.4,'#788d8d');m.box(-4.3,.02,-.7,1.6,.35,.85,'#795d43');m.flat(-4.3,-1.8,4.8,4.5,'#c1b7a3',.07);
 m.box(3.3,0,-4.8,3.5,.8,1.8,'#c9c5bc');m.box(3.3,.8,-4.8,3.55,.12,1.9,'#666f72');m.box(5.4,0,-2.5,1.5,.85,3.8,'#b0a492');m.box(5.4,.85,-2.5,1.55,.1,3.9,'#596265');m.box(4.6,.97,-2.7,.25,.4,.8,'#acb3b2');m.box(2.2,.02,1,2.5,.75,1.4,'#8a674d');
 for(let i of [-1,1])for(let j of [-1,1]){m.box(2.2+i*1.6,.03,1+j*.65,.62,.44,.63,'#926d51');m.box(2.2+i*1.85,.45,1+j*.65,.13,.55,.63,'#926d51');}
 m.box(-.5,.05,4.3,2.5,.45,2.6,'#856b57');m.box(-.5,.5,4.3,2.42,.23,2.52,'#e3dfca');m.box(-.5,.73,3.4,2.1,.18,.7,'#efead9');m.box(-.5,.02,5.63,2.6,.92,.12,'#6b4f3d');
 m.box(-3.2,.25,-5.82,2.2,1.45,.02,'#79adbf');m.box(2.8,.9,-5.82,2.4,1.55,.02,'#8ab8c2');m.box(.1,2.75,-.5,1.3,.18,1.3,'#eedbb2');
 if(p.condition<60){for(let i=0;i<6;i++)m.flat(-5+i*2,3+.35*(i%2),.6,.35,'#766a5b',.08);}return m;
}
const vs='attribute vec3 pos;attribute vec3 nor;attribute vec3 color;uniform mat4 vp;uniform vec3 eye;varying vec3 vColor;varying float dist;uniform float night;void main(){gl_Position=vp*vec4(pos,1.0);float lam=max(0.0,dot(normalize(nor),normalize(vec3(-0.55,0.85,-0.3))));vColor=color*(0.65+0.43*lam)*(1.0-night*0.58);dist=length(pos-eye);}';
const fs='precision mediump float;varying vec3 vColor;varying float dist;uniform vec3 fog;void main(){float a=smoothstep(155.0,580.0,dist);gl_FragColor=vec4(mix(vColor,fog,a*0.83),1.0);}';
function shader(gl,type,src){let a=gl.createShader(type);gl.shaderSource(a,src);gl.compileShader(a);if(!gl.getShaderParameter(a,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(a));return a;}
class World{
 constructor(canvas,onSelect){this.canvas=canvas;this.onSelect=onSelect;this.mode='orbit';this.layer='deals';this.selected=null;this.distance=185;this.azimuth=-.73;this.elev=.72;this.target=[90,0,90];this.yaw=0;this.pitch=-.04;this.pos=[30,1.65,30];this.keys={};this.drag=null;this.night=0;this.city=null;this.state=null;this.last=0;this.frame=0;this.cars=[];this.tryInit();this.bind();requestAnimationFrame(t=>this.loop(t));}
 tryInit(){let gl=this.canvas.getContext('webgl',{antialias:true,alpha:false,preserveDrawingBuffer:false});if(!gl){this.fallback=true;this.ctx=this.canvas.getContext('2d');return;}this.gl=gl;let program=gl.createProgram();gl.attachShader(program,shader(gl,gl.VERTEX_SHADER,vs));gl.attachShader(program,shader(gl,gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);this.p=program;this.loc={};for(let key of ['pos','nor','color'])this.loc[key]=gl.getAttribLocation(program,key);for(let key of ['vp','eye','fog','night'])this.loc[key]=gl.getUniformLocation(program,key);this.buffer=gl.createBuffer();this.dynamic=gl.createBuffer();gl.enable(gl.DEPTH_TEST);gl.clearDepth(1);}
 resize(){let a=this.canvas.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,1.35),w=Math.max(1,Math.round(a.width*d)),h=Math.max(1,Math.round(a.height*d));if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h;}if(this.gl)this.gl.viewport(0,0,w,h);}
 set(state,c,selected,layer){let changed=!this.city||this.city.id!==c.id||this.city.size!==c.size;this.state=state;this.city=c;this.selected=selected;this.layer=layer||this.layer;if(changed){this.target=[(c.size-1)*B/2,0,(c.size-1)*B/2];this.distance=c.size*B*1.03;this.cars=Array.from({length:Math.min(30,c.size*3)},(_,i)=>({x:0,z:0,lane:i%c.size,dir:i%2?1:-1,axis:i%3?0:1,t:i*18,speed:5+i%5,color:['#d7d7d0','#6c8997','#a75949','#36515b','#d5ac63'][i%5]}));}this.rebuild();}
 rebuild(){if(!this.city||this.fallback)return;let m=this.mode==='interior'&&this.selected?interiorMesh(E.getLot(this.state,this.selected)):cityMesh(this.city,this.state,this.layer,this.selected,this.night);let gl=this.gl;gl.bindBuffer(gl.ARRAY_BUFFER,this.buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.a),gl.STATIC_DRAW);this.count=m.a.length/9;}
 modeTo(mode){if(mode==='interior'&&!this.selected)return;this.mode=mode;if(mode==='street'){let p=E.getLot(this.state,this.selected);if(p)this.pos=[p.x*B,1.75,p.z*B+9.6];else this.pos=[10,1.75,10];this.yaw=Math.PI;this.pitch=0;}if(mode==='interior'){this.pos=[0,1.65,5.2];this.yaw=Math.PI;this.pitch=-.04;}this.rebuild();}
 focus(p){if(!p)return;this.target=[p.x*B,0,p.z*B];this.distance=Math.min(this.distance,90);if(this.mode==='street'){this.pos=[p.x*B,1.75,p.z*B+9.6];this.yaw=Math.PI;}else if(this.mode==='interior')this.modeTo('orbit');}
 reset(){if(!this.city)return;this.target=[(this.city.size-1)*B/2,0,(this.city.size-1)*B/2];this.distance=this.city.size*B*1.03;this.azimuth=-.73;this.elev=.72;this.modeTo('orbit');}
 bind(){let el=this.canvas;el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);this.drag={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,button:e.button};});el.addEventListener('pointermove',e=>{if(!this.drag)return;let dx=e.clientX-this.drag.x,dy=e.clientY-this.drag.y;this.drag.x=e.clientX;this.drag.y=e.clientY;if(this.mode==='orbit'){if(e.shiftKey||this.drag.button===2){let f=this.distance*.002;this.target[0]-=(dx*Math.cos(this.azimuth)+dy*Math.sin(this.azimuth))*f;this.target[2]+=(dx*Math.sin(this.azimuth)-dy*Math.cos(this.azimuth))*f;}else{this.azimuth-=dx*.007;this.elev=E.clamp(this.elev+dy*.006,.22,1.35);}}else{this.yaw-=dx*.004;this.pitch=E.clamp(this.pitch-dy*.004,-1.2,1.2);}});el.addEventListener('pointerup',e=>{let d=this.drag;this.drag=null;if(d&&Math.hypot(e.clientX-d.sx,e.clientY-d.sy)<5)this.pick(e);});el.addEventListener('contextmenu',e=>e.preventDefault());el.addEventListener('wheel',e=>{e.preventDefault();if(this.mode==='orbit')this.distance=E.clamp(this.distance*Math.exp(e.deltaY*.001),23,600);else this.pos=add(this.pos,mul([Math.sin(this.yaw),0,Math.cos(this.yaw)],-e.deltaY*.015));},{passive:false});window.addEventListener('keydown',e=>{if(['INPUT','SELECT','TEXTAREA','BUTTON'].includes(document.activeElement?.tagName))return;if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(e.key.toLowerCase())){this.keys[e.key.toLowerCase()]=true;if(this.mode!=='orbit')e.preventDefault();}});window.addEventListener('keyup',e=>delete this.keys[e.key.toLowerCase()]);window.addEventListener('blur',()=>this.keys={});}
 pick(e){if(!this.city||this.mode==='interior')return;let rect=this.canvas.getBoundingClientRect();if(this.fallback){let x=Math.floor((e.clientX-rect.left)/rect.width*this.city.size),z=Math.floor((e.clientY-rect.top)/rect.height*this.city.size);let p=this.city.lots.find(p=>p.x===x&&p.z===z);if(p)this.onSelect(p);return;}if(!this.vp)return;let best=null,bd=Infinity;for(let p of this.city.lots){let v=transform(this.vp,[p.x*B,Math.min(p.floors*1.4,.8+p.floors*.9),p.z*B]);if(v[3]<=0)continue;let sx=(v[0]/v[3]*.5+.5)*rect.width+rect.left,sy=(-v[1]/v[3]*.5+.5)*rect.height+rect.top,d=Math.hypot(sx-e.clientX,sy-e.clientY);if(d<bd){best=p;bd=d;}}if(best&&bd<Math.max(28,rect.width/this.city.size*.85))this.onSelect(best);}
 drawBuffer(buffer,count){let gl=this.gl;gl.bindBuffer(gl.ARRAY_BUFFER,buffer);for(let [k,off] of [['pos',0],['nor',12],['color',24]]){gl.enableVertexAttribArray(this.loc[k]);gl.vertexAttribPointer(this.loc[k],3,gl.FLOAT,false,36,off);}gl.drawArrays(gl.TRIANGLES,0,count);}
 traffic(dt){let m=new Mesh(), max=this.city.size*B-10;for(let car of this.cars){car.t=(car.t+dt*car.speed)%max;let a=car.lane*B+10+(car.dir>0?1.3:-1.3),b=car.dir>0?car.t-8:max-car.t-8;let x=car.axis?a:b,z=car.axis?b:a,w=car.axis?1.06:2.25,d=car.axis?2.25:1.06;m.box(x,.12,z,w,.49,d,car.color);m.box(x,.61,z,w*.72,.36,d*.63,'#354e59');}
 if(this.mode==='street')for(let i=0;i<14;i++){let z=((i*11+this.frame*.012)%max)-8,x=(i%this.city.size)*B+7; m.box(x,.2,z,.34,.82,.33,['#41677b','#b78053','#6f756a'][i%3]);m.box(x,.99,z,.28,.28,.28,'#c5a88c');}
 return m;}
 loop(t){let dt=Math.min(.05,(t-this.last)/1000||.016);this.last=t;this.frame++;this.resize();if(this.city){
 if(this.mode!=='orbit'){let f=[Math.sin(this.yaw),0,Math.cos(this.yaw)],r=[Math.cos(this.yaw),0,-Math.sin(this.yaw)],d=[0,0,0],k=this.keys;if(k.w||k.arrowup)d=add(d,f);if(k.s||k.arrowdown)d=sub(d,f);if(k.d||k.arrowright)d=add(d,r);if(k.a||k.arrowleft)d=sub(d,r);let next=add(this.pos,mul(norm(d),dt*5));if(this.mode==='interior'){next[0]=E.clamp(next[0],-6,6);next[2]=E.clamp(next[2],-5.6,5.7);}else{let max=this.city.size*B-9;next[0]=E.clamp(next[0],-9,max);next[2]=E.clamp(next[2],-9,max);let p=this.city.lots.find(p=>p.x===Math.round(next[0]/B)&&p.z===Math.round(next[2]/B));if(p&&p.floors&&p.type!=='park'&&Math.abs(next[0]-p.x*B)<5.2&&Math.abs(next[2]-p.z*B)<5.2)next=this.pos;}this.pos=next;}
 if(this.fallback)this.drawFallback();else{
 let eye,target;if(this.mode==='orbit'){eye=add(this.target,[this.distance*Math.cos(this.elev)*Math.sin(this.azimuth),this.distance*Math.sin(this.elev),this.distance*Math.cos(this.elev)*Math.cos(this.azimuth)]);target=this.target;}else{eye=this.pos;target=add(eye,[Math.sin(this.yaw)*Math.cos(this.pitch),Math.sin(this.pitch),Math.cos(this.yaw)*Math.cos(this.pitch)]);}
 let gl=this.gl,fog=this.night?[.12,.19,.24]:[.66,.78,.84];this.vp=matmul(perspective(this.mode==='orbit'?.74:1.10,this.canvas.width/this.canvas.height,.1,850),lookAt(eye,target));gl.clearColor(...fog,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(this.p);gl.uniformMatrix4fv(this.loc.vp,false,this.vp);gl.uniform3fv(this.loc.eye,eye);gl.uniform3fv(this.loc.fog,fog);gl.uniform1f(this.loc.night,this.night);this.drawBuffer(this.buffer,this.count||0);
 if(this.mode!=='interior'){let m=this.traffic(dt);gl.bindBuffer(gl.ARRAY_BUFFER,this.dynamic);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.a),gl.DYNAMIC_DRAW);this.drawBuffer(this.dynamic,m.a.length/9);}
 }}requestAnimationFrame(x=>this.loop(x));}
 drawFallback(){let ctx=this.ctx;if(!ctx)return;let w=this.canvas.width,h=this.canvas.height,n=this.city.size;ctx.fillStyle='#293f42';ctx.fillRect(0,0,w,h);let cw=w/n,ch=h/n;for(let p of this.city.lots){ctx.fillStyle=p.owned?'#2bbd9f':p.listed?'#b99956':E.types[p.type].color;ctx.fillRect(p.x*cw+3,p.z*ch+3,cw-6,ch-6);ctx.fillStyle='#142e34';ctx.font='11px sans-serif';ctx.fillText(p.type,p.x*cw+7,p.z*ch+15);if(p.id===this.selected){ctx.strokeStyle='#fff';ctx.strokeRect(p.x*cw+3,p.z*ch+3,cw-6,ch-6);}}}
}
root.EmpireWorld=World;
})(window);
