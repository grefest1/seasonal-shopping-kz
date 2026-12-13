'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {SCENARIOS,decide,parsePrompt,kaspiSearch}=require('./docs/engine.js');
const [winter,spring,summer,autumn]=SCENARIOS.map(s=>s.request);
test('the initial four scenarios exercise size, deadline, budget and matching',()=>{
 assert.equal(decide(winter).field,'size');
 assert.equal(decide(spring).field,'days');
 assert.equal(decide(summer).field,'budget');
 assert.equal(decide(autumn).type,'recommend');
});
test('winter keeps only the correct size, city, deadline and budget',()=>{
 const r=decide({...winter,size:'39'});
 assert.deepEqual(r.matches.map(m=>m.sku),['BT-01']);
 assert.deepEqual(r.naiveIssues,['белгіленген мерзімге үлгермейді','бұл өлшем жоқ']);
});
test('no eligible result returns none without silently relaxing a constraint',()=>{
 const r=decide({...winter,size:'42'});
 assert.equal(r.type,'none'); assert.equal(r.matches.length,0); assert.equal(r.rejected.length,3);
});
test('same-day delivery is valid input; blank, negative and decimal are not',()=>{
 assert.equal(decide({...autumn,days:0}).type,'none');
 for(const days of ['',-1,1.5,'   '])assert.equal(decide({...autumn,days}).field,'days');
});
test('season, category, and city are required and invalid selectors do not throw',()=>{
 for(const field of ['city','season','category'])assert.equal(decide({...autumn,[field]:'unknown'}).field,field);
});
test('parser extracts known Russian, Kazakh and mixed patterns',()=>{
 assert.deepEqual(parsePrompt('Астанада қысқы етік 35 000 ₸, 2 күнде, размер 39'),{city:'astana',category:'boots',season:'winter',budget:35000,days:2,size:'39'});
 assert.equal(parsePrompt('Шымкентке желдеткіш, нужен завтра').days,1);
 assert.equal(parsePrompt('Алматы или Астана').city,'');
 assert.equal(parsePrompt('Алматыға өлшемі M жаңбырлық, 20 000 ₸-ге дейін').size,'M');
 assert.equal(parsePrompt('Қарағандыға күзге арналған арқасөмке').category,'backpack');
 assert.equal(parsePrompt('Алматыда дождевик, 20000 тенге, сегодня').days,0);
});

test('Kaspi handoff sends only a controlled product keyword and a valid size',()=>{
 const link=new URL(kaspiSearch({...winter,size:'39',city:'astana',budget:35000,days:2}));
 assert.equal(link.origin,'https://kaspi.kz');
 assert.equal(link.pathname,'/shop/search/');
 assert.equal(link.searchParams.get('text'),'зимние ботинки 39');
 assert.deepEqual([...link.searchParams.keys()],['text']);
 assert.equal(new URL(kaspiSearch({category:'boots',size:'anything@example.com'})).searchParams.get('text'),'зимние ботинки');
 assert.equal(new URL(kaspiSearch({category:'jacket',size:'m'})).searchParams.get('text'),'дождевик M');
 assert.equal(kaspiSearch({category:'unknown'}),null);
});

test('advanced attributes filter the demo and safely enrich the merchant query',()=>{
 const a=decide({...winter,size:'39',filters:['grip']});
 assert.deepEqual(a.matches.map(p=>p.sku),['BT-01']);
 const b=decide({...winter,size:'39',filters:['tall']});
 assert.equal(b.type,'none');
 const q=new URL(kaspiSearch({...winter,size:'39',filters:['grip','not-an-attribute']})).searchParams.get('text');
 assert.equal(q,'зимние ботинки 39 нескользящие');
});
test('fastest sorting and lowest-price sorting are different where both fit',()=>{
 const r={...spring,days:4};
 assert.equal(decide(r).matches[0].sku,'JK-02');
 assert.equal(decide({...r,sort:'fast'}).matches[0].sku,'JK-01');
});
test('climate normals and Astana-local month are anchored correctly',()=>{
 const {NORMALS,trends,monthOf}=require('./docs/climate.js');
 assert.equal(NORMALS.length,12);
 assert.equal(NORMALS[10].c,-5.2);
 assert.equal(NORMALS[11].c,-12);
 assert.equal(NORMALS[6].c,20.6);
 assert.equal(monthOf(new Date('2027-01-31T20:00:00Z')),1);
 assert.equal(new URL(trends('boots')).searchParams.get('geo'),'KZ');
});

test('apparel department changes eligible products and controlled Kaspi search',()=>{
 const autumnBoots={...winter,days:5,budget:60000,size:'39'};
 assert.deepEqual(decide({...autumnBoots,cut:'women'}).matches.map(p=>p.sku),['BT-01']);
 assert.deepEqual(decide({...autumnBoots,cut:'men'}).matches.map(p=>p.sku),['BT-01','BT-03']);
 assert.equal(new URL(kaspiSearch({...autumnBoots,cut:'women',filters:['grip']})).searchParams.get('text'),'зимние ботинки женские 39 нескользящие');
 assert.equal(new URL(kaspiSearch({...summer,cut:'women'})).searchParams.get('text'),'вентилятор');
});
test('four outfit seasons have two looks and controlled Pinterest links',()=>{
 const {LOOKS,pinterest}=require('./docs/lookbook.js');
 assert.equal(Object.keys(LOOKS).length,4);
 for(const [k,v] of Object.entries(LOOKS)){assert.equal(v.women.length,3);assert.equal(v.men.length,3);assert.equal(new URL(pinterest(k,'women')).hostname,'www.pinterest.com');}
 assert.equal(pinterest('unknown','women'),null);
});

test('the four public presets fix the city to Astana',()=>{
 const {ASTANA_CASES,decide}=require('./docs/engine.js');
 assert.equal(ASTANA_CASES.length,4);
 assert.ok(ASTANA_CASES.every(v=>v.request.city==='astana'&&!v.prompt.includes('Астана')));
 assert.equal(decide({...ASTANA_CASES[2].request,budget:15000}).matches[0].sku,'FN-01');
 assert.equal(decide(ASTANA_CASES[3].request).matches[0].sku,'BP-01');
});
test('wardrobe excludes owned pieces, keeps independent outfits and uses controlled links',()=>{
 const {items,missing,itemSearch}=require('./docs/wardrobe.js');
 assert.deepEqual(missing('autumn','women',['leggings','knit','shoes','shell']),[]);
 assert.deepEqual(missing('autumn','women',['leggings','knit','shoes']).map(x=>x[0]),['shell']);
 assert.equal(items('winter','men').length,5);
 const l=new URL(itemSearch('winter','men','gaiters'));
 assert.equal(l.origin,'https://kaspi.kz');assert.equal(l.searchParams.get('text'),'гамаши на ботинки от снега');
 assert.equal(itemSearch('winter','men','not-a-garment'),null);
});

test('tomorrow uses Astana local midnight and rules use actual daily data',()=>{
 const {tomorrowISO,dayFor,outfitGroup}=require('./docs/tomorrow.js');
 assert.equal(tomorrowISO(new Date('2026-12-31T21:00:00Z')),'2027-01-02');
 const result=dayFor({time:['2026-12-14'],temperature_2m_min:[-12],temperature_2m_max:[-4],precipitation_sum:[2],wind_gusts_10m_max:[46]},'2026-12-14');
 assert.equal(result.gust,46);assert.equal(outfitGroup(result),'winter');
 assert.equal(outfitGroup({date:'2027-07-17',min:18,max:29}),'summer');
 assert.equal(dayFor({time:['2026-12-14'],temperature_2m_min:[8],temperature_2m_max:[4]},'2026-12-14'),null);
});
