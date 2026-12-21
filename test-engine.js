const assert=require('node:assert/strict');
require('./engine.js');
const E=globalThis.Empire;
let s=E.newGame(0,'Test',1234);
assert.equal(E.city(s).lots.length,100);
assert.equal(s.version,2);
assert.equal(E.districts(E.city(s)).length,33);
assert.deepEqual(E.bounds(E.city(s)),{minX:-10,minZ:-10,maxX:19,maxZ:19});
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
s.cash=150000;s.level=10;
const c=E.city(s),originalIds=c.lots.map(p=>p.id),px=p.x,pz=p.z;
const far=c.districts.find(d=>d.ring===2&&!c.districts.some(a=>a.unlocked&&E.districtAdjacent(a,d)));
assert.match(E.unlockDistrict(s,far.id),/adjoining/);
const nearby=c.districts.find(d=>E.unlockStatus(s,d).ok),beforeCash=s.cash;
assert.equal(E.unlockDistrict(s,nearby.id),null);
assert.equal(s.cash,beforeCash-nearby.cost);
assert.equal(E.city(s).lots.length,125);
assert.equal(s.cities.length,1);assert.equal(s.activeCity,c.id);
assert.equal(E.getLot(s,p.id).x,px);assert.equal(E.getLot(s,p.id).z,pz);
assert.deepEqual(c.lots.slice(0,100).map(p=>p.id),originalIds);
assert(E.owned(s).some(q=>q.id===p.id));
assert.equal(E.unlockDistrict(s,nearby.id),'Already unlocked');
assert.equal(c.lots.filter(q=>q.district===nearby.id).length,25);
let lot=c.lots.find(q=>q.district===nearby.id&&q.type==='land');lot.listed=true;s.cash=250000;
assert.equal(E.buy(s,lot,false),null);
let type=lot.zone==='Industrial'?'warehouse':lot.zone==='Commercial'?'retail':'house';
assert.equal(E.build(s,lot,type,1,'Standard','Brick','Modular'),null);
while(lot.project){if(s.event)E.resolveEvent(s,'ignore');E.step(s,1);}
assert.equal(lot.type,type);assert(lot.units>0);
// Existing campaign data migrates without losing holdings, debt, or coordinates.
const legacy=JSON.parse(JSON.stringify(s));legacy.version=1;delete legacy.cities[0].districts;
const originalOwned=E.owned(legacy).map(q=>[q.id,q.x,q.z,q.loan]);E.setupMetro(legacy);
assert.equal(legacy.version,2);assert.deepEqual(E.owned(legacy).map(q=>[q.id,q.x,q.z,q.loan]),originalOwned);
assert.equal(new Set(E.city(legacy).lots.map(q=>q.id)).size,E.city(legacy).lots.length);
const saved=JSON.parse(JSON.stringify(s));E.setupMetro(saved);assert.equal(E.city(saved).lots.length,125);assert.equal(E.owned(saved).length,E.owned(s).length);
let big=E.newGame(0,'Big',999);big.level=30;big.cash=10000000;
let unlocked=0;while(true){const next=E.districts(E.city(big)).find(d=>E.unlockStatus(big,d).ok);if(!next)break;assert.equal(E.unlockDistrict(big,next.id),null);unlocked++;}
assert.equal(unlocked,32);assert.equal(E.city(big).lots.length,900);assert.equal(big.cities.length,1);
assert.equal(new Set(E.city(big).lots.map(q=>q.x+','+q.z)).size,900);

console.log('PASS: 100 lots, 160 skills, paid missions, purchase, loan, renovation, lease, monthly cash flow, save roundtrip, same-map adjacent district expansion, construction, legacy migration, all 900 parcels.');
