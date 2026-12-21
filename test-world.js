const assert=require('node:assert/strict');
global.window=global;global.document={getElementById:()=>null,activeElement:null};
global.addEventListener=()=>{};global.requestAnimationFrame=()=>{};
require('./engine.js');require('./world.js');
let captured;
const gl={VERTEX_SHADER:1,FRAGMENT_SHADER:2,COMPILE_STATUS:3,LINK_STATUS:4,ARRAY_BUFFER:5,STATIC_DRAW:6,DYNAMIC_DRAW:7,DEPTH_TEST:8,
 createProgram:()=>({}),createShader:()=>({}),shaderSource(){},compileShader(){},getShaderParameter:()=>true,attachShader(){},linkProgram(){},getProgramParameter:()=>true,useProgram(){},getAttribLocation:()=>1,getUniformLocation:()=>1,createBuffer:()=>({}),enable(){},clearDepth(){},bindBuffer(){},
 bufferData(_target,data){captured=data;},viewport(){}};
const canvas={getContext:()=>gl,addEventListener(){},getBoundingClientRect:()=>({left:0,top:0,width:1000,height:600})};
const E=Empire,s=E.newGame(0,'Test',1234),c=E.city(s),p=c.lots.find(q=>q.x===1&&q.z===1);
let picked=null,district=null;const world=new EmpireWorld(canvas,q=>picked=q,d=>district=d);
world.set(s,c,p.id,'deals');assert(captured.length>1000);assert(captured.every(Number.isFinite));
world.eye=[20,22,60];world.look=[20,2,20];world.pick({clientX:500,clientY:300});assert.equal(picked?.id,p.id);
const d=c.districts.find(d=>!d.unlocked&&d.x===0&&d.z===-5);const x=(d.x+2)*20,z=(d.z+2)*20;
world.eye=[x,80,z+60];world.look=[x,0,z];world.pick({clientX:500,clientY:300});assert.equal(district?.id,d.id);
s.cash=100000;s.level=5;assert.equal(E.unlockDistrict(s,d.id),null);world.set(s,c,p.id,'owned');assert(captured.every(Number.isFinite));
world.focusDistrict(d);assert.equal(world.target[0],x);assert.equal(world.target[2],z);
console.log('PASS: finite WebGL vertex buffers for core and unlocked district, exact building ray hit, locked district hit and camera focus (mock GL).');
