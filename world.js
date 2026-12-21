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
function cityMesh(c,state,layer,selected,night,detailTarget,detailRadius){
 const m=new Mesh(), r=E.rng(c.seed), b=E.bounds(c), width=(b.maxX-b.minX+1)*B,depth=(b.maxZ-b.minZ+1)*B,cx=(b.minX+b.maxX)*B/2,cz=(b.minZ+b.maxZ)*B/2;
 m.flat(cx,cz,width+240,depth+240,'#71846e',-.14);
 // Waterfront along the metropolitan boundary, not through the starter neighborhoods.
 let river=b.minX*B-28;m.flat(river,cz,21,depth+110,'#397d98',-.05);
 for(let i=0;i<40;i++)m.flat(river+(r()-.5)*8,cz-depth/2+i*(depth+50)/40,18+r()*3,.19,'#86b5c3',-.02);
 // Dim, visible locked land. Existing streets extend across the boundary when a district unlocks.
 for(const d of E.districts(c)){
  let dx=(d.x+(d.w-1)/2)*B,dz=(d.z+(d.h-1)/2)*B,w=d.w*B,h=d.h*B;
  if(!d.unlocked){m.flat(dx,dz,w-.9,h-.9,'#3f5755',-.045);
   for(let [ox,oz,ww,dd] of [[0,-h/2+.55,w-1,1.1],[0,h/2-.55,w-1,1.1],[-w/2+.55,0,1.1,h-1],[w/2-.55,0,1.1,h-1]])m.flat(dx+ox,dz+oz,ww,dd,E.districts(c).some(a=>a.unlocked&&E.districtAdjacent(a,d))?'#bea16b':'#657c74',.018);
   for(let k=1;k<d.w;k++)m.flat(dx-w/2+k*B,dz,.22,h-2,'#546b64',.008);
   for(let k=1;k<d.h;k++)m.flat(dx,dz-h/2+k*B,w-2,.22,'#546b64',.008);
   continue;
  }
  m.flat(dx,dz,w+.2,h+.2,'#4c5558',-.025);
  for(let x=d.x-1;x<d.x+d.w;x++)for(let z=d.z;z<d.z+d.h;z++)for(let k=-1;k<=1;k++)m.flat(x*B+B/2,z*B+k*6.2,.13,2.6,'#d6c79d',.025);
  for(let z=d.z-1;z<d.z+d.h;z++)for(let x=d.x;x<d.x+d.w;x++)for(let k=-1;k<=1;k++)m.flat(x*B+k*6.2,z*B+B/2,2.6,.13,'#d6c79d',.025);
 }
 for(let p of c.lots){let x=p.x*B,z=p.z*B,rr=E.rng(c.seed+p.x*131+p.z*761+30), t=E.types[p.type], owned=p.owned||p.mergedTo&&E.getLot(state,p.mergedTo)?.owned, selectedLot=selected===p.id,near=!detailTarget||Math.hypot(x-detailTarget[0],z-detailTarget[2])<detailRadius||selectedLot;
 let land=p.type==='park'?'#80a376':p.type==='land'?'#a3ad79':'#a8ada2';
 m.box(x,.005,z,15.9,.18,15.9,'#b9bcb3');m.flat(x,z,14.9,14.9,land,.205);
 if(layer==='zoning')m.flat(x,z,14.8,14.8,({Residential:'#76ac81',Commercial:'#719ab6','Mixed-use':'#9c82b6',Industrial:'#c5a474',Public:'#458b59'})[p.zone]||land,.22);
 if(layer==='value'||layer==='demand'){let v=layer==='value'?E.clamp(E.value(state,p)/320000,0,1):p.desirability/100;m.flat(x,z,14.8,14.8,[.18+v*.65,.5+v*.32,.56-v*.36],.22);}
 if(owned||p.listed&&layer==='deals'||selectedLot){let col=selectedLot?'#ffe6a0':owned?'#31efb0':'#e6b665',lw=(owned||selectedLot)?.64:.30;for(let [dx,dz,w,d] of [[0,-7.5,15.5,lw],[0,7.5,15.5,lw],[-7.5,0,lw,15.5],[7.5,0,lw,15.5]])m.flat(x+dx,z+dz,w,d,col,.30);if(owned)m.flat(x,z,14.8,14.8,'#55a68a',.235);}
 if(p.mergedTo){m.flat(x,z,12,12,owned?'#83c3aa':'#919a84',.24);continue;}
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
  for(let i=0;i<(near?9:3);i++){let xx=x+(rr()-.5)*12,zz=z+(rr()-.5)*12;if(Math.abs(xx-x)>1.5&&Math.abs(zz-z)>1.5)m.tree(xx,zz,1.7+rr()*1.6,rr);}
 }else if(p.type==='land'){for(let i=0;i<3;i++)m.tree(x+(rr()-.5)*12,z+(rr()-.5)*12,.9+rr()*.9,rr);m.flat(x,z+5.1,7,2,'#b3aa8e',.24);}
 else{
  let w=p.type==='house'?6+rr()*2:9+rr()*4,d=p.type==='house'?7+rr()*2:9+rr()*3,h=Math.max(1.8,p.floors*(p.type==='house'?1.5:1.4)),bx=x+(rr()-.5)*(p.type==='house'?2.6:1.3),bz=z-1.2+(rr()-.5)*1.3;
  let col=shade(styles[p.style]||colorByType[p.type]||'#c4bdb1',.86+rr()*.21);
  if(p.condition<55)col=shade(col,.82);if(layer==='owned'&&!owned&&!selectedLot)col=shade(col,.66);
  // ground-level gardens, driveway, retail plaza
  if(p.type==='house'){m.flat(bx,bz+d/2+2.5,2.2,4.5,'#c5c8bd',.25);m.flat(x+5.5,z+2.5,2.6,8,'#a5aba6',.24);m.tree(x-5.5,z+5.5,2.2+rr(),rr);if(rr()<.7)m.tree(x+5.7,z-5.5,2.1,rr);m.box(x-4.7,.23,z+.5,1.4,.27,.7,'#7e9867');}
  else {m.flat(x,z+5.6,13,3.2,'#858e8d',.23);for(let j=0;j<4;j++)m.flat(x-4.8+j*3.05,z+5.7,.12,2.6,'#d3d8d0',.24);if(p.type==='retail'||p.type==='mixed')m.box(bx,.35,bz+d/2+.35,w*.87,1.7,.9,'#9a9688');}
  if(near)facade(m,bx,bz,w,d,h,p.floors,p.style,p.type,col,rr);else{m.box(bx,.18,bz,w,h,d,col,'#9ca9a5');if(p.type==='house')m.roof(bx,h+.18,bz,w+.55,1.45,d+.55,'#51565b');}
  if(owned||selectedLot){let roofY=h+(p.type==='house'?1.68:.55)+(p.type==='office'&&p.floors>10?2.1:0);let tint=selectedLot?'#ffda77':'#37e6a7';m.box(bx,roofY,bz,Math.max(2.2,w*.42),.32,Math.max(1.7,d*.4),tint);for(let [xx,zz] of [[x-7,z-7],[x+7,z-7],[x-7,z+7],[x+7,z+7]])m.box(xx,.24,zz,.38,1.4,.38,tint);}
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
const fs='precision mediump float;varying vec3 vColor;varying float dist;uniform vec3 fog;void main(){float a=smoothstep(340.0,1700.0,dist);gl_FragColor=vec4(mix(vColor,fog,a*0.83),1.0);}';
function shader(gl,type,src){let a=gl.createShader(type);gl.shaderSource(a,src);gl.compileShader(a);if(!gl.getShaderParameter(a,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(a));return a;}
function parcelHeight(p,state){
 if(p.project?.kind==='build')return Math.max(.45,p.project.floors*1.35*E.clamp((state.day-p.project.start)/(p.project.end-p.project.start),.025,1));
 if(!p.floors)return .28;return Math.max(1.8,p.floors*(p.type==='house'?1.5:1.4))+(p.type==='house'?1.7:p.type==='office'&&p.floors>10?2.5:.65);
}
function rayBox(o,d,min,max){let near=0,far=Infinity;for(let i=0;i<3;i++){if(Math.abs(d[i])<1e-7){if(o[i]<min[i]||o[i]>max[i])return Infinity;continue;}let a=(min[i]-o[i])/d[i],b=(max[i]-o[i])/d[i];near=Math.max(near,Math.min(a,b));far=Math.min(far,Math.max(a,b));if(far<near)return Infinity;}return near;}
class World{
 constructor(canvas,onSelect,onDistrict){this.canvas=canvas;this.onSelect=onSelect;this.onDistrict=onDistrict;this.labels=document.getElementById('worldLabels');this.labelNodes=new Map();this.signature='';this.mode='orbit';this.layer='deals';this.selected=null;this.distance=185;this.azimuth=-.73;this.elev=.72;this.target=[90,0,90];this.yaw=0;this.pitch=-.04;this.pos=[30,1.65,30];this.keys={};this.drag=null;this.night=0;this.city=null;this.state=null;this.last=0;this.frame=0;this.cars=[];this.tryInit();this.bind();requestAnimationFrame(t=>this.loop(t));}
 tryInit(){let gl=this.canvas.getContext('webgl',{antialias:true,alpha:false,preserveDrawingBuffer:false});if(!gl){this.fallback=true;this.ctx=this.canvas.getContext('2d');return;}this.gl=gl;let program=gl.createProgram();gl.attachShader(program,shader(gl,gl.VERTEX_SHADER,vs));gl.attachShader(program,shader(gl,gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);this.p=program;this.loc={};for(let key of ['pos','nor','color'])this.loc[key]=gl.getAttribLocation(program,key);for(let key of ['vp','eye','fog','night'])this.loc[key]=gl.getUniformLocation(program,key);this.buffer=gl.createBuffer();this.dynamic=gl.createBuffer();gl.enable(gl.DEPTH_TEST);gl.clearDepth(1);}
 resize(){let a=this.canvas.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,1.35),w=Math.max(1,Math.round(a.width*d)),h=Math.max(1,Math.round(a.height*d));if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h;}if(this.gl)this.gl.viewport(0,0,w,h);}
 set(state,c,selected,layer){let changed=!this.city||this.city.id!==c.id||this.state!==state;this.state=state;this.city=c;this.selected=selected;this.layer=layer||this.layer;if(changed){this.target=[90,0,90];this.distance=205;this.cars=Array.from({length:30},(_,i)=>({lane:i%10,dir:i%2?1:-1,axis:i%3?0:1,t:i*18,speed:5+i%5,color:['#d7d7d0','#6c8997','#a75949','#36515b','#d5ac63'][i%5]}));}this.rebuild();this.refreshLabels();}
 rebuild(){if(!this.city||this.fallback)return;let target=this.mode==='street'?this.pos:this.target,rad=this.mode==='street'?100:Math.min(220,Math.max(105,this.distance*.85));this.meshTarget=target.slice();this.meshRadius=rad;let p=E.getLot(this.state,this.selected),m=this.mode==='interior'&&p?interiorMesh(p):cityMesh(this.city,this.state,this.layer,this.selected,this.night,target,rad);let gl=this.gl;gl.bindBuffer(gl.ARRAY_BUFFER,this.buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.a),gl.STATIC_DRAW);this.count=m.a.length/9;}
 refreshLabels(){
  if(!this.labels||!this.city)return;
  const list=this.city.lots.filter(p=>p.owned&&!p.mergedTo).map(p=>({key:'p:'+p.id,id:p.id,label:p.id===this.selected?'● OWNED · SELECTED':'● OWNED',title:p.address,kind:'owned'}));
  for(const d of E.districts(this.city)){if(!d.unlocked&&E.districts(this.city).some(a=>a.unlocked&&E.districtAdjacent(a,d)))list.push({key:'d:'+d.id,id:d.id,label:'🔒 '+d.name.split(' · ')[0],title:d.name+' · '+E.money(d.cost),kind:'locked'});}
  const selected=E.getLot(this.state,this.selected);if(selected&&!selected.owned)list.unshift({key:'s:'+selected.id,id:selected.id,label:'SELECTED',title:selected.address,kind:'selected'});
  const sig=list.map(x=>x.key).join('|')+'|'+this.selected;
  if(sig===this.signature)return;this.signature=sig;this.labels.replaceChildren();this.labelNodes.clear();
  for(const item of list){let b=document.createElement('button');b.className='world-label '+item.kind;b.title=item.title;b.setAttribute('aria-label',item.title);b.textContent=item.label;b.addEventListener('click',()=>{if(item.kind!=='locked'){let p=E.getLot(this.state,item.id);if(p)this.onSelect(p);}else this.onDistrict?.(E.districts(this.city).find(d=>d.id===item.id));});this.labels.append(b);this.labelNodes.set(item.key,{...item,el:b});}
 }
 positionLabels(){
  if(!this.labels)return;const rect=this.canvas.getBoundingClientRect(),width=rect.width,height=rect.height;let displayed=0;
  for(const item of this.labelNodes.values()){let pos;if(item.kind!=='locked'){let p=E.getLot(this.state,item.id);if(p)pos=[p.x*B,parcelHeight(p,this.state)+1.6,p.z*B];}else{let d=E.districts(this.city).find(d=>d.id===item.id);if(d)pos=[(d.x+(d.w-1)/2)*B,1.2,(d.z+(d.h-1)/2)*B];}
   let show=!!(pos&&this.mode==='orbit'&&!this.fallback&&this.vp);if(show){let v=transform(this.vp,pos),x=(v[0]/v[3]*.5+.5)*width,y=(-v[1]/v[3]*.5+.5)*height;show=v[3]>0&&x>22&&x<width-22&&y>70&&y<height-32&&(item.kind!=='locked'?displayed<36:this.distance>160&&displayed<44);if(show){item.el.style.left=x+'px';item.el.style.top=y+'px';displayed++;}}
   item.el.style.display=show?'':'none';
  }
 }
 modeTo(mode){if(mode==='interior'&&!this.selected)return;this.mode=mode;if(mode==='street'){let p=E.getLot(this.state,this.selected);if(p)this.pos=[p.x*B,1.75,p.z*B+9.6];else this.pos=[10,1.75,10];this.yaw=Math.PI;this.pitch=0;}if(mode==='interior'){this.pos=[0,1.65,5.2];this.yaw=Math.PI;this.pitch=-.04;}this.rebuild();this.positionLabels();}
 focus(p){if(!p)return;this.target=[p.x*B,0,p.z*B];this.distance=75;if(this.mode==='street'){this.pos=[p.x*B,1.75,p.z*B+9.6];this.yaw=Math.PI;}else if(this.mode==='interior')this.modeTo('orbit');this.rebuild();}
 focusDistrict(d){if(!d)return;this.mode='orbit';this.target=[(d.x+(d.w-1)/2)*B,0,(d.z+(d.h-1)/2)*B];this.distance=d.id==='core'?205:142;this.rebuild();}
 reset(){if(!this.city)return;this.target=[90,0,90];this.distance=205;this.azimuth=-.73;this.elev=.72;this.modeTo('orbit');}
 metro(){if(!this.city)return;const b=E.bounds(this.city);this.target=[(b.minX+b.maxX)*B/2,0,(b.minZ+b.maxZ)*B/2];this.distance=Math.max((b.maxX-b.minX+1)*B,(b.maxZ-b.minZ+1)*B)*1.48;this.elev=1.20;this.modeTo('orbit');}
 bind(){let el=this.canvas;el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);this.drag={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,button:e.button};});el.addEventListener('pointermove',e=>{if(!this.drag)return;let dx=e.clientX-this.drag.x,dy=e.clientY-this.drag.y;this.drag.x=e.clientX;this.drag.y=e.clientY;if(this.mode==='orbit'){if(e.shiftKey||this.drag.button===2){let f=this.distance*.002;this.target[0]-=(dx*Math.cos(this.azimuth)+dy*Math.sin(this.azimuth))*f;this.target[2]+=(dx*Math.sin(this.azimuth)-dy*Math.cos(this.azimuth))*f;}else{this.azimuth-=dx*.007;this.elev=E.clamp(this.elev+dy*.006,.22,1.35);}}else{this.yaw-=dx*.004;this.pitch=E.clamp(this.pitch-dy*.004,-1.2,1.2);}});el.addEventListener('pointerup',e=>{let d=this.drag;this.drag=null;if(d&&Math.hypot(e.clientX-d.sx,e.clientY-d.sy)<5)this.pick(e);});el.addEventListener('contextmenu',e=>e.preventDefault());el.addEventListener('wheel',e=>{e.preventDefault();if(this.mode==='orbit')this.distance=E.clamp(this.distance*Math.exp(e.deltaY*.001),23,2400);else this.pos=add(this.pos,mul([Math.sin(this.yaw),0,Math.cos(this.yaw)],-e.deltaY*.015));},{passive:false});window.addEventListener('keydown',e=>{if(['INPUT','SELECT','TEXTAREA','BUTTON'].includes(document.activeElement?.tagName))return;if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(e.key.toLowerCase())){this.keys[e.key.toLowerCase()]=true;if(this.mode!=='orbit')e.preventDefault();}});window.addEventListener('keyup',e=>delete this.keys[e.key.toLowerCase()]);window.addEventListener('blur',()=>this.keys={});}
 pick(e){
  if(!this.city||this.mode==='interior')return;const rect=this.canvas.getBoundingClientRect(),b=E.bounds(this.city),selectAt=(x,z)=>{let p=this.city.lots.find(p=>p.x===x&&p.z===z);if(p)this.onSelect(p);else{let d=E.districtAt(this.city,x,z);if(d&&!d.unlocked)this.onDistrict?.(d);}};
  if(this.fallback){selectAt(b.minX+Math.floor((e.clientX-rect.left)/rect.width*(b.maxX-b.minX+1)),b.minZ+Math.floor((e.clientY-rect.top)/rect.height*(b.maxZ-b.minZ+1)));return;}
  if(!this.eye||!this.look)return;
  const forward=norm(sub(this.look,this.eye)),right=norm(cross(forward,[0,1,0])),up=cross(right,forward),tan=Math.tan((this.mode==='orbit'?.74:1.10)/2),nx=(2*(e.clientX-rect.left)/rect.width-1)*tan*(rect.width/rect.height),ny=(1-2*(e.clientY-rect.top)/rect.height)*tan,ray=norm(add(add(forward,mul(right,nx)),mul(up,ny)));
  let best=null,bestT=Infinity;
  for(const p of this.city.lots){if(p.mergedTo||!p.floors&&!p.project)continue;let r=E.rng(this.city.seed+p.x*131+p.z*761+30),w=p.type==='house'?6+r()*2:9+r()*4,d=p.type==='house'?7+r()*2:9+r()*3,bx=p.x*B+(r()-.5)*(p.type==='house'?2.6:1.3),bz=p.z*B-1.2+(r()-.5)*1.3;if(p.project?.kind==='build'){w=10;d=10;bx=p.x*B;bz=p.z*B;}let t=rayBox(this.eye,ray,[bx-w/2-.3,.12,bz-d/2-.3],[bx+w/2+.3,parcelHeight(p,this.state),bz+d/2+.3]);if(t<bestT){bestT=t;best=p;}}
  if(best&&Number.isFinite(bestT)){this.onSelect(best);return;}
  if(ray[1]<-.001){let t=(.22-this.eye[1])/ray[1];if(t>=0){let px=this.eye[0]+ray[0]*t,pz=this.eye[2]+ray[2]*t;selectAt(Math.round(px/B),Math.round(pz/B));}}
 }
 drawBuffer(buffer,count){let gl=this.gl;gl.bindBuffer(gl.ARRAY_BUFFER,buffer);for(let [k,off] of [['pos',0],['nor',12],['color',24]]){gl.enableVertexAttribArray(this.loc[k]);gl.vertexAttribPointer(this.loc[k],3,gl.FLOAT,false,36,off);}gl.drawArrays(gl.TRIANGLES,0,count);}
 traffic(dt){let m=new Mesh(), max=10*B-10;for(let car of this.cars){car.t=(car.t+dt*car.speed)%max;let a=car.lane*B+10+(car.dir>0?1.3:-1.3),b=car.dir>0?car.t-8:max-car.t-8;let x=car.axis?a:b,z=car.axis?b:a,w=car.axis?1.06:2.25,d=car.axis?2.25:1.06;m.box(x,.12,z,w,.49,d,car.color);m.box(x,.61,z,w*.72,.36,d*.63,'#354e59');}
 if(this.mode==='street')for(let i=0;i<14;i++){let z=((i*11+this.frame*.012)%max)-8,x=(i%10)*B+7; m.box(x,.2,z,.34,.82,.33,['#41677b','#b78053','#6f756a'][i%3]);m.box(x,.99,z,.28,.28,.28,'#c5a88c');}
 return m;}
 loop(t){let dt=Math.min(.05,(t-this.last)/1000||.016);this.last=t;this.frame++;if(!this.canvas.offsetWidth||!this.canvas.offsetHeight){requestAnimationFrame(x=>this.loop(x));return;}this.resize();if(this.city){
 if(this.mode!=='orbit'){let f=[Math.sin(this.yaw),0,Math.cos(this.yaw)],r=[Math.cos(this.yaw),0,-Math.sin(this.yaw)],d=[0,0,0],k=this.keys;if(k.w||k.arrowup)d=add(d,f);if(k.s||k.arrowdown)d=sub(d,f);if(k.d||k.arrowright)d=add(d,r);if(k.a||k.arrowleft)d=sub(d,r);let next=add(this.pos,mul(norm(d),dt*5));if(this.mode==='interior'){next[0]=E.clamp(next[0],-6,6);next[2]=E.clamp(next[2],-5.6,5.7);}else{let b=E.bounds(this.city);next[0]=E.clamp(next[0],b.minX*B-9,b.maxX*B+9);next[2]=E.clamp(next[2],b.minZ*B-9,b.maxZ*B+9);let district=E.districtAt(this.city,Math.round(next[0]/B),Math.round(next[2]/B));if(!district?.unlocked)next=this.pos;let p=this.city.lots.find(p=>p.x===Math.round(next[0]/B)&&p.z===Math.round(next[2]/B));if(p&&p.floors&&p.type!=='park'&&Math.abs(next[0]-p.x*B)<5.2&&Math.abs(next[2]-p.z*B)<5.2)next=this.pos;}this.pos=next;}
 if(this.fallback)this.drawFallback();else{
 let eye,target;if(this.mode==='orbit'){eye=add(this.target,[this.distance*Math.cos(this.elev)*Math.sin(this.azimuth),this.distance*Math.sin(this.elev),this.distance*Math.cos(this.elev)*Math.cos(this.azimuth)]);target=this.target;}else{eye=this.pos;target=add(eye,[Math.sin(this.yaw)*Math.cos(this.pitch),Math.sin(this.pitch),Math.cos(this.yaw)*Math.cos(this.pitch)]);}
 let gl=this.gl,fog=this.night?[.12,.19,.24]:[.66,.78,.84];this.eye=eye;this.look=target;this.vp=matmul(perspective(this.mode==='orbit'?.74:1.10,this.canvas.width/this.canvas.height,.1,3500),lookAt(eye,target));gl.clearColor(...fog,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(this.p);gl.uniformMatrix4fv(this.loc.vp,false,this.vp);gl.uniform3fv(this.loc.eye,eye);gl.uniform3fv(this.loc.fog,fog);gl.uniform1f(this.loc.night,this.night);this.drawBuffer(this.buffer,this.count||0);
 if(this.mode!=='interior'){let m=this.traffic(dt);gl.bindBuffer(gl.ARRAY_BUFFER,this.dynamic);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.a),gl.DYNAMIC_DRAW);this.drawBuffer(this.dynamic,m.a.length/9);}
 }if(this.frame%5===0)this.positionLabels();if(this.frame%35===0&&!this.drag&&!this.fallback&&this.mode!=='interior'){let q=this.mode==='street'?this.pos:this.target;if(this.meshTarget&&Math.hypot(q[0]-this.meshTarget[0],q[2]-this.meshTarget[2])>60)this.rebuild();}}requestAnimationFrame(x=>this.loop(x));}
 drawFallback(){let ctx=this.ctx;if(!ctx)return;let w=this.canvas.width,h=this.canvas.height,b=E.bounds(this.city),cw=w/(b.maxX-b.minX+1),ch=h/(b.maxZ-b.minZ+1);ctx.fillStyle='#293f42';ctx.fillRect(0,0,w,h);for(let d of E.districts(this.city)){if(d.unlocked)continue;ctx.fillStyle='#455a57';ctx.fillRect((d.x-b.minX)*cw+1,(d.z-b.minZ)*ch+1,d.w*cw-2,d.h*ch-2);ctx.strokeStyle=E.districts(this.city).some(a=>a.unlocked&&E.districtAdjacent(a,d))?'#c9aa6b':'#617774';ctx.strokeRect((d.x-b.minX)*cw+1,(d.z-b.minZ)*ch+1,d.w*cw-2,d.h*ch-2);if(cw>14){ctx.fillStyle='#d4ddcf';ctx.font='10px sans-serif';ctx.fillText(d.name.split(' · ')[0],(d.x-b.minX+.18)*cw,(d.z-b.minZ+.65)*ch);}}
 for(let p of this.city.lots){const x=(p.x-b.minX)*cw,z=(p.z-b.minZ)*ch;ctx.fillStyle=p.owned?'#2ee7aa':p.listed?'#b99956':E.types[p.type].color;ctx.fillRect(x+1,z+1,cw-2,ch-2);if(cw>28){ctx.fillStyle='#142e34';ctx.font='10px sans-serif';ctx.fillText(p.owned?'OWN':p.type.slice(0,4),x+4,z+12);}if(p.id===this.selected){ctx.strokeStyle='#fff2b4';ctx.lineWidth=2;ctx.strokeRect(x+1,z+1,cw-2,ch-2);}}}

}
root.EmpireWorld=World;
})(window);
