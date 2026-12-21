const assert=require('node:assert/strict');
require('./engine.js');
const E=globalThis.Empire;
let s=E.newGame(0,'Test',1234);
assert.equal(E.city(s).lots.length,100);
assert.equal(s.cash,5000);
assert.equal(Object.values(E.trees).reduce((n,t)=>n+t[1].length,0),160);
for(let i=0;i<5;i++){
 let m=s.missions.find(m=>m.status==='open'&&m.kind==='job');
 assert.equal(E.accept(s,m),null); E.step(s,m.duration);assert.equal(m.status,'ready');let cash=s.cash;assert.equal(E.claim(s,m),null);assert.equal(s.cash,cash+m.reward);
}
let p=E.city(s).lots.find(p=>p.x===1&&p.z===1);
assert.equal(E.buy(s,p,true),null);assert(p.owned&&p.loan>0);
assert.equal(E.renovate(s,p,'paint'),null);E.step(s,2);assert(!p.project&&p.condition>45);
for(let i=0;i<5;i++)if(p.occupancy<99)assert.equal(E.lease(s,p),null);
assert(p.occupancy>=85);
while(s.day%30!==0){if(s.event)E.resolveEvent(s,'ignore');E.step(s,1);}
assert(s.ledger.some(l=>l.label==='Monthly property cash flow'));
const serialized=JSON.parse(JSON.stringify(s));assert.equal(E.netWorth(serialized),E.netWorth(s));
s.cash=150000;s.level=10;assert.equal(E.expand(s,'edge'),null);assert.equal(E.city(s).lots.length,144);assert.equal(E.expand(s,'new','Harbor','Growth'),null);assert.equal(s.cities.length,2);
assert(E.owned(s).some(q=>q.id===p.id));
let lot=E.city(s).lots.find(q=>q.type==='land');lot.listed=true;s.cash=250000;
assert.equal(E.buy(s,lot,false),null);
let type=lot.zone==='Industrial'?'warehouse':lot.zone==='Commercial'?'retail':'house';
assert.equal(E.build(s,lot,type,1,'Standard','Brick','Modular'),null);
while(lot.project){if(s.event)E.resolveEvent(s,'ignore');E.step(s,1);}
assert.equal(lot.type,type);assert(lot.units>0);
console.log('PASS: 100 lots, 160 skills, paid missions, purchase, loan, renovation, lease, monthly cash flow, save roundtrip, expansion, construction.');
