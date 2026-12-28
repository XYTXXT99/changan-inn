/* 开门、投宿、伙食和日结。逐日、托管与离线结算使用同一时钟。 */
'use strict';
const Game=(()=>{
 const menus=[
  ['阳春面','一撮葱花，一勺清汤。',0,3,0],
  ['桂花酪','桂香沾袖，常客也会捎一碗回家。',160,8,3],
  ['炙羊肉','半勺胡椒，趁热切上桌。',620,15,15],
  ['春日宴','春笋与河鲜，故人一席相聚。',1680,27,40]
 ];
 const dates=['正','二','三','四','五','六','七','八','九','十','冬','腊'];
 const dd='初一 初二 初三 初四 初五 初六 初七 初八 初九 初十 十一 十二 十三 十四 十五 十六 十七 十八 十九 二十 廿一 廿二 廿三 廿四 廿五 廿六 廿七 廿八 廿九 三十'.split(' ');
 function date(day,long=false){
  if(day<0)return '开店前 '+-day+' 日';
  let t=day+66;
  return (long?'第'+(Math.floor(t/360)+1)+'年 · ':'')+dates[Math.floor(t/30)%12]+'月'+dd[t%30];
 }
 function weather(s){let m=Math.floor((s.day+66)/30)%12;let ss=Math.floor(((m+11)%12)/3);
  return ['春','夏','秋','冬'][ss]+['雨','晴','风','阴','晴','晴','雨'][(s.day===0?0:(((s.day*61+(s.origin%500))%107)%7))].replace('雨',ss===3?'雪':'雨')}
 const number=(s,n)=>Math.floor(Life.rng(s)*n);
 const legal=(s,p)=>p&&p.id>0&&p.alive&&p.id!==4&&!(p.awayUntil>s.day)&&Life.age(s,p)>=18;
 const awake=s=>s.rooms.filter(r=>r.guest!=null);
 const cost=(r)=>r.level?300*r.level*r.level:300;
 const rate=r=>r.base+9*(r.level-1);
 function seat(s,r,id,days=1){
  const p=s.people[id];r.guest=id;r.until=s.day+days;
  r.book.unshift({id,day:s.day,stay:days});r.book.length=Math.min(25,r.book.length);
  s.visitors[id]=(s.visitors[id]||0)+1;
 }
 function checkin(s){
  const rooms=s.rooms;
  for(const r of rooms){
    const p=s.people[r.guest];
    if(r.guest!=null&&(s.day>=r.until||!p||!p.alive))r.guest=null;
  }
  let queue=s.people.filter(p=>legal(s,p)&&!rooms.some(r=>r.guest===p.id));
  for(const r of rooms){
    if(!r.level||r.guest!=null||!queue.length)continue;
    if(s.day>0&&awake(s).length>0&&number(s,100)>Math.min(97,54+Math.floor(s.rep*.6)+s.menu*4))continue;
    let k=number(s,queue.length);
    if(s.day===0&&r===rooms[0])k=queue.findIndex(x=>x.id===2);
    if(s.city&&number(s,3)===0&&queue.some(p=>s.city.jobs.includes(p.job))){
     k=queue.findIndex(p=>s.city.jobs.includes(p.job));
    }else if(number(s,4)===0&&s.day) {
     const pick=queue.findIndex(x=>Life.rel(s,x.id,0).trust>=35);
     if(pick>=0)k=pick;
    }
    const p=queue.splice(Math.max(k,0),1)[0];seat(s,r,p.id,number(s,6)===0?2:1);
  }
  Story.next(s);
 }
 // Use different silhouettes when possible. Respect every recorded family, including
 // the two adult children whose starting looks were already inherited in Life.create.
 // Does not reroll the simulation or run on loaded games.
 function varyPortraits(s){
   const seen=new Map(),shape=p=>p.sex+'-'+(p.genes.hair+(p.genes.fringe<3?0:8));
   const reserve=p=>seen.set(shape(p),(seen.get(shape(p))||0)+1);
   const fixed=p=>p.id===0||p.children.length||p.parents.length;
   s.people.filter(fixed).forEach(reserve);
   for(const p of s.people.filter(p=>!fixed(p))){
     const g=p.genes,orig=g.hair+(g.fringe<3?0:8);
     let best=orig,min=99;
     for(let j=0;j<16;j++){
       const code=(orig+j*(g.skin%2?5:7))%16;
       const score=seen.get(p.sex+'-'+code)||0;
       if(score<min){min=score;best=code}
     }
     g.hair=best%8;g.fringe=g.fringe%3+(best>=8?3:0);reserve(p)
   }
 }
 function start(seed,name,sex,genes,inn){
  let s=Life.create(seed,name,sex);
  s.people[0].genes={...genes};varyPortraits(s);
  Object.assign(s,{format:1,origin:seed,inn,guestsSeen:0,visitors:{},stars:[],menu:0,daily:[],rep:5,food:[0],rooms:['听雨房','东厢','西厢'].map((name,i)=>({name,level:i===2?0:1,base:[36,28,40][i],guest:null,book:[]})),flags:{},opening:240});
  Visits.upgrade(s,true);checkin(s);return s;
 }
 function quote(s){
   let rooms=awake(s);
   let rent=rooms.reduce((t,r)=>t+rate(r),s.day===0?6:0),food=menus[s.menu][3]*rooms.length,expense=12+Math.max(0,rooms.length-2)*3;
   const extra=Visits.perk(s);
   return {rent,food,expense,extra,net:rent+food+extra-expense};
 }
 function book(s,idx){
   const r=s.rooms[idx],c=cost(r);
   if(r.level>=3||s.money<c)return false;
   s.money-=c;r.level++;s.rep+=2;
   Life.log(s,[0],r.name+(r.level===1?'修好屋瓦，今日可以开门迎客了。':'添置了新家具，客房升至 '+r.level+' 级。'),'经营');
   return true;
 }
 function invite(s,id){
   const p=s.people[id],r=s.rooms.find(r=>r.level&&r.guest==null);
   if(!r||!legal(s,p)||s.rooms.some(x=>x.guest===id)||Life.rel(s,id,0).trust<5)return false;
   seat(s,r,id,2);Life.log(s,[0,id],p.name+'应掌柜之邀，在'+r.name+'小住两晚。','客房');return true;
 }
 function cook(s,idx){
   const [name,,price,,rep]=menus[idx];if(!s.food.includes(idx)){
    if(s.money<price||s.rep<rep)return false;
    s.money-=price;s.food.push(idx);Life.log(s,[0],'后厨试成了'+name+'。打今儿起，菜单上又能添一道。','经营');
   }
   s.menu=idx;return true;
 }
 function end(s,i){
  const d=s.day,before=s.money,rep=s.rep,ev=s.event;
  const ans=i===-1?Story.auto(s):Story.choose(s,i);
  if(s.event)throw Error('choice not completed');
  const story=s.money-before,amt=quote(s);
  s.money=Math.max(0,s.money+amt.net);
  if(s.day%3===2)s.rep++;
  s.rep=Math.max(0,Math.min(999,s.rep));
  const pub={...amt,stories:story,day:d,balance:s.money,delta:s.money-s.opening};
  s.daily.unshift(pub);s.daily.length=Math.min(31,s.daily.length);
  s.last={day:d,title:ev.title,text:ans,ids:ev.ids.slice(),rep:s.rep-rep,...pub};
  s.opening=s.money;
  Life.tick(s);
  City.tick(s);
  Visits.tick(s);
  if(pub.balance!==s.money){
   const change=s.money-pub.balance;
   pub.delta+=change;pub.balance=s.money;pub.after=change;s.opening=s.money;
   Object.assign(s.last,pub);
  }
  s.last.rep=s.rep-rep;
  checkin(s);
  return s.last;
 }
 function skip(s,n,opts={}){
   Visits.upgrade(s);
   const day=s.day,rep=s.rep,bal=s.money,first=s.chronicle.events.length,track=opts.track;
   const prefs=opts.silent?{}:s.prefs,events=s.chronicle.events;
   let last,vis=0,stop=0;
   for(let x=0;x<n;x++){
    const start=events.length;
    vis+=awake(s).length;last=end(s,-1);
    for(let j=start;j<events.length;j++){
     const e=events[j],mail=e.visit&&s.post.inbox.find(c=>c.ref===e.no);
     if(track!=null?(e.major||mail)&&e.ids.includes(track):
      ((prefs.heart&&mail&&mail.kind==='情意')||(prefs.star&&e.major&&e.ids.some(i=>s.stars.includes(i)))||(prefs.big&&mail&&(mail.kind==='托付'||mail.isThread)))){
        stop=e.no;break
     }
    }
    if(stop)break;
   }
   const {rows,major}=Almanac.summary(s,first,track);
   return {n:s.day-day,start:day,first,until:events.length,rep:s.rep-rep,delta:s.money-bal,news:rows.map(r=>Almanac.get(s,r.no)),rows,major,last,vis,stop,track};
 }
 function goals(s){
  return [['修好西厢',s.rooms[2].level>0],['学会两道新菜',s.food.length>=3],['接待十五位不同的住客',Object.keys(s.visitors).length>=15],['收获三位好友',s.people.filter(p=>p.id&&p.alive&&Life.rel(s,p.id,0).trust>=30).length>=3],['声望达到五十',s.rep>=50],['开门满一季',s.day>=90]];
 }
 return {start,upgrade:Visits.upgrade,weather,date,rate,cost,awake,quote,end,skip,book,invite,cook,menus,goals,legal};
})();
const Store=(()=>{
 let db,mem={},fallback=false;
 async function init(){
  try{db=await new Promise((ok,no)=>{const r=indexedDB.open('changanInn-v1',1);
    r.onupgradeneeded=()=>r.result.createObjectStore('slots');r.onsuccess=()=>ok(r.result);r.onerror=no;r.onblocked=no;});
  }catch{fallback=true}
 }
 function access(k,s){
  if(!db){
    let key='changanInn:'+k;
    if(s){try{localStorage.setItem(key,JSON.stringify(s));return Promise.resolve(true)}catch{mem[k]=structuredClone(s);return Promise.resolve(false)}}
    try{return Promise.resolve(mem[k]||JSON.parse(localStorage.getItem(key)))}catch{return Promise.resolve(mem[k])}
  }
  return new Promise((ok,no)=>{
   let t=db.transaction('slots',s?'readwrite':'readonly'),store=t.objectStore('slots');
   let r=s?store.put(s,k):store.get(k);
   t.oncomplete=()=>ok(s?true:r.result);t.onerror=t.onabort=()=>no(t.error)
  })
 }
 return {init,access};
})();
