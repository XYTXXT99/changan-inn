/* 掌柜的信匣。访客由真实经历筛选，选择、错过和回访都可以写进各人的小传。 */
'use strict';
const Visits=(()=>{
 const known=(s,id)=>!s.sight||Sight.knows(s,id);
 const allowed=(s,ids)=>!s.sight||Sight.allowed(s,ids);
 const hidden=(s,text)=>!!s.sight&&Sight.privateNames(s,text);
 const visible=(s,e)=>!s.sight||Sight.visible(s,e);
 const pick=(s,x)=>x[Math.floor(Life.rng(s)*x.length)],adult=(s,p)=>p?.id&&p.alive&&known(s,p.id)&&Life.age(s,p)>=18;
 function safeCard(s,c){
   return allowed(s,c.ids)&&!hidden(s,[c.title,c.body,c.out,c.news,...c.choices.flatMap(v=>[v.text,v.hint])].join('\n'));
 }
 const canLove=(s,p)=>adult(s,p)&&Life.eligible(s,p.id,0)&&!s.boundaries[p.id]&&[s.people[0],p].every(q=>q.spouse==null&&q.partner==null);
 const opt=(text,hint='',cost=0)=>({text,hint,cost});
 const mutual=(s,i,j,t,l=0)=>{Life.boost(s,i,j,t,l);Life.boost(s,j,i,t,l)};
 const courtesies=[
 ['灯市的最后一天','“我替你照看柜台。你说想逛灯市，今天再不去，河上的灯就撤了。”','你逛了一圈，回到店里才发现，柜台下藏着两盏一模一样的兔子灯。'],
 ['一碗特意留的面','“你日日看着别人吃饭。这碗面我特意没放葱，趁热尝一口？”','面汤下面藏着两个煎蛋。客人围着你问，是谁第一次把掌柜哄到了客人的凳子上。'],
 ['桥头有人等你','“我打听过了。说书人今夜就讲最后那一回。你若忙，我就替你记下来。”','戏散了，你们为书里的人该不该回头，争了一路。到了门口，两人都说下回还来。'],
 ['趁雨还没落下来','“后院那棵树结果子了。你去拿个篮子，我给你扶梯子。”','果子酸得很。你们泡了一小坛酒，封口写了两个人的名字。'],
 ['在新桥刻个记号','“木匠说今天落最后一块桥板。旧桥边咱俩坐过的那块石头，你还想不想要？”','你们把石头滚回客栈，靠墙放好。往后每个等开门的人都有地方坐了。'],
 ['等一场流萤','“巷子后头有一小片芦苇。天一黑，藏在里面的星星就都跑出来了。”','你们在河岸坐到打更。次日有人在账页上发现一张画满金点的小纸。']
 ];
 const hearts=[
 ['一直没送出去的信','“连着写坏七张，才发现最不敢落笔的只有一句。我心悦你。往后，可否让我常来见你？”'],
 ['托人说亲的回话','“昨日有人来探我口风。我只说，得先来问过一个人。现在，那个人正站在我面前。”'],
 ['门口那把空椅子','“我每回来，都存着一点私心。盼你旁边那张凳子空着，最好往后也留给我。”'],
 ['那一晚的月色','“从前我总在想，等有了自己的家，要把窗开在哪面。前些天才明白，得先问你愿不愿来住。”']
 ];
 // 早期常客尚少，相同的邀约也会从不同的小事开口。
 const invitations=[
   ['客簿上少了一行','今日没带行李。你把客簿递过去，来人却轻轻合上。“今儿不住店。我只是……有点想见你。”'],
   ['檐下多站了一会儿','走到檐下，忽然转过身。“刚才想问你要不要一道散步。话没出口，倒先走到门外了。”'],
   ['一碟糖渍梅子','端来一碟梅子，酸得眯起眼睛。“我得在这儿多坐一会儿了。总要等你尝过，才知道咱们口味合不合。”'],
   ['一壶茶的工夫','特意带了两只茶盏。“我懂一点煎茶。只劳你借一壶水，再借我一壶茶的工夫，好吗？”'],
   ['三回路过','在门口踱了三回，才伸手敲门。“昨日说是顺路，其实要多走两条街。今天不想再找借口了。”']
 ];
 // 每个行业留一件能经客栈牵线的差事。没有回信就由两位当事人自行取舍。
 const work={
  行镖人:['一趟空镖','有人雇我护送一辆空车，到了城门才肯告诉我车里该装什么。','在车底找到了旧年的水痕，查出主顾想运回一船受潮的家书','跑了一趟库房，找出了留有原主姓名的箱笼'],
  修琴师:['一把不会响的琴','客人只要一张没有琴弦的琴。做好了，又嫌它太新。','访到琴主当年的同窗，原来是给亡师的空座留一件旧物','在琴背刻下师门弟子的名字，一把新琴终于有了年岁'],
  巡城捕头:['偷灯的人','每夜有人把桥西的灯偷到桥东。油还是满的，怪不怪？','守到四更，发现东头的产婆出诊总摸黑过桥','找街坊凑来一排旧灯，东桥从这天起也亮了'],
  后厨师傅:['咸汤圆的规矩','一个住客说，家里的汤圆是咸的。我试了三回，回回都差一点。','问到对方故乡的做法，馅里少了两粒碎花生','趁客人进门，揭开那锅热气腾腾的汤圆。对方吃着吃着红了眼'],
  行商:['半匹嫁妆','半匹旧绸昨天被人买走，今天买主又原价卖回来，整整七回了。','认出了绸上的暗纹。几位姐姐轮流把钱送给了要出嫁的妹妹','替那家人找到织坊，几人合剪了一张百福被面'],
  绣师:['一双不同码的鞋','这双婚鞋，左脚比右脚小了一寸。新娘说照做，家里却不许。','去见了新娘，她小时候伤过脚，终于能稳稳地走过长廊','做出了可拆的软鞋垫。婚宴那晚，新娘站着敬完了每一席'],
  医师:['诊金是一棵树','村里想拿一棵老杏树抵去年的诊金。树长在山上，我如何带它回家？','想出个新法子，杏花开时，请山里的孩子轮流来树下认字','约好每年一起摘杏子，卖果的钱留下来照应村里病人'],
  船家:['没人下船的渡口','近来每晚有个人买来回两张票，到了对岸从不下船。','发现船客在画沿岸的人家，要给远行的女儿带去一卷故乡','说服画客画了一份渡口路引，赶夜路的生客也认得了岸'],
  书生:['一张退回的家书','替人写了十年信，头一回被人嫌写得太工整。','把收信人的乡音记了下来，一封信只写五行家常话','开了个小小的夜学，让街坊自己给家人写头一封信'],
  乐师:['让一个座位空着','有人包下最好的位子，却说那晚谁也不准坐。','查出是台下的老鼓师病了，同行们给他把位置一直留到开春','把戏台挪到能望见病家窗子的地方，第一声锣响时那扇窗开了'],
  茶商:['一盏没有茶叶的茶','老主顾只买我家的水，不要茶。可这水明明是街角井里打的。','认出是旧陶瓮里淡淡的桂花香，老主顾想起了小时候的院子','照着老瓮的模样订了一批新瓮，家家都来试那口桂花水'],
  画师:['只画背影','一个孩子来求画像，只肯给我看他爹留下的一双鞋。','从鞋底的泥和磨损的地方猜出那人挑担的样子','请几位挑担的老人走过石桥，孩子一眼认出了最像父亲的背影'],
  木匠:['认门的燕子','旧屋拆了，屋主托我原样留下一段房梁，说怕燕子找不到家。','在新屋檐下架起那段旧梁。又过了一阵，梁下真的多了个窝','把旧屋的门牌钉在梁边，搬走的邻居也能认得新门'],
  卖花人:['花钱已付了十年','一位老客给了十年的花钱，叫我每年送一枝到一处空宅。','找到了宅子原来的主人。那里每年都会有远归的人来扫院子','把花种在空宅外的小路上。下一回有人来时，门口多了一整片花'],
  酿酒师:['最后一瓮女儿红','酒窖里有一坛酒放了三十年。那家女儿不愿出嫁，如今想开坛请好友。','劝得老人点了头。开坛那天，女儿带来了自己收的第一批徒弟','替酒坛换了红签，写上“出师”。师徒一人分了一小盏'],
  驿使:['寄给明年的信','有封信只写明年春天拆，落款却是今天刚要出门的人。','约好了下一个捎信人。原来远行人怕自己忘了回家的日子','替送信人做了个记日子的木匣，从此错不了开封的时辰'],
  说书人:['谁是故事里的坏人','台下两桌人吵起来，都说我讲的是他们家的旧事。','请两家人轮流讲了一遍，才知道他们各听过半个结局','把同一件事分成两折，让两家人各登一次台。散场时竟坐在一处'],
  陶师:['开窑要留一条缝','有人订了十二只漏水的花瓶，说是摆在院子里，不能漏得太快。','跟着买主进了花园，才知道这是给远行人留下的花浇水用的','试出细细的一孔，恰好够盆里的花撑到主人回来']
 };
 function errand(s,p,v){
  const topic=work[p.job];
  if(!topic||p.retired||v.mark['work:'+p.job+':'+p.id]!=null||s.day-(v.mark['job'+p.job]??-2000)<720)return;
  const pool=s.people.filter(q=>q!==p&&adult(s,q)&&!(q.awayUntil>s.day)&&q.job!==p.job&&
   (p.home===q.home||s.links[p.id+':'+q.id]?.trust>12||s.visitors[q.id]>3));
  if(!pool.length)return;
  return ()=>{
    const q=pick(s,pool);
    v.mark['work:'+p.job+':'+p.id]=v.mark['job'+p.job]=s.day;
    return {title:topic[0],job:p.job,ids:[p.id,q.id],body:p.name+'把你唤到一旁。“'+topic[1]+'”\n'+q.name+'正好路过，听见这话，也停下了脚步。',
     choices:[opt('让两人坐下细谈','结识彼此'),opt('借出大堂，帮忙张罗','茶水 12 文',12),opt('问问各自的主意','由他们决定')]}
  }
 }
 function resolveJob(s,c,k){
   const [a,b]=c.ids,p=s.people[a],q=s.people[b],paired=k<0?Life.rel(s,a,b).trust>10:k!==2;
   const good=paired||Life.rng(s)<.48;
   const row=work[c.job],subject=good&&paired?p.name+'与'+q.name:p.name;
   if(paired)mutual(s,a,b,9);
   if(k>=0)mutual(s,a,0,k===1?10:4);
   if(k===1)s.rep++;
   const intro=k<0?(paired?'两人另约了地方商量。':'这件事由'+p.name+'独自去办。'):k===1?'伙计清了几张桌子。客人们纷纷凑过来拿主意。':paired?'两人一边说一边在桌上比划，不觉已到掌灯时分。':'你把茶沏好，让他们各自权衡。';
   (s.post.workList??=[]).push({a,b,paired,good,paid:k===1,involved:k>=0,job:c.job,ref:c.ref,due:s.day+13+Math.floor(Life.rng(s)*35)});
   return intro
 }
 function jobsDue(s){
  if(!s.post.workList)return;
  s.post.workList=s.post.workList.filter(x=>{
   if(s.day<x.due)return true;
   const {a,b,involved,ref}=x,p=s.people[a],q=s.people[b],d=work[x.job];
   if(!p?.alive||!d)return false;
   if(!allowed(s,[a,b]))return !!q?.alive;
   const together=x.paired&&q?.alive&&!(q.awayUntil>s.day)&&Life.rel(s,a,b).trust>=0;
   const ok=(x.good||p.skill>55)&&p.job===x.job;
   const title='《'+d[0]+'》',names=p.name+(together?'与'+q.name:'');
   const text=ok?names+d[x.paid?3:2]+'。':p.job!==x.job?p.name+'换了营生，把当初的难题和解法都留给了接手的人。':names+'几次没能凑齐人手，只好把这件事搁下。';
   if(ok){p.money+=24;p.skill=Math.min(100,p.skill+3)}
   if(together&&ok){mutual(s,a,b,13);q.money+=16}
   const e=Life.log(s,together?[a,b]:[a],title+text,'回访',s.day,{cause:ref,major:true,impact:involved,match:together&&ok});
   if(together&&ok&&Life.rel(s,a,b).trust>=29&&!Life.kin(s,a,b)&&!Life.labels(s,a,b).includes('合伙')&&Life.rng(s)<.5)
    Life.pact(s,a,b,'合伙',e.no);
   return false
  })
 }

 function local(s,forceLove=false){
  const v=s.post,people=s.people.filter(p=>adult(s,p)&&!(p.awayUntil>s.day)),choices=[];
  const add=(p,key,weight,make,cool=100)=>{
   if(p&&(key==='heart'||key==='spark')&&v.inbox.some(c=>c.kind==='情意'&&c.ids.includes(p.id)))return;
   if(!p||v.inbox.some(x=>x.ids[0]===p.id&&!x.isThread))return;
   if(!forceLove&&(s.day-(v.mark[p.id+':'+key]??-9999)<cool||s.day-(v.mark[key]??-9999)<(key==='work'?23:key==='heart'?59:key==='visit'?52:118)))return;
   if(s.day-(v.mark['p'+p.id]??-9999)<22&&!forceLove)return;
   choices.push({p,key,weight:weight*(s.stars.includes(p.id)?1.85:1),make})
  };
  // 一封代人转述的信须有掌柜听得到的前因，不能借熟人的口绕过相识日期。
  const recent=s.chronicle.events.slice(-110).reverse().filter(e=>e.day>=Math.max(0,s.day-39)&&visible(s,e));
  for(const p of people){
   if(forceLove&&p.id!==v.promise?.id)continue;
   const i=p.id,A=p.name,r=s.links[i+':0']||{love:0,trust:0},close=r.trust>=22||p.spouse===0,seen=s.visitors[i]||0;
   const link=recent.find(e=>e.impact&&e.ids.includes(i)&&!['来信','回音'].includes(e.type));
   if(canLove(s,p)&&r.trust>=12&&r.love>=16&&!p.suitAccepted){
    add(p,'heart',180,()=>{
     const [title,line]=pick(s,hearts);
     return {title,kind:'情意',body:A+'在门外把一封信攥得发皱，索性把信收回袖里，抬头望着你。'+line,choices:[opt('我也一直等你开口','相悦，仍可自己决定婚事'),opt('让我再想想','留给彼此一点时间'),opt('只做朋友，好吗','往后不再追求')],cause:link?.no}
    },250)
   }
   if(forceLove)continue;
   const job=errand(s,p,v);
   if(job)add(p,'work',1.7,job,175);

   if(canLove(s,p)&&r.love<16&&r.trust>=3&&seen>=1&&!p.suitAccepted)
    add(p,'spark',4,()=>{
      const n=s.sight?((s.origin??s.seed)+i+s.day)%invitations.length:0;
      const [title,line]=invitations[n===4&&seen<2?1:n];
      return {title,body:A+line,kind:'邀约',choices:[opt('我也有点想见你','和对方多坐一会儿'),opt('招呼大家一起坐','以朋友相待'),opt('我只愿与你做朋友','不再追求')]};
    },360);
   if(close) add(p,'visit',5,()=>{
    const pool=courtesies.filter((_,k)=>k!==0||s.city?.title==='上元灯市'),[title,line,out]=pick(s,pool);
    return {title,body:A+'在门边轻轻招手。'+line,out,cause:link?.no,choices:[opt('放下手头的事','赴约'),opt('今日实在走不开','道声谢')]}
   });
   if(p.spouse===0)add(p,'home',24,()=>({title:'今夜咱们早些关门',body:A+'把门边的灯笼摘了一只下来。“今年你总说忙，连生辰都没好好过。今日，能不能留一点时辰给咱们自己？”',choices:[opt('跟你出去走一走','净少收 12 文',12),opt('一起坐在灶下吃夜宵','说说这一年')]}));
   if(p.trouble&&p.trouble!=='无')add(p,'help',6,()=>({title:'这件事能跟你商量吗',body:A+'进来先问了一句可有旁人。近来这桩难处，压得人睡不好觉。\n“'+p.trouble+'。我实在想不到可以找谁了。”',kind:'托付',need:p.trouble,choices:[opt('给你一笔周转钱','相助 36 文',36),opt('介绍一个肯帮忙的熟人','请人搭把手'),opt('先听你说完','不替人拿主意')]}));
   if(p.secret&&!p.secret.open&&!hidden(s,p.secret.text)&&r.trust>=Math.max(22,p.secret.trust-10))add(p,'secret',18,()=>({title:'有件事一直没敢讲',body:A+'等到后院只剩你一个人，才慢慢落座。“我想把一桩陈年旧事说给你听。你若不肯替我守着，我就不提了。”',kind:'托付',choices:[opt('只说给我一个人听','替对方守密'),opt('等你想好了再说','不追问')]}),450);
   if(r.trust< -3)add(p,'hurt',12,()=>({title:'你觉得我还在生气吗',body:A+'把一壶茶推给你。“往后咱们总要在这条街上遇见。那件事，我想听你亲口说一次。”',choices:[opt('坐下来，把话说开','解开心结'),opt('我也有自己的难处','留点余地')]}));
   if(seen>1||close)add(p,'trade',.065,()=>({title:'想在檐下借个位置',body:A+'正为“'+p.goal+'”奔忙。“大堂人来人往，我能不能留张招贴？说不准真有人愿意给个机会。”',choices:[opt('留一张靠窗的桌子','三日少收 6 文 / 日'),opt('我替你留意有缘人','等相熟的客人')]}),310);
   if(link&&r.trust>=12)add(p,'thanks',14,()=>({title:'还记得你帮过的忙吗',body:A+'带来一只鼓鼓的包袱。“上回那件事我一直记得。今日有余力，总算能帮你一回。”',cause:link.no,choices:[opt('托你带一拨熟客来','往后三日添客'),opt('去帮更需要的人吧','把这份情再传下去')]}),220);
   if(p.parents.includes(0))add(p,'grown',25,()=>({title:'我想自己做回主',body:A+'给你看一张铺面图。“我想'+p.goal+'。家里的客栈，我未必接得好。你会怪我吗？”',kind:'托付',choices:[opt('去吧，家里有我','鼓励独立'),opt('再陪我打理一阵子','共同经营一月')]}),700);
   if(p.end-s.day<300&&close)add(p,'wish',90,()=>({title:'还有一桩挂心事',body:A+'把一本写满人名的簿子交给你。“若有一日我不在了，能否替我在这里摆桌旧友席？”',kind:'托付',choices:[opt('这桌我给你留着','故人离去后再办'),opt('不如趁今天就聚一聚','备席 20 文',20)]}),500);
  }
  // Only pass along things that a witness or participant actually knows.
  if(!forceLove)for(const e of recent){
   if(!['成亲','再婚','和离','旧情','师徒','结义','合伙','恩怨','成名','添丁','知己','迁居','定亲','破产','承业'].includes(e.type)||e.ids.includes(0))continue;
   const a=s.people[e.ids[0]],b=s.people[e.ids[1]];
   if(!people.includes(a))continue;
   const info={cause:e.no,ids:e.ids.filter(i=>s.people[i].alive),news:e.text};
   if(['成亲','再婚'].includes(e.type)&&b?.alive&&a.spouse===b.id)add(a,'wedding',18,()=>({...info,title:'喜帖上多写了一行',body:a.name+'和'+b.name+'捎来喜帖，婚书已经写好，亲友席还没摆。“你若肯来，头一桌就给你留个位置。”',kind:'邀约',choices:[opt('带份贺礼去赴宴','贺仪 18 文',18),opt('请他们来客栈回门','留个纪念')]}));
   else if(e.type==='添丁'&&b?.alive&&info.ids.length>=3&&s.people[e.ids[2]]?.alive&&Life.rel(s,a.id,0).trust>=6)
    add(a,'child',34,()=>({...info,title:'认一门干亲',body:a.name+'抱着小小的'+s.people[e.ids[2]].name+'登门。“孩子落地那晚，窗外正好亮着你家的灯。愿不愿意做孩子的'+(s.people[0].sex==='女'?'义母':'义父')+'？”',kind:'托付',choices:[opt('抱过孩子，认下这门亲','添一门义亲'),opt('送上长命锁','礼钱 12 文',12)]}));
   else if(['成名','师徒','合伙','知己','结义','迁居','承业'].includes(e.type))
    add(a,'share',3,()=>({...info,title:'头一个想告诉你',body:a.name+'从街那头跑来。“你先把算盘放下，听听这件事！”\n'+e.text,choices:[opt('摆茶请大伙儿庆贺','请茶 6 文',6),opt('你慢些，坐下说','细听缘由')]}));
   else if(b&&people.includes(b)&&['和离','定亲','旧情','恩怨'].includes(e.type)){
    const chat=people.find(p=>!e.ids.includes(p.id)&&p.id!==b.id&&(p.home===a.home||s.links[p.id+':'+a.id]?.trust>=18));
    if(chat&&!chat.noGossip)add(chat,'talk',8,()=>({...info,ids:[chat.id,...info.ids],title:'听说了么',body:chat.name+'小声唤你。“我是从'+a.name+'那儿听来的，可别传走了。”\n'+e.text+'\n“还有些话，我可不敢断真假。”',kind:'街谈',choices:[opt('只听到这里','替人守口'),opt('去问当事人','当面求证'),opt('在饭桌上提一句','可能被传回去')]}));
   }
  }
  if(!choices.length)return;
  let n=Life.rng(s)*choices.reduce((x,y)=>x+y.weight,0);
  const {p,key,make}=choices.find(x=>(n-=x.weight)<0)||choices[0];
  const c={key,kind:'来访',ids:[p.id],...make()};
  if(key==='help'&&s.sight&&!people.some(x=>x!==p&&(s.links[x.id+':0']?.trust||0)>=12)){
    c.choices[1]=opt('一道理清头绪','商量办法');
    c.together=true;
  }
  if(!safeCard(s,c))return;
  if(key==='heart')p.waitForHero=s.day+40;
  v.mark[key]=v.mark[p.id+':'+key]=v.mark['p'+p.id]=s.day;
  return c
 }
 function post(s,c,thread=false){
  if(!c||!safeCard(s,c))return;
  if(c.cause&&!visible(s,Almanac.get(s,c.cause)))delete c.cause;
  const v=s.post;c.isThread=thread;c.day=s.day;c.until=s.day+(c.life||32);c.kind=c.kind||(thread?'托付':'来访');
  const e=Life.log(s,c.ids,c.title+' · '+c.body,'来信',s.day,{cause:c.cause,visit:true,major:thread||c.kind==='情意'});
  c.ref=e.no;v.inbox.push(c);
  return c
 }
 function valid(s,c){
  if(!safeCard(s,c))return false;
  if(c.isThread)return c.ids.every(id=>s.people[id]?.alive)&&Threads.valid(s,c);
  const p=s.people[c.ids[0]];
  return c.ids.every(id=>s.people[id]?.alive)&&
   (!['spark','heart'].includes(c.key)||canLove(s,p))&&
   (c.key!=='child'||c.ids.length>=3)&&(c.key!=='home'||p.spouse===0)&&(c.key!=='help'||p.trouble===c.need)&&
   (c.key!=='secret'||!p.secret.open&&!hidden(s,p.secret.text))&&(c.key!=='wedding'||p.spouse===c.ids[1])
 }
 function later(s,c,kind,delay){s.post.later.push({kind,ids:c.ids,due:s.day+delay,ref:c.ref})}
 function replyLocal(s,c,k){
  const [i,j,h]=c.ids,p=s.people[i],A=p.name,B=s.people[j]?.name;
  if(c.key==='work'){if(k>=0)s.money-=c.choices[k].cost||0;return resolveJob(s,c,k)}
  if(k<0){
   if(c.key==='heart'){p.waitForHero=0;Life.boost(s,i,0,0,-9);return A+'把未得回音的信夹回书里。往后的日子，也要给自己留些念想。'}
   return A+pick(s,['没等到答复，便自己另作了打算。','收好那封旧笺，托伙计带来一句“来日再叙”。','捎话说事情已经另有安排，不必再费心。'])
  }
  s.money-=c.choices[k].cost||0;
  switch(c.key){
   case 'heart':case 'spark':
    if(k===2){s.boundaries[i]=true;p.waitForHero=0;p.suitAccepted=false;Life.rel(s,i,0).love=Life.rel(s,0,i).love=0;return A+'点头。“那就说定了。下回，我以朋友的身份来。”'}
    if(!k){
     mutual(s,i,0,11,c.key==='heart'?22:17);p.waitForHero=s.day+(c.key==='heart'?230:80);
     if(c.key==='heart'){p.suitAccepted=true;later(s,c,'lamp',33);return '你们在彼此的掌心写了一个字。今夜街上很吵，却没人听见那两声轻轻的“好”。'}
     s.post.promise={id:i,day:s.day+8};return A+'把两只茶碗挪近了一点。回去的时候，纸伞也落在了你这里。'
    }
    p.waitForHero=s.day+27;return A+'笑着把椅子挪开了一点。“好，咱们慢慢来。”'
   case 'visit':mutual(s,i,0,k?1:10);return k?A+'把一包糖炒栗子搁在了柜上。':c.out;
   case 'home':mutual(s,i,0,7,k?4:9);return k?'你们说起第一回见面的糗事，竟一人记着一个版本。':'你们走到桥心，旧月还悬在去年那两盏灯上。';
   case 'help':
    if(k===2){mutual(s,i,0,3);return '说到最后，'+A+'长出了一口气。“好多了，明早我再去试试。”'}
    if(!k)p.money+=36;
    else if(!c.together){
     const q=pick(s,s.people.filter(x=>adult(s,x)&&x.id!==i&&!(x.awayUntil>s.day)&&Life.rel(s,x.id,0).trust>=12));
     if(q){mutual(s,i,q.id,15);Life.log(s,[i,q.id,0],q.name+'听了你的引荐，特地来跟'+A+'商量办法。','牵线',s.day,{cause:c.ref,impact:true})}
    }
    Life.help(s,i,c.ref);mutual(s,i,0,k?6:12);later(s,c,'repay',60+Math.floor(Life.rng(s)*160));return A+'在账页上细细写下你的名字。“这份情，我记着了。”';
   case 'secret':
    if(k)return '你把门重新推开。两人说了会儿寻常闲话。';
    mutual(s,0,i,12);Life.reveal(s,i,c.ref);return p.secret.open?p.secret.text:'几次想开口，话到嘴边又咽了回去。少不得再等一等。';
   case 'hurt':mutual(s,i,0,k?3:19);return k?'彼此心里都还有一根刺，但好歹肯点头招呼了。':'茶又添了两次水。这回，'+A+'走的时候主动跟你道了别。';
   case 'trade':
    if(!k){s.post.perks.push({until:s.day+3,rate:-6,title:'借出茶座'});p.skill+=3}
    later(s,c,'trade',k?47:22);mutual(s,i,0,k?3:8);return k?'你记下了要找的客人。':'窗边添了一张新桌，路过的人开始停下脚步。';
   case 'thanks':if(!k){s.post.perks.push({until:s.day+3,rate:18,title:'熟客引荐'});return '这三日有老客领人来吃茶，每日多收十八文。'}
    later(s,c,'share',15);return A+'在街角支起了茶摊，头三日过路的脚夫都能喝上一碗。';
   case 'grown':if(!k){p.skill+=8;p.money+=35;return A+'接过钥匙，开始筹备自己的第一桩营生。'}
    s.post.perks.push({until:s.day+30,rate:7,title:'家中帮手'});return '接下来一个月，柜上多一双手，每晚能多接七文茶水生意。';
   case 'wish':if(!k){later(s,c,'wish',Math.max(2,p.end-s.day+2));return '你留着那本旧簿，在第一页写下了约定。'}
    mutual(s,i,0,20);return '一桌故友坐齐了。你才知道，'+A+'年轻时竟是踢毽子的好手。';
   case 'wedding':mutual(s,i,0,8);mutual(s,j,0,8);later(s,c,'wedding',95);return k?'新人照着老规矩给你敬了茶。':'席间，'+B+'拿出一张泛黄的字条，大家这才知道是谁先动的心。';
   case 'child':if(!k){Life.tag(s,h,0,s.people[0].sex==='女'?'义母':'义父');Life.tag(s,0,h,s.people[h].sex==='女'?'义女':'义子');mutual(s,0,h,45);later(s,c,'child',360);return '这孩子从此又多了一家人。你记下了'+s.people[h].name+'的生辰。'}
    mutual(s,i,0,8);return '小家伙一把攥住了银锁，怎么哄也不肯松开。';
   case 'share':mutual(s,i,0,k?5:10);if(!k)s.rep++;return k?'你听完来龙去脉，才知道这件事有多不容易。':'一席茶散，半条街都知道了这桩好事。';
   case 'talk':
    if(!k){mutual(s,i,0,6);return '热汤上桌，话头也就在这里打住了。'}
    if(k===1){mutual(s,j,0,7);return B+'说起那一天，原来有些话传到街坊耳朵里，已变了个味道。你们说好只信当事人的话。'}
    later(s,c,'rumour',6);return '隔桌的客人悄悄竖起了耳朵。';
  }
  return '客人收好回复，起身告别。'
 }
 function answer(s,no,k){
  const v=s.post,pos=v.inbox.findIndex(c=>c.ref===no);
  if(pos<0)return;
  const c=v.inbox[pos],original=c.ref;
  if(k!==-1&&(!c.choices[k]||s.money<(c.choices[k].cost||0)))return;
  v.inbox.splice(pos,1);
  if(!valid(s,c))return;
  const before=s.money;
  const e=Life.log(s,k<0?c.ids:[0,...c.ids],c.title+' · '+(k<0?'这次由当事人自己打算。':'你答道：“'+c.choices[k].text+'”'),'回音',s.day,{cause:original,impact:k>=0,major:k>=0});
  c.ref=e.no;
  const line=c.isThread?Threads.reply(s,c,k):replyLocal(s,c,k);
  const text=line&&!hidden(s,line)?line:'信已交到当事人手上。';
  e.text+=' '+text;
  s.rep=Math.min(999,Math.max(0,s.rep));
  return {...c,text,delta:s.money-before}
 }
 function echoes(s){
  const v=s.post;
  v.later=v.later.filter(x=>{
   if(x.due>s.day)return true;
   if(!allowed(s,x.ids))return x.ids.every(i=>s.people[i]?.alive);
   const [i,j,h]=x.ids,p=s.people[i],A=p.name,B=s.people[j]?.name;
   if(x.kind==='wish'&&p.alive)return true;
   if(x.kind!=='wish'&&x.ids.some(i=>!s.people[i]?.alive))return false;
   let line,ids=[0,...x.ids];
   switch(x.kind){
    case 'lamp':
     if(s.boundaries[i]||!(canLove(s,p)||p.spouse===0))return false;
     line=A+'把上回没递出去的信封折成灯罩，提起来时，纸上你的名字亮了。';mutual(s,0,i,8,6);break;
    case 'repay':line=A+'记得你在困难时伸过手，给店里送来了一车好炭。往后二十日省下三文灯火钱。';v.perks.push({title:'老友送炭',until:s.day+20,rate:3});break;
    case 'wedding':
     if(p.spouse!==j)return false;
     line=A+'与'+B+'把喜宴那日没喝完的酒埋在你店后，约好来年同饮。';mutual(s,i,j,5);break;
    case 'wish':line='你翻着'+A+'留下的簿子，给故人留了一张空椅。那天来了许多许久不见的人。';break;
    case 'child':line=s.people[h].name+'来认门，怀里揣着义亲送的长命缕。一家人围坐了好久。';mutual(s,0,h,8);break;
    case 'rumour':line='席间那番议论传回了'+B+'耳中。“原来话是从你这里传出去的。”连'+A+'也不肯再给你递消息。';mutual(s,j,0,-18);mutual(s,i,0,-14);p.noGossip=true;break;
    case 'trade':case 'share':{
     const q=pick(s,s.people.filter(z=>adult(s,z)&&z.id!==i&&!(z.awayUntil>s.day)&&s.visitors[z.id]));
     if(!q)return false;
     ids=[i,q.id,0];
     if(Life.rel(s,q.id,i).trust<0)line=q.name+'与'+A+'在店里撞见，互相行了一礼，各自走开。当初的善意没能解开那场旧怨。';
     else{line=x.kind==='trade'?q.name+'经你的介绍找到了'+A+'，签下一笔小单子。两人说，下一回还在你这里碰面。':q.name+'曾在茶摊受过'+A+'的照顾。两家人现在常常彼此帮衬。';mutual(s,i,q.id,19);p.money+=24}
     break;
    }
   }
   if(line)Life.log(s,ids,line,'回访',s.day,{cause:x.ref,impact:true,major:true,match:ids[0]!==0});
   return false
  });
 }
 function clean(s){
  const v=s.post;
  v.inbox=v.inbox.filter(c=>{
    if(c.cause&&!visible(s,Almanac.get(s,c.cause)))delete c.cause;
    return valid(s,c);
  });
 }
 function tick(s){
  const v=s.post;
  if(s.sight&&s.day===0)return;
  v.perks=v.perks.filter(x=>x.until>s.day);
  clean(s);
  for(const c of v.inbox.slice())if(s.day>=c.until)answer(s,c.ref,-1);
  Threads.tick(s);echoes(s);jobsDue(s);
  // 有些常客会先动心，只改变客人自己的想法。
  if(s.day%13===0){
   const guests=s.people.filter(p=>canLove(s,p)&&s.visitors[p.id]>=2&&!p.suitAccepted&&
    Life.rel(s,p.id,0).trust>=0&&!(p.awayUntil>s.day)&&s.day-(v.mark[p.id+':heart']??-1000)>300);
   if(guests.length){
    const p=pick(s,guests),r=Life.rel(s,p.id,0);
    if(r.trust<20)Life.boost(s,p.id,0,4);
    if(r.love<25&&Math.abs(Life.age(s,p)-Life.age(s,s.people[0]))<21)Life.boost(s,p.id,0,0,6);
   }
  }
  // 已回过信的故事到期先送续信，不排在未回的旧信与节庆之后。
  if(s.threads?.active.some(r=>r.involved&&r.phase==='waiting'&&r.due<=s.day)){
    const sequel=Threads.offer(s,true);
    if(sequel){post(s,sequel,true);v.long=Math.max(v.long,s.day+5)}
  }
  if(s.day>=v.long){
    const c=Threads.offer(s);
    if(c)post(s,c,true);
    v.long=s.day+(c?20+Math.floor(Life.rng(s)*10):s.sight&&s.day<45?4:10);
  }
  // 已答应的邀约遇上远行，等人回城再续。婚约、婉拒等仍由 canLove 把关。
  if(v.promise&&v.promise.day<=s.day){
    const p=s.people[v.promise.id];
    if(!p||!canLove(s,p)||p.suitAccepted)delete v.promise;
    else if(p.awayUntil>s.day)v.promise.day=p.awayUntil;
  }
  const promise=v.promise&&v.promise.day<=s.day;
  if(promise||s.day>=v.next){
    const c=local(s,!!promise);
    if(c)post(s,c);
    if(promise)delete v.promise;
    v.next=s.day+(c?14+Math.floor(Life.rng(s)*11):6);
  }
 }
 function upgrade(s,fresh){
  Almanac.upgrade(s);Life.upgrade(s);
  s.boundaries??={};
  s.prefs??={heart:false,star:false,big:false,offline:false};
  if(!s.post){
   // 先让掌柜认几位客人，再从这几个人真实已有的关系里选第一封长信。
   const initial=s.sight&&s.day===0?11+(s.seed>>>0)%9:s.day;
   s.post={inbox:[],later:[],perks:[],mark:{},long:initial,next:s.day+7};
   if(fresh&&(!s.sight||s.day!==0))tick(s)
  }
  s.version=2;
  return s
 }
 function perk(s){return (s.city?.rate||0)+(s.post?.perks||[]).reduce((v,p)=>v+p.rate,0)}
 return {upgrade,tick,clean,answer,valid,perk};
})();
