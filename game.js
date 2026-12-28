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
 // 住客在柜前留名。有些人就住在这条街上，须自己出门或请熟人引见。
 const visits={
  行镖人:'解下沾满灰的护腕，用左手在住簿上写了名字。',修琴师:'将琴小心横在膝上，问哪间房听不见更鼓。',
  巡城捕头:'问清后门通向哪条巷，才在簿子上落笔。',行商:'朝窗外一指，“天亮前要去赶市，烦请叫我一声。”',
  医师:'替你扶稳晃动的茶盏，手边的布袋飘出一阵药香。',船家:'鞋底还沾着芦花，开口便问明早的风向。',
  书生:'借你的笔试了试墨，在簿子上端正写下姓名。',乐师:'曲子哼到一半，才发觉你正等着问姓名。',
  茶商:'随手拆了包新茶，“掌柜的，借一瓯热水可好？”',画师:'隔窗画了几笔你家的灯，递过来当作名帖。',
  木匠:'伸手一推就听出门轴有些松，三两下替你紧好了。',卖花人:'说花不能过夜，把最后一枝插进了柜上的小瓶。',
  酿酒师:'拢了拢袖口，一缕桂花酒香跟着飘过来。',驿使:'下马先问有没有温水，喝完才想起报上姓名。',
  说书人:'把姓名讲出了三段典故，茶都凉了才说完。',陶师:'轻轻敲了敲柜上的碗，“是我师父那口窑烧的。”',
  绣师:'把半幅绣样夹在簿子里让你瞧，绣的正是门前那株柳树。'
 };
 const streets=[
  ['东市','听一回叫卖','卖花人 绣师 行商 陶师 画师 木匠 医师 后厨师傅',[
   '你在花摊前腾手找钱，一旁的{人}替你接住了快掉的纸包。','一个风筝挂上了布棚，你和{人}一人扶凳，一人取线。','店家把两份点心装反了。你和{人}各追了对方半条街。']],
  ['曲江池','沿水边散步','船家 乐师 修琴师 书生 说书人 学童 茶商 书院先生',[
   '一阵风卷走了你手里的笺纸。{人}用扇骨把它勾了回来。','你在堤上给一只睡猫让路，正撞上同样绕远的{人}。','你在桥边让了半张石凳给{人}，聊到水面亮起了灯。']],
  ['北门','看看来去的车马','行镖人 驿使 巡城捕头 酿酒师 行商 木匠 画师',[
   '车马挤在一处，{人}给你指了一条沿城墙回家的小路。','你替{人}看了一会儿行囊，换来一张才出炉的胡饼。','路口两张告示遮住了彼此。你和{人}一人按住一角，才把字看全。']]
 ];
 const around=(s,p)=>p?.id&&p.alive&&!Sight.knows(s,p.id)&&!(p.awayUntil>s.day);
 function introductions(s,via){
  const a=s.people[via];
  if(!a?.alive||!via||!Sight.knows(s,via)||Life.age(s,a)<13||a.awayUntil>s.day)return [];
  return s.people.filter(p=>around(s,p)&&(
   [a.spouse,a.partner,...a.children,...a.parents].includes(p.id)||
   Life.age(s,p)>=13&&((s.links[via+':'+p.id]?.trust||0)>=14||Life.labels(s,via,p.id).some(t=>['师徒','师父','师傅','合伙','结义','知己'].includes(t)))
  ))
 }
 function stroll(s,k,via){
  if(!s.sight||!s.day||s.actions.stroll)return;
  const scene=streets[k];if(!scene&&!via)return;
  const all=via?introductions(s,via):s.people.filter(p=>around(s,p)&&Life.age(s,p)>=13);
  if(!all.length)return;
  const near=via?all.filter(p=>Life.kin(s,via,p.id)||s.people[via].spouse===p.id):all.filter(p=>scene[2].split(' ').includes(p.job));
  const pool=near.length?near:all,p=pool[number(s,pool.length)];
  const who=p.job+p.name;
  let text,how;
  if(via){
    const a=s.people[via],kin=a.spouse===p.id?'伴侣':a.partner===p.id?'未婚伴侣':Life.kin(s,via,p.id);
    how=a.name+'引见';
    text=a.name+'把你请进院里，给你引见了'+(kin?'自己的'+kin:'一位熟人')+'。'+(Life.age(s,p)<6?'孩子叫'+p.name+'，见你伸手便攥住了你的指尖。':who+'给你倒了盏热茶。');
  }else{
    how=scene[0];text='在'+how+'，'+scene[3][number(s,scene[3].length)].replace('{人}',who);
  }
  s.actions.stroll=true;
  const e=Sight.meet(s,p.id,how,text,via);
  Life.boost(s,p.id,0,5);Life.boost(s,0,p.id,5);return e
 }
 function encounter(s){
  // 后厨与学徒也有自己的出场，开张时还不认识掌柜。
  if(s.day===3&&around(s,s.people[4])){
    const p=s.people[4];
    Sight.meet(s,p.id,'灶边',p.name+'挽起袖子来试工，第一锅面分你半碗。你给这位新来的后厨师傅留了一把门钥匙。');
    Life.boost(s,p.id,0,5);return true
  }
  const a=s.people[4];
  if(s.day===11&&a?.alive&&Sight.knows(s,4)&&!(a.awayUntil>s.day)){
    const child=a.children.map(i=>s.people[i]).find(p=>around(s,p)&&Life.age(s,p)>=13);
    if(child){
     Sight.meet(s,child.id,'灶边',a.name+'领着女儿'+child.name+'来送饭。她手里还攥着一团没捏完的陶泥。',4);return true
    }
  }
  return false
 }
 function upgrade(s){
   if(!s.sight){Almanac.upgrade(s);Sight.migrate(s)}
   return Visits.upgrade(s)
 }
 function seat(s,r,id,days=1){
  const p=s.people[id];
  if(!Sight.knows(s,id)){
    Sight.meet(s,id,r.name,'初见'+p.job+p.name+'。来人'+(visits[p.job]||'在柜前落了款，又问起街口的老槐树。'));
    Life.boost(s,id,0,3);Life.boost(s,0,id,3);
    const count=Object.keys(s.sight.met).length;
    s.sight.next=s.day+(count<3?1:count<7?2+number(s,3):count<13?4+number(s,5):6+number(s,9))
  }
  r.guest=id;r.until=s.day+days;
  r.book.unshift({id,day:s.day,stay:days});r.book.length=Math.min(25,r.book.length);
  s.visitors[id]=(s.visitors[id]||0)+1;
 }
 function checkin(s){
  if(s.day===0){Story.next(s);return}
  const rooms=s.rooms,met=encounter(s);
  for(const r of rooms){
    const p=s.people[r.guest];
    if(r.guest!=null&&(s.day>=r.until||!p||!p.alive))r.guest=null;
  }
  const free=s.people.filter(p=>legal(s,p)&&!rooms.some(r=>r.guest===p.id));
  const queue=free.filter(p=>Sight.knows(s,p.id));
  const strangers=free.filter(p=>!Sight.knows(s,p.id)&&!s.sight.locals?.includes(p.id));
  let first=!met&&s.day>=s.sight.next&&strangers.length;
  for(const r of rooms){
    if(!r.level||r.guest!=null)continue;
    if(first){
      const p=strangers[number(s,strangers.length)];
      seat(s,r,p.id,number(s,6)===0?2:1);first=false;continue
    }
    if(!queue.length)continue;
    if(s.day>0&&awake(s).length>0&&number(s,100)>Math.min(97,54+Math.floor(s.rep*.6)+s.menu*4))continue;
    let k=number(s,queue.length);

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
   const span=Life.variants('hair'),count=2*span;
   // Several combinations use a different forelock on the same drawing.
   // Count the painted silhouette, not the menu index, when spreading out styles.
   const key=(p,i)=>p.sex+'-'+(i===16||i===17?(p.sex==='男'?[6,3]:[1,7])[i-16]:i===19?8:i);
   const seen=new Map(),shape=p=>key(p,p.genes.hair+(p.genes.fringe<3?0:span));
   const reserve=p=>seen.set(shape(p),(seen.get(shape(p))||0)+1);
   const fixed=p=>p.id===0||p.children.length||p.parents.length;
   s.people.filter(fixed).forEach(reserve);
   for(const p of s.people.filter(p=>!fixed(p))){
     const g=p.genes,orig=g.hair+(g.fringe<3?0:span);
     let best=orig,min=99;
     for(let j=0;j<count;j++){
       const code=(orig+j*(g.skin%2?3:7))%count;
       const score=seen.get(key(p,code))||0;
       if(score<min){min=score;best=code}
     }
     g.hair=best%span;g.fringe=g.fringe%3+(best>=span?3:0);reserve(p)
   }
 }
 function start(seed,name,sex,genes,inn){
  let s=Life.create(seed,name,sex);
  s.people[0].genes={...genes};varyPortraits(s);
  Object.assign(s,{format:1,origin:seed,inn,guestsSeen:0,visitors:{},stars:[],menu:0,daily:[],rep:5,food:[0],rooms:['听雨房','东厢','西厢'].map((name,i)=>({name,level:i===2?0:1,base:[36,28,40][i],guest:null,book:[]})),flags:{},opening:240});
  Sight.fresh(s);
  // A few residents do not need a room. Find them by visiting friends or going out.
  const locals=s.people.filter(p=>p.id>=6&&p.id<=24&&!['船家','陶师'].includes(p.job)&&!p.parents.length&&p.spouse==null);
  s.sight.locals=[];
  while(locals.length&&s.sight.locals.length<4)s.sight.locals.push(locals.splice(number(s,locals.length),1)[0].id);
  s.people[0].home=s.people[0].place=inn;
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
   if(!r||!Sight.knows(s,id)||!legal(s,p)||s.rooms.some(x=>x.guest===id)||Life.rel(s,id,0).trust<5)return false;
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
  const first=s.chronicle.events.length;
  Life.tick(s);
  if(ev.key==='arrival'&&i===1)stroll(s,number(s,streets.length));
  City.tick(s);
  Visits.tick(s);
  if(pub.balance!==s.money){
   const change=s.money-pub.balance;
   pub.delta+=change;pub.balance=s.money;pub.after=change;s.opening=s.money;
   Object.assign(s.last,pub);
  }
  s.last.rep=s.rep-rep;
  checkin(s);
  s.last.met=s.chronicle.events.slice(first).filter(e=>e.meeting).map(e=>e.no);
  return s.last;
 }
 function skip(s,n,opts={}){
   upgrade(s);
   const day=s.day,rep=s.rep,bal=s.money,first=s.chronicle.events.length,track=Sight.knows(s,opts.track)?opts.track:undefined;
   const prefs=opts.silent?{}:s.prefs,events=s.chronicle.events;
   let last,vis=0,stop=0;
   for(let x=0;x<n;x++){
    const start=events.length;
    vis+=awake(s).length;last=end(s,-1);
    for(let j=start;j<events.length;j++){
     const e=events[j];if(!Sight.visible(s,e))continue;
     const mail=e.visit&&s.post.inbox.find(c=>c.ref===e.no);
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
 return {start,upgrade,stroll,streets,introductions,weather,date,rate,cost,awake,quote,end,skip,book,invite,cook,menus,goals,legal};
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
