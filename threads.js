/* 灯下人间。信内只有可见内容。记存人物编号和过去的选择，到落笔那天才看谁还在、靠什么为生。 */
'use strict';
const Threads=(()=>{
 const book=s=>s.threads||(s.threads={serial:0,active:[],seen:{},performed:{},routes:[]});
 const roll=(s,n)=>Math.floor(Life.rng(s)*n);
 const pick=(s,a)=>a.length?a[roll(s,a.length)]:null;
 const known=(s,id)=>!s.sight||Sight.knows(s,id);
 const allowed=(s,ids)=>!s.sight||Sight.allowed(s,ids);
 const hidden=(s,text)=>!!s.sight&&Sight.privateNames(s,text);
 const canRead=(s,no)=>!s.sight||Sight.visible(s,Almanac.get(s,no));
 const labels=(s,a,b)=>Life.labels?Life.labels(s,a,b):[];
 const has=(s,a,b,t)=>labels(s,a,b).includes(t);
 const away=(s,p)=>p.awayUntil>s.day;
 const adult=(s,p)=>p&&p.alive&&Life.age(s,p)>=18;
 const canAsk=(s,p)=>{
   const h=s.people[0];
   return adult(s,p)&&adult(s,h)&&!s.boundaries?.[p.id]&&Life.eligible(s,0,p.id)&&
     [h,p].every(q=>q.spouse==null&&q.partner==null);
 };
 const lightPair=(s,a,b)=>canAsk(s,a)&&canAsk(s,b)&&Life.eligible(s,a.id,b.id)&&
   [a,b,s.people[0]].every(p=>p.spouse==null&&p.partner==null&&p.due==null&&(p.alone==null||s.day-p.alone>120));
 const state=(s,c)=>book(s).active.find(r=>r.id===c?.thread);
 const finish=r=>{r.phase='done'};
 function ready(s,r){
   const P=r.ids.map(i=>s.people[i]),[a,b]=P;
   if(!allowed(s,r.ids)||P.some(p=>!p||!p.alive)||!s.people[0].alive)return false;
   if(r.key==='lamps'){
     if(r.x==null)return lightPair(s,a,b);
     if(r.y==null&&(r.x===0||r.x===1))return canAsk(s,r.x? a:b);
   }
   if(r.key==='gown'&&!known(s,a.spouse??a.partner))return false;
   if(r.key==='gown'&&a.spouse==null&&a.partner==null)return false;
   if(r.key==='secret'&&hidden(s,a.secret?.text))return false;
   if((r.key==='gown'||r.key==='ex')&&(a.spouse===b.id||a.partner===b.id))return false;
   return true;
 }
 function valid(s,c){
   const r=state(s,c);
   return !!(r&&r.phase==='letter'&&r.step===c.step&&r.key===c.key&&ready(s,r)&&allowed(s,c.ids)&&!hidden(s,c.body));
 }
 function log(s,r,line,include=!!r.involved){
   if(!allowed(s,r.ids)||hidden(s,line))return;
   const e=Life.log(s,include?[0,...r.ids]:r.ids.slice(),'《'+r.title+'》'+line,'人情',s.day,
     {cause:r.ref&&canRead(s,r.ref)?r.ref:0,impact:!!r.involved,major:true});
   if(e?.no!=null)r.ref=e.no;
 }
 function close(s,r){
   r.ref=r.mail?.ref||r.ref;
   const p=r.ids.map(i=>s.people[i]).find(p=>!p?.alive);
   if(p?.name)log(s,r,p.name+'已故去。旧事停在这里，簿中原样留着那一页。',false);
   else if(r.key==='lamps')log(s,r,'人事有变。那两张帖子安静地收进了匣底，再没有人来问。',false);
   else log(s,r,'两家如今已有别的打算，托人捎了话来，先前的约便作罢。',false);
   finish(r);
 }

 /* 先按人脉取材，再按轻重抽一件。相同的主事人与起因一局只演一次。 */
 function opening(s){
   const t=book(s),town=s.people.filter(p=>p.id&&p.alive&&known(s,p.id)&&!away(s,p));
   const A=town.filter(p=>adult(s,p)),cast=[],year=(s.day+66)%360;
   const job=(j,...except)=>pick(s,A.filter(p=>p.job===j&&!except.includes(p)));
   const linked=(p,q,l)=>has(s,p.id,q.id,l)||has(s,q.id,p.id,l);
   function add(key,who,w=4,more={}){
     if(!who.every(p=>p&&known(s,p.id))||new Set(who).size!==who.length)return;
     const ids=who.map(p=>p.id),signature=key+':'+ids.slice(0,2).join('/');
     if(t.active.some(r=>r.key===key&&r.phase!=='done')||t.seen[signature])return;
     const last=t.performed[key];
     if(last!=null&&(s.day-last<1080||key==='lamps'))return;
     if(last!=null)w=Math.max(1,w*.25);
     if(s.stars?.includes(ids[0]))w+=2;
     cast.push({key,ids,w,signature,...more});
   }
   if(A.length<2)return null;
   const artist=job('陶师'),guard=job('行镖人'),boat=job('船家'),scribe=job('书生'),wood=job('木匠');
   const kin=town.filter(p=>Life.age(s,p)>=12&&p.parents.some(i=>A.includes(s.people[i])));
   const parent=p=>p?.parents.map(i=>s.people[i]).filter(q=>A.includes(q));
   const young=kin.filter(p=>Life.age(s,p)<24&&p!==artist&&p!==guard&&p!==boat);
   const cookKid=young.find(p=>parent(p).some(q=>q.job==='后厨师傅'));
   const kid=cookKid||pick(s,young);
   if(kid){
     const par=parent(kid).find(p=>p.job==='后厨师傅')||pick(s,parent(kid).filter(p=>![artist,guard,boat].includes(p)));
     add('bowl',[kid,par,artist,guard,boat],t.serial===0?14:7);
   }
   if(year>=125&&year<=176){
     const admirers=A.filter(p=>canAsk(s,p)&&p.spouse==null&&p.partner==null&&p.id!==s.post?.promise?.id&&
       !(s.post?.inbox||[]).some(c=>(c.kind==='情意'||c.key==='spark')&&c.ids.includes(p.id)));
     const ties=[];
     for(const a of admirers)for(const b of admirers){
       if(a===b||!lightPair(s,a,b))continue;
       if(!linked(a,b,'合伙')&&!linked(a,b,'知己')&&(s.links[a.id+':'+b.id]?.trust||0)<18)continue;
       const love=p=>s.links[p.id+':0']?.love||0;
       if(love(a)<4||love(b)<4)continue;
       ties.push({a,b,score:love(a)+love(b)+(a.job==='修琴师'?9:0)});
     }
     const pair=ties.sort((x,y)=>y.score-x.score)[0];
     if(pair)add('lamps',[pair.a,pair.b],37,{festival:s.day+(186-year)});
   }
   const owner=s.story?.items?.find(it=>it.name==='旧印'&&known(s,it.owner))?.owner;
   const grown=kin.filter(p=>A.includes(p)&&p!==guard);
   const child=grown.find(p=>p.id===owner||p.parents.includes(owner)||p.trouble==='被冒名抢单')||pick(s,grown);
   if(child){
     const elder=parent(child).find(p=>p.id===owner&&p!==guard)||pick(s,parent(child).filter(p=>p!==guard));
     add('seal',[child,elder,guard],owner!=null||child.trouble==='被冒名抢单'?17:6,{originRef:child.trouble==='被冒名抢单'?child.problem?.no:0});
     const sib=pick(s,A.filter(q=>Life.kin(s,child.id,q.id)==='手足'&&q.parents.includes(elder?.id)));
     add('family',[child,sib,elder],5);
   }
   const former=[],apprentices=[];
   for(const a of A)for(const b of A){
     if(a===b)continue;
     if(has(s,a.id,b.id,'师父'))apprentices.push([a,b]);
     if(linked(a,b,'旧爱')&&Life.eligible(s,a.id,b.id)&&a.spouse!==b.id&&a.partner!==b.id)former.push([a,b]);
   }
   const wed=pick(s,former.filter(([a])=>(a.partner!=null||a.spouse!=null)&&known(s,a.spouse??a.partner)));
   if(wed)add('gown',wed,9);
   const old=pick(s,former.filter(([a,b])=>a.spouse!=null&&b.spouse!=null&&a.spouse!==0&&b.spouse!==0&&known(s,a.spouse)&&known(s,b.spouse)))||pick(s,former);
   if(old)add('ex',old,7);
   if(apprentices.length)add('craft',pick(s,apprentices),7);
   const learner=pick(s,town.filter(p=>Life.age(s,p)>=12&&Life.age(s,p)<22&&p!==scribe&&p.interest!=='陶师'));
   add('teachers',[learner,scribe,job('说书人',learner)],5);
   const regulars=A.filter(p=>s.visitors?.[p.id]>=2||s.links[p.id+':0']?.trust>=25);
   const regular=(...not)=>pick(s,regulars.filter(p=>!not.includes(p)));
   add('meal',[regular(scribe),scribe],5);
   const debtor=pick(s,A.filter(p=>p!==wood&&has(s,p.id,0,'恩人')))||regular(wood);
   add('beam',[debtor,wood],5);
   add('river',[boat,job('说书人')],5);
   add('tea',[job('茶商'),job('酿酒师')],5);
   const shy=pick(s,A.filter(p=>p.secret&&!p.secret.open&&!hidden(s,p.secret.text)&&s.links[p.id+':0']?.trust>=18));
   if(shy)add('secret',[shy,job('驿使',shy)],6);
   add('rain',[job('驿使'),job('巡城捕头')],4);
   add('garden',[job('卖花人'),job('画师')],4);
   const kinPair=pick(s,A.filter(p=>p.children.some(i=>town.includes(s.people[i])&&Life.age(s,s.people[i])<12)));
   if(kinPair)add('cradle',[kinPair,pick(s,kinPair.children.map(i=>s.people[i]).filter(p=>town.includes(p)&&Life.age(s,p)<12)),job('绣师',kinPair)],4);
   // 新到长安不必凑齐特定行当。两位刚结识的客人也能有自己的后续。
   if(s.sight&&s.day>=20&&!cast.length&&t.performed.directions==null){
     const first=pick(s,A.filter(p=>s.visitors?.[p.id]));
     if(first)add('directions',[first,pick(s,A.filter(q=>q!==first))]);
   }
   if(!cast.length)return null;
   let n=Life.rng(s)*cast.reduce((a,c)=>a+c.w,0);
   const r=cast.find(c=>(n-=c.w)<0)||cast[0];
   r.id=++t.serial;r.start=s.day;r.step=0;
   t.active.push(r);return r;
 }

 const C=(text,hint,answer,cost=0)=>({text,hint,answer,cost});
 const page=(title,body,...choices)=>({title,body,choices});
 function write(s,r){
   const [p,q,m,g,f]=r.ids.map(i=>s.people[i]),[A,B,D,G,F]=r.ids.map(i=>s.people[i].name);
   const [a,b,d]=r.ids,x=r.x,y=r.y;
   const tag=(a,b,label,add=true)=>{if(Life.tag)Life.tag(s,a,b,label,add)};
   const pair=(l,add=true)=>{tag(a,b,l,add);tag(b,a,l,add)};
   const boost=(i,j,t,l=0)=>{
     if(Life.boost)Life.boost(s,i,j,t,l);
     else {const v=Life.rel(s,i,j);v.trust=Math.min(100,Math.max(-100,v.trust+t));v.love=Math.min(100,Math.max(0,v.love+l))}
   };
   const tie=(i,j,t,l=0)=>{boost(i,j,t,l);boost(j,i,t,l)};
   const trust=(i,j)=>Life.rel(s,i,j).trust;
   const bond=()=>Math.min(trust(a,b),trust(b,a));
   const skill=(person,v)=>{person.skill=Math.min(100,(person.skill||0)+v)};
   const prize=(coin=0,rep=0)=>{
     s.money+=coin;s.rep=Math.min(999,s.rep+rep);
     return (coin?' 客栈入账 '+coin+' 文。':'')+(rep?' 声望＋'+rep+'。':'');
   };
   const source=(who,name,fee=18)=>{
     tag(0,who,'引荐人');
     book(s).routes.push({who,name,fee,ref:r.ref,left:3,due:s.day+35+roll(s,32)});
     return ' 往后会有'+name+'来吃饭。';
   };
   const safe=(i,j)=>!has(s,i,j,'旧怨')&&trust(i,j)>=0;
   const bless=()=>{tag(a,0,'恩人');boost(a,0,9)};
   const self=x==null||x<0||x===2,letGo=y==null||y<0||y===2;
   const bothOutside=away(s,p)||away(s,q);
   const parent=q.sex==='女'?'娘':'爹';
   switch(r.key){
    case 'directions':return {
      first:page('画到门前的路',A+'又绕错了巷子。'+B+'在桌上蘸水画了一条近路，画到第三个转角，两人各往相反的方向添了一笔。“掌柜，你是怎么找到这儿的？”',
        C('我认门前的老树','添一幅小图','你在路尽头添了一棵树。两个人同时伸手，想给树画个燕巢。'),
        C('我记沿街的声音','试着听声辨路','两人站在檐下闭起眼。先是车轮声，接着有一声清脆的门环响。')),
      mid(){
        tie(a,b,x===0?7:4);
        if(x===0)return A+'从街东来，'+B+'从街西来。原来巷子两头各有一棵树，只有客栈这头的树杈上挂着块旧木牌。';
        if(x===1)return B+'循着叮当声走错了门。'+A+'笑得直不起腰，隔了一条街，竟也被同样的响声骗了。';
        return A+'与'+B+'各走了一趟。两条路都通客栈，日落后却有一道小门会锁上。';
      },
      next:page('谁的记号',B+'把两条路画在同一张纸上，正面画白天，翻过来画夜里。'+A+'想印几份送给初来的人。“客栈门边还差个夜里认得出的记号。”',
        C('灯上画一双燕子','灯纸 10 文','门灯亮起来，双燕投在墙上，扑簌簌动个不停。',10),
        C('用旧门环系风铃','听声认门','风一吹，旧铜环撞在一起。门前多了一串短短长长的铃声。')),
      end(){
        if(bond()<0)return '看图争起来的两人，各自重画了一张。'+A+'的图上记了步数，'+B+'的图上却画满了好吃的。';
        tie(a,b,8);skill(p,3);skill(q,3);
        if(letGo)return A+'和'+B+'各留了半张图，再会时总要把地图拼好，添一笔新发现的小路。';
        return '已有旅人拿着那张图找上门来。'+A+'与'+B+'翻过纸看，背面多了句“夜里认'+(y===0?'双燕灯':'风铃声')+'”。'+source(b,'循图赶来的旅人');
      }
    };
    case 'bowl': {
     const home=q.job==='后厨师傅'?'灶台':q.home+'的家业';
     return {
       first:page('一只左耳碗',A+'藏着一只耳朵长在左边的碗。“我想跟陶师'+D+'学手艺，可我'+parent+B+'还盼我守着'+home+'。行镖的'+G+'右腕伤了，一手舀汤，碗直打转。能让我试三晚吗？”',
         C('把窗边桌留三晚','少收 36 文','三晚的散座都空给了试碗的人。'+G+'伸出左手，第一勺只洒了两滴。',36),
         C('问问渡口的船家','另试水路',F+'接过碗，先量了量船板的宽窄。“磕坏了也算么？”'),
         C('随你自己打算','照常开店',A+'把碗包进旧衣，往西市去了。')),
       mid(){
         if(x===0&&!away(s,g)){skill(p,5);tie(a,g.id,8);return G+'吃完第三碗，摊开手掌给'+A+'看掌心的红印。隔天碗耳便磨圆了。'}
         if(x===1&&!away(s,f)){skill(p,4);tie(a,f.id,7);return F+'头一趟便磕掉了碗耳。碎片和一张船上碗架图一起寄给了'+A+'。'}
         r.stall=true;skill(p,2);return A+'把歪碗摆在西市，回身讨口水喝，碗就卖光了。卖主没见着买家，只捡到一截旧围裙带。';
       },
       next:page('碗底谁的印',A+'拿来新样。'+(r.stall?'歪碗卖的钱只够学和泥。':x===1?'把手换成了内凹的指槽。':'镖局肯订六只。')+D+'想在碗底只印窑号，'+B+'坚持孩子也得留个款。两个人都不肯先喝茶。',
         C('订一批，准留双款','出 60 文','窑号旁添了一枚拇指印。'+B+'拿出算盘，替孩子重算工钱。',60),
         C('把旧碗给家里看','先解心结',B+'看了半晌，问哪天能去窑口看看。'),
         C('让他们自己商量','不插手窑事',A+'收起两张样纸，说要自己去谈。')),
       end(){
         r.fired=p.job==='陶师'||(!away(s,m)&&trust(d,a)>=-5&&m.job==='陶师'&&(p.skill>=25||y===0||x===0));
         if(r.fired){tag(a,d,'师父');tag(d,a,'徒弟');if(!adult(s,p)){tag(a,d,'启蒙先生');p.interest='陶师';p.ambition='想做陶师'}tie(a,d,12);skill(p,9)}
         if(y===0){p.money+=42;m.money+=18;skill(p,3)}
         tie(a,b,y===1?15:6);
         if(r.stall||self){
           return A+'在'+B+'床底下翻出那一摞歪碗，价签都没撕。“头回摆摊，总不能叫你空手回来。”'+(r.fired?D+'收了徒，拜师茶由家里人亲自端来。':A+'在窑边支起了面摊，一边卖面，一边学和泥。')+(y===0?prize(32,3):'');
         }
         if(x===1){p.money+=65;return '渡口订了八十只小碗。'+B+'嘴上嫌孩子接得太急，转身却买好了两张船票。'+source(f.id,'渡口的船客')}
         if(r.fired){p.money+=44;return D+'收下'+A+'做徒弟。'+G+'领着六个同行来吃面，一只碗也没摔。'+source(g.id,'走短镖的熟客')}
         return '窑口没空位。'+A+'先学了锯软木，给旧碗垫上底，照样能稳稳端在手里。'+prize(0,2);
       },
       years:x===0?10:x===1?5:3,
       echo(){
         if(away(s,p))return A+'从远处捎来一张拓样。指头印大了，碗耳还是留在左边。';
         if(p.job==='陶师'&&!away(s,f)&&f.job==='船家'&&s.city?.title!=='春汛'&&s.rooms?.every(h=>h.level)){
           return '店里添客，碗快不够用时，河埠头停了一船新碗。'+A+'只留下字条：“第一只还给'+G+'。”'+prize(90,3);
         }
         return A+'如今做了'+p.job+'。听说客栈换了一批碗，托人送来整整一包软木垫。“碗要是打转，就垫在底下。”'+prize(0,2);
       }
     };
    }
    case 'lamps': {
      const z=x===1?p:q,Z=z.name,partners=has(s,a,b,'合伙');
      const still=!self&&canAsk(s,z);
      return {
       first:page('七夕两张请帖',A+'把两张帖子放在柜上。“'+B+'托我问你，七夕肯不肯一起看灯。”'+(partners?'两人近来合伙做生意。':'这两个朋友平时无话不谈。')+'上一张写了你的名字，下一张空着。“原以为传句话很容易。”',
         C('好，替我回个话','只应这一晚','只约这一回看灯。'+A+'将没写字的那张对折，收回袖里。'),
         C('空着的那张呢','听听真心话',A+'落下你的名字，又把帖子收回去。“容我先跟'+B+'说清楚。”'),
         C('我只想做朋友','两人都知道','两个人都听明白了。'+B+'还托人送来三碗冰酪。')),
       act(){
         if(x===2){
           s.boundaries=s.boundaries||{};
           for(const i of [a,b]){s.boundaries[i]=true;boost(i,0,3);s.people[i].waitForHero=0;s.people[i].suitAccepted=false;Life.rel(s,i,0).love=Life.rel(s,0,i).love=0}
         }else{
           if(x===0)tie(b,0,6,9);
           else if(x===1)boost(a,0,7,6);
           z.waitForHero=Math.max(z.waitForHero||0,r.festival+60);
         }
       },
       mid(){
         if(!still){tie(a,b,6);return A+'和'+B+'去桥头摆摊，谁也没再递帖子。两人卖完冰酪，才想起没给自己留一碗。'}
         if(away(s,z))return Z+'半路有事出城，托人送来一盏折得歪歪扭扭的兔儿灯。';
         if(x===0){tie(a,b,-6);return B+'备了三碗冰酪。最后一碗化了，才明白'+A+'为什么总抢着来送东西。'}
         tie(a,b,-11);
         if(partners){pair('合伙',false);r.split=true}
         return B+'恼的是朋友明明有意，还接下了传话的差使。'+A+'另找了戏班的活。'+(partners?'两人暂时拆伙。':'');
       },
       next:self?page('联名拜帖',A+'和'+B+'这回只谈生意。戏班要寻地方试新戏，愿按场付钱。信尾两行小字：“日落前收声，夜里绝不扰客。”',
         C('白天借出大堂','每场收钱','桌椅靠边一挪，窗台上便坐满了等着看戏的孩子。'),
         C('推荐桥头茶肆','另寻演出地','桥头多了一张画着兔儿灯的戏单。')):
         page('散戏之后',Z+'托人送来戏票。“头一张给老朋友，第二张是给你的。这回没人替我传话。散了戏，一道走回去吗？”',
           C('一起走吧','彼此添好感','两个人走过三条街，谁也没提醒对方，客栈早走过了。'),
           C('我想只做朋友','往后不再追求',Z+'收好戏票，认真点头。“明白。往后只谈戏。”')),
       second(){
         if(self)return;
         if(y===1){s.boundaries=s.boundaries||{};s.boundaries[z.id]=true;boost(z.id,0,4);z.waitForHero=0;z.suitAccepted=false;Life.rel(s,z.id,0).love=Life.rel(s,0,z.id).love=0}
         if(y===0){tie(z.id,0,8,12);z.waitForHero=s.day+120}
       },
       end(){
         const peace=bond()>=-5;
         if(peace){tie(a,b,10);if(r.split)pair('合伙')}
         const tail=peace?'两人又一起裁灯纸了。':'两盏灯出自两家摊子，各走各的营生。';
         if(self&&y===0)return '日落前戏班准时收声。'+tail+prize(42,1)+source(a,'听戏的客人');
         if(!self&&y===0&&still)return Z+'送来一盏歪耳兔子灯，纸条上写着：“别笑。耳朵是我亲手糊的。”'+tail;
         if(self)return A+'和'+B+'把新戏搬到桥头，赶集的也能听上一段。'+tail;
         return Z+'把头一张戏票留给了'+(x===0?A:B)+'。'+tail;
       },
       years:1,
       echo(){
         if(q.spouse!=null&&q.spouse!==0&&known(s,q.spouse))return B+'陪伴侣逛灯市，又买了三碗冰酪。这一回，摊主也分到一碗。';
         return '又逢灯市。'+(bond()>=0?A+'扎架，'+B+'糊纸，两个摊子共用一面招牌。':A+'看见街边卖兔子灯，远远笑了一下。');
       }
      };
    }
    case 'seal': {
     const old=s.story?.items?.find(it=>it.name==='旧印'&&[a,b].includes(it.owner));
     return {
       first:page('一车冒领的货',D+'拦下了一辆来客栈提货的车。货单盖着店印，'+A+'却说，'+(old?'自家典在柜上的旧印也出现在单子上。':'自家押货的印也被人照着刻了。')+B+'嫌孩子多心。“那印边上缺了一点，我闭着眼也认得。”',
         C('取出柜上的印底','当面对印','把两张纸迎光一照，印上的缺角果然被填平了。'),
         C('请捕头只查车辙','护住住客名姓','车轮沾着红泥，北门外只有一处刚翻的地。'),
         C('等货主自己查清','不出示簿册',D+'把车留在货场，等两家人来认领。')),
       mid(){
         tie(a,d,8);skill(p,4);
         if(x===1)return '顺着车辙查到城外，才知驿路上还有三家商号也收到了假单。'+D+'封存了车上的印泥。';
         if(x===0){tie(a,b,8);return A+'指出印角那一月牙是幼时摔的。'+B+'记得，那天孩子吓得一整晚不肯进门。'}
         return A+'挨家借旧收据，拼出半本印样。'+B+'起初不信，夜里却来帮着熨平单子。';
       },
       next:page('谁来管印',B+'把一沓印样放下。'+A+'想替各家验单，又舍不得一直守在货栈。“若有两枚印，一枚随车，一枚留店，行得通吗？”',
         C('按两枚印重刻','出 48 文','一枚刻半月，一枚刻半山，两枚合起来才是一幅图。',48),
         C('请镖队教验货','随车见世面',D+'应下来，先教认各地封绳的结法。')),
       end(){
         if(r.involved&&p.trouble==='被冒名抢单'&&Life.help)Life.help(s,a,r.ref);
         const shared=y===0&&bond()>=0;
         if(shared){pair('合伙');tie(a,b,12);q.money+=32;p.money+=32;return B+'把留店的半枚交给'+A+'，自己带另一半跟车去了。“也该轮到我出去看看。”'+source(a,'验货的行商')}
         if(y===1||p.trait==='洒脱'){tie(a,d,10);skill(p,6);tag(a,d,'师父');tag(d,a,'徒弟');return A+'随'+D+'走完一趟短镖，归来能背出十七家铺子的印角。'+prize(0,2)}
         tie(a,b,6);return B+'在每张单尾留了一寸白，让'+A+'验过再填。头一笔便拦住了第二车冒领的货。'+prize(0,1);
       },
       years:2,echo:()=>A+'交来一本新印谱。半枚月牙画在第一页，底下写着：“认印也要认人。”'
     };
    }
    case 'family':return {
       first:page('灶边两把钥匙',A+'和'+B+'是手足。'+D+'想把旧宅的小院分给两人。一人请了瓦匠，一人找了买主。院心那棵树上，还刻着两人踮脚量过的身高。',
         C('请两人各画一张图','先听两边','一张画着灶间，一张只画了树，谁也没提院墙。'),
         C('问问长辈的打算','请本人开口',D+'只问了句：“老了我还能坐在门槛上晒太阳么？”')),
       mid(){
         if(x===0)tie(a,b,6);
         else if(x===1){tie(a,d,6);tie(b,d,6)}
         return self?D+'把两把门钥匙挂在树上。'+A+'才发现，'+B+'打听的是卖掉半间后屋够不够修漏雨的正房。':A+'去量院子，在树背后摸到第三道刻痕。原来'+D+'也曾同孩子们一起比过身高。';
       },
       next:page('卖不卖半间',B+'算过了，卖掉后屋能补瓦，却要砍树另开一扇门。'+A+'想把后屋租作小仓，问客栈有没有人要存货。',
         C('介绍一位老客','牵线存货','有人来量门框，打算先存一季干笋。'),
         C('借出修瓦的梯子','帮他们自修','梯子靠上旧檐，树梢间露出两个抢着递瓦的脑袋。')),
       end(){
         if(y===0&&bond()>0){pair('合伙');p.money+=33;q.money+=33;return '半间小仓收到了第一季租钱。'+A+'和'+B+'在院里搭了个棚，树下一张竹椅只留给'+D+'。'+prize(18,1)}
         if(y===1||bond()>40){tie(a,b,9);return '老屋补好了。'+D+'量过门边两道刻痕，又往下添了一道：“往后留给小的。”'}
         p.money+=48;q.money+=48;return A+'和'+B+'分了卖屋的钱。那段刻了身高的树干被锯成两张凳子，一家一张。';
       },
       years:3,echo:()=>{const kid=[...p.children,...q.children].map(i=>s.people[i]).find(c=>c?.alive&&known(s,c.id));
         return kid?'家里又量了一次身高。'+A+'和'+B+'一人按尺，一人拿笔，争的却是孩子鞋底算不算。':D+'把旧门钥匙编在一起，逢人便说：“两个孩子，一个也没落下。”'}
    };
    case 'gown':return {
       first:page('退回的喜服',A+'把包袱原样提回来。旧爱'+B+'送的喜服，一针一线都眼熟。“这是我家传的针法。袖口里还有幼时绣歪的小鱼。旧衣怎么会在那边？”',
         C('只问旧衣的来路','不提婚事','递出去的笺上只有一尾歪鱼，鱼腹下打了个问号。'),
         C('托绣坊认针脚','付 20 文','绣坊的师傅翻出压箱的花样册，果真找到了一样的小鱼。',20)),
       mid(){
         tie(a,b,x===0?5:1);
         return B+'托人捎来一张旧铺子的收据。那年'+A+'家里卖掉一箱旧衣，这件在箱底，袖口还绷着竹圈。';
       },
       next:page('一尾歪鱼',A+'问：“衣裳我不想留，那尾鱼却舍不得。若把它拆出来，余下的衣料往哪里送？”'+B+'已经取回包袱，等一个准话。',
         C('绣鱼做成小荷包','旧衣归还','鱼鳍上留着一根没剪齐的线，荷包里恰好装得下那张收据。'),
         C('请两家裁作童衣','捐给慈幼院','绣坊把能用的料子摊开，裁出了三件小袄。')),
       end(){
         tie(a,b,6);boost(a,b,0,-8);boost(b,a,0,-8);
         if(y===1){tag(a,0,'知己');return '孩子们来认领小袄，一个说袖里有条鱼，另两个嚷着也想要。'+A+'挽袖补绣了两尾。'+prize(0,3)}
         return A+'收下袖口，'+B+'拿回余料。两人把那张旧账一笔勾销，没再问过对方的近况。';
       }
    };
    case 'ex':return {
       first:page('旧情人隔桌坐',A+'和'+B+'从前有过一段情。'+(p.spouse!=null&&q.spouse!=null&&known(s,p.spouse)&&known(s,q.spouse)?'如今各自成家，却偏偏约了同一天来吃席。':'如今两边的朋友约了同一天来吃席。')+A+'想归还一把多年前的伞，'+B+'只问两桌隔得远不远。',
         C('隔一扇屏风','让各自自在','屏风一立，东边听得见西边叫菜，看不见谁先离席。'),
         C('收伞代转','只递物件','伞收到柜下，伞柄上刻着一条很浅的水线。')),
       mid(){
         if(x===0)boost(b,0,6);
         if(x===1)boost(a,0,5);
         return self?A+'把伞交给同桌的朋友。'+B+'散席才来取，打开时，一枚小铜环滚到了门边。':B+'伸开旧伞，伞骨里落下一枚铜环。那是两人旧时拧在一起的钥匙圈。';
       },
       next:page('伞骨里的一声响',B+'写来短笺。“铜环上还坠着一把小钥匙。旧铺早已搬空，门却还在。要不要把钥匙给现在的主人？”',
         C('带去问问新东家','替人交还','新东家试了三把锁，最小的那把响了一声。'),
         C('让旧主人自己处分','不入旧铺','两人各收到一张画着钥匙的纸条。')),
       end(){
         boost(a,b,0,-7);boost(b,a,0,-7);
         if(y===0){tie(a,b,7);return '旧柜里竟有整整半抽屉的寄伞签。'+A+'和'+B+'请新东家把它挂出去，第一天就有人认回了伞。'+prize(0,2)}
         if(bond()>=0){tie(a,b,5);return A+'拿了钥匙，'+B+'留着伞。街上再遇见，也肯点一点头。'}
         return B+'把钥匙投进旧铺门缝。两家往后各走一条路，倒也清静。';
       }
    };
    case 'teachers':return {
       first:page('两个师傅一张嘴',A+'来试讲一段渡口趣事。书生'+B+'听到半截，要教改字句。说书人'+D+'偏说，照纸念就丢了那股鲜活劲。“掌柜，我能在这儿讲一次吗？”',
         C('午后借出大堂','少收 24 文','第一句磕绊了两回。窗下有人笑，台上的人也跟着笑，后面就顺了。',24),
         C('先替茶客抄故事','练一阵笔头',B+'送了半刀纸，只许一张写一件事。')),
       mid(){
         const who=x===1?b:d;tie(a,who,8);skill(p,4);
         return A+(x===1?'把一场渡船晚点写成了三封不同的家书。':'讲到船夫骂了句“好大的风”，台下竟有人去关窗。')+'两位师傅这回都听到最后。';
       },
       next:page('报谁的师门',A+'接到第一份小戏单，上头留了三个字的空位，专填师承。“我想自己选，可填这边，那边会不会伤心？”',
         C('戏单背面还有空','提议两门都学','纸翻过来，背面写字正合适。'),
         C('劝先试半年','先看合不合适','戏单暂时只署讲故事的人的名字。')),
       end(){
         const two=y===0&&safe(b,d)&&safe(d,b)&&!bothOutside&&!away(s,m);
         const lead=(trust(a,b)>trust(a,d)||away(s,m))?b:d;
         for(const who of (two?[b,d]:[lead])){tag(a,who,'师父');tag(who,a,'徒弟');if(!adult(s,p))tag(a,who,'启蒙先生');tie(a,who,10)}
         skill(p,two?12:8);
         if(Life.age(s,p)<18){p.interest=lead===b?'书生':'说书人';p.ambition='想做'+p.interest}
         if(two){tie(b,d,9);return B+'写上半回，'+D+'教下半回。谁也没想到，'+A+'把他们抢徒弟的事写成了开场。'+source(a,'追着听书的熟客')}
         return A+'拜了'+s.people[lead].name+'为师，头一份束脩是亲手抄的渡口故事集。';
       },
       years:4,echo:()=>A+'如今是'+p.job+'。在渡口听见有人讲《两师争徒》，听到最后，悄悄给了赏钱。'
    };
    case 'craft':return {
      first:page('出师那天的欠条',A+'在旧箱底翻出师父'+B+'写的字据。“学成那天，还我三年。”拜师时以为说的是三年工，临到头才听说，师父想让人替守三年摊。',
        C('请双方各写一张','把心愿写明','两张纸一对，一张写着远行，一张写着回乡。'),
        C('介绍临时帮工','付 28 文','帮工先学看摊，师徒终于腾出一晚谈话。',28)),
      mid(){
        if(x===1)tie(a,b,8);
        return B+'把字据摊在灯上。纸背有一行没透过来的小字：“等你也做了师父，白教别人三年。”';
      },
      next:page('一门白教的手艺',A+'担心养不起徒弟。'+B+'说可以只教一件拿手活，附近几家学徒愿意一起听。第一堂课在哪儿开？',
        C('借出大堂','公开授艺','墙边一溜小板凳，最后一张坐的是师父。'),
        C('推荐坊里的老铺','在行内教','铺子只让带了自家工具的人进门。')),
      end(){
        skill(p,9);
        if(bond()<0){tie(a,b,3);return A+'把字据还给'+B+'，自己在街尾开了个小课。课上仍照旧日规矩，不收束脩。'}
        tie(a,b,12);q.money+=19;
        return B+'成了第一个举手提问的人。'+A+'答得认真，连师父旧时教错的一处也改了。'+(y===0?source(a,'来学手艺的客人'):prize(0,1));
      }
    };
    case 'meal':return {
      first:page('多出来的一双筷子',A+'进门先付两份饭钱，自己只吃一份。“另一份，留给下一个摸空了钱袋又不好意思开口的人。别报我的名字。”书生'+B+'恰在门口把菜牌翻了个面。',
        C('添一块无字饭牌','匿名留饭','门边挂起一块素木牌。翻到背面，便知道灶上还有一份热饭。'),
        C('我也添两份','出 24 文','三份饭钱夹进同一本小账，没落一个名字。',24)),
      mid(){
        if(self){tie(a,b,6);return A+'把饭换成两只蒸饼，留在桥头茶摊。'+B+'吃了一只，把另一只分给了抬轿人。'}
        p.money=Math.max(0,p.money-12);skill(q,2);
        return B+'领了饭，没问是谁给的，只在碗下压了一张纸：“欠一封家书。不会写的，来找我。”';
      },
      next:page('一封信抵一顿饭',B+'代写了十二封家书，有人坚持付钱。'+A+'想把饭牌传下去，可来领的人渐渐不敢上门，怕被人看见自己手头拮据。',
        C('让所有人都翻牌','不分贫富','领饭的、添饭的，都从一只木匣里摸牌。'),
        C('改做路上吃的饼','转到渡口','头一篮饼交给船家，第二篮留给挑担的脚夫。')),
      end(){
        skill(q,6);q.money+=32;
        if(y===0){bless();return B+'写完第百封信，把润笔钱换成了三十块饭牌。好几回，领过饭的人又回来添了一块。'+prize(0,4)}
        if(y===1)return A+'换了一只带盖的藤篮，船靠岸时总有人把刚出笼的饼放进去。'+source(a,'渡口的脚夫');
        return B+'把纸笔搬到桥头。写一封信，收一只饼，当面吃一半，另一半留给下一人。';
      },
      years:7,echo:()=>B+'如今是'+q.job+'，还留着当年那双筷子。筷套里多了一张纸：“这次，换我请。”'+(r.involved?prize(36,1):'')
    };
    case 'beam':return {
      first:page('谁付了修梁钱',B+'背着木箱来量檐下的梁。“钱有人付过了，只叫我别说名姓。”箱底掉出一张字条。'+A+'刚从门口经过，脚步忽然快了。',
        C('先修最旧的一根','领下这份情','木屑扫开，梁上露出一道比筷子还深的裂缝。'),
        C('请把工钱还给人家','留个分寸','钱袋原封退回。木匠收起尺子，仍把松动的榫头指给伙计看。')),
      mid(){
        if(x===0){tie(a,b,7);p.money=Math.max(0,p.money-35);q.money+=35;tag(0,a,'恩人');return A+'来打听梁修好了没，见到'+B+'满身木屑，忍不住把这桩事认了下来。'+prize(35)}
        return B+'把钱退回去，才知道'+A+'也受过旁人的照应，正愁不知道该怎么还。';
      },
      next:page('歇脚的长凳',A+'又来找'+B+'。“那就打一条长凳，让等人进城的都能坐。”门前只能放下半条，另一半得占去摆货的地方。',
        C('撤半日货架','少收 18 文','长凳靠着店墙，坐在两头的人伸手便能替对方遮雨。',18),
        C('放去北门外','给赶路的人','第一位坐下的是守门的老卒。')),
      end(){
        tie(a,b,9);skill(q,5);
        if(y===0)return A+'在凳底刻下客栈的名字，'+B+'又添一行：“坐够再走，不必进店。”'+source(a,'北门歇脚的旅人');
        return B+'做了两条短凳，分摆在城门两边。'+A+'常去坐一会儿，偶尔替人看行李。';
      },
      years:3,echo:()=>B+'来换磨穿的凳脚，掀开才发现，下面压了十来封托人捎回家的信。'
    };
    case 'river':return {
      first:page('码头要往东迁',A+'在南渡口摆渡，听说新埠要往东挪半里。说书人'+B+'不肯走。“这老榕树底下，认得我的客人有一半。”新埠想借客栈的墙贴张告示。',
        C('替他们画新路','出 20 文','两条路用两色墨画，末尾都添上一棵认得出的树。',20),
        C('留一面墙贴旧事','留住老听客','墙上贴出头一年过渡的旧票，几日工夫，竟凑齐了十二个年头。')),
      mid(){
        if(x===0){tie(a,b,4);p.money+=16}
        else if(x===1){skill(q,3);q.money+=16}
        return '新埠开了。'+(x===0?'船上挤满认路的客人，树底下却空了。':x===1?'老听客回来找旧船票，过河却得多走半里。':'头一日有三拨客走错了路。')+A+'收船后来到树下，量起说书桌的长短。';
      },
      next:page('会走的戏台',A+'想让'+B+'在船上讲书，去程讲上半回，回程讲下半回。新埠船多，怕客人散场时走错路，想在你店门口约个集合的地方。',
        C('门口立一竿小旗','迎送听客','去程挂青旗，回程挂杏旗。'+B+'头一回没讲完，船又绕了半圈。'),
        C('让旧渡口也留一场','两地分场','老榕树下添了张新戏单，每旬的末一天用朱笔圈出。')),
      end(){
        if(p.job!=='船家'||bond()<-5||bothOutside){q.money+=26;return '没凑成一条船。'+B+'把两处码头编进话本，旧树下仍有人等着听。'}
        pair('合伙');tie(a,b,14);p.money+=33;q.money+=33;
        if(y===0)return '船每逢散场便认着小旗送客。'+A+'嫌一趟太短，'+B+'把结尾写长了一段。'+source(a,'下船的听客');
        return A+'把小船拴在老树下。'+B+'站在船上，一半讲给岸上人，一半讲给赶路人。';
      },
      years:2,echo:()=>q.job==='说书人'?B+'讲到旧渡口沉了下去，台下有人不服气。散场后走到河边，果然还剩半块旧石阶。':B+'收起当年的戏单。旧埠头如今有了一个新名字，正是第一回书的回目。'
    };
    case 'tea':return {
      first:page('喝不出的故乡',A+'从故乡带回一篓茶，闻着是记忆里的味道，泡开却全不对劲。酿酒师'+B+'守在一旁，拿起篓底的碎叶嗅了嗅。“莫急着扔。借一口灶，兴许还能找回来。”',C('借灶烘茶','占去 16 文柴钱','灶边守到三更，茶汤终于有了一丝熟栗子的甜味。',16),
        C('留给酒坊试酿','让两人合试',B+'用炭笔在坛底记下开封日。')),
      mid(){
        if(x===1)tie(a,b,8);
        skill(p,3);
        return A+'翻过装茶的竹篓才发现，香气来自垫在篓底的桂花叶。'+B+'拿来两只盲盏，竟连着猜对了三回。';
      },
      next:page('香从篓底来',A+'想把茶当故乡的老种卖，'+B+'却觉得该实写是桂叶窨香。“店里若肯试一盏，菜牌上该怎么写？”',
        C('写清来路再上桌','先订 40 文','试茶单上添了“桂叶窨”三个字。茶客倒更想听起因了。',40),
        C('先不卖，送盏给乡亲','只求辨认','一封信往南寄去，包了四片叶子，两片茶，两片桂。')),
      end(){
        if(y===0&&bond()>=0){pair('合伙');p.money+=30;q.money+=30;return A+'与'+B+'各掌一道火候。新茶卖得最好的一天，客人喝空了六把壶。'+prize(s.menu===1?84:55,2)}
        if(y===1){skill(p,6);return '家书说，山上的老茶树还活着。'+A+'得了三枝茶苗，送'+B+'一枝，另两枝自留。'}
        tie(a,b,4);return A+'没有冒用老种的名头。'+B+'把桂香留在一坛新酒里，开坛先请老朋友尝了半盏。';
      },
      years:3,echo:()=>A+'寄来一罐茶。封签上写着：“这回，篓底什么也没垫。”'+(r.involved?prize(0,2):'')
    };
    case 'secret':return {
      first:page('写了又封的信',A+'把一封信压在茶碗下面。“驿使'+B+'一会儿来取。若我临时改主意，能不能替我把信拦回来？我只是不想让人知道我还在犹豫。”',
        C('等人到齐再交接','当面交还','信留在桌上，封蜡完好。'+A+'把手按在信封上，长长地出了一口气。'),
        C('请本人留着','不经旁人的手','信回到袖中。'+A+'低头沿着折痕，一遍遍抚平信角。')),
      mid(){
        if(x===0){boost(a,0,9);tag(a,0,'守信人')}
        return B+'送完最后一趟信，又绕回来交给'+A+'一张空白信纸。“第一封不想寄，就写第二封。”';
      },
      next:page('空白的第二页',A+'又来了。“有件事，我想先说给信得过的人听。说到一半，我也许会改主意。”'+B+'在门外等着，只知道有人要寄一封新信。',
        C('请进，只有我听','由本人决定开口','你把人让进里间，等了半盏茶的工夫。'),
        C('暂且不说也好','把纸还回去','一张纸又对折了一次。“等我自己拿定主意。”')),
      second(){
        if(y===0){boost(a,0,10);r.told=!!(Life.reveal&&Life.reveal(s,a,r.ref))}
      },
      end(){
        tie(a,b,7);
        if(r.told){tag(a,0,'知己');return A+'告诉'+B+'，这封信只要带到，不必等回信。走出门时，特地绕到柜前道了声谢。'}
        return A+'把第二张纸折成了信封。'+B+'照旧往来送信，始终没有打听那天的事。';
      }
    };
    case 'rain':return {
      first:page('雨夜的空灯笼',A+'送急信误了关门，巡城的'+B+'隔着城门问，可有约定的记号？上次客栈有位夜归客，把屋檐下的灯认成了家里的灯。',
        C('门前点两盏灯','灯油 18 文','一盏照路，一盏挂在高处。巷子口很快传来一声马嘶。',18),
        C('托更夫传话','只传平安','更夫绕着城根走完一圈，把那句“今晚住城外”带了回来。')),
      mid(){
        tie(a,b,6);
        return A+'带回一块刻着三道槽的木片。'+B+'说：“雾重时灯不顶事，外头敲三下，里头回一声长的。”';
      },
      next:page('三短一长',B+'想给夜归的街坊定个敲门的法子。'+A+'问，若是个没来过长安的人，连城门开在哪边都不知道，又该怎么办？',
        C('刻在客栈的路牌上','留记号','头一晚就有两个人循着牌子找来，袖子拧得出水。'),
        C('写进驿站的路引','交给驿路','驿站里添了一叠小纸，背面画着能避雨的屋檐。')),
      end(){
        if(x===0&&y===0){bless();return A+'怕夜客吵醒旁人，替店里添了个铜铃，牵线只通到柜下。'+source(a,'夜归的行脚人')}
        if(y===1){skill(p,6);return B+'跟着路引走了一圈，把容易走错的巷口都补上了标记。'+prize(0,2)}
        return A+'和'+B+'商量好，逢雨便在城门下留个认路的老手。那块小木片一直挂在最矮的门钉上。';
      }
    };
    case 'garden':return {
      first:page('春天只卖半日',A+'收摊时，总把将谢的花卖给画师'+B+'。今日一枝也没剩，墙上却贴着卖花人的画像。“脸画得真像。可谁让你把我画得那么苦？”',
        C('请画中人坐下自题','把笔交回去',A+'一笔一画写了六个字：“今日很早卖光。”'),
        C('先取下门边的画','问过再挂','画反扣在桌上。'+B+'第一次仔细打量卖花人收摊时的神色。')),
      mid(){
        tie(a,b,self?-4:7);skill(q,3);
        return B+'重画了一张。'+A+'看到空花篮笑了。“这才对。空就是卖完了，没什么好愁。”';
      },
      next:page('一张空花篮',A+'想请'+B+'画一卷长安人的好日子。织工收了空布轴，船家卸了空货箱。画到客栈，该画什么？',
        C('画一排倒扣的碗','请画师吃饭 16 文','画才起稿，后厨就又端来一摞洗好的空碗。',16),
        C('画住簿上的名字','只画墨迹不留姓名','笔尖蘸水，纸上只剩一道道新旧不同的墨痕。')),
      end(){
        if(bond()<0)return '两人总争画里的神色，最后各画半幅。'+A+'在花篮底下偷偷画了满满一袋钱。';
        pair('合伙');p.money+=28;q.money+=28;
        return B+'的画卷挂到东市。'+A+'每卖一束花就送一张小画。'+(!letGo?'有人一眼认出了画里的客栈。'+prize(26,2):'第一个买画的人正是个卖花的。');
      }
    };
    case 'cradle':return {
      first:page('每年拆一寸',A+'带来孩子'+B+'的小衣。绣师'+D+'把下摆留得极宽，说年年放出一寸，便能多穿几年。可袖里拆出一小片绣了名字的旧布。',
        C('请把名字留在里衬','留下旧日针脚','旧布缝进领口，只露出最末一笔。'),
        C('另做一只布囊','针线 12 文','小布囊上留了一处活扣，以后再拆下来的布也能添进去。',12)),
      mid(){
        tie(a,d,6);
        return D+'带来一只旧纸包。里面是街坊这些年送来改衣时，拆下又舍不得扔的名字。有的歪歪斜斜，像孩子自己写的。';
      },
      next:page('找名字的人',A+'发现其中有自家长辈的名字。'+D+'打算把布片一一送回去，可几家早已迁走，又不好把名字都贴在外头。',
        C('只贴花样让人认','不写名姓','一排花样贴上门，头一个被认出来的是只少了耳朵的兔子。'),
        C('按旧巷逐户问','从街坊找起','旧巷口的茶摊认出了那朵歪梅花。')),
      end(){
        tie(a,b,8);skill(m,7);
        if(y===0)return '客人领回了十几块旧布。'+A+'把认不出的花样另抄一份，收在柜边。'+prize(0,3);
        return D+'把旧布做成一床小被。谁家认出自家的花样，就送一块新布来换。';
      },
      years:8,echo:()=>B+'长大了，轮到自己拆旧衣。针脚藏得太好，'+A+'迎着光找了半晌，才发现名字一直贴在心口。'
    };
   }
 }
 /* 首封 → 当事人行动 → 再来信 → 数月后的去向 → 若干年后的回声。
    邮差负责记回复，以下只把下一件事实接在最近的一封回信后。 */
 function offer(s,returning=false){
   if(!s.people[0]?.alive||s.sight&&s.day===0)return null;
   const t=book(s),season=(s.day+66)%360;
   const waiting=t.active.filter(r=>r.phase==='waiting'&&r.due<=s.day&&ready(s,r))
    .sort((a,b)=>Number(!!b.involved)-Number(!!a.involved)||a.due-b.due)[0];
   if(returning&&!waiting?.involved)return null;
   const festive=season>=125&&season<=176&&t.performed.lamps==null;
   let r;
   if(waiting&&(waiting.involved||!festive))r=waiting;
   else r=opening(s)||waiting;
   if(!r)return null;
   const second=r.phase==='waiting';
   r.step=second?1:0;
   const part=write(s,r),draft=second?part.next:part.first;
   const words=[draft.title,draft.body,...draft.choices.flatMap(c=>[c.text,c.hint,c.answer])].join('\n');
   if(hidden(s,words)){
     if(!second)t.active=t.active.filter(v=>v!==r);
     return null;
   }
   if(!second){
     t.performed[r.key]=s.day;t.seen[r.signature]=s.day+1;
     r.title=draft.title;
     const [a,b]=r.ids;
     const shared=s.chronicle?.paired?.[a<b?a+':'+b:b+':'+a];
     if(r.originRef)r.ref=r.originRef;
     else if(shared&&['lamps','ex','gown','craft','family','cradle'].includes(r.key))r.ref=shared;
   }
   const card={key:r.key,thread:r.id,step:r.step,ids:r.ids.slice(),title:draft.title,body:draft.body,
     choices:draft.choices.map(({text,hint,cost})=>cost?{text,hint,cost}:{text,hint}),life:32};
   if(r.ref&&canRead(s,r.ref))card.cause=r.ref;
   if(r.key==='secret'&&second)card.ids=[r.ids[0]];
   if(r.key==='lamps'&&second&&r.x===0)card.ids.reverse();
   if(r.key==='lamps'&&(!second||r.x===0||r.x===1)){
     card.kind='情意';
     if(!second)card.life=Math.min(32,r.festival-s.day);
   }
   r.phase='letter';r.mail=card;r.due=s.day+card.life;
   return card;
 }
 function reply(s,card,index){
   if(!valid(s,card))return '那封信已经有了下落。';
   const r=state(s,card),second=r.step===1,part=write(s,r);
   const choice=(second?part.next:part.first).choices[index];
   if(index!==-1&&(!choice||!Number.isInteger(index)))return '尚未选好回话。';
   if(choice?.cost>s.money)return '手头的钱还不够。';
   r.ref=card.ref||r.ref;delete r.mail;
   if(second)r.y=index;else r.x=index;
   if(index>=0){
     r.involved=true;
     if(choice.cost)s.money-=choice.cost;
     if(r.key!=='lamps')Life.boost(s,r.ids[0],0,index===2?1:5);
     const decided=write(s,r);
     if(second)decided.second?.();else decided.act?.();
   }
   r.phase=second?'outcome':'moving';
   r.due=second?s.day+38+roll(s,52):r.festival||s.day+4+roll(s,10);
   if(!second&&r.key==='bowl')r.due=s.day+([3,10][index]||7);
   if(!choice)return s.people[card.ids[0]].name+'收起没等到回音的信，自有打算。';
   if(r.key==='secret'&&second&&index===0){
     return choice.answer+(r.told?'“'+s.people[r.ids[0]].secret.text+'”':'末了，还是只说了句“谢谢”。');
   }
   return choice.answer;
 }
 function tick(s){
   if(s.sight&&s.day===0)return;
   const t=book(s);
   for(const r of t.active){
     if(r.phase==='done')continue;
     if(!allowed(s,r.ids)){
       if(r.ids.some(i=>!s.people[i]?.alive))finish(r);
       continue;
     }
     if(r.phase==='echo'){
       if(r.due>s.day)continue;
       // 人不在了，只让旧物作证，不让已故人物再上门。
       if(r.ids.every(i=>s.people[i]?.alive)){
         const line=write(s,r).echo?.();
         if(line)log(s,r,line,r.involved);
       }else if(r.key==='bowl')log(s,r,'柜底翻出一只带左耳的碗。指印还在，压下它的那年，谁也没料到会用这么久。',false);
       finish(r);continue;
     }
     if(!ready(s,r)){close(s,r);continue}
     if(r.due>s.day)continue;
     if(r.phase==='letter'){reply(s,r.mail,-1);continue}
     const part=write(s,r);
     if(r.phase==='moving'){
       log(s,r,part.mid(),r.involved);
       r.phase='waiting';r.due=s.day+12+roll(s,14);
     }else if(r.phase==='waiting'&&s.day>=r.due+55){
       // 邮差长期没登门，来客也不必困在一个决定里。
       r.y=-1;r.phase='outcome';r.due=s.day+28;
     }else if(r.phase==='outcome'){
       const n=t.routes.length;
       log(s,r,part.end(),r.involved);
       for(const route of t.routes.slice(n)){route.ref=r.ref;route.involved=!!r.involved}
       // 将这次结缘交还给城里的师徒、合伙系统，往后能继续出师或散伙。
       const [a,b,d]=r.ids;
       if((r.key==='bowl'&&r.fired)||r.key==='teachers'||(r.key==='seal'&&r.y===1)){
         if(!adult(s,s.people[a]))s.people[a].growingCause=r.ref;
         const teachers=r.key==='teachers'?[b,d]:[d];
         for(const i of teachers)if(has(s,a,i,'师父'))Life.pact?.(s,i,a,'师徒',r.ref,128);
       }
       if(['lamps','river','family','tea','garden','seal'].includes(r.key)&&has(s,a,b,'合伙')
         &&!s.pacts?.some(p=>p.kind==='合伙'&&((p.a===a&&p.b===b)||(p.a===b&&p.b===a)))){
         Life.pact?.(s,a,b,'合伙',r.ref,136);
       }
       if(part.echo){
         r.phase='echo';
         r.due=Math.max(s.day+30,(r.festival||r.start)+360*(part.years||1));
       }else finish(r);
     }
   }
   t.active=t.active.filter(r=>r.phase!=='done');
   t.routes=t.routes.filter(o=>{
     if(o.due>s.day)return true;
     const p=s.people[o.who];
     if(!p?.alive||!s.people[0].alive)return false;
     if(!known(s,o.who))return true;
     if(away(s,p)){o.due=p.awayUntil+3;return true}
     if(Life.rel(s,p.id,0).trust<0)return false;
     const busy=s.rooms?.some(room=>room.level&&room.guest!=null);
     const gain=busy?o.fee+(s.menu||0)*3:Math.ceil(o.fee/2);
     s.money+=gain;
     const visits=['认得门前的幌子了，走前又给同伴留了路引','回来吃饭，一进门就要上回那张桌','进店点了一桌菜'];
     const e=Life.log(s,[p.id,0],p.name+'引来的'+o.name+(busy?visits[o.left-1]:'路过，带了几包干粮')+'，进账 '+gain+' 文。','经营',s.day,
       {cause:o.ref,major:true,impact:o.involved});
     o.ref=e?.no||o.ref;o.due=s.day+76+roll(s,85);
     return --o.left>0;
   });
 }
 return {offer,reply,tick,valid};
})();
