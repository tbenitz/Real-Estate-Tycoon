const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const elements=new Map(),listeners={},windowListeners={};
const cls=()=>({add(){},remove(){},toggle(){}});
const element=id=>({id,innerHTML:'',textContent:'',value:id==='name'?'Test':'',className:'',classList:cls(),scrollTop:0,focus(){},setSelectionRange(){},addEventListener(){},style:{},append(){},click(){}});
const doc={getElementById(id){if(!elements.has(id))elements.set(id,element(id));return elements.get(id)},querySelector(){return this.getElementById('workspace')},addEventListener(k,fn){listeners[k]=fn},createElement(){return element('created')},hidden:false};
const world={mode:'orbit',distance:205,set(){},focus(){},focusDistrict(){},metro(){},modeTo(m){this.mode=m},reset(){}};
let saved;const ctx={console,document:doc,innerWidth:1366,innerHeight:768,localStorage:{getItem(){return null},setItem(k,v){saved=JSON.parse(v)}},addEventListener(k,fn){windowListeners[k]=fn},setInterval(){},setTimeout(){},clearTimeout(){},EmpireWorld:function(){return world},Math,Intl,Date,Promise,JSON,Blob,URL};ctx.window=ctx;ctx.globalThis=ctx;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'engine.js'),'utf8'),ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,'app.js'),'utf8'),ctx);
const act=(a,v='')=>listeners.click({target:{closest(){return {dataset:{act:a,v},disabled:false}}}});
(async()=>{
 await Promise.resolve();await Promise.resolve();await new Promise(r=>setImmediate(r));
 assert.match(doc.getElementById('modal').innerHTML,/Start your empire/);
 act('start');assert.equal(saved.version,2);assert.match(doc.getElementById('inspector').innerHTML,/PROPERTY DETAILS/);
 for(let v of ['regions','deals','portfolio','contracts','skills','company','finance','relations','news','city']){act('view',v);if(v!=='city')assert.ok(doc.getElementById('page').innerHTML.length>50,v);}
 for(let v of ['overview','operations','finance','history']){act('propertyTab',v);assert.ok(doc.getElementById('inspector').innerHTML.length>200);}
 act('buy','loan');assert(saved.cities[0].lots.find(p=>p.x===1&&p.z===1).owned);assert.match(doc.getElementById('inspector').innerHTML,/YOUR PROPERTY/);
 for(let v of ['overview','operations','finance','history'])act('propertyTab',v);
 act('view','regions');assert.match(doc.getElementById('page').innerHTML,/district-grid/);assert.match(doc.getElementById('page').innerHTML,/Unlock neighborhood/);
 act('view','deals');act('page',1);assert.match(doc.getElementById('page').innerHTML,/Page 2/);
 act('view','contracts');let mid=saved.missions.find(m=>m.status==='open').id;act('accept',String(mid));assert.match(doc.getElementById('page').innerHTML,/My contracts/);
 act('view','skills');act('tree','construction');act('skillTier','1');assert.match(doc.getElementById('page').innerHTML,/RANK 6/);
 for(let section of ['team','recruit','personal','achievements']){act('view','company');act('subpage',section);assert.ok(doc.getElementById('page').innerHTML.length>200)}
 act('view','finance');act('subpage','ledger');assert.match(doc.getElementById('page').innerHTML,/Transaction ledger/);
 act('view','relations');act('subpage','opportunities');assert.match(doc.getElementById('page').innerHTML,/Community forum/);
 act('view','news');act('subpage','articles');assert.match(doc.getElementById('page').innerHTML,/News feed/);
 act('ownership');assert.match(doc.getElementById('cityQuick').innerHTML,/1 owned/);
 console.log('PASS: UI controller onboarding, map, all ten navigation views, property tabs, owned purchase, paginated listings, mission flow, skill tiers and management subpages (DOM stub).');
})().catch(e=>{console.error(e);process.exit(1)});
