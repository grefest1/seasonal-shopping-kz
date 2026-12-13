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
