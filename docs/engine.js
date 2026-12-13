'use strict';
(() => {
const CONFIG={
 cities:{astana:'Астана',almaty:'Алматы',shymkent:'Шымкент',karaganda:'Қарағанды'},
 seasons:{winter:'Қыс',spring:'Көктем',summer:'Жаз',autumn:'Күз'},
 categories:{boots:'Қысқы аяқ киім',jacket:'Жаңбырлықтар',fan:'Желдеткіштер',backpack:'Арқасөмкелер'}
};
const SCENARIOS=[
 {id:'winter',title:'Астанадағы аяз',icon:'❄',detail:'Қысқы аяқ киім · өлшем таңдауға әсер етеді',season:'winter',prompt:'Астанада қысқы етік, 35 000 ₸-ге дейін, 2 күнде керек',request:{city:'astana',season:'winter',category:'boots',budget:35000,days:2,size:''}},
 {id:'spring',title:'Алматыдағы жаңбыр',icon:'◒',detail:'Жаңбырлық · жеткізу мерзімі маңызды',season:'spring',prompt:'Алматыға өлшемі M жаңбырлық, 20 000 ₸-ге дейін',request:{city:'almaty',season:'spring',category:'jacket',budget:20000,days:'',size:'M'}},
 {id:'summer',title:'Шымкенттегі ыстық күн',icon:'☼',detail:'Желдеткіш · бюджет пен мерзім маңызды',season:'summer',prompt:'Шымкентке желдеткіш ертең керек, бюджет әлі белгісіз',request:{city:'shymkent',season:'summer',category:'fan',budget:'',days:1,size:''}},
 {id:'autumn',title:'Қарағандыда мектепке дайындық',icon:'◇',detail:'Арқасөмке · екі тәсілді салыстырыңыз',season:'autumn',prompt:'Қарағандыға күзге арналған арқасөмке, 18 000 ₸-ге дейін, 3 күнде',request:{city:'karaganda',season:'autumn',category:'backpack',budget:18000,days:3,size:''}}
];
const CATALOG=[
 ['BT-01','«Солтүстік» жылы етігі','boots',31000,['38','39','40','41'],{astana:2,almaty:4},'Жылы астар, тайғанамайтын табан'],
 ['BT-02','«Дала» қысқы етігі','boots',26500,['36','37','38'],{astana:3,karaganda:2},'Жылы астар, биік қоныш'],
 ['BT-03','«Жел» жаяу серуенге арналған етігі','boots',49000,['39','40','41','42'],{astana:1,almaty:2},'Жылы астар'],
 ['JK-01','«Бұлт» жаңбырлығы','jacket',14000,['S','M','L'],{almaty:2,astana:4},'Желімделген тігістер, күлпара'],
 ['JK-02','«Жаңбырлы күн» жамылғысы','jacket',9500,['M','L','XL'],{almaty:4,shymkent:2,astana:3},'Кең пішім, жеңіл мата'],
 ['JK-03','«Тамшы» күртесі','jacket',23000,['S','M','L'],{almaty:1,karaganda:3,astana:2},'Күлпара, сыдырмалы қалталар'],
 ['FN-01','«Самал» үстел желдеткіші','fan',12500,[],{shymkent:1,almaty:3,astana:1},'Үстелге қоятын шағын үлгі'],
 ['FN-02','«Ағын» еден желдеткіші','fan',21500,[],{shymkent:2,astana:3},'Биіктігі реттеледі'],
 ['FN-03','«Шағын» USB желдеткіші','fan',6500,[],{shymkent:3,karaganda:2,astana:4},'Жұмыс үстеліне арналған әлсіз ауа ағыны'],
 ['BP-01','«Алғашқы қоңырау» арқасөмкесі','backpack',15900,[],{karaganda:2,astana:2},'18 л, дәптерге арналған бөлім'],
 ['BP-02','«Бағыт» арқасөмкесі','backpack',12500,[],{karaganda:5,almaty:2,astana:5},'16 л, бүйір қалтасы бар'],
 ['BP-03','«Кампус» арқасөмкесі','backpack',19900,[],{karaganda:1,shymkent:3,astana:1},'23 л, ноутбукке арналған бөлім']
].map(([sku,name,category,price,sizes,delivery,detail])=>({sku,name,category,price,sizes,delivery,detail}));
const question={
 city:'Тауар қай қалаға керек?',
 season:'Тауар қай маусымға керек?',
 category:'Қандай тауар іздеп жүрсіз?',
 budget:'Бюджетіңіз қанша теңгеге дейін?',
 days:'Тауар ең көбі неше күн ішінде керек?',
 size:'Сізге қандай өлшем керек?'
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
  ...(apparel(r.category)&&Object.hasOwn(CUTS,r.cut)&&CUT_IDS[p.sku]!==r.cut&&!(r.cut!=='unisex'&&CUT_IDS[p.sku]==='unisex')?['таңдалған киім бөліміне сай емес']:[]),
  ...activeFilters(r).filter(([key])=>!(FEATURES[p.sku]||[]).includes(key)).map(([,label])=>'таңдалған сипаттама жоқ: '+label),
  ...(validNum(r.budget,1,10000000)&&p.price>Number(r.budget)?['бағасы бюджеттен жоғары']:[]),
  ...(r.city&&p.delivery[r.city]===undefined?['үлгіде бұл қалаға жеткізу қарастырылмаған']:[]),
  ...(validNum(r.days,0,365)&&p.delivery[r.city]!==undefined&&p.delivery[r.city]>Number(r.days)?['белгіленген мерзімге үлгермейді']:[]),
  ...(r.size&&p.sizes.length&&!p.sizes.includes(r.size)?['бұл өлшем жоқ']:[])
 ];
 if(missing.length)return {type:'ask',field:missing[0],question:question[missing[0]],missing,naive,naiveIssues:naive?explain(naive):[]};
 const candidates=CATALOG.filter(p=>p.category===r.category);
 const matches=candidates.filter(p=>!explain(p).length).sort((a,b)=>r.sort==='fast'?(a.delivery[r.city]-b.delivery[r.city]||a.price-b.price):(a.price-b.price||a.delivery[r.city]-b.delivery[r.city]));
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
 const msize=t.match(/(?:размер|өлшемі?|size)\s*[:=-]?\s*(\d{2}|xs|s|m|l|xl|xxl)(?=\s|$|[,.!])/i);
 return {city:city.length===1?city[0]:'',category:category.length===1?category[0]:'',season:season.length===1?season[0]:'',budget:money?Number(money[1].replace(/\s/g,'')):'',days:elapsed?Number(elapsed[1]):/(?:завтра|ертең|tomorrow)/.test(t)?1:/(?:сегодня|бүгін|today)/.test(t)?0:'',size:msize?msize[1].toUpperCase():''};
}
const CUTS={women:'Әйелдерге арналған',men:'Ерлерге арналған',unisex:'Барлығына арналған (унисекс)'};
const CUT_IDS={'BT-01':'unisex','BT-02':'women','BT-03':'men','JK-01':'unisex','JK-02':'women','JK-03':'men'};
function apparel(c){return c==='boots'||c==='jacket';}
function cutLabel(p){return Object.hasOwn(CUT_IDS,p.sku)?CUTS[CUT_IDS[p.sku]]:'';}
const cutTerms={boots:{women:'женские',men:'мужские',unisex:'унисекс'},jacket:{women:'женский',men:'мужской',unisex:'унисекс'}};
const FILTERS={"boots":[["warm","Жылы астар","утепленные"],["grip","Тайғанамайтын табан","нескользящие"],["tall","Биік қоныш","высокие"],["leather","Былғары үстіңгі бөлік","кожаные"]],"jacket":[["sealed","Су өткізбейтін тігіс","с проклеенными швами"],["hood","Күлпара","с капюшоном"],["light","Жеңіл мата","легкий"],["long","Ұзын пішім","удлиненный"]],"fan":[["desk","Үстелге қоятын","настольный"],["floor","Еденге қоятын","напольный"],["usb","USB арқылы қуаттанады","USB"]],"backpack":[["school","Дәптерге арналған бөлім","для школы"],["laptop","Ноутбук бөлімі","с отделением для ноутбука"],["side","Бүйір қалта","с боковым карманом"]]};
const FEATURES={"BT-01":["warm","grip"],"BT-02":["warm","tall"],"BT-03":["warm","grip","tall","leather"],"JK-01":["sealed","hood"],"JK-02":["light","long"],"JK-03":["hood"],"FN-01":["desk"],"FN-02":["floor"],"FN-03":["desk","usb"],"BP-01":["school"],"BP-02":["side"],"BP-03":["laptop"]};
function activeFilters(req){
 const options=Object.hasOwn(FILTERS,req.category)?FILTERS[req.category]:[];
 return options.filter(([key])=>Array.isArray(req.filters)&&req.filters.includes(key));
}
const kaspiTerms={boots:'зимние ботинки',jacket:'дождевик',fan:'вентилятор',backpack:'школьный рюкзак'};
function kaspiSearch(request){
 const category=request.category;
 if(!Object.hasOwn(kaspiTerms,category))return null;
 const size=String(request.size??'').trim().toUpperCase();
 const accepted=category==='boots'?/^(?:2[0-9]|[34][0-9]|5[0-2])$/.test(size):category==='jacket'?/^(?:XXS|XS|S|M|L|XL|XXL|XXXL|3XL|4XL|5XL)$/.test(size):false;
 return 'https://kaspi.kz/shop/search/?text='+encodeURIComponent([kaspiTerms[category],...(apparel(category)&&Object.hasOwn(CUTS,request.cut)?[cutTerms[category][request.cut]]:[]),...(accepted?[size]:[]),...activeFilters(request).map(([, ,term])=>term)].join(' '));
}
const ASTANA_CASES=[["winter","Астанадағы аяз","Қысқы аяқ киім · өлшем таңдауға әсер етеді","Қысқы етік 35 000 ₸-ге дейін, 2 күнде керек","boots",35000,2,""],["spring","Астанадағы көктемгі жаңбыр","Жаңбырлық · жеткізу мерзімі маңызды","Өлшемі M жаңбырлық, 20 000 ₸-ге дейін","jacket",20000,"","M"],["summer","Астанадағы ыстық күн","Желдеткіш · бюджет маңызды","Жазға желдеткіш, ертең керек, бюджет әлі белгісіз","fan","",1,""],["autumn","Астанада мектепке дайындық","Арқасөмке · баға мен мерзімді салыстырыңыз","Күзге арқасөмке, 18 000 ₸-ге дейін, 3 күнде","backpack",18000,3,""]].map(([id,title,detail,prompt,category,budget,days,size],i)=>({id,title,detail,prompt,season:id,icon:SCENARIOS[i].icon,request:{city:'astana',season:id,category,budget,days,size}}));
const API={ASTANA_CASES,CONFIG,SCENARIOS,CATALOG,decide,parsePrompt,requiredSize,kaspiSearch,FILTERS,CUTS,apparel,cutLabel};
if(typeof module!=='undefined'&&module.exports)module.exports=API;
else window.SeasonMatch=API;

})();
