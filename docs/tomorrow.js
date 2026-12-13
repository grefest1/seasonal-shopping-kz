'use strict';
(()=>{
function localISO(date){
 const parts=new Intl.DateTimeFormat('en',{timeZone:'Asia/Almaty',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date);
 const fields=Object.fromEntries(parts.map(p=>[p.type,p.value]));
 return fields.year+'-'+fields.month+'-'+fields.day;
}
function tomorrowISO(now=new Date()){
 const day=new Date(localISO(now)+'T00:00:00Z');
 day.setUTCDate(day.getUTCDate()+1);return day.toISOString().slice(0,10);
}
function dayFor(d,day){
 if(!Array.isArray(d?.time))return null;
 const i=d.time.indexOf(day);
 if(i<0)return null;
 const min=d.temperature_2m_min?.[i],max=d.temperature_2m_max?.[i];
 if(!Number.isFinite(min)||!Number.isFinite(max)||min>max)return null;
 const p=d.precipitation_sum?.[i],g=d.wind_gusts_10m_max?.[i];
 return {date:day,min,max,precip:Number.isFinite(p)?p:null,gust:Number.isFinite(g)?g:null};
}
function outfitGroup(w){
 const month=Number(w.date.slice(5,7));
 if(w.min<=-5||w.max<=2)return 'winter';
 if(w.min>=12&&w.max>=23)return 'summer';
 return month>=3&&month<=5?'spring':'autumn';
}
const API={tomorrowISO,dayFor,outfitGroup};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else window.AstanaTomorrow=API;
})();
