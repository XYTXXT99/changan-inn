/* 归燕客栈 • 当夜的决定与偶尔迟到的回信。事件本身也要能跨存档。 */
(function () {
'use strict';
const clamp = n => Math.max(-100,Math.min(100,n));
const rng = s => window.Life.rng(s);
const pick = (s,a) => a[Math.floor(rng(s)*a.length)];
const known = (s,id) => !s.sight || Sight.knows(s,id);
const privateText = (s,text) => !!s.sight && Sight.privateNames(s,text||'');
const adult = (s,p) => p && p.id!==0 && p.alive && Life.age(s,p)>=18;
const here = (s,p) => adult(s,p)&&known(s,p.id)&&!(p.awayUntil>s.day);
const usable = (s,ev) => !s.sight || (s.day!==0||s.sight.carryFirst||ev.key==='arrival') &&
  Sight.allowed(s,ev.ids) && !privateText(s,[ev.title,ev.text,ev.from,...ev.choices.flatMap(c=>[c.label,c.hint,c.out])].join('\n'));
function change(s,u,v,k,d) {
  if (!d || u===v) return;
  const r=Life.rel(s,u,v);
  r[k]=clamp((r[k]||0)+d);
}
function choice(label,hint,out,coin=0,rep=0,a=0,b=0,bond=0,extra=null){
  return {label,hint,out,coin,cost:Math.max(0,-coin),rep,a,b,bond,...extra};
}
function later(type,days,extra={}){
  return {follow:{type,days}, ...extra};
}
function next(s) {
  if (s.event&&usable(s,s.event)) return s.event;
  const L=window.Life,P=s.people,day=s.day,r=()=>rng(s),one=arr=>pick(s,arr),C=choice;
  const S=s.story||(s.story={queue:[],seen:{},items:[],visits:{},half:r()<.34?0:1+Math.floor(r()*5)});
  // 头一夜的两条路都不预支相识。真正照面由次日的入住、出门结算。
  if(s.sight&&day===0){
    S.seen.arrival=day;
    return s.event={key:'arrival',tag:'初到长安',title:'第一夜',ids:[0],
      text:'你独自到了长安。推开客栈的门，梁上有个空燕巢，柜上摊着一本新住簿。满城灯火亮起来了，你还叫不出一个人的名字。',
      choices:[
        C('收拾客房开门','等第一位客人','你把被褥晒过的那一面翻朝上，又在门槛边留了一盏灯。'),
        C('去街坊打招呼','出门走走','你掸去袖上的灰，记下门口这棵树的模样，沿着灯火走进巷子。')
      ]};
  }
  s.event=null;
  S.queue=S.queue.filter(q=>{
    const ok=q.ids.every(id=>adult(s,P[id]));
    if(!ok&&q.item){
      const it=S.items.find(x=>x.token===q.item);
      S.items=S.items.filter(x=>x.token!==q.item);
      if(it&&known(s,it.owner)&&!privateText(s,it.name))L.log(s,[0,it.owner],it.name+'的旧约随故人远去了。掌柜托人将它送回原处。','客栈');
    }
    return ok;
  });
  const living=P.filter(p=>here(s,p));
  const guests=(s.rooms||[]).map(x=>P[x.guest]).filter(p=>here(s,p));
  const last=[];
  for (const room of s.rooms||[]) {
    if(!here(s,P[room.guest]))continue;
    const v=S.visits[room.name];
    if(v && v.id!==room.guest && v.day<day && here(s,P[v.id]))last.push({name:room.name,id:v.id,current:room.guest});
    S.visits[room.name]={id:room.guest,day};
  }
  let a,b,A,B,ids;
  function cast(p,q){
    a=p; b=q;
    A=p&&p.name; B=q&&q.name;
    ids=[p,q].filter(Boolean).map(x=>x.id);
  }
  function stage(key,tag,title,text,...choices) {
    const ev={key,tag,title,text,ids:ids.slice(),choices};
    if(key!=='quiet'&&!usable(s,ev))return quiet();
    S.seen[key]=day;
    return s.event=ev;
  }
  function quiet(){
    cast(s.sight?P[0]:null);
    return stage('quiet','小店','檐下灯','人散了，檐下那双燕子还认得旧巢。今夜留一盏灯，还是关好门户，早些歇息？',
      C('替它们留灯','灯油 3 文','最后一线灯光映着两只依偎的小燕子。',-3,1),
      C('收灯歇息','安静一夜','门闩轻轻一响，夜色收拢。'));
  }
  if(!living.length)return quiet();
  const bind=(list,skip)=>one(list.filter(p=>p.id!==skip));
  const l1=one(guests.length?guests:living);
  cast(l1,bind(guests,l1.id)||bind(living,l1.id));
  const neutral={trust:0,love:0,debt:0};
  // Read-only lookups must not allocate a relationship for two strangers.
  const linked=(p,q)=>s.links?(s.links[p.id+':'+q.id]||neutral):L.rel(s,p.id,q.id);
  const canMatch=(p,q)=>p&&q&&p.spouse==null&&q.spouse==null&&(p.partner==null||p.partner===q.id)&&(q.partner==null||q.partner===p.id)&&L.eligible(s,p.id,q.id);
  const same=(u,v)=>u&&v&&u.spouse===v.id&&v.spouse===u.id;
  // 同样的两人也可能有不同的旧账。先给线索，决定后再揭晓。
  if(day>=S.half && S.seen.half==null && here(s,P[1]) && here(s,P[2])){
    cast(P[1],P[2]);
    const bad=linked(a,b).trust<0||linked(b,a).trust<0||linked(b,a).debt>0;
    const ask=bad?
      C('先问能否拼桌','同意才退 12 文',A+'认出了当年在镖银上闹过别扭的'+B+'，摇头去了廊下。他在烛火前摊开旧账，提笔又放下。',0,0,1,0,0,later('debt',6)):
      C('先问能否拼桌','同意才退 12 文',B+'点了头。'+A+'缝到第三针，轻轻哼起母亲教的曲子。他蘸着茶水写下曲名《归燕》，那句失传的尾声竟在她口中。',-12,1,4,3,12,later('score',8));
    return stage('half','灯下','借半张桌',A+'抱着琴匣进门：“掌柜，借半张桌，缝好这条断带我就走。”唯一点着灯的长桌，'+B+'已付了独席钱。'+(bad?'她望着那人，脚步忽然慢了。':''),
      ask,
      C('另点一盏灯','灯油 4 文',bad?A+'避开旧相识，和一位北上的行商搭上了话。两人说定了下一程的护送价。':A+'独自在柜边哼起半支曲子。她在旧住簿旁认出母亲的字迹，留下一封信，请你择日转交。',-4,0,5,1,0,bad?later('convoy',10):later('letter',4,{put:['未封的信','等她离城再交给修琴人。']})),
      C('请后厨照应','灶火尚暖',A+'借着灶火缝好了带子，还把随身的针法教给了厨下帮工。那人悄悄往她行囊里塞了两张热饼。',0,0,2,1,0,later('stitch',12)));
  }
  const ready=S.queue.findIndex(q=>q.due<=day&&q.ids.every(i=>here(s,P[i]))&&!privateText(s,q.title));
  if(ready>=0) {
    const q=S.queue.splice(ready,1)[0];
    cast(...q.ids.map(id=>P[id]));
    const follow=(title,text,...choices)=>{
      const ev=stage('after.'+q.type,'后续',title,text,...choices);
      ev.since=q.start;
      ev.from=q.title;
      if(q.ref&&(!s.sight||Sight.visible(s,Almanac.get(s,q.ref))))ev.cause=q.ref;
      if(q.item)ev.item=q.item;
      return ev;
    };
    const trust=b?Math.min(linked(a,b).trust,linked(b,a).trust):0;
    switch(q.type){
      case 'score': return follow('归燕下半阕',A+'依约补好了曲谱。琴行捧钱来求抄本，她却只肯给'+B+'看。琴行退而求其次，愿付钱听他们弹一回。',
        C('先问他俩意思','合意收 26 文',trust<0?'两人近来生了嫌隙，只肯把曲谱封存。你替他们谢绝了琴行。':'两人应了。这晚大堂安静极了，末音落下，掌声才从窗外一层层涌进来。',trust<0?0:26,trust<0?0:1,2,2,3),
        C('借出小院排练','谢绝外客','门栓一落，院中只有琴声和拍子。'+A+'说，母亲当年也总在这一句笑场。',0,0,6,5,10,later('duet',90)));
      case 'duet': return follow('旧曲新声','隔了一季，一册落了两个人名字的曲谱辗转寄回。'+A+'问，能否让附近想学琴的人，也从这支《归燕》入门？',
        C('为学徒抄谱','纸笔 20 文','一行行新笔迹覆上纸面。巷口有人断断续续地练起了第一句。',-20,3,7,5,5),
        C('留一本供传阅','添些人情','有人抄谱，也有人只为瞧一眼两人的落款。',0,1,3,1));
      case 'debt':return follow('迟到的银钱',B+'来信，说当年两边各执一份账，脚钱竟算在了不同的项下。'+A+'也送来旧单子，托你找人核一核。',
        C('请老账房过目','酬劳 16 文','两张纸叠在一处，果然差了一行小字。两人各认一笔疏忽，约好下次先把字据写明。',-16,1,6,6,14),
        C('把原件各自送回','不替人断案','账页各归原主。'+A+'说，欠一笔钱还好说，难的是承认看错了人。',0,0,2));
      case 'letter':return follow('灯下的信',A+'捎话说可以转交那封信了。'+B+'正巧派人来寻曲谱。信封上没落名字，交给谁才放心？',
        C('请本人亲自来取','守住托付',B+'读完信，指着信末的音律问能不能借一张琴。他等到了那支曲子的下半阕。',0,1,5,4,7,later('score',6)),
        C('托专人送达','脚钱 9 文','收条上多了一行小字：“已经约好去她娘住过的地方走一趟。”',-9,0,7,5,9));
      case 'stitch':return follow('一只燕纹荷包','灶下那夜学来的回头针，绣成一只小荷包。'+A+'托人带来同样花纹的旧样子，想让你替她寻一寻做活的绣娘。',
        C('请绣坊辨认','茶礼 10 文','绣坊认出是南门老手艺。消息送去，'+A+'连夜托人带了谢礼回来。',-10,2,6),
        C('把样子挂在店里','等熟人看见','来客进出都会看它两眼，记下了这间有燕纹的小店。',0,1,1));
      case 'convoy':return follow('两个人的长桌',A+'送来一封订席信。上次那位行商又请她押一程货，这回特意要你留一张两个人坐得下的桌子。',
        C('把门边长桌留好','席钱 26 文','两人摊开舆图比划下一程。有人往归燕客栈的位置画了一双小翅膀。',26,0,4),
        C('这回请他们吃','交个朋友','这回他们记住的不止店名，还有你的名字。',0,1,9));
      case 'pair': {
        const willing=canMatch(a,b)&&trust>=0;
        const married=same(a,b);
        return follow(married?'一双喜筷':'折回的花笺',married?'先前替人递过花笺，如今'+A+'和'+B+'已是一家人。两人来问，那张最初说上话的桌子如今还在不在？':
         A+'托你送过的花笺，今日有了回音。'+(willing?B+'没写答复，只夹了一枝新折的花，问明晚店里忙不忙。':B+'退还了花笺，说时过境迁，眼下另有打算。'),
          C(married?'赠一席喜茶':willing?'留一张花桌':'替人婉转回话',married||willing?'酒茶 8 文':'照顾体面',married?'新筷成双，旧桌仍在。两人各自说起第一次相见，竟没一句对得上。':willing?'两人错开半步进门，离开时并肩绕过一地落花。':'你原样转达了心意，收起旧笺。这桩心事无人再议。',married||willing?-8:0,1,4,3,willing?10:1,willing?{spark:7}:{}),
          C('由他们自己说','不再插手','两封信都已交到当事人手里，余下的话留给他们自己。',0,0,2,2));
      }
      case 'relic':return follow('一物两凭',A+'寄下的那只小匣，今天有人带着半枚铜钱来取。柜中另半枚对得上，来人却说不出匣盖背后的那行字。',
        C('亲笔请主人确认','驿资 8 文',A+'的回信到了。跑腿人确是家人差来的，只是没敢私翻匣盖。你当面交了出去。',-8,2,7),
        C('托人原物送回','谢绝代领','小匣原封不动回到了'+A+'手里。这一来一回误了些时辰，好在没错付人。',0,0,3));
      case 'pawn':{
        const can=a.money>=25;
        return follow('红绳上的当票',A+'回来赎那枚旧印。'+(can?'钱袋里凑足了当初的二十五文，还裹着一块刚出炉的糖糕。':'来人连衣襟也翻了个遍，终究没能凑足二十五文。'),
          C(can?'照票收款':'请他人代赎',can?'收回 25 文':'收回 18 文',can?'印章回到主人手中。你看清印底刻的原来是小小一座家乡的桥。':'一位街坊认得那方印，替补十八文。你把当票上剩下的数字划掉了。',can?25:18,0,3,0,0,can?{purse:-25}:{}),
          C('把印还回去','免去这笔钱','当票扔进灶膛，火星一亮。这一回，'+A+'把你的名字写在最郑重的那一页。',0,1,10));
      }
      case 'loan':return follow('记在碗底的数',A+'回来还上次的饭钱，把铜钱压在碗底。碗里还有两枚笨拙捏成的面燕子，说是路上学的新手艺。',
        C('收下饭钱','收回 12 文','一笔旧账抹平了。'+A+'又把面燕子摆正，这才舒了口气。',12,0,3),
        C('抵作手艺钱','请教新花样','后厨学会了捏面燕子，门前多了几个仰着脸等热汤的小客人。',0,2,6));
      case 'roof':return follow('房梁里的木牌','还记得那次请人补漏吗？工匠在檩条间摸到一排写着名字的木牌。'+A+'看了许久，说那是从前修房子的工友。',
        C('请人描红挂回','工钱 16 文','当年的名字一个也没少，新添了这一回修屋人的名字。',-16,3,4),
        C('抄一份相赠','记下旧名',A+'捧走名单，挨家去寻旧友。',0,0,7));
      case 'feast':return follow('回头客的信物',A+'上回带走的食盒送回来了，里头夹着一张请帖。几位旧相识想在从前那张长桌上再聚一回。',
        C('照单备酒','净收 36 文','一席酒散，他们把明年相聚的日子也定了下来。',36,0,3),
        C('给他们添两道菜','净收 16 文','众人争着替小店招徕下一桌客人。',16,2,5));
      case 'memory':return follow('账页上的旧名字',A+'收到你捎去的那张纸，回了一封长信。'+B+'把头一行来回读了三次，问能不能再借一回那间屋子见个面。',
        C('先征求对方心意','两人商量',trust<-8?A+'仍不肯来。你把房留到黄昏，再也没催。':'两人隔桌坐了一晌，临行时把写满字的纸折成一只船，放进门前的小河。',0,0,3,3,trust<-8?0:8),
        C('只代转书信','不安排会面','笔谈总比见面从容，旧纸换了新字，话也有了下文。',0,0,3,1,2));
      case 'song':return follow('街坊都会唱了',A+'说，如今巷尾卖花人也会唱那首写给客栈的小调。戏班子想借这段旋律给新戏收尾，打发人来问价。',
        C('请原作者同坐','分得 18 文','酒钱、曲钱当面说清，戏单上端端正正写了'+A+'的名字。',18,1,5),
        C('让作者自己谈','留下人情','你引两边见了面，便去照料旁桌。新戏头一排给你留了座。',0,1,8));
    }
  }
  // Only bind living, adult actors already present in this save. No long-lived closures.
  
  const families=living.filter(p=>here(s,P[p.spouse])&&P[p.spouse].spouse===p.id);
  const cold=living.filter(p=>living.some(q=>p!==q&&linked(p,q).trust<=-12));
  const debtors=living.filter(p=>living.some(q=>p!==q&&linked(p,q).debt>0));
  const toddlers=P.filter(p=>p.alive&&known(s,p.id)&&L.age(s,p)<4&&p.parents.some(id=>here(s,P[id])));
  const singles=living.filter(p=>p.spouse==null&&p.partner==null);
  const crush=singles.filter(p=>singles.some(q=>canMatch(p,q)&&linked(p,q).love>=8));
  const newPair=singles.find(p=>singles.some(q=>canMatch(p,q)));
  const trade=name=>one(guests.filter(p=>p.job===name))||one(living.filter(p=>p.job===name));
  const poet=trade('乐师')||trade('修琴师'), painter=trade('画师'), courier=trade('驿使'), craft=trade('木匠');
  const lover=P[0].spouse??P[0].partner;
  const family=here(s,P[lover])?P[lover]:null;
  const season=Math.floor((day+36)/90)%4;
  const weather=['桃花','冰梅','金桂','松果'][season];
  const deck=[];
  // A short cooldown curbs immediate repeats. Higher weight gives context-sensitive scenes priority.
  function add(key,go,weight=1,wait=22){
    if(S.seen[key]==null||day-S.seen[key]>=wait)deck.push({key,go,weight});
  }
  function single(p=a){cast(p)}
  if(a&&b) {
    add('tea',()=> {
      const wary=Math.min(linked(a,b).trust,linked(b,a).trust)<0;
      return stage('tea','拼桌','一壶两盏',A+'刚喊添水，'+B+'也来借茶具。大堂里只剩最后一壶新茶。'+(wary?'两人都认得对方，却谁也不肯先开口。':'两只空盏隔着半张桌，茶烟还在绕。'),
        C('问愿不愿合饮','两人自定',wary?A+'推说早已用过茶。'+B+'便把另一盏留给了跑堂的孩子。':A+'倒茶，'+B+'扶盏。说到第二泡，两人已交换了名帖。',0,0,1,1,wary?0:9),
        C('各沏一壶','添茶 10 文','新茶送到，各人得了各人的清静。',-10,1,4,4),
        C('留给先来的','茶钱 8 文',A+'捧起热盏。'+B+'抿了口白水，转头望向窗外。',8,0,4,-2));});
    add('parcel',()=>stage('parcel','小案','拿错的包袱',A+'和'+B+'带来一样的蓝布包，取时各执一角。一个说内有家书，一个说里头压着工钱，谁也不愿当众打开。',
      C('隔帘各验一次','各留体面','两包上都缝过同一家的布标。各自验明，帘内传来两声长长的叹息。',0,1,4,4,3),
      C('当众清点','众人做证','钱文不少，信也没丢。只是那句小名让人听了去，'+A+'生了一夜闷气。',0,0,-4,2,-2),
      C('另买两条色绳','绳钱 6 文','蓝包绕上不同颜色的绳结。两人相约，下次来都认这一记号。',-6,2,5,5,5)));
    add('door',()=>stage('door','住店','夜里练字',A+'在楼下教人认字，几句书声传入楼上，惹得'+B+'连连敲窗。窗下的人赶明早就要去签第一张工契。',
      C('借出后院小桌','点灯 6 文','一遍又一遍，终于把名字写得端正。楼上也熄了灯。',-6,1,5,4),
      C('请先歇了','守本店规矩',A+'收好纸笔，说明晨再来。楼上那扇窗总算关严了。',0,0,-2,5),
      C('再留一炷香','短暂通融','最后一笔刚写完，楼上落下一张小纸条：“右边那一撇，短些。”',0,0,3,1,5)));
    add('escort',()=>stage('escort','结伴','去西市的路',A+'想趁清早去西市，'+B+'正巧也要走那条路。行李多难免走得慢，独雇一辆车又嫌价高。',
      C('引两人拼车','看旧交情',linked(a,b).trust<0?A+'宁肯自己走一程，还是不愿同路。':'两人凑齐了车马钱，又分给车夫两张葱饼。',0,0,3,2,linked(a,b).trust<0?0:7),
      C('替先来的人雇车','车资 15 文',A+'早早等在门前，出发前特意来谢。',-15,0,9),
      C('抄近路给两人','各走各的','两份小图上都标明了能歇脚的树荫。',0,1,1,1)));
    add('roomsign',()=>stage('roomsign','住簿','同一个小字',A+'在住簿角落写下一个小字。'+B+'忽然拦住笔，说这是故乡一座古桥的旧名。你还记得有人在此留过一首题桥诗。',
      C('替他们翻旧诗','留一段话头','一句方言勾出半夜乡音。两人商量好，回乡时互捎平安。',0,0,3,3,9,later('memory',26)),
      C('守住旧客隐私','收起住簿','你只说桥边常有燕子歇脚，没透露旁人的落款。',0,1,1,2)));
  }
  if(last.length)add('memory',()=>{
    const v=one(last);
    cast(P[v.id],P[v.current]);
    return stage('memory','旧住簿','枕下半页纸',B+'从'+v.name+'枕下翻出半页游记，画着一处歇脚亭。查旧住簿，前一位住客'+A+'恰巧在找它。',
      C('寄还并转告拾者','邮资 6 文','你在夹页上添了一行小字，记下这次拾遗。',-6,1,4,3,5,later('memory',9)),
      C('替旧客收进匣中','原封留存','你写了失物告示，隐去住客名姓，等本人凭笔迹认领。',0,1,1,2,0,later('relic',15,{put:['游记小匣','凭旧日的半枚铜钱来取。']})));
  },3,12);
  if(cold.length)add('rift',()=>{
    const p=one(cold);cast(p,one(living.filter(q=>p!==q&&linked(p,q).trust<=-12)));
    const stubborn=linked(a,b).trust<-30||a.trait==='孤傲'||a.trait==='要强';
    return stage('rift','旧怨','隔帘的两桌',A+'刚坐定，听出帘后是'+B+'的声音，连碗都推远了。两人确有旧嫌，桌上那锅汤却还得同分。',
      C('先问愿不愿谈','看性情',stubborn?A+'起身换了地方，留下几枚冷冰冰的铜钱。':'一人替另一人扶住将倾的汤碗。僵了许久，终于肯说一句谢。',0,0,stubborn?-2:3,1,stubborn?-1:13),
      C('分锅各上一份','添菜 14 文','谁也没见着谁。吃完都托伙计问了一遍，另一桌走了没有。',-14,1,5,5),
      C('请后来的换桌','照例',B+'换到门边去，'+A+'这才重新拿起筷子。',0,0,4,-2));
  },2,16);
  if(debtors.length)add('iou',()=>{
    const p=one(debtors);cast(p,one(living.filter(q=>p!==q&&linked(p,q).debt>0)));
    const amount=linked(a,b).debt,hand=a.money>=amount;
    return stage('iou','旧账','扇背上的数',A+'还欠'+B+amount+'文。两人今天在柜前撞个正着。'+(hand?'钱倒凑够了，借钱的人却抹不开面子。':'钱还没凑够，借钱的人只好低头数着地上的木纹。'),
      C('替他们结清','垫付 '+amount+' 文','欠条一笔勾销。'+A+'把一只热盏递到你的手边，说这份情记住了。',-amount,1,8,5,5,{debt:amount}),
      C(hand?'借柜台当面结清':'请他们再宽限','两人商议',hand?'铜钱一枚枚数明。'+B+'把旧凭据撕成两半，一人留了一半。':'欠条放回袖袋，两人说定下回见面再提。',0,0,3,3,4,hand?{debt:amount,purse:-amount}:{}),
      C('不理会这笔账','不打听','两杯茶渐渐凉了，谁也没提那个数。',0,0,0,0,-2));
  },2,13);
  if(newPair)add('pair',()=>{
    const p=one(crush)||newPair;
    const pool=singles.filter(q=>canMatch(p,q));
    const q=one(pool.filter(v=>linked(p,v).love>=8))||one(pool);
    cast(p,q);
    const ok=linked(b,a).trust>=-8;
    return stage('pair','牵线','花笺上没署名',A+'挑了许久，挑中一张素色花笺，托你交给'+B+'。只说是约看戏，写信时却把同一句问候改了七遍。',
      C('先问愿不愿收','尊重两人',ok?B+'接过花笺，没说去不去，倒问了两次开场的时辰。':B+'不肯接信。你把原笺悄悄还给了'+A+'。',0,0,3,3,ok?6:0,ok?later('pair',4,{spark:5}):{}),
      C('送两张相邻的票','戏票 28 文',ok?'戏文还没唱到相逢处，两个座位都有人了。':'两张票送出去，只坐满一张椅子。',-28,0,7,ok?5:0,ok?10:0,ok?later('pair',3,{spark:9}):{}),
      C('劝当面邀请','自己去问',A+'练了半晌开场白，将花笺妥帖收好。',0,0,2));
  },3,11);
  if(families.length)add('spouses',()=>{
    const p=one(families);cast(p,P[p.spouse]);
    return stage('spouses','家事','两份惊喜',A+'瞒着伴侣订下明晚的席面。一个时辰后，'+B+'也拎着钱袋来订。一桌要临窗，另一桌偏想坐在门边。',
      C('合成一席保密','席钱 18 文','两人一齐掀开食盖，瞧见一模一样的两份点心，笑得直不起腰。',18,1,5,5,8),
      C('改为两顿家宴','净收 32 文','今夜吃第一桌，明晚的菜色依然是个秘密。',32,0,3,2,3));
  },2,17);
  if(toddlers.length)add('child',()=>{
    const baby=one(toddlers);
    cast(one(baby.parents.map(id=>P[id]).filter(p=>here(s,p))),baby);
    return stage('child','添丁','虎头帽的小耳朵',A+'带着年幼的'+B+'来瞧门前的小猫。猫没瞧见，反倒把帽子上的绣耳朵蹭掉了，满堂人纷纷帮忙寻。',
      C('请绣娘补一双','针线 8 文','新耳朵随着风轻轻一颤。'+B+'抬头看灯，人人都笑。',-8,2,6,3),
      C('和众人一同找','不花钱','找了许久，原来藏在大人的衣褶里。'+A+'说要把这事记进家书。',0,0,4,2));
  },2,17);
  if(family)add('self',()=>{
    cast(family);
    return stage('self','与你','打烊以后',A+'今天来得尤其迟，带着一包还热的点心。说起上次正经坐下来吃顿饭，竟是你们两个都记不清的日子。',
      C('留一段独处的时辰','少接 18 文生意','你们把灯芯挑低些。'+A+'慢慢说起近日最牵挂的事。',-18,0,8,0,0,{heart:7}),
      C('一起在堂前忙','多收 15 文','忙到最后一桌散去，纸包里的点心凉了，牵着的手还是热的。',15,0,3,0,0,{heart:2}));
  },4,10);
  if(poet)add('minstrel',()=>{
    single(poet);return stage('minstrel','乐声','空出来的两拍',A+'为小店编了支小调，可尾声还差两拍。有人要添两声算盘响，也有人说该用木屐踩过门槛的声音。',
      C('请众人合奏','备茶 12 文','算盘、木屐、锅盖一起作响。离店的人走上长街，嘴里还在哼。',-12,2,5,0,0,later('song',13)),
      C('留给弹琴人自己定','听一听','两拍都留了白。满屋笑语涌进来，正好补齐。',0,0,5));
  },2,21);
  if(painter)add('portrait',()=>{
    single(painter);return stage('portrait','手艺','一张无人的画',painter.job+A+'来画客栈。奇怪的是，凳上留着帽子，碗里剩了半碗汤，偏偏不肯画人。有人嫌画上显得太空。',
      C('买下挂在门边','润笔 30 文','每位进店的人都要看看，画上的空座是不是留给自己的。',-30,3,7),
      C('借店给人看画','场钱 20 文','观画的人各指一处，讲起了自己的来路。',20,0,3));
  },2);
  if(courier)add('courier',()=>{
    single(courier);return stage('courier','书信','只有店名的信','驿使'+A+'送来一封信，信封只写了店名。封背画着一只歪头的燕子。收件人若能说出另一面的图案，才许取走。',
      C('夹进寄存簿','等人来认','没过多久，有人说另一面是只睡猫。信交出去时，那人哭着道了声谢。',0,1,5),
      C('请原路寄回','返程邮钱 6 文','退信的封条上，你写清了日后寻人的办法。',-6,2,4));
  },1.5);
  if(craft)add('leak',()=>{
    single(craft);return stage('leak','修缮','梁上有字','木匠'+A+'吃到半碗面，忽然指着门口那根梁说，榫眼里藏着旧字，梁边的水痕也有些年头了。',
      C('请人拆下看看','工料 34 文','梁边换了新木。'+A+'收好工具，还记挂着那几行旧字。',-34,3,6,0,0,later('roof',6)),
      C('先用旧毡遮一遮','修补 5 文','毡子压在檐下，水痕没再漫过门框。',-5,1,2),
      C('记下尺寸待修','暂缓','你把量好的尺寸写在账页背面。',0,0,1));
  },1.5);
  const children=family&&P.filter(c=>c.parents.includes(0)&&c.alive&&known(s,c.id));
  if(children?.length){
    const child=one(children);
    add('family',()=>{
      cast(family,child);
      const young=L.age(s,b)<6;
      return stage('family','一家人','团圆饭',A+'在桌上多留出一小块地方。'+(young?'小小的'+B+'还在椅背上打瞌睡，几缕碎发随着呼吸轻轻颤动。':'一家人难得有空坐下来聊聊。'+B+'说最想听的，还是你们初次见面的故事。'),
       C('请画师留个影','润笔 32 文','笔尖在纸上绕过眉峰和眼角。'+A+'说往后每过几年，都要再画一张。',-32,1,6,7,4,{heart:4}),
       C('只留家人吃饭','今夜不谈生意','你把热汤端上桌。'+A+'轻轻挑去'+B+'碗里的葱花，这一刻格外寻常。',0,0,5,5,5));
    },6,14);
  }
  // Ordinary nights remain possible even with only one adult in town.
  function solo(key,tag,title,text,choices,w=1,cd=23){
    add(key,()=>{single();return stage(key,tag,title,text,...choices)},w,cd);
  }
  if(!S.items.some(i=>i.name==='乌木小匣'&&known(s,i.owner))) solo('box','寄存','铜钱作凭',A+'把一只乌木小匣推过来，问柜上能否替存十天。匣子不许开，取时拿半枚铜钱作凭，另一半留在你这里。',[
    C('立据收下','收寄存钱 8 文','铜钱合缝，木匣入柜。'+A+'又回头看了好几眼。',8,0,4,0,0,later('relic',10,{put:['乌木小匣','凭合缝的半枚铜钱交还。']})),
    C('介绍可靠的钱庄','替人指路','你写下钱庄的地址。那只手这才从匣上放开。',0,1,2)
  ],2);
  if(!S.items.some(i=>i.name==='旧印'&&known(s,i.owner)))solo('pawn','典当','一方旧印',A+'赶着给故乡寄钱，想拿一枚小印抵二十五文，说过了半个月就来赎。那印石上有道细细的裂缝。',[
    C('包好收下','押出 25 文','印石包了三层软布，红绳系上当票。'+A+'接过钱，直奔驿站。',-25,1,7,0,0,later('pawn',15,{put:['旧印','押银 25 文，约好半月来赎。'],purse:25})),
    C('劝留旧物','不收印石',A+'用指腹摩挲了半晌，终究将印收回怀里。',0,0,1)
  ],2);
  solo('loan','旧账','一碗欠着的面',A+'吃完才发现把钱袋落在了别处，捏着筷子迟迟不肯起身。后厨正好缺人帮忙淘那一大盆米。',[
    C('这一顿先记下','垫付 12 文','碗底写了个十二。'+A+'说，下回连碗一道送回来。',-12,1,7,0,0,later('loan',6)),
    C('请帮工抵饭钱','省下 6 文','一盆米淘了三回。临走还帮着摆齐了碗筷。',6,0,2)
  ],1.5);
  solo('feast','生意','食盒送到哪',A+'点了店里的拿手菜，想带去见几个旧相识。堂里还排着人，凑得齐这桌，怕就来不及备下一桌。',[
    C('赶一只食盒','净收 14 文','食盒里的汤一点也没洒。'+A+'在盖上贴了一张写着店名的小签。',14,0,4,0,0,later('feast',9)),
    C('先顾好眼前的客','净收 24 文','眼前的客人们吃得满意。'+A+'只好去街角拎几只点心。',24,0,-2),
    C('请街坊合做','酬谢邻里 8 文','这家的糕，那家的茶，攒成了一份巷口百味。',-8,2,6,0,0,later('feast',7))
  ],1.5);
  solo('habit','小店','客人的老习惯',A+'伸手拿碗，见碗底压着一张褪色菜签。那是老店早些年的规矩，点一碗面，添一勺酒酿。今天还照旧吗？',[
    C('给全堂都添一勺','食材 18 文','热气腾腾的甜香散开。有人说，许多年没尝着这个味儿了。',-18,2,5),
    C('只认旧菜签','一份人情','你认下那张旧签，换来一段老掌柜的趣事。',0,0,5),
    C('改做店里的新点心','净收 15 文','仍旧是那味酒酿，只是换了一只小巧的新盏。',15,0,2)
  ]);
  solo('cat','琐事','猫儿选了谁',A+'把行囊往地上一搁，门前那只黄猫就钻了进去。捧出来两回，它又叼着半条小鱼，郑重其事放进了包里。',[
    C('借出一个竹筐','备旧棉 5 文','门前多了只晒太阳的竹筐。黄猫把鱼放在你脚边，算是交过了房钱。',-5,1,4),
    C('让客人哄它出来','等一等',A+'拿了条绳逗它。一人一猫玩到人去灯稀，竟有点难舍。',0,0,4)
  ]);
  solo('star','深夜','留盏灯到几更',A+'说有位同乡还没赶到，想在窗边留一盏灯指路。伙计抱着灯油等你开口，窗上那张油纸被风吹得簌簌直响。',[
    C('留到最后一更','添油 10 文','脚步声刚好赶在灯芯烧尽前响起。那声“我来了”，你在柜后也听得分明。',-10,2,6),
    C('把人领到门廊等','留个坐处',A+'在门前守了一阵，终于把等待的人领回了屋。',0,0,3)
  ]);
  solo('gate','行路','城门落锁前',A+'算错了城门落锁的时辰。等在门外的脚夫还背着一担新到的布，若再跑一趟就要加价。',[
    C('先借后院卸货','收场钱 14 文','布匹摞成齐齐两行，屋檐下刚好还能容一张条凳。',14,0,2),
    C('替人叫一辆快车','车钱 14 文','快车赶在闭门前送到了。车夫回来，车厢里还躺着一截谢礼用的花布。',-14,1,8)
  ]);
  solo('resume','心愿','只剩一句没写',A+'借了纸笔写家信。纸上写满平安，就在落款前停了很久：“想'+(a.goal||'安稳过日子')+'，该不该也告诉家里？”',[
    C('请讲讲这个心愿','听一段私话',A+'低头讲了半晌，重新铺开纸，这次第一句便写心愿。',0,0,6),
    C('替这封信付邮钱','邮资 5 文','家书上路了。'+A+'与你约好，若有回信，先拿来给你看。',-5,1,7)
  ],1.6,14);
  solo('privacy','客簿','不能写的名字','一个外乡人拿三十文打听'+A+'在店里的事，口口声声说是故人。刚问他从哪里来，他就改了话头。',[
    C('只收一封口信','先问本人',A+'读完封面，把口信收在袖里。第二天，那人再也没来打听。',0,1,4),
    C('只指去公共驿站','收谢礼 12 文','你没有泄露行踪，只指了指街角的驿站。那人留下问路钱走了。',12,0,1),
    C('当面将钱推回','保护熟客','你在来客面前合上住簿。'+A+'知道后松了口气。',0,1,6)
  ]);
  solo('map','行路','一张过期的图',A+'拿着去'+(a.home||'西市')+'的旧路引绕了两圈。图上的石桥早拆了，桥边卖馄饨的摊子倒还在原处。',[
    C('请人重画路线','润笔 22 文','路图贴在门前，往来问路的人总算少走些冤枉路。',-22,3,3),
    C('画一张小图随身','纸笔现成','你在纸角画了碗冒热气的馄饨。'+A+'笑说，这回准能认得。',0,0,5)
  ]);
  solo('songbook','逸闻','说书人的台本','一段流传甚广的故事里，'+A+'莫名被编成了侠客。如今说书人带了赏钱上门，想借大堂讲一讲续篇。',[
    C('先征求本人意见','看性情',['谨慎','沉静','孤傲'].includes(a.trait)?A+'谢绝了。你把赏钱还回去，两人相视一笑。':A+'当场补了句俏皮话。满堂哄笑，台下又有人续了茶。',['谨慎','沉静','孤傲'].includes(a.trait)?0:20,0,5),
    C('隐去姓名只讲趣事','净收 10 文','话本里的人名都改了。台下多了一位笑得尤其开心的听客。',10,1,1)
  ]);
  solo('mistake','经营','铜钱多了一枚',A+'付完饭钱离开，柜上一数，竟多了枚花纹奇特的旧钱。钱背拴着磨旧的红绳，像是随身带了很多年。',[
    C('立刻赶去归还','追半条街',A+'在街角接过旧钱，连道三声谢。原来那是抓周时握住的第一件东西。',0,1,6),
    C('用信封包好等人','柜台留话','旧钱至晚才找回主人，红绳已被你重新系好。',0,0,4)
  ]);
  solo('wall','题字','墙上一群燕','一群小童在院墙上画燕子。'+A+'正好路过，伸手添上远山。房东来看了两遍，说原来有道裂痕在这里。',[
    C('添颜料画满一墙','工料 24 文','墙上忽然有了满城春景，好几个路人停在门前看了又看。',-24,3,4),
    C('留一块给来客题字','收拾院墙','旁人纷纷在画下写名，只有'+A+'悄悄添了一座桥。',0,1,2)
  ]);
  solo('night','人情','今夜不谈买卖',A+'平日里最是'+(a.trait||'温厚')+'，今天却把算盘推到一旁，问你可愿一起走到巷口看灯。最后一拨客人还没散。',[
    C('交给伙计一会儿','工钱 12 文','一路上谁也没提账本。'+A+'走到街口，又送你回了店门前。',-12,0,8),
    C('请等到打烊','多收 15 文',A+'搬了把椅子坐到门边。等你收好末桌碗筷，巷子里只剩一盏灯了。',15,0,3)
  ]);
  solo('vendor','小店','檐下那一尺',A+'替一位卖饼的老人问话，想租店门檐下一尺地方。炉子一支，饼香就往店里钻，却要挡住半扇窗。',[
    C('收半日场租','进账 22 文','有人买饼，也有人进店讨口水喝。窗外的吆喝声一直响到掌灯。',22,0,1),
    C('分出门前空地','不收租子','客人带着饼来，老人见谁都夸店家待人厚道。',0,2,4)
  ]);
  solo('market','时令','门前的'+weather,A+'带了一篮'+weather+'到堂前，说城外正赶集。若能抽出些人手，今晚也好在店前摆一回小摊。',[
    C('趁赶集摆个摊','净收 29 文','摊前热闹了半日，最后一份让给了替大伙儿跑腿的孩子。',29,0,3),
    C('分给等候的客人','留个好名声','堂前少了催促声，多了几句街坊见面的寒暄。',0,2,4)
  ],1.5);
  const calendar=[
    ['春','花信不等人','新燕不肯住进旧巢，'+A+'搬来木梯，邀你在檐下替它们扎个新窝。楼上几位客人正好问能不能临窗看花。','添花摆茶','春风里接连添了三回茶，赏花的人还说不够。','一道扎巢','檐下多了两道细细的影子。再过些日子，便会添些啾啾声。'],
    ['夏','纳凉夜','热气迟迟不散。'+A+'把竹席铺到屋檐下，说巷子里的老人正愁夜里太热。后院几张躺椅还空着。','设席卖凉饮','梅汤凉透，白瓷碗叮当作响。','开院子给街坊','竹扇摇了一夜。巷子里最会讲古的人也来了。'],
    ['秋','月下捣桂','院中桂花落了满地。'+A+'捧着一小篮来问，今夜是做桂花糕，还是如故乡那样留些花在窗边熏香？','做糕沿街卖','糕上蒸出淡淡金黄，街口一会儿就排起长队。','分一篓给住客','一觉醒来，连衣裳也沾着甜香。'],
    ['冬','炉边煮雪','天色一暗，'+A+'带着一小捆木柴进门。赶路的客人都搓着手，巷口的更夫也站在门边望了两回。','加炉卖热汤','一锅热汤见底，窗上的雾结了又散。','请更夫烤火','更鼓过了三巡，门外的人也能轮着进来暖暖手了。']
  ][season];
  solo('season'+season,calendar[0]+'日',calendar[1],calendar[2],[C(calendar[3],'净收 22 文',calendar[4],22,0,2),C(calendar[5],'柴米 6 文',calendar[6],-6,2,6)],2,18);
  let ticket=r()*deck.reduce((v,k)=>v+k.weight,0);
  const selected=deck.find(k=>(ticket-=k.weight)<0)||deck[0];
  if(selected)return selected.go();
  single();
  return stage('rest','小店','门前听风',A+'说起城里少有的闲日子。窗台落着一层薄灰，架上的旧书也该取出来晒一晒了。',
   C('一道翻翻旧书','闲话家常','你们在书页间捡到一片夹了多年的叶子。',0,0,3),
   C('开一桌茶席','净收 12 文','闲来一盏热茶，今日也算有了着落。',12));
}
function choose(s,i){
  const ev=s.event,c=ev&&ev.choices[i];
  if(!Number.isInteger(i)||!c)return '';
  if(!usable(s,ev)){s.event=null;return '今晚柜上无事，店里照常开门。'}
  if(s.money<c.cost)return '柜上的现钱还不够，另选一个办法吧。';
  const [u,v]=ev.ids, a=s.people[u],b=s.people[v],S=s.story;
  s.money+=c.coin;
  s.rep=Math.max(0,Math.min(999,s.rep+c.rep));
  if(a&&a.alive){
    if(c.purse)a.money=Math.max(0,a.money+c.purse);
    change(s,u,0,'trust',c.a);
    change(s,0,u,'trust',Math.round(c.a/2));
    if(c.heart&&Life.eligible(s,u,0)){
      change(s,u,0,'love',c.heart);change(s,0,u,'love',c.heart);
    }
  }
  if(a&&a.alive&&b&&b.alive){
    change(s,v,0,'trust',c.b);
    change(s,0,v,'trust',Math.round(c.b/2));
    for(const [x,y] of [[u,v],[v,u]]) {
      change(s,x,y,'trust',c.bond);
      if(c.spark&&Life.eligible(s,x,y)&&a.spouse==null&&b.spouse==null&&(a.partner==null||a.partner===v)&&(b.partner==null||b.partner===u))change(s,x,y,'love',c.spark);
    }
    if(c.debt) {
      const r=Life.rel(s,u,v);
      const pay=Math.min(Math.max(0,r.debt),c.debt);
      b.money+=pay;r.debt-=pay;
    }
  }
  if(ev.item)S.items=S.items.filter(it=>it.token!==ev.item);
  const token=c.put?ev.key+'-'+s.day:null;
  if(c.put)S.items.push({token,name:c.put[0],owner:u,day:s.day,desc:c.put[1]});
  if(c.follow)S.queue.push({type:c.follow.type,ids:ev.ids.slice(),start:s.day,title:ev.title,due:s.day+c.follow.days,item:token});
  const names=ev.ids.map(id=>s.people[id].name).join('、');
  const memo=ev.title+' · '+(names?names+'。':'')+'掌柜'+c.label+'。'+c.out;
  const match=ev.ids.length===2&&(c.spark||c.bond>=7);
  const e=Life.log(s,match?[...ev.ids,0]:[0,...ev.ids],memo,'客栈',s.day,{impact:true,match:!!match,cause:ev.cause});
  if(c.follow)S.queue.at(-1).ref=e.no;
  s.event=null;
  return c.out;
}
function auto(s){
  const ev=s.event;
  if(ev?.key==='arrival'){s.event=null;return ev.choices[0].out}
  if(!ev||!usable(s,ev)){s.event=null;return '今晚柜上无事，店里照常开门。'}
  // 托管只接待吃住，未获授权的邀约、钱款、信件一律不代掌柜决定。
  if(ev.from||ev.item){
    if(ev.item)s.story.items=s.story.items.filter(x=>x.token!==ev.item);
    const msg=ev.item?'旧物封好退还寄存人。':'当事人自行商量了后续。';
    Life.log(s,ev.ids,ev.title+' · 掌柜不在，'+msg,'旧事',s.day,{cause:ev.cause});
  }
  s.event=null;return '伙计照常接待来客，未替你答应私事。';
}
window.Story={next,choose,auto};
})();
