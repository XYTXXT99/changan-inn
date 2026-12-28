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
  const list=journal(s).events.filter(e=>e.ids.includes(id)).reverse(),seen=new Set(list.map(e=>e.no));
  return list.concat(s.people[id].history.filter(e=>!seen.has(e.no))).sort((x,y)=>y.day-x.day||(y.no||0)-(x.no||0))
 }
 function summary(s,first,track){
  const all=journal(s).events.slice(first),used=new Set(),rows=[];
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
  pick('街巷新事',e=>e.ids.length>1&&!e.ids.includes(0),e=>['成亲','添丁','离世','和离','迁居','还愿'].includes(e.type)?4:0);
  if(rows.length<3)pick('故事后来',e=>e.cause&&e.type!=='来信');
  if(rows.length<3)pick('长安风物',e=>e.type==='城事');
  if(rows.length<3)pick('听客说起',e=>e.type!=='来信'&&e.type!=='客栈'&&e.type!=='回音');
  return {rows,major:all.filter(e=>e.major).length};
 }
 return {record,upgrade,get,forPerson,summary,milestones};
})();
