/* Property Empire — deterministic economic simulation. No server or dependencies. */
(function(root){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), round=v=>Math.round(v), money=v=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(v), short=v=>v<0?'-'+short(-v):v>=1e9?'$'+(v/1e9).toFixed(2)+'B':v>=1e6?'$'+(v/1e6).toFixed(2)+'M':v>=1000?'$'+(v/1000).toFixed(1)+'k':money(v);
const pick=(a,r)=>a[Math.floor(r()*a.length)];
function rng(seed){let x=seed>>>0;return()=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return x/4294967296;};}
const streets=['Willow','Briar','Riverside','Cedar','Union','Maple','Market','Lake','Northgate','Foundry','Summit','Garden','Broad','Oak','Harbor','Pine'];
const names=['Avery Morgan','Jordan Reyes','Eleanor Shaw','Cameron Walsh','Maya Chen','Oscar Quinn','Riley Brooks','Sofia Cruz','Noah Patel','Ada Bennett','Marcus Lee','Lena Foster','Eli Dawson','Nina Park','Sam Ellis'];
const backgrounds=[
['Construction worker','construction','Renovations and building costs reduced.'],['Real estate agent','realEstate','Better purchase negotiations and listings.'],['Accountant','finance','Better loans and lower operating expenses.'],['Former politician','influence','Stronger city hall relationships.'],['Business graduate','management','Employees work more efficiently.'],['Street hustler','underground','Access to fictional high-risk contacts.'],['Architect','architecture','More efficient construction and design.'],['Entrepreneur','marketing','Higher contract rewards and demand.']];
const trees={
realEstate:['Real Estate','Market analysis|Negotiator|Deal scout|Private listings|Valuation|Auction specialist|Lease broker|Due diligence|Land assembler|Distress specialist|Portfolio strategy|Commercial agent|Acquisition team|Market intelligence|Regional broker|Competitive bidder|Partnership network|Asset strategist|Portfolio master|Market dominance'],
construction:['Construction','Handyman|Painter|Repair specialist|Material buyer|Site supervisor|Contractor|Safety planning|Project scheduler|Efficient crew|Structural engineering|Renovation expert|Supply chain|Prefab systems|Construction firm|High-rise crew|Industrial projects|Risk controller|Project director|Megaproject team|Master developer'],
finance:['Finance','Budgeting|Credit expert|Expense controller|Loan analyst|Mortgage broker|Capital allocator|Cash reserve|Tax planning|Debt restructuring|Investment partner|Financial analyst|Risk hedger|Fund manager|Private equity|Acquisition finance|Corporate treasurer|Capital markets|Regional fund|Investment bank|Financial empire'],
management:['Management','Recruitment|Delegation|Training|Workload planner|Property supervisor|Operations lead|Quality manager|Department head|Retention|Regional manager|Project lead|Team director|Company office|Executive hiring|Subsidiaries|Operations automation|Strategic planning|Corporate director|CEO network|Corporate network'],
influence:['Influence','Networking|Public hearing|Council contacts|Community liaison|Permit advisor|Policy analyst|Local champion|Development advocate|Government relations|Regional connections|Planning commission|Public partnership|Infrastructure grants|Civic leadership|Transit proposals|Regional planning|Public affairs team|City partnership|Economic development|Regional influence'],
underground:['Underground','Street contacts|Risk awareness|Private network|Discreet referrals|Insider access|Reputation guard|Exit strategy|Controversial offers|Due diligence|Risk management|Legal reserve|Crisis contacts|Faction diplomacy|Exposure control|Conflict specialist|Private syndicate|Negotiated exit|Network director|Shadow broker|Shadow network'],
marketing:['Marketing & PR','Advertising|Tenant outreach|Market research|Brand design|Community event|Reputation builder|Media relations|Commercial leasing|Customer care|Crisis management|Luxury marketing|Regional campaign|Brand portfolio|Sustainability PR|Public statements|National press|Investor relations|Corporate communications|Global brand|Media presence'],
architecture:['Architecture','Residential design|Floor planning|Efficient layout|Facade design|Parking design|Mixed-use design|Apartment blocks|Commercial systems|Urban design|High-rise design|Green building|Adaptive reuse|Tower engineering|Hotel design|Transit design|Master planning|Infrastructure design|Skyline design|Mega complex|Megaprojects']};
for(const k in trees)trees[k]=[trees[k][0],trees[k][1].split('|')];
const types={
house:{label:'Single-family home',zone:'Residential',floors:2,cost:8500,rent:1520,units:1,color:'#d9b59a'},
apartments:{label:'Apartment building',zone:'Residential',floors:8,cost:8400,rent:1050,units:4,color:'#b0a9a0'},
retail:{label:'Retail center',zone:'Commercial',floors:3,cost:12500,rent:2800,units:2,color:'#c7a48b'},
office:{label:'Office tower',zone:'Commercial',floors:20,cost:15500,rent:2400,units:3,color:'#819eab'},
warehouse:{label:'Warehouse',zone:'Industrial',floors:2,cost:14500,rent:5600,units:1,color:'#a2a8a6'},
hotel:{label:'Hotel',zone:'Mixed-use',floors:20,cost:17000,rent:1280,units:5,color:'#c8b3a1'},
mixed:{label:'Mixed-use complex',zone:'Mixed-use',floors:30,cost:19000,rent:1950,units:4,color:'#b7c8ca'},
land:{label:'Vacant land',zone:'Residential',floors:0,cost:0,rent:0,units:0,color:'#86936c'},
park:{label:'Public park',zone:'Public',floors:0,cost:0,rent:0,units:0,color:'#4e8e65'}};
const regionNames=['Ashford','Mariner Bay','Redwood Valley','Silver Summit','Port Meridian','Crescent Hills','Lakehaven','Northstar','Golden Plains'];
const marketKinds=['Balanced','Coastal','Mountain','Industrial','Growth','Recession'];
function makeCity(id,seed,name,kind='Balanced',size=10){
 let r=rng(seed), lots=[], center=(size-1)/2, prosperity=kind==='Recession'?.78:kind==='Growth'?1.18:1;
 for(let z=0;z<size;z++)for(let x=0;x<size;x++){
  let d=Math.hypot(x-center,z-center), v=r(), type=d<2.8?(v<.42?'office':v<.65?'mixed':v<.82?'retail':'apartments'):z>size-3&&x>size/2?(v<.72?'warehouse':v<.9?'land':'retail'):d<4?(v<.48?'apartments':v<.68?'retail':v<.9?'house':'park'):(v<.72?'house':v<.87?'land':'park');
  if(x===1&&z===1)type='house';
  let t=types[type], floors=type==='office'||type==='mixed'?round(5+r()*14):type==='apartments'?round(2+r()*4):type==='hotel'?8:t.floors?type==='house'?1+Math.floor(r()*2):1:0;
  let condition=x===1&&z===1?45:round(48+r()*48), desirability=round(clamp(92-d*7+r()*16,35,98)), base=type==='park'?0:type==='land'?round((11500+desirability*310)*prosperity/100)*100:round((type==='house'?30000+desirability*650:type==='warehouse'?98000+desirability*1400:55000+floors*t.cost*1.8+desirability*1100)*prosperity*(.65+condition/250)/100)*100;
  if(x===1&&z===1)base=24000;
  const zone=type==='land'? (z>size-3&&x>size/2?'Industrial':d<3?'Mixed-use':'Residential'):t.zone;
  let listed=type!=='park'&&(x===1&&z===1||r()<.40), units=type==='house'?1:Math.max(0,round(floors*t.units)), rent=round(t.rent*(.58+desirability/185)*(condition/180+.55)*prosperity/10)*10;
  lots.push({id:id+'-'+x+'-'+z,x,z,address:(100+z*100+x*2)+' '+streets[(z+id)%streets.length]+' '+(x%3===0?'Ave':'St'),type,zone,floors,style:pick(['Brick','Modern glass','Stone','Contemporary'],r),condition,desirability,base,owner:type==='park'?'City of '+name:pick(names,r),listed,asking:round(base*(.88+r()*.25)/100)*100,units,rent,occupancy:type==='land'||type==='park'?0:round(65+r()*32),satisfaction:round(48+r()*40),loan:0,rate:0,project:null,owned:false,history:[],upgrades:[],mergedTo:null});
 }
 let starter=lots.find(p=>p.x===1&&p.z===1); starter.asking=24000;starter.listed=true;starter.owner='Eleanor Shaw';starter.rent=1050;starter.occupancy=0;
 return {id,name,kind,seed,size,lots,population:round(size*size*84*prosperity),market:{Residential:prosperity,Commercial:prosperity,Industrial:prosperity,'Mixed-use':prosperity},trend:[100],cycle:'Stable',rivals:[{name:'Meridian Holdings',count:6,cash:400000},{name:'Northline Development',count:4,cash:260000}]};
}
// One persistent metropolitan area. The starter core and every neighborhood share world coordinates.
const DISTRICT_SIZE=5;
const districtDescriptors={
 North:['Northgate','Cedar Heights','Pine Ridge','Summit Terrace'],
 South:['Southbank','Foundry Quarter','Garden District','Southfields'],
 West:['Westwood','Riverside','Willow Park','Oak Meadows'],
 East:['East Market','Harbor Point','Lakeview','Union Square'],
 Northwest:['Briar Ridge','Maple Grove','Crestwood','Redwood'],
 Northeast:['North Market','Cedar Cross','Highland','Broadway'],
 Southwest:['Old Mill','Westgate','Cottonwood','River Bend'],
 Southeast:['Industrial Park','Copper Works','Meridian','Sunset'],
};
const districtContains=(d,x,z)=>x>=d.x&&z>=d.z&&x<d.x+d.w&&z<d.z+d.h;
const districts=c=>c.districts||[];
const districtAt=(c,x,z)=>districts(c).find(d=>districtContains(d,x,z));
const districtOf=(s,p)=>p?districtAt(city(s),p.x,p.z):null;
const bounds=c=>{const ds=districts(c);return ds.length?{minX:Math.min(...ds.map(d=>d.x)),minZ:Math.min(...ds.map(d=>d.z)),maxX:Math.max(...ds.map(d=>d.x+d.w-1)),maxZ:Math.max(...ds.map(d=>d.z+d.h-1))}:{minX:0,minZ:0,maxX:c.size-1,maxZ:c.size-1};};
const districtAdjacent=(a,b)=>((a.x+a.w===b.x||b.x+b.w===a.x)&&Math.max(a.z,b.z)<Math.min(a.z+a.h,b.z+b.h))||((a.z+a.h===b.z||b.z+b.h===a.z)&&Math.max(a.x,b.x)<Math.min(a.x+a.w,b.x+b.w));
function describeDistrict(x,z,seed){
 const horiz=x<0?'West':x>=10?'East':'',vert=z<0?'North':z>=10?'South':'';
 const dir=vert+horiz.toLowerCase();const direction=vert&&horiz?dir:vert||horiz;
 const list=districtDescriptors[direction]||['Ashford Heights','Ashford Green','Ashford Exchange','Ashford Point'];
 const ring=Math.max(x<0?-x/5:x>=10?1+(x-10)/5:0,z<0?-z/5:z>=10?1+(z-10)/5:0);
 const r=rng((seed+Math.imul(x+61,8191)+Math.imul(z+97,131071))>>>0);
 const variant=Math.abs(Math.floor(x/5)*13+Math.floor(z/5)*7)%list.length;
 const theme=direction==='Southeast'||(z>=10&&x>=5)?'Industrial':(x>=10&&z>=0&&z<10)||direction==='Northeast'&&r()>.5?'Commercial':direction==='West'||direction==='Southwest'?'Riverside':r()<.25?'Mixed-use':'Residential';
 return {id:'district:'+x+':'+z,x,z,w:5,h:5,name:list[variant]+' · '+(x<0?'W':x>=10?'E':'C')+(z<0?'N':z>=10?'S':'C')+ring,theme,ring,unlocked:false,cost:round((ring===1?10000:25000+(ring-2)*17500)*(theme==='Commercial'?1.5:theme==='Industrial'?1.15:1)*(0.9+r()*.2)/500)*500,level:ring===1?2:5+(ring-2)*3};
}
function createDistrictLots(c,d){
 const r=rng((c.seed+Math.imul(d.x+107,1487)+Math.imul(d.z+109,5209))>>>0),out=[];
 const taken=new Set(c.lots.map(p=>p.x+','+p.z));
 for(let z=d.z;z<d.z+d.h;z++)for(let x=d.x;x<d.x+d.w;x++){
  if(taken.has(x+','+z))continue;
  let v=r(),type=d.theme==='Industrial'?(v<.48?'warehouse':v<.8?'land':v<.9?'retail':'park'):d.theme==='Commercial'?(v<.32?'office':v<.54?'retail':v<.69?'mixed':v<.86?'apartments':v<.96?'land':'park'):d.theme==='Mixed-use'?(v<.28?'apartments':v<.5?'retail':v<.7?'house':v<.85?'land':'park'):(v<.48?'house':v<.66?'apartments':v<.86?'land':v<.95?'park':'retail');
  if(x===d.x+2&&z===d.z+2)type='land'; // at least one development site
  const t=types[type],floors=type==='house'?1+Math.floor(r()*2):type==='apartments'?2+Math.floor(r()*4):type==='office'||type==='mixed'?5+Math.floor(r()*13):t.floors?1:0;
  const condition=round(52+r()*43),desirability=round(clamp(64+r()*28-d.ring*4+(d.theme==='Riverside'?8:0),35,99));
  const base=type==='park'?0:round((type==='land'?16000+desirability*280:type==='house'?30000+desirability*620:type==='warehouse'?85000+desirability*1000:48000+floors*t.cost*1.8+desirability*920)*(.8+condition/270)/100)*100;
  const zone=type==='land'?(d.theme==='Industrial'?'Industrial':d.theme==='Commercial'?'Mixed-use':d.theme==='Mixed-use'?'Mixed-use':'Residential'):t.zone;
  const rent=round(t.rent*(.6+desirability/185)*(condition/180+.55)/10)*10;
  const num=1000+(Math.abs(z+100)*100)+(x+100);
  out.push({id:'metro-'+x+':'+z,x,z,district:d.id,address:num+' '+streets[((z*3+x)%streets.length+streets.length)%streets.length]+' '+(x%3===0?'Ave':'St'),type,zone,floors,style:pick(['Brick','Modern glass','Stone','Contemporary'],r),condition,desirability,base,owner:type==='park'?'City of '+c.name:pick(names,r),listed:type!=='park'&&(type==='land'||r()<.48),asking:round(base*(.88+r()*.25)/100)*100,units:type==='house'?1:Math.max(0,round(floors*t.units)),rent,occupancy:type==='land'||type==='park'?0:round(60+r()*36),satisfaction:round(55+r()*35),loan:0,rate:0,project:null,owned:false,history:[],upgrades:[],mergedTo:null});
 }
 return out;
}
function setupMetro(s){
 if(s.version===2&&s.cities.length===1&&s.cities[0].districts?.length)return s;
 const c=s.cities[0],old=s.cities.slice(1);
 // Existing saves and any prior expansions keep their actual properties and IDs.
 for(const former of old){const right=Math.max(...c.lots.map(p=>p.x))+1,minX=Math.min(...former.lots.map(p=>p.x)),minZ=Math.min(...former.lots.map(p=>p.z));for(const p of former.lots){p.x=right+p.x-minX;p.z=p.z-minZ;c.lots.push(p);}c.population+=former.population||0;c.rivals.push(...former.rivals);}
 c.districts=[{id:'core',x:0,z:0,w:10,h:10,name:'Central Ashford',theme:'Mixed-use',ring:0,unlocked:true,cost:0,level:1}];
 let maxX=Math.max(19,...c.lots.map(p=>p.x+5)),maxZ=Math.max(19,...c.lots.map(p=>p.z+5)),minX=Math.min(-10,...c.lots.map(p=>p.x-5)),minZ=Math.min(-10,...c.lots.map(p=>p.z-5));
 // Fresh saves: a 30x30 city footprint, including the 10x10 core.
 if(!old.length&&c.lots.every(p=>p.x>=0&&p.x<10&&p.z>=0&&p.z<10)){minX=minZ=-10;maxX=maxZ=19;}
 for(let z=Math.floor(minZ/5)*5;z<=maxZ;z+=5)for(let x=Math.floor(minX/5)*5;x<=maxX;x+=5){
  if(x>=0&&x<10&&z>=0&&z<10)continue;
  const d=describeDistrict(x,z,c.seed);d.unlocked=c.lots.some(p=>districtContains(d,p.x,p.z));c.districts.push(d);
 }
 for(const d of c.districts){if(d.unlocked&&d.id!=='core')c.lots.push(...createDistrictLots(c,d));}
 for(const p of c.lots)p.district=districtAt(c,p.x,p.z)?.id||'core';
 c.size=bounds(c).maxX-bounds(c).minX+1;s.cities=[c];s.activeCity=c.id;s.version=2;
 for(const m of s.missions)m.city=c.id;
 return s;
}
function unlockStatus(s,d){if(!d)return {ok:false,reason:'Select a neighborhood.'};if(d.unlocked)return {ok:false,reason:'Already unlocked'};if(!districts(city(s)).some(a=>a.unlocked&&districtAdjacent(a,d)))return {ok:false,reason:'Unlock an adjoining neighborhood first.'};if(s.level<d.level)return {ok:false,reason:'Requires level '+d.level};if(s.cash<d.cost)return {ok:false,reason:'Need '+money(d.cost-s.cash)+' more cash'};return {ok:true,reason:'Ready to unlock'};}
function unlockDistrict(s,id){const c=city(s),d=districts(c).find(d=>d.id===id);let status=unlockStatus(s,d);if(!status.ok)return status.reason;tx(s,-d.cost,'Neighborhood access · '+d.name);d.unlocked=true;c.lots.push(...createDistrictLots(c,d));c.population+=d.w*d.h*72;xp(s,125+d.ring*30);log(s,'Unlocked '+d.name+' — '+d.w*d.h+' more parcels on the same map.');news(s,'Ashford Ledger','City expands into '+d.name,'New property listings and jobs are now open to investors.');check(s);refreshMissions(s);return null;}
function newGame(background=0,player='Alex',seed=6021){
 let bg=backgrounds[background]||backgrounds[0],s={version:1,player:player.trim().slice(0,32)||'Alex',background:bg[0],day:1,cash:5000,credit:620,xp:0,level:1,points:3,skills:Object.fromEntries(Object.keys(trees).map(k=>[k,k===bg[1]?1:0])),seed,random:seed,cities:[makeCity(0,seed,'Ashford')],activeCity:0,rep:{Public:50,Government:bg[1]==='influence'?65:48,Business:50,Tenants:50,Media:50,Underground:bg[1]==='underground'?32:12,Environment:50},risk:0,missions:[],nextMission:1,employees:[],news:[],ledger:[],achievements:[],stats:{jobs:0,buys:0,builds:0,renovations:0,sales:0,earned:0,missions:0,peak:5000,events:0},event:null,history:[5000],campaign:0,log:[],personal:{home:'Rented apartment',office:false,heir:null},speed:0};
 log(s,'Welcome to Ashford. Start with contracts and build a deposit for 202 Briar St.');news(s,'Ashford Ledger','Local market holds steady','Small contractors are in demand as owners prepare older properties for new tenants.');setupMetro(s);refreshMissions(s);return s;
}
function random(s){s.random=(Math.imul(1664525,s.random)+1013904223)>>>0;return s.random/4294967296;}
const city=s=>s.cities.find(c=>c.id===s.activeCity)||s.cities[0];
const allLots=s=>s.cities.flatMap(c=>c.lots);
const owned=s=>allLots(s).filter(p=>p.owned&&!p.mergedTo);
const getLot=(s,id)=>allLots(s).find(p=>p.id===id);
const lotCity=(s,p)=>s.cities.find(c=>c.lots.includes(p));
const skill=(s,k)=>s.skills[k]||0;
const hasRole=(s,role)=>s.employees.some(e=>e.role===role);
const value=(s,p)=>p.type==='park'?0:round(p.base*(lotCity(s,p)?.market[p.zone]||1)*(.78+p.condition/175)*(.88+p.desirability/500));
const gross=p=>p.project?0:round(p.units*p.rent*p.occupancy/100);
const expenses=(s,p)=>round(gross(p)*clamp(.30+(100-p.condition)*.003-skill(s,'finance')*.009, .16,.65)+ (p.type==='land'?value(s,p)*.001:100+p.units*35));
const payment=p=>p.loan?round(p.loan*(p.rate/12+.0025)):0;
const flow=(s,p)=>gross(p)-expenses(s,p)-payment(p);
const payroll=s=>s.employees.reduce((n,e)=>n+e.salary,0);
const netWorth=s=>round(s.cash+owned(s).reduce((n,p)=>n+value(s,p)-p.loan,0)+s.employees.length*0);
const cashFlow=s=>owned(s).reduce((n,p)=>n+flow(s,p),0)-payroll(s);
const title=l=>l>=200?'Global Magnate':l>=150?'Dynasty Founder':l>=100?'Empire Builder':l>=80?'Industry Titan':l>=65?'Corporate Executive':l>=50?'Real Estate Mogul':l>=40?'Regional Developer':l>=30?'Business Owner':l>=20?'Local Developer':l>=15?'Renovation Specialist':l>=10?'Landlord':l>=5?'Property Investor':'Aspiring Entrepreneur';
const threshold=l=>100+35*(l-1);
function xp(s,n){s.xp+=n;while(s.xp>=threshold(s.level)){s.xp-=threshold(s.level);s.level++;s.points++;s.credit=clamp(s.credit+2,300,850);log(s,'Level '+s.level+' · '+title(s.level)+' · +1 skill point');}}
function rep(s,k,n){s.rep[k]=clamp(round(s.rep[k]+n),0,100)}
function log(s,msg){s.log.unshift({day:s.day,msg});s.log=s.log.slice(0,50);}
function news(s,publisher,headline,body){s.news.unshift({day:s.day,publisher,headline,body});s.news=s.news.slice(0,50);}
function tx(s,n,label){s.cash=round(s.cash+n);if(n>0)s.stats.earned+=n;s.ledger.unshift({day:s.day,amount:round(n),label});s.ledger=s.ledger.slice(0,250);}
function check(s){
 s.stats.peak=Math.max(s.stats.peak,netWorth(s));let a=[['First Set of Keys',s.stats.buys>0],['First Paycheck',s.stats.jobs>0],['From the Ground Up',s.stats.builds>0],['Fixer Upper',s.stats.renovations>0],['Neighborhood Landlord',owned(s).length>=10],['First Million',netWorth(s)>=1e6],['Metropolitan Empire',districts(city(s)).filter(d=>d.unlocked).length>=25],['Neighborhood Pioneer',districts(city(s)).filter(d=>d.unlocked).length>=2],['Corporate Machine',s.employees.length>=8],['Skyline Architect',owned(s).some(p=>p.floors>=50)],['Billionaire',netWorth(s)>=1e9],['Clean Reputation',netWorth(s)>1e6&&s.risk===0&&s.rep.Public>75],['Generational Wealth',!!s.personal.heir]];
 for(let [name,ok] of a)if(ok&&!s.achievements.includes(name)){s.achievements.push(name);xp(s,80);log(s,'Achievement: '+name);}
}
function spendSkill(s,k){if(s.points<1||skill(s,k)>=20||!trees[k])return 'No skill point available.';if(s.level<1+Math.floor(skill(s,k)/5)*5)return 'Reach level '+(1+Math.floor(skill(s,k)/5)*5)+' to unlock the next tier.';s.points--;s.skills[k]++;log(s,'Unlocked '+trees[k][1][s.skills[k]-1]);return null;}
function quote(s,p,finance=false){const price=round(p.asking*(1-clamp(skill(s,'realEstate')*.013+(hasRole(s,'Real estate agent')?.03:0),0,.25)));let down=finance?round(price*clamp(.18-(s.credit-620)*.00025-skill(s,'finance')*.005-(hasRole(s,'Accountant')?.015:0),.07,.22)):price;return {price,down,loan:price-down,rate:clamp(.097-(s.credit-620)*.00019-skill(s,'finance')*.0015,.035,.13)};}
function negotiate(s,p){if(p.owned||p.type==='park')return 'Not available.';if(p.negotiatedDay===s.day)return 'The owner needs time to consider a new offer.';p.negotiatedDay=s.day;let chance=.55+skill(s,'realEstate')*.024+(s.rep.Business-50)*.004;if(random(s)<chance){p.asking=round(Math.max(value(s,p)*.58,p.asking*(.91+random(s)*.055)));p.listed=true;p.history.unshift('Day '+s.day+': agreed negotiated price');rep(s,'Business',1);xp(s,25);log(s,p.owner+' agreed to a lower asking price on '+p.address);}else{p.asking=round(p.asking*1.02);log(s,p.owner+' declined your offer. Try a different property.');}return null;}
function buy(s,p,finance=false){if(!p||p.owned||!p.listed||p.type==='park'||p.mergedTo)return 'This property is not available.';let q=quote(s,p,finance);if(s.cash<q.down)return 'You need '+money(q.down)+' in available cash.';if(finance&&s.credit<580)return 'Financing needs a credit score of 580.';tx(s,-q.down,'Acquired '+p.address);p.owned=true;p.listed=false;p.owner=s.player+' Holdings';p.loan=q.loan;p.rate=q.rate;p.history.unshift('Day '+s.day+': acquired for '+money(q.price));p.occupancy=p.type==='land'?0:Math.min(p.occupancy,75);s.stats.buys++;xp(s,85);rep(s,'Business',2);log(s,'Keys acquired: '+p.address);check(s);refreshMissions(s);return null;}
function sell(s,p){if(!p.owned||p.project||p.mergedTo)return 'Cannot sell this property now.';let proceeds=round(value(s,p)*.95-p.loan);if(s.cash+proceeds<0)return 'Sale would leave unpaid debt.';tx(s,proceeds,'Sold '+p.address);p.owned=false;p.listed=true;p.owner=pick(names,()=>random(s));for(let q of lotCity(s,p).lots.filter(q=>q.mergedTo===p.id))q.owner=p.owner;p.loan=0;p.rate=0;p.asking=value(s,p);p.history.unshift('Day '+s.day+': sold');s.stats.sales++;xp(s,55);log(s,'Sold '+p.address+' after fees and debt.');check(s);return null;}
const improvements=[['paint','Paint & flooring',1800,15,7,2],['kitchen','Kitchen renovation',4200,22,12,4],['roof','Roof & windows',6800,26,8,6],['amenity','Premium amenities',12000,14,22,8],['energy','Energy systems',5500,15,9,5],['security','Security upgrade',3000,10,8,3]];
function renovationCost(s,p,key){let u=improvements.find(a=>a[0]===key);return u?round(u[2]*Math.max(1,Math.sqrt(p.units))*(1-skill(s,'construction')*.025)):0;}
function renovate(s,p,key){let u=improvements.find(a=>a[0]===key);if(!u||!p.owned||p.project||!p.units||p.upgrades.includes(key))return 'This improvement is unavailable.';let cost=renovationCost(s,p,key);if(s.cash<cost)return 'Insufficient cash for renovation.';tx(s,-cost,'Renovation · '+p.address);p.project={kind:'renovation',key,name:u[1],start:s.day,end:s.day+u[5],cost};log(s,u[1]+' started.');return null;}
function lease(s,p){if(!p.owned||!p.units||p.project)return 'No rentable space available.';let cost=round(250*Math.max(1,Math.sqrt(p.units)));if(s.cash<cost)return 'Not enough cash for listing.';if(p.occupancy>=99)return 'All units are leased.';tx(s,-cost,'Tenant marketing · '+p.address);p.occupancy=clamp(p.occupancy+round(22+skill(s,'marketing')*2+(p.condition-45)*.4+(hasRole(s,'Marketing manager')?12:0)),0,100);p.satisfaction=clamp(p.satisfaction+5,0,100);xp(s,35);rep(s,'Tenants',2);log(s,'New lease signed at '+p.address+' · '+p.occupancy+'% occupied.');refreshMissions(s);return null;}
function changeRent(s,p,n){if(!p.owned||!p.units||!Number.isFinite(n))return 'No rental units.';const change=(n/p.rent)-1;p.rent=round(clamp(n,100,100000));p.satisfaction=clamp(round(p.satisfaction-change*60),0,100);p.occupancy=clamp(round(p.occupancy-Math.max(0,change)*48),0,100);return null;}
function maxFloors(s,p,type){let t=types[type];if(!t)return 0;let limit=p.zone==='Residential'?6:p.zone==='Industrial'?3:60;return Math.min(limit,t.floors||1,3+skill(s,'architecture')*3+Math.floor(s.level/3));}
function buildQuote(s,p,type,floors,quality='Standard',method='Modular'){let t=types[type];if(!t)return {cost:0,days:0,units:0,rent:0};let q=quality==='Luxury'?1.45:quality==='Economy'?.78:1, area=p.area||1, m=method==='Blueprint'?.93:method==='Procedural'?1.08:1;return {cost:round(t.cost*floors*area*q*m*(1-skill(s,'construction')*.018-skill(s,'architecture')*.009)),days:Math.max(4,round((5+floors*2)*Math.sqrt(area)*(1-skill(s,'construction')*.025-(hasRole(s,'Construction manager')?.08:0)))),units:type==='house'?area:round(t.units*floors*area),rent:round(t.rent*q*(.75+p.desirability/220)),quality,method};}
function canBuild(s,p,type,floors){if(!p||!p.owned||p.project||p.mergedTo||p.type==='park')return 'Acquire an unoccupied project site first.';if(!types[type]||['park','land'].includes(type))return 'Choose a valid building type.';if(p.zone!=='Mixed-use'&&types[type].zone!==p.zone)return 'A zoning change is required.';if(!Number.isInteger(floors)||floors<1||floors>maxFloors(s,p,type))return 'Design exceeds the current zoning or architecture limit.';return null;}
function build(s,p,type,floors,quality,style,method){let error=canBuild(s,p,type,floors);if(error)return error;let q=buildQuote(s,p,type,floors,quality,method);if(s.cash<q.cost)return 'Construction costs '+money(q.cost)+'.';tx(s,-q.cost,'Development · '+p.address);p.project={kind:'build',name:types[type].label,start:s.day,end:s.day+q.days,cost:q.cost,type,floors,quality,style,method,units:q.units,rent:q.rent};p.occupancy=0;log(s,'Construction commissioned at '+p.address);return null;}
function rezone(s,p,zone){if(!p.owned||p.project||!['Residential','Industrial','Commercial','Mixed-use'].includes(zone))return 'Zoning request unavailable.';if(p.zone===zone)return 'Already zoned for that use.';let cost=clamp(2000-skill(s,'influence')*65,700,2000);if(s.cash<cost)return 'Insufficient permit fee.';tx(s,-cost,'Zoning application');let chance=.40+s.rep.Government*.005+skill(s,'influence')*.013;if(random(s)<chance){p.zone=zone;xp(s,65);rep(s,'Government',2);log(s,'Planning commission approved '+zone+' zoning at '+p.address);}else{log(s,'Zoning request declined. Improve public and government relationships.');}return null;}
function merge(s,p,q){if(!p||!q||p===q||!p.owned||!q.owned||p.project||q.project||p.zone!==q.zone||q.mergedTo||p.mergedTo||q.area>1||lotCity(s,p)!==lotCity(s,q))return 'Select adjacent, owned parcels with matching zoning.';let cells=[p,...lotCity(s,p).lots.filter(x=>x.mergedTo===p.id)];if(!cells.some(c=>Math.abs(c.x-q.x)+Math.abs(c.z-q.z)===1))return 'Parcels must be adjacent.';if(q.loan)return 'Pay off the neighboring parcel debt before merging.';p.area=(p.area||1)+1;p.base+=q.base;p.units+=q.units;p.occupancy=Math.min(p.occupancy,q.occupancy);q.mergedTo=p.id;q.owned=false;q.listed=false;q.owner=p.owner;xp(s,70);log(s,'Combined '+p.address+' and '+q.address+' into development site.');return null;}
function payDebt(s,p){if(!p.owned||!p.loan)return 'No property mortgage.';let n=Math.min(p.loan,5000,Math.max(0,s.cash));if(n<=0)return 'No available cash.';tx(s,-n,'Mortgage principal · '+p.address);p.loan-=n;s.credit=clamp(s.credit+2,300,850);return null;}
const jobs=[['Maintenance call','Repair a leaking pipe and replace damaged fittings.',650,1,40],['Listing photography','Photograph a property and prepare its listing.',850,1,45],['Property inspection','Inspect a distressed building for the owner.',1100,2,65],['Lease placement','Show an available unit and coordinate paperwork.',1350,2,75],['Site cleanup','Coordinate a construction site cleanup.',1800,3,90],['Market research','Prepare a neighborhood investment report.',2100,3,100],['Commercial survey','Assess a retail space for an incoming business.',2900,4,125],['Project consultation','Resolve an owner’s project scheduling conflict.',4200,5,160]];
function refreshMissions(s){
 let c=city(s);s.missions=s.missions.filter(m=>m.status!=='closed');
 for(const m of s.missions)if(m.status==='active'&&m.kind!=='job'){
  const p=getLot(s,m.lot);if((m.kind==='buy'&&p?.owned)||(m.kind==='lease'&&p?.owned&&p.occupancy>=85)||(m.kind==='repair'&&p?.owned&&p.condition>=75)||(m.kind==='develop'&&p?.owned&&p.history.some(h=>h.includes('Development completed')&&Number(h.match(/Day (\d+)/)?.[1])>=m.started)))m.status='ready';
 }
 let available=s.missions.filter(m=>m.status==='open'&&m.city===c.id).length;
 let r=()=>random(s);
 while(available<6){let j=pick(jobs.slice(0,Math.min(jobs.length,4+Math.floor(s.level/3))),r),p=pick(c.lots.filter(p=>p.type!=='park'),r); let scale=1+Math.min(s.level,100)*.055;
  let m={id:s.nextMission++,city:c.id,lot:p.id,kind:'job',title:j[0],description:j[1]+' Requested by '+p.owner+'.',reward:round(j[2]*scale*(1+skill(s,'marketing')*.025)*(0.85+r()*.3)/10)*10,xp:j[4],duration:j[3],status:'open',deadline:s.day+10+round(r()*8)};
  if(owned(s).length&&r()<.32){let property=pick(owned(s).filter(p=>lotCity(s,p)===c)||[],r);if(property){m.lot=property.id;m.kind=property.condition<75?'repair':property.occupancy<85&&property.units?'lease':'develop';m.title=m.kind==='repair'?'Neighborhood restoration':m.kind==='lease'?'New tenant incentive':'Development grant';m.description=m.kind==='repair'?'Bring condition to at least 75%.':m.kind==='lease'?'Reach 85% occupancy on this property.':'Complete a new development on this site.';m.reward=round(value(s,property)*.035+2500);m.xp=100;m.deadline=s.day+60;}}
  s.missions.push(m);available++;
 }
}
function accept(s,m){if(!m||m.status!=='open'||s.day>m.deadline||(m.kind==='job'&&s.day+m.duration>m.deadline))return 'Contract is unavailable or too close to its deadline.';if(s.missions.filter(x=>x.status==='active'&&x.kind==='job').length>=1+Math.floor(skill(s,'management')/4)&&m.kind==='job')return 'Finish your active job before accepting another.';m.status='active';m.started=s.day;m.end=s.day+m.duration;log(s,'Accepted: '+m.title);refreshMissions(s);return null;}
function claim(s,m){if(!m||m.status!=='ready')return 'Complete the contract first.';m.status='closed';tx(s,m.reward,m.title);xp(s,m.xp);s.stats.missions++;if(m.kind==='job')s.stats.jobs++;rep(s,'Business',1);log(s,'Completed: '+m.title+' · '+money(m.reward));check(s);refreshMissions(s);return null;}
const roles=[['Property manager',1400,5,50],['Maintenance technician',1100,3,30],['Real estate agent',1800,7,40],['Accountant',1900,8,80],['Architect',2500,12,60],['Construction manager',2600,15,60],['Marketing manager',1650,10,100],['Attorney',2800,15,100],['Regional director',4800,20,200],['Chief financial officer',6500,30,500]];
function hire(s,idx){let r=roles[idx];if(!r)return 'Invalid role.';if(s.level<r[2]&&skill(s,'management')<Math.floor(r[2]/2))return 'Requires level '+r[2]+' or advanced management training.';if(s.cash<r[1])return 'Recruitment fee is '+money(r[1])+'.';tx(s,-r[1],'Recruitment · '+r[0]);s.employees.push({id:s.nextMission++,name:pick(names,()=>random(s)),role:r[0],salary:r[1],capacity:r[3],level:1,xp:0,loyalty:round(60+random(s)*30)});xp(s,40);log(s,'Hired '+r[0]);check(s);return null;}
function fire(s,id){let i=s.employees.findIndex(e=>e.id===id);if(i<0)return 'Employee not found.';s.employees.splice(i,1);return null;}
function train(s,e){let cost=600*e.level;if(s.cash<cost)return 'Training requires '+money(cost);tx(s,-cost,'Staff training');e.level++;e.capacity+=10;e.loyalty=clamp(e.loyalty+4,0,100);return null;}
function faction(s,action){let opts={community:[1800,'Public',10,'Tenants',7,-3],council:[900,'Government',8,'Business',2,0],press:[1200,'Media',9,'Public',4,-5],green:[2500,'Environment',13,'Public',5,0],partner:[0,'Underground',9,'Public',-5,14]};let a=opts[action];if(!a)return 'Invalid choice.';if(s.cash<a[0])return 'Insufficient cash.';if(action==='partner'){s.event={title:'An exclusive offer',body:'A fictional private syndicate offers a fast investment return. Accepting carries exposure and reputation risk.',kind:'partner',options:[{label:'Decline and move on',outcome:'decline'},{label:'Accept risky partnership',outcome:'risk'}]};return null;}tx(s,-a[0],'Relationship initiative');rep(s,a[1],a[2]);rep(s,a[3],a[4]);s.risk=clamp(s.risk+a[5],0,100);xp(s,35);news(s,'Ashford Ledger','Developer invests in local relationships',s.player+' Holdings announced a new '+action+' initiative.');return null;}
function resolveEvent(s,outcome){let e=s.event;if(!e)return 'No event.';if(outcome==='risk'){tx(s,3800,'Controversial investment return');s.risk=clamp(s.risk+Math.max(8,22-skill(s,'underground')*.7-(hasRole(s,'Attorney')?4:0)),0,100);rep(s,'Underground',12);rep(s,'Public',-9);rep(s,'Media',-6);xp(s,55);news(s,'Metro Observer','Questions raised over private partnership','An undisclosed deal attracted scrutiny. Future investigations are possible.');}
 else if(outcome==='repair'){let p=getLot(s,e.lot);if(s.cash<e.cost)return 'Insufficient repair funds.';tx(s,-e.cost,'Emergency repair');if(p){p.condition=clamp(p.condition+8,0,100);p.satisfaction=clamp(p.satisfaction+12,0,100);}rep(s,'Tenants',5);xp(s,55);}
 else if(outcome==='ignore'){let p=getLot(s,e.lot);if(p){p.occupancy=clamp(p.occupancy-12,0,100);p.condition=clamp(p.condition-8,0,100);}rep(s,'Tenants',-7);}
 else if(outcome==='audit'){if(s.cash<e.cost)return 'Insufficient funds for independent audit.';tx(s,-e.cost,'Independent investigation & legal review');s.risk=clamp(s.risk-30,0,100);rep(s,'Media',8);rep(s,'Public',6);}
 else if(outcome==='delay'){tx(s,-Math.min(Math.max(0,s.cash),1200),'Scandal-related costs');s.risk=clamp(s.risk+10,0,100);rep(s,'Public',-12);rep(s,'Government',-8);}
 else if(outcome==='community'||outcome==='luxury'||outcome==='investor'){let p=getLot(s,e.lot);let cost=outcome==='community'?2500:outcome==='luxury'?4500:1000;if(s.cash<cost)return 'Insufficient project contribution.';tx(s,-cost,'Redevelopment contribution');if(p){p.desirability=clamp(p.desirability+(outcome==='community'?13:8),0,100);p.base+=outcome==='luxury'?10000:5000;}rep(s,'Public',outcome==='community'?12:outcome==='luxury'?-4:2);rep(s,'Business',outcome==='investor'?10:4);xp(s,95);news(s,'Metro Observer','Riverside project takes shape','A '+outcome+' approach was chosen for neighborhood redevelopment.');} 
 s.stats.events++;s.event=null;check(s);return null;}
function completeProject(s,p){let a=p.project;if(a.kind==='renovation'){let u=improvements.find(x=>x[0]===a.key);p.condition=clamp(p.condition+u[3],0,100);p.rent=round(p.rent*(1+u[4]/100*(p.desirability/85)));p.base+=round(a.cost*(.7+p.desirability/120));p.satisfaction=clamp(p.satisfaction+u[3]/2,0,100);p.upgrades.push(a.key);s.stats.renovations++;xp(s,80);p.history.unshift('Day '+s.day+': '+a.name+' complete');}
 else{p.type=a.type;p.floors=a.floors;p.style=a.style;p.units=a.units;p.rent=a.rent;p.condition=100;p.satisfaction=80;p.occupancy=0;p.base=round(p.base*.55+a.cost*(1.23+p.desirability/160));p.upgrades=[];p.history.unshift('Day '+s.day+': Development completed — '+a.name);s.stats.builds++;xp(s,125+a.floors*12);rep(s,'Business',4);news(s,'Metro Observer','New '+a.name.toLowerCase()+' opens',p.address+' has completed inspections and is ready for tenants.');}
 p.project=null;log(s,'Project complete · '+p.address+' · '+a.name);check(s);
}
function step(s,n=1){n=clamp(round(n),1,365);for(let i=0;i<n;i++){
 if(s.event)break;s.day++;
 for(let p of owned(s)){if(p.project&&s.day>=p.project.end)completeProject(s,p);}
 for(let m of s.missions){if(m.status==='active'&&m.kind==='job'&&s.day>=m.end)m.status='ready';else if((m.status==='open'||m.status==='active')&&s.day>m.deadline)m.status='closed';}
 if(s.day%7===0){for(let c of s.cities){for(let k of Object.keys(c.market))c.market[k]=clamp(c.market[k]+(random(s)-.47)*.065,.55,1.8);let trend=round(Object.values(c.market).reduce((a,b)=>a+b,0)/4*100);c.trend.push(trend);c.trend=c.trend.slice(-30);c.cycle=trend>112?'Expansion':trend<90?'Downturn':'Stable';c.population=round(c.population*(1+(random(s)-.42)*.007));
  let p=pick(c.lots.filter(p=>!p.owned&&!p.mergedTo&&p.type!=='park'),()=>random(s));if(p){p.listed=true;p.asking=round(value(s,p)*(.83+random(s)*.31));}if(random(s)<.28){let rival=pick(c.rivals,()=>random(s)), target=pick(c.lots.filter(p=>p.listed&&!p.owned&&!p.mergedTo&&!(p.x===1&&p.z===1&&c.id===0)),()=>random(s));if(target&&rival.cash>target.asking){target.owner=rival.name;target.listed=false;rival.count++;rival.cash-=target.asking;news(s,'Market Desk',rival.name+' expands',target.address+' was acquired by a competing developer.');}}}}
 if(s.day%30===0){let total=0;for(let p of owned(s)){let manager=s.employees.find(e=>e.role==='Property manager'), maint=s.employees.find(e=>e.role==='Maintenance technician');if(p.units&&!p.project){p.condition=clamp(p.condition-(maint?0:round(random(s)*3)),10,100);let demand=lotCity(s,p).market[p.zone]||1;p.occupancy=clamp(round(p.occupancy+(demand-1)*12+(p.satisfaction-65)*.12+(manager?5:0)+(random(s)-.5)*8),0,100);if(maint)p.satisfaction=clamp(p.satisfaction+3,0,100);}let f=flow(s,p);total+=f;p.loan=Math.max(0,p.loan-round(p.loan*.0025));}tx(s,total,'Monthly property cash flow');tx(s,-payroll(s),'Monthly payroll');tx(s,-(s.personal.home==='Rented apartment'?450:250),'Living expenses');s.credit=clamp(s.credit+(s.cash>=0?3:-8),300,850);for(let e of s.employees){e.xp+=25;if(e.xp>=100){e.xp-=100;e.level++;e.capacity+=5;}}s.history.push(netWorth(s));s.history=s.history.slice(-48);log(s,'Month closed · net worth '+short(netWorth(s))+' · operating cash flow '+money(total-payroll(s)));if(s.cash<0){news(s,'Market Desk','Liquidity pressure at '+s.player+' Holdings','Credit declined. Complete paid contracts, sell assets, or use a restructuring plan.');}}
 if(s.day%11===0&&owned(s).length&&random(s)<.48){let p=pick(owned(s).filter(p=>p.units&&!p.project),()=>random(s));if(p){let cost=round(450+Math.sqrt(p.units)*230);s.event={kind:'maintenance',title:'Urgent maintenance · '+p.address,body:'A tenant reported a water leak. Repairs protect occupancy and tenant trust.',lot:p.id,cost,options:[{label:'Authorize repair '+money(cost),outcome:'repair'},{label:'Defer repair',outcome:'ignore'}]};}}
 if(!s.event&&s.risk>15&&s.day%9===0&&random(s)<s.risk/105){let cost=round(2500+s.risk*90);s.event={kind:'scandal',title:'Investigative report',body:'The press is reviewing your controversial partnership. An independent audit lowers exposure; delay damages trust.',cost,options:[{label:'Commission audit '+money(cost),outcome:'audit'},{label:'Delay response',outcome:'delay'}]};}
 if(!s.event&&s.day%37===0&&owned(s).length>=2){let p=pick(owned(s),()=>random(s));s.event={kind:'redevelopment',title:'Riverside redevelopment',body:'A civic planning committee wants a partner. Choose an approach for '+p.address+'.',lot:p.id,options:[{label:'Community plan · $2,500',outcome:'community'},{label:'Luxury plan · $4,500',outcome:'luxury'},{label:'Investor partnership · $1,000',outcome:'investor'},{label:'Decline',outcome:'decline'}]};}
 refreshMissions(s);check(s);
 }return null;}
function expand(s,id){return unlockDistrict(s,id);}
function rescue(s){if(s.cash>1000)return 'Restructuring is only available when cash is below $1,000.';for(let p of owned(s))if(p.loan)p.loan=round(p.loan*1.05);tx(s,3500,'Recovery credit line');s.credit=clamp(s.credit-35,300,850);rep(s,'Business',-5);log(s,'Recovery financing approved. Return to paid contracts.');return null;}
function milestone(s){let goals=[{label:'Complete your first paid contract',done:s.stats.jobs>=1},{label:'Earn $10,000 in cash',done:s.stats.earned>=10000||s.cash>=10000},{label:'Acquire your first property',done:s.stats.buys>=1},{label:'Finish a property renovation',done:s.stats.renovations>=1},{label:'Reach 85% occupancy on a rental',done:owned(s).some(p=>p.occupancy>=85)||s.campaign>=5},{label:'Build an original development',done:s.stats.builds>=1},{label:'Reach $1 million net worth',done:netWorth(s)>=1e6}];while(s.campaign<goals.length&&goals[s.campaign].done){s.campaign++;xp(s,60);log(s,'Campaign milestone achieved · '+goals[s.campaign-1].label);}return goals;}
function lifestyle(s,key){if(key==='home'){if(s.personal.home!=='Rented apartment')return 'Already own a residence.';if(s.cash<25000)return 'Residence costs $25,000.';tx(s,-25000,'Personal residence');s.personal.home='Garden residence';rep(s,'Business',4);}
 else if(key==='office'){if(s.personal.office)return 'Executive office already owned.';if(s.cash<50000)return 'Executive office costs $50,000.';tx(s,-50000,'Executive office');s.personal.office=true;s.skills.management=Math.min(20,skill(s,'management')+1);}
 else if(key==='heir'){if(s.personal.heir)return 'Succession plan already established.';if(s.level<30||netWorth(s)<1e6)return 'Requires level 30 and $1M net worth.';s.personal.heir={name:s.player+' II',specialty:'Investment strategy'};xp(s,150);}check(s);return null;}
root.Empire={clamp,round,money,short,rng,backgrounds,trees,types,marketKinds,roles,improvements,newGame,setupMetro,districts,districtAt,districtOf,bounds,districtAdjacent,unlockStatus,unlockDistrict,city,allLots,owned,getLot,lotCity,skill,value,gross,expenses,payment,flow,payroll,netWorth,cashFlow,title,threshold,xp,spendSkill,quote,negotiate,buy,sell,renovationCost,renovate,lease,changeRent,maxFloors,buildQuote,canBuild,build,rezone,merge,payDebt,refreshMissions,accept,claim,hire,fire,train,faction,resolveEvent,step,expand,rescue,milestone,lifestyle,log,check};
})(typeof window!=='undefined'?window:globalThis);
