/* 掌柜见闻。城中仍记每个人的完整生平，掌柜只读相识以后亲历或听说的事。 */
const Sight=(()=>{
 'use strict';
 const knows=(s,id)=>Number.isInteger(id)&&!!s.people[id]&&(!s.sight||id===0||s.sight.met[id]!=null);
 const allowed=(s,ids)=>(ids||[]).every(i=>knows(s,i));
 const unnamed=new WeakMap();
 function privateNames(s,text){
   if(!s.sight||!text)return false;
   let list=unnamed.get(s);
   if(!list||list.n!==s.people.length){
     list={n:s.people.length,names:s.people.filter(p=>!knows(s,p.id)).map(p=>p.name)};
     unnamed.set(s,list)
   }
   return list.names.some(name=>String(text).includes(name));
 }
 function visible(s,e){
   if(!e)return false;
   if(!s.sight)return true;
   if(e.veiled||e.day<0||!allowed(s,e.ids)||e.ids.some(i=>i&&e.day<s.sight.met[i].day))return false;
   return !privateNames(s,e.text)
 }
 function fresh(s){
   s.sight={met:{},next:1};
   return s
 }
 // 旧档延续掌柜确实往来过的客人和未了的书信，不用全城旧闻推算交情。
 function migrate(s){
   if(s.sight)return;
   fresh(s);
   if(!s.day&&s.event?.key!=='arrival')s.sight.carryFirst=true;
   const know=id=>{
     if(id&&s.people[id])s.sight.met[id]={day:0,how:'旧识'}
   };
   const keep=e=>{
     if(!e)return;
     (e.ids||[]).forEach(know);
     const words=[e.body,e.text,e.from,e.title,...(e.choices||[]).flatMap(c=>[c.text,c.label,c.hint,c.out])].join(' ');
     for(const p of s.people)if(p.id&&words.includes(p.name))know(p.id)
   };
   const me=s.people[0];
   [me.spouse,me.partner,...me.children,...s.stars,...Object.keys(s.visitors).map(Number)].forEach(know);
   for(const p of s.people.slice(1)){
     if([s.links[p.id+':0'],s.links['0:'+p.id]].some(r=>r&&(r.trust||r.love||r.debt||r.tags?.length)))know(p.id)
   }
   for(const r of s.rooms){know(r.guest);for(const v of r.book)know(v.id)}
   for(const e of s.chronicle.events)if(e.day>=0&&(e.ids.includes(0)||e.impact||e.visit||['来信','回音'].includes(e.type)))keep(e);
   [s.event,s.last,...s.post?.inbox||[],...s.threads?.active||[],...s.story?.queue||[]].forEach(keep);
   for(const it of s.story?.items||[])know(it.owner);
   s.sight.next=s.day+2;
   if(s.report&&!s.report.rows)delete s.report;
   if(s.report){
     const a=s.report,period=s.chronicle.events.slice(a.first,a.until).filter(e=>visible(s,e));
     a.rows=a.rows.filter(r=>visible(s,Almanac.get(s,r.no)));a.major=period.filter(e=>e.major).length;
     if(!visible(s,Almanac.get(s,a.stop)))a.stop=0;
     if(!knows(s,a.track))delete a.track
   }
 }
 function meet(s,id,how,text,via){
   const p=s.people[id];
   if(!s.sight||!p?.alive||knows(s,id))return;
   const m=s.sight.met[id]={day:s.day,how};
   unnamed.delete(s);
   if(!text)return;
   const ids=via&&knows(s,via)?[id,0,via]:[id,0];
   const e=Life.log(s,ids,text,'初识',s.day,{meeting:true});
   m.no=e.no;return e
 }
 return {knows,allowed,visible,privateNames,fresh,migrate,meet};
})();
/* 灯下人间。街谈可以滚动，重要的事另记年月和来由。编号从 1 起，存档只有普通数据。 */
'use strict';
const Almanac=(()=>{
 const milestones=new Set('成亲 添丁 离世 长成 承业 定亲 再婚 和离 迁居 转行 破产 落榜 成名 遗愿 还愿'.split(' '));
 const keep=new Set('家事 师徒 结义 合伙 雇佣 恩怨 隐情 心愿 困境 知己 旧情 城事 行旅 来信 回音 回访 托付 姻缘 牵线 来往 遗赠 旧事 客栈'.split(' '));
 const journal=s=>s.chronicle||(s.chronicle={events:[],paired:{},first:s.day});
 const get=(s,no)=>s.chronicle?.events[no-1];
 const pair=(i,j)=>i<j?i+':'+j:j+':'+i;
 function record(s,e){
  const book=journal(s);
  if(e.no)return;
  // 同一天先发生后相识的事也不可倒灌。
  if(s.sight&&(!Sight.allowed(s,e.ids)||Sight.privateNames(s,e.text)))e.veiled=true;
  if(milestones.has(e.type))e.major=true;
  const [a,b]=e.ids;
  if(!e.major&&!e.cause&&!e.impact&&!keep.has(e.type)&&e.day>=0&&!e.ids.includes(0))return;
  // Preserve introductions, gifts, partings and their real outcomes, not unrelated neighbours.
  if(!e.cause&&a>0&&b>0){
   const no=book.paired[pair(a,b)],p=get(s,no);
   if(p&&e.day>=p.day&&e.day-p.day<3600&&
    (['成亲','再婚','定亲','姻缘','和离','旧情','知己','合伙','师徒','结义','恩怨','添丁'].includes(e.type)||
      (e.type==='家事'&&/孩子|有喜|收养/.test(e.text)))){
    e.cause=no;if(p.impact)e.impact=true;
   }
  }
  if(e.cause&&!get(s,e.cause))delete e.cause;
  if(e.cause&&get(s,e.cause)?.impact&&e.impact==null)e.impact=true;
  e.no=book.events.push(e);
  if(a>0&&b>0&&(['牵线','成亲','定亲','再婚','和离','结义','合伙','知己','旧情','师徒','恩怨'].includes(e.type)||e.match))book.paired[pair(a,b)]=e.no;
 }
 function upgrade(s){
  if(s.chronicle)return;
  // 1.1 的 JSON 副本不保留对象同一性。只恢复旧档实际留下的事实。
  journal(s);
  const records=s.logs.concat(...s.people.map(p=>p.history)).sort((a,b)=>a.day-b.day);
  const once=new Map();
  for(const e of records){
   const key=e.day+'|'+e.ids.join(',')+'|'+e.type+'|'+e.text;
   if(!once.has(key)){record(s,e);once.set(key,e)}else if(once.get(key).no)e.no=once.get(key).no
  }
 }
 function forPerson(s,id){
  const list=journal(s).events.filter(e=>e.ids.includes(id)&&Sight.visible(s,e)).reverse(),seen=new Set(list.map(e=>e.no));
  return list.concat(s.people[id].history.filter(e=>!seen.has(e.no)&&Sight.visible(s,e))).sort((x,y)=>y.day-x.day||(y.no||0)-(x.no||0))
 }
 function summary(s,first,track){
  const all=journal(s).events.slice(first).filter(e=>Sight.visible(s,e)),used=new Set(),rows=[];
  function pick(label,filter,score){
    const sorted=all.filter(e=>!used.has(e.no)&&filter(e));
    let best,bestv=-Infinity;
    for(const e of sorted){
     const v=(score?.(e)||0)+(e.major?6:0)+(e.type==='来信'?-5:0)+(e.cause?1:0);
     if(v>=bestv){best=e;bestv=v}
    }
    if(!best)return;
    used.add(best.no);if(best.cause)used.add(best.cause);
    rows.push({label,no:best.no});
  }
  if(track!=null)pick('此人近况',e=>e.ids.includes(track),e=>e.major?6:e.type==='来信'?5:0);
  else pick('你惦记的人',e=>e.ids.some(i=>s.stars.includes(i)||i===s.people[0].spouse||s.people[0].children.includes(i)),e=>e.type==='离世'?10:0);
  pick('因你而起',e=>e.impact===true&&e.type!=='来信',e=>e.cause?3:0);
  pick('街巷新事',e=>e.ids.length>1&&!e.ids.includes(0)&&!e.visit,e=>['成亲','添丁','离世','和离','迁居','还愿'].includes(e.type)?4:0);
  if(rows.length<3)pick('故事后来',e=>e.cause&&e.type!=='来信');
  if(rows.length<3)pick('长安风物',e=>e.type==='城事');
  if(rows.length<3)pick('初识',e=>e.meeting);
  if(rows.length<3)pick('听客说起',e=>!e.meeting&&e.type!=='来信'&&e.type!=='客栈'&&e.type!=='回音');
  return {rows,major:all.filter(e=>e.major).length};
 }
 return {record,upgrade,get,forPerson,summary,milestones};
})();
