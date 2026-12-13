'use strict';
(() => {
const CONFIG={
 cities:{astana:'Астана',almaty:'Алматы',shymkent:'Шымкент',karaganda:'Караганда'},
 seasons:{winter:'Зима',spring:'Весна',summer:'Лето',autumn:'Осень'},
 categories:{boots:'Зимняя обувь',jacket:'Дождевики',fan:'Вентиляторы',backpack:'Рюкзаки'}
};
const SCENARIOS=[
 {id:'winter',title:'Мороз в Астане',icon:'❄',detail:'Зимняя обувь · размер меняет выбор',season:'winter',prompt:'Астанада қысқы етік, 35 000 ₸-ге дейін, 2 күнде керек',request:{city:'astana',season:'winter',category:'boots',budget:35000,days:2,size:''}},
 {id:'spring',title:'Дождь в Алматы',icon:'◒',detail:'Дождевик · важна дата доставки',season:'spring',prompt:'Дождевик M для Алматы, до 20 000 ₸',request:{city:'almaty',season:'spring',category:'jacket',budget:20000,days:'',size:'M'}},
 {id:'summer',title:'Жаркий день в Шымкенте',icon:'☼',detail:'Вентилятор · важны бюджет и срок',season:'summer',prompt:'Шымкентке желдеткіш, нужен завтра, бюджет не знаю',request:{city:'shymkent',season:'summer',category:'fan',budget:'',days:1,size:''}},
 {id:'autumn',title:'К школе в Караганде',icon:'◇',detail:'Рюкзак · сначала сравни два подхода',season:'autumn',prompt:'Караганда, күзге рюкзак до 18 000 ₸, за 3 дня',request:{city:'karaganda',season:'autumn',category:'backpack',budget:18000,days:3,size:''}}
];
const CATALOG=[
 ['BT-01','Утеплённые ботинки «Север»','boots',31000,['38','39','40','41'],{astana:2,almaty:4},'Утеплитель, цепкая подошва'],
 ['BT-02','Зимние ботинки «Степь»','boots',26500,['36','37','38'],{astana:3,karaganda:2},'Утеплитель, высокий верх'],
 ['BT-03','Треккинговые ботинки «Ветер»','boots',49000,['39','40','41','42'],{astana:1,almaty:2},'Тёплая подкладка'],
 ['JK-01','Дождевик «Облако»','jacket',14000,['S','M','L'],{almaty:2,astana:4},'Проклеенные швы, капюшон'],
 ['JK-02','Накидка «Мокрый день»','jacket',9500,['M','L','XL'],{almaty:4,shymkent:2},'Свободный крой, лёгкая ткань'],
 ['JK-03','Куртка «Капля»','jacket',23000,['S','M','L'],{almaty:1,karaganda:3},'Капюшон, карманы на молнии'],
 ['FN-01','Настольный вентилятор «Бриз»','fan',12500,[],{shymkent:1,almaty:3},'Компактный настольный формат'],
 ['FN-02','Напольный вентилятор «Поток»','fan',21500,[],{shymkent:2,astana:3},'Регулируемая высота'],
 ['FN-03','USB-вентилятор «Мини»','fan',6500,[],{shymkent:3,karaganda:2},'Небольшой поток для рабочего стола'],
 ['BP-01','Рюкзак «Первый звонок»','backpack',15900,[],{karaganda:2,astana:2},'18 л, отделение для тетрадей'],
 ['BP-02','Рюкзак «Маршрут»','backpack',12500,[],{karaganda:5,almaty:2},'16 л, боковой карман'],
 ['BP-03','Рюкзак «Кампус»','backpack',19900,[],{karaganda:1,shymkent:3},'23 л, отделение для ноутбука']
].map(([sku,name,category,price,sizes,delivery,detail])=>({sku,name,category,price,sizes,delivery,detail}));
const question={
 city:'В каком городе нужен товар?',
 season:'Для какого сезона ты выбираешь?',
 category:'Что именно ты ищешь?',
 budget:'До какой суммы в тенге смотреть варианты?',
 days:'Через сколько дней товар нужен самое позднее?',
 size:'Какой размер тебе нужен?'
};
const requiredSize=c=>c==='boots'||c==='jacket';
const numeric=x=>typeof x==='number'||typeof x==='string'&&x.trim()!=='';
const validNum=(x,min,max)=>numeric(x)&&Number.isInteger(Number(x))&&Number(x)>=min&&Number(x)<=max;
function decide(input){
 const r={...input,size:String(input.size??'').trim().toUpperCase()};
 const missing=['city','season','category','budget','days','size'].filter(k=>{
  if(k==='size')return requiredSize(r.category)&&!r.size;
  if(k==='budget')return !validNum(r[k],1,10000000);
  if(k==='days')return !validNum(r[k],0,365);
  return !Object.hasOwn(CONFIG[k==='category'?'categories':k==='city'?'cities':'seasons'],r[k]);
 });
 const naive=CATALOG.filter(p=>p.category===r.category).sort((a,b)=>a.price-b.price||a.sku.localeCompare(b.sku))[0]||null;
 const explain=p=>[
  ...(validNum(r.budget,1,10000000)&&p.price>Number(r.budget)?['дороже бюджета']:[]),
  ...(r.city&&p.delivery[r.city]===undefined?['нет демонстрационной доставки в этот город']:[]),
  ...(validNum(r.days,0,365)&&p.delivery[r.city]!==undefined&&p.delivery[r.city]>Number(r.days)?['не успевает к сроку']:[]),
  ...(r.size&&p.sizes.length&&!p.sizes.includes(r.size)?['нет этого размера']:[])
 ];
 if(missing.length)return {type:'ask',field:missing[0],question:question[missing[0]],missing,naive,naiveIssues:naive?explain(naive):[]};
 const candidates=CATALOG.filter(p=>p.category===r.category);
 const matches=candidates.filter(p=>!explain(p).length).sort((a,b)=>a.price-b.price||a.delivery[r.city]-b.delivery[r.city]);
 const rejected=candidates.filter(p=>explain(p).length).map(p=>({sku:p.sku,name:p.name,reasons:explain(p)}));
 return {type:matches.length?'recommend':'none',matches,rejected,naive,naiveIssues:naive?explain(naive):[],city:r.city};
}
function parsePrompt(text){
 const t=String(text??'').toLowerCase();
 const pick=(x)=>Object.entries(x).filter(([,v])=>v.test(t)).map(([k])=>k);
 const city=pick({astana:/астан|astana/,almaty:/алмат|almaty/,shymkent:/шымкент|shymkent/,karaganda:/караган|қараған|karaganda/});
 const category=pick({boots:/етік|ботин|сапог|boots/,jacket:/дождев|накидк|жаңбырлық|raincoat/,fan:/вентилятор|желдеткіш|\bfan\b/,backpack:/рюкзак|сөмке|backpack/});
 const season=pick({winter:/қыс|зим|winter/,spring:/көктем|весн|spring/,summer:/жаз|летн|лето|жар|summer/,autumn:/күз|осен|школ|autumn|back.to.school/});
 const money=t.match(/(\d[\d\s\u00a0]*)\s*(₸|тнг|теңге|тенге|kzt)/);
 const elapsed=t.match(/(\d{1,3})\s*(?:дн|день|дейін.{0,8}күн|күн|days?)/);
 const msize=t.match(/(?:размер|өлшем|size)\s*[:=-]?\s*(\d{2}|xs|s|m|l|xl|xxl)(?=\s|$|[,.!])/i);
 return {city:city.length===1?city[0]:'',category:category.length===1?category[0]:'',season:season.length===1?season[0]:'',budget:money?Number(money[1].replace(/\s/g,'')):'',days:elapsed?Number(elapsed[1]):/(?:завтра|ертең|tomorrow)/.test(t)?1:/(?:сегодня|бүгін|today)/.test(t)?0:'',size:msize?msize[1].toUpperCase():''};
}
const API={CONFIG,SCENARIOS,CATALOG,decide,parsePrompt,requiredSize};
if(typeof module!=='undefined'&&module.exports)module.exports=API;
else window.SeasonMatch=API;

})();
