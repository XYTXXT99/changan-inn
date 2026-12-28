/* 城中诸人 — deterministic, pure JSON game state. No dependency on the renderer. */
(function (w) {
'use strict';
const YEAR = 360, MONTH = 30;
const GENES = 'face skin hair fringe hairColor eye iris brow nose lip robe cloth orn'.split(' ');
const surnames = [...'顾沈裴江柳徐叶林程赵温方谢傅陆秦魏萧商黎章曹梁何唐韩薛宋白许梅云崔孟杜洛苏周池宁尹贺阮陶路辛余乔郑郁'];
const names = {
 女:'知微 见秋 明琬 玉声 书窈 朝云 望舒 南枝 岁安 念慈 照晚 锦心 怀素 碧霄 桃夭 惜言 雁宁 星辞 闻莺 若蘅 舒窈 岚 月棠 芸娘 南音 豆蔻 小梨 澜 微雨 停云 玉娘 知夏 砚霜 以宁 寄春 霁 桑 宁歌 知遥 芳时 照影 清和'.split(' '),
 男:'景深 之恒 临川 砚 行简 岫 闻舟 明远 子衿 云山 望野 朝衡 奕 虔 长安 怀谨 墨言 谦 允修 怀瑜 伯言 煦 令仪 以澈 修远 知行 沉舟 慕白 远山 七郎 衍 玄清 松年 玉京 青晏 照临 怀瑾 星河 南风 归鸿 鹿鸣 澄'.split(' ')
};
const traits = ['念旧','爽直','机敏','谨慎','仗义','温厚','多情','孤傲','洒脱','要强','痴心','沉静'];
const places = ['西市','南渡口','北门','乐坊','桥头茶肆','东市','曲江池','青石巷','城南琴行','大慈寺','长乐坊'];
// home, practice, ambition, career event, ordinary pursuit
const jobs = {
 行镖人:['北门','为商队押镖','攒下开镖局的本钱','用马鞍上最后一根绳救回落水的货箱','把一条官道上的歇脚处画进了小册'],
 修琴师:['城南琴行','替人调弦','攒钱盘下一间琴铺','修复了一床被火燎过的旧琴，竟还能弹出清音','记下屋檐滴水的节拍，试着谱了一小段曲'],
 巡城捕头:['北门','巡夜','查清旧年失窃案','循着马蹄上的红泥追回了被盗的驮马','替夜归的孩子一路照灯到家'],
 后厨师傅:['归燕客栈','试菜','把家传手艺传下去','做的蒸酥酪让挑嘴的食客连添三碗','把过冬的梅子都泡进了酒瓮'],
 行商:['西市','贩货','重开家里的旧商号','在商队散伙前接下了一笔丝帛生意','打听到城北明日有一批细绢要到'],
 绣师:['长乐坊','赶制衣裳','做一幅百鸟绣屏','绣出的鸳鸯枕被选作新娘的嫁妆','把一截余布缝成了一只香囊'],
 医师:['青石巷','替人看诊','开一间平价药铺','连夜出诊，救下了险些误了病情的商人','把诊费悄悄退给了一户穷人家'],
 船家:['南渡口','摆渡','买一条自己的船','顶着风把搁浅的客船拖回渡口','给旧船换了一面桐油布帆'],
 书生:['东市','替人写家书','在春闱里榜上有名','一篇文章被书院先生抄下，贴在门前','在旧书摊找到缺了下卷的游记'],
 乐师:['乐坊','登台抚琴','写出传遍全城的曲子','新谱的小调一夜之间传遍了东市','试着把城门的更鼓写进曲子里'],
 茶商:['桥头茶肆','卖茶','寻回故乡老茶种','制出的新茶被茶楼一口气包下三十斤','给来往脚夫留下一壶凉茶'],
 画师:['曲江池','为客人画像','画完长安百景','给一对结发四十年的老人画了合像','在桥边坐到日落，画了两只睡着的野鸭'],
 木匠:['青石巷','打制家具','为家人亲手盖座宅子','为学堂做了二十张结实的书案','用剩下的木料雕了只睡猫'],
 卖花人:['东市','卖花','在城郊买一小片花田','接到一桩婚宴的生意，连花篮也卖光了','收摊时把最后一束花送给守门老人'],
 酿酒师:['长乐坊','沽酒','酿出让人尝一次就记住的酒','新开的那坛酒引得街坊排了半条街','找老师傅借来一本发黄的酒方'],
 驿使:['北门','送信','去关外看看大漠','从退回的旧信里寻着了失散的人家','在马鞍下压好三封催得最急的信'],
 说书人:['桥头茶肆','说书','把平常人写进传奇','说到侠客失约处，茶客们硬要改个好结局','在茶客中听来一件旧案的另一种说法'],
 陶师:['西市','烧瓷','烧出一窑雨过天青','一炉青瓷开窑，唯独一对小盏完好无瑕','捏了一头能吹响的小泥牛']
};
const careers = Object.keys(jobs);
const clamp = (v,l=-100,h=100)=>Math.max(l,Math.min(h,v));
function rng(s) {
 let t=s.rngState=(s.rngState+0x6D2B79F5)>>>0;
 t=Math.imul(t^t>>>15,t|1); t^=t+Math.imul(t^t>>>7,t|61);
 return ((t^t>>>14)>>>0)/4294967296;
}
const int=(s,n)=>Math.floor(rng(s)*n);
const pick=(s,ls)=>ls[int(s,ls.length)];
function shuffle(s,a){for(let i=a.length-1;i>0;i--){const j=int(s,i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function age(s,p) {return Math.max(0,Math.floor(((p.died??s.day)-p.born)/YEAR))}
function rel(s,a,b) {
 const k=a+':'+b;
 return s.links[k]||(s.links[k]={trust:0,love:0,debt:0});
}
function boost(s,a,b,t=0,l=0){
 const r=rel(s,a,b);r.trust=clamp(r.trust+t);r.love=clamp(r.love+l);
}
function both(s,a,b,t,l=0){boost(s,a,b,t,l);boost(s,b,a,t,l)}
const major=new Set(['添丁','成亲','长成','离世','家事','承业']);
function log(s,ids,text,type='人情',day=s.day) {
 const e={day,ids:[...new Set(ids.filter(i=>s.people[i]))],text,type};
 s.logs.unshift(e); if(s.logs.length>260)s.logs.length=260;
 for(const i of e.ids) {
  const list=s.people[i].history;list.unshift(e);
  if(list.length>56){let k=list.length-1;while(k>26&&major.has(list[k].type))k--;list.splice(k,1)}
 }
 return e;
}
function kin(s,a,b) {
 const p=s.people[a], q=s.people[b]; if(!p||!q||a===b)return '';
 if(p.parents.includes(b))return q.sex==='男'?'父亲':'母亲';
 if(q.parents.includes(a))return q.sex==='男'?'儿子':'女儿';
 if(p.parents.some(i=>q.parents.includes(i)))return '手足';
 if(p.family===q.family||p.anc.includes(b)||q.anc.includes(a)||p.anc.some(i=>q.anc.includes(i)))return '近亲';
 return '';
}
function eligible(s,a,b) {
 const p=s.people[a], q=s.people[b];
 return !!(a!==b&&p&&q&&p.alive&&q.alive&&age(s,p)>=18&&age(s,q)>=18&&!kin(s,a,b));
}
function status(s,i){
 const p=s.people[i]; if(!i)return '掌柜';
 if(!p.alive)return '故人';
 if(p.spouse===0)return '伴侣';
 const k=kin(s,0,i);if(k)return k;
 const r=rel(s,i,0);
 return r.trust<0?'有隙':r.love>=35?'倾心':r.love>=15?'心动':r.trust>=60?'知己':r.trust>=30?'好友':r.trust>=10?'熟客':r.trust?'相识':'初见';
}
function given(s,sex,last){
 let name=last+pick(s,names[sex]);
 const taken=new Set(s.people.map(p=>p.name));
 if(taken.has(name))name=shuffle(s,names[sex].slice()).map(n=>last+n).find(n=>!taken.has(n));
 if(!name){name=last+pick(s,names[sex]);while(taken.has(name))name=last+pick(s,[...'亭月暮小南寒初'])+name.slice(1)}
 return name;
}
function newPerson(s,sex,years,job,last,name,parents=[],adopted=false){
 const id=s.people.length;
 const genes={};
 for(const key of GENES)genes[key]=parents.length&&!adopted?s.people[pick(s,parents)].genes[key]:int(s,6);
 const home=jobs[job]?.[0]||'归燕客栈';
 const p={id,sex,name:name||given(s,sex,last),born:s.day-years*YEAR-(years?int(s,YEAR):0),job,trait:pick(s,traits),
  money:years?80+int(s,480):0,goal:jobs[job]?.[2]||'学会自己穿鞋',place:home,home,genes,parents,adopted,
  anc:[...new Set(parents.flatMap(i=>[i,...s.people[i].anc]))],family:id,alive:true,history:[],spouse:null,partner:null,due:null,
  end:s.day+Math.max(2,71+int(s,20)-years)*YEAR+int(s,YEAR),children:[],next:s.day+1+int(s,22),bond:s.day+1+int(s,20),
  skill:years?10+int(s,45):0,off:null,move:null};
 s.people.push(p);
 if(parents.length)assignParents(s,p,parents);
 return p;
}
function assignParents(s,p,parents){
 p.parents=parents.slice();
 p.anc=[...new Set(parents.flatMap(i=>[i,...s.people[i].anc]))];
 for(const i of parents){const q=s.people[i];if(!q.children.includes(p.id))q.children.push(p.id);both(s,p.id,i,55+int(s,35))}
}
function marry(s,p,q){
 p.spouse=q.id;q.spouse=p.id;p.partner=q.partner=null;p.alone=q.alone=null;
 p.wed=q.wed=s.day;both(s,p.id,q.id,12,16);
 log(s,[p.id,q.id],pick(s,[p.name+'与'+q.name+'交换了庚帖，今夜同拜高堂。',p.name+'和'+q.name+'结了亲。门前挂起双喜灯，酒席摆到巷尾。',p.name+'与'+q.name+'今日成婚。新房里只添了两把椅子，一张琴桌。']),'成亲');
}
function planBaby(s,p,q){
 let adopt=p.sex===q.sex||age(s,p.sex==='女'?p:q)>45||Math.max(age(s,p),age(s,q))>62;
 let mother=p.sex==='女'?p:q;
 mother.due=s.day+(adopt?48:270);
 mother.other=mother===p?q.id:p.id;
 mother.adopting=adopt;
 const msg=p.name+'和'+q.name+(adopt?'已向慈幼院递交收养文书，约四十八天后接孩子回家。':'商量好添个孩子，约九个月后家里会多一双小筷子。');
 log(s,[p.id,q.id],msg,'家事');return msg;
}
function due(s,p){
 const q=s.people[p.other],adopted=!!p.adopting;
 const dad=q.sex==='男'?q:p, surname=(adopted?pick(s,[p,q]):dad).name[0];
 const baby=newPerson(s,pick(s,['女','男']),0,'幼儿',surname,null,[p.id,q.id],adopted);
 baby.place=baby.home=[p,q].some(a=>!a.id)?(s.inn||'归燕客栈'):p.home;
 const f=GENES.filter(k=>p.genes[k]!==q.genes[k]);
 // A genuine draw for each trait, including the possibility of strongly resembling one parent.
 const text=adopted?p.name+'和'+q.name+'接回了养'+(baby.sex==='女'?'女':'子')+baby.name+'，门楣上系了一枚平安结。':
  p.name+'与'+q.name+'的'+(baby.sex==='女'?'女儿':'儿子')+baby.name+'出生了。'+(f.includes('eye')?'这双眼睛像极了'+(baby.genes.eye===p.genes.eye?p.name:q.name)+'。':'眉眼间有双亲的影子。');
 p.due=p.other=null;p.adopting=false;p.lastBirth=q.lastBirth=s.day;
 log(s,[p.id,q.id,baby.id],text,'添丁');
}
function create(seed,name='沈小满',sex='女'){
 const s={seed:seed>>>0,rngState:seed>>>0,day:0,money:240,rep:5,people:[],logs:[],links:{},actions:{}};
 const hero=newPerson(s,sex,24,'掌柜',name[0]||'沈',name||'沈小满');
 hero.goal='把客栈的灯一直亮下去';hero.money=240;
 const familyNames=shuffle(s,surnames.filter(c=>c!==hero.name[0]));
 const roles=shuffle(s,careers.slice(5));
 const sexes=shuffle(s,[...'男女男女男女男女男女男女男女男女男女女']);
 for(let i=1;i<=24;i++) {
  const j=i<=5?careers[i-1]:roles[(i-6)%roles.length];
  const sx=i<=5?'女男男女男'[i-1]:sexes[i-6];
  newPerson(s,sx,i===4?52+int(s,9):i<=5?21+int(s,12):19+int(s,14),j,familyNames.pop());
 }
 const adults=s.people.slice(6);
 const pool=sx=>shuffle(s,adults.filter(p=>p.sex===sx));
 const men=pool('男'),women=pool('女');
 const past=[];
 // Three different families, two adult siblings, a courting couple.
 for(let i=0;i<3;i++){
  const p=men[i],q=women[i]; p.spouse=q.id;q.spouse=p.id;
  both(s,p.id,q.id,45+int(s,40),35+int(s,50));
  p.wed=q.wed=-120-int(s,600);
  if(i===2){
   for(const par of [p,q]){par.born=-(48+int(s,6))*YEAR-int(s,YEAR);par.end=par.born+(74+int(s,15))*YEAR;}
   p.wed=q.wed=-26*YEAR;
   for(const [j,ch] of [men[3],women[3]].entries()){
    ch.born=-(20+4*j)*YEAR-int(s,300);ch.name=given(s,ch.sex,p.name[0]);assignParents(s,ch,[p.id,q.id]);
    for(const g of GENES)ch.genes[g]=pick(s,[p,q]).genes[g];
   }
   both(s,men[3].id,women[3].id,56);
   past.push([-95,[p.id,q.id,men[3].id,women[3].id],p.name+'和'+q.name+'给儿女寄去家书。'+men[3].name+'与'+women[3].name+'约好，下一回一起回家。','家事']);
  }else{
   if(i===0){p.wed=q.wed=-320-int(s,390);q.due=7+int(s,6);q.other=p.id;q.adopting=false;}
   past.push([p.wed,[p.id,q.id],p.name+'与'+q.name+'结为夫妻。成亲那夜，满巷都是桂花酒的香气。','成亲']);
   if(i===0)past.push([q.due-270,[p.id,q.id],q.name+'有喜，'+p.name+'在窗前支起一架小摇篮。','家事']);
  }
 }
 const p=men[4],q=women[4];p.partner=q.id;q.partner=p.id;both(s,p.id,q.id,49,51);p.since=q.since=-50;
 past.push([-50,[p.id,q.id],p.name+'与'+q.name+'赏灯归来，互赠信物，约好明年仍同看一盏灯。','姻缘']);
 const v=pick(s,[-24,-12,0,0,18,25]);both(s,1,2,v);
 for(const a of s.people.slice(1)){
  const b=pick(s,s.people.slice(1).filter(o=>a.id!==o.id&&!(a.id+o.id===3)&&!kin(s,a.id,o.id)&&a.spouse!==o.id&&a.partner!==o.id));
  const r=rel(s,a.id,b.id),t=int(s,6),A=a.name,B=b.name;
  const romantic=t===1&&a.spouse==null&&a.partner==null;
  let line;
  if(romantic){r.trust+=22;r.love+=28;line=A+'在曲江听见'+B+'唤人，回家以后，反复练习写那个人的名字。'}
  else if(t===2){r.trust-=24;boost(s,b.id,a.id,-8);line=A+'在雨里等了'+B+'一整晚。从此再听到这个名字，总要冷笑一声。'}
  else if(t===3){r.trust+=12;r.debt=8+int(s,25);line=B+'替'+A+'垫了'+r.debt+'文船资。'+A+'把数目记在扇背上。'}
  else {both(s,a.id,b.id,14);line=pick(s,[B+'从失控的马车前拉开了'+A+'，两人由此相识。',A+'在'+a.home+'拾到荷包，追过半条街才还给'+B+'。',A+'和'+B+'拼桌喝茶，散了席才知道两人竟住得很近。',B+'替'+A+'取回散落水中的账册，才耽误了归程。'])}
  past.push([-3-int(s,295),[a.id,b.id],line,romantic?'姻缘':'人情']);
 }
 for(const [d,ids,t,k] of past.sort((a,b)=>a[0]-b[0]))log(s,ids,t,k,d);
 both(s,0,4,36);both(s,0,5,12);
 log(s,[0,4],hero.name+'接过客栈钥匙，'+s.people[4].name+'答应掌勺。灶火终于又亮了。','家事');
 return s;
}
const costs={chat:0,gift:16,date:12,marry:80,child:0,settle:0};
function reason(s,id,key){
 const h=s.people[0],p=s.people[id];
 if(!p||!id||!p.alive||!h.alive)return '故人已远。';
 if(!Object.prototype.hasOwnProperty.call(costs,key))return '此事今日办不了。';
 const r=rel(s,id,0),mine=rel(s,0,id);
 if(key==='settle'&&mine.debt<=0)return '你没有欠对方的钱。';
 if(key==='marry'||key==='date'){
  if(kin(s,0,id))return '这是你的亲人。';
  if(!eligible(s,0,id))return '年满十八岁才能谈婚论嫁。';
  if(key==='marry'&&p.spouse===0)return '你们已是夫妻。';
  if(h.spouse!=null&&h.spouse!==id)return '你已有伴侣。';
  if(p.spouse!=null&&p.spouse!==0)return '对方已有伴侣。';
  if(p.partner!=null&&p.partner!==0)return '对方已有婚约。';
  if(key==='date'&&r.trust<15)return '对方信任达到 15 后可邀游。';
  if(key==='marry'&&(r.trust<40||r.love<35))return '需对方信任 40、倾慕 35。';
 }
 if(key==='child'){
  if(h.spouse!==id||p.spouse!==0)return '先与心上人成亲。';
  if(!eligible(s,0,id))return '此时不便。';
  const dueDate=h.due??p.due;
  if(dueDate!=null)return '再过 '+Math.max(1,dueDate-s.day)+' 天，家里就要添人了。';
  if(s.day-Math.max(h.lastBirth??-200,p.lastBirth??-200)<90)return '先照顾好刚到家的小家伙，满三个月再商量。';
 }
 if(s.actions[id+':'+key]===s.day)return '今天已经做过了，明日再来。';
 if(s.money<(key==='settle'?mine.debt:costs[key]))return '手头的铜钱不够。';
 return '';
}
function act(s,id,key){
 const fail=reason(s,id,key); if(fail)return fail;
 const p=s.people[id],h=s.people[0],r=rel(s,id,0),mine=rel(s,0,id);
 const amount=key==='settle'?mine.debt:costs[key];
 s.money-=amount;s.actions[id+':'+key]=s.day;
 const P=p.name,H=h.name;
 let t='',type='人情';
 if(key==='chat'){
  const value=8+int(s,5);
  boost(s,id,0,value);boost(s,0,id,5);
  const subjects=[
    '说起最近的打算：“我呀，最想'+p.goal+'。”',
    '指着门前那窝燕子，说等雏燕学会了飞，兴许就有好消息了。',
    '笑着说，小时候最爱听街上卖桂花糖的吆喝声。',
    '提起'+p.home+'近日最热闹的去处，顺手在桌上划了张小地图。',
    '与'+H+'赌明日的晴雨，输的人请喝一盏茶。',
    '提起上回见面的事：“那时哪知道还能见这么多面？”'
  ];
  const child=age(s,p)<12;
  p.talk=(p.talk??int(s,subjects.length))%subjects.length;
  t=P+(child?'朝你伸出双手，咯咯笑起来。':subjects[p.talk++])+' 信任＋'+value;
 } else if(key==='gift'){
  const value=12+int(s,4);
  boost(s,id,0,value);boost(s,0,id,4);
  t=H+'送给'+P+pick(s,['一只手编的平安结。','一包新做的桂花糕。','一只陶制的小燕子。','一个香囊，里面藏了两片薄荷。'])+' 信任＋'+value;
 } else if(key==='settle'){
  mine.debt=0;p.money+=amount;both(s,0,id,8);
  t=H+'还清了欠'+P+'的 '+amount+' 文，收下画了勾的欠条。';
 } else if(key==='date'){
  const l=12+int(s,6);boost(s,id,0,7,l);boost(s,0,id,6,12);type='姻缘';
  const dates=['去曲江放纸鸢。风忽然停了，两个人还牵着同一根线。','泛舟到日落才归。船家忙着收篙，两个人都没说散。','共乘一把伞，回到屋檐下才发现，雨早停了。','在东市买了半袋热栗子，走到街尾时谁也舍不得吃最后一颗。','听了半出戏。后半出讲的什么，两人都说不上来。'];
  p.dateIndex=(p.dateIndex??int(s,dates.length))%dates.length;
  t=H+'与'+P+dates[p.dateIndex++]+' 倾慕＋'+l;
 } else if(key==='marry'){
  marry(s,h,p);return s.logs[0].text;
 } else if(key==='child')return planBaby(s,h,p);
 log(s,[0,id],t,type);return t;
}
function death(s,p){
 p.alive=false;p.died=s.day;p.place='故园';
 const ids=[p.id],msg=p.name+'于'+age(s,p)+'岁辞世。';
 let end='';
 for(const id of [p.spouse,p.partner]){
  if(id==null)continue;
  const q=s.people[id];q.spouse=q.partner=null;q.alone=s.day;ids.push(id);
  end+=q.name+'把旧信收进了床头的木匣。';
 }
 p.spouse=p.partner=null;
 const left=p.children.filter(i=>s.people[i].alive);
 if(left.length) {
  const gift=Math.floor(p.money/left.length);
  for(const i of left){if(i!==0)s.people[i].money+=gift;ids.push(i)}
  p.money=0;end+='身后积蓄留给了儿女。';
 }
 log(s,ids,msg+end,'离世');
}
function adulthood(s,p){
 const legacy=pick(s,p.parents.map(i=>s.people[i].job).filter(j=>jobs[j]));
 const take=legacy&&rng(s)<.52;
 p.job=take?legacy:pick(s,careers.slice(5));p.home=p.place=jobs[p.job][0];p.goal=jobs[p.job][2];p.skill=10;
 log(s,[p.id,...p.parents],p.name+'十八岁了，'+(take?'接过家里的手艺，':'自己选了一条路，')+'在'+p.home+'做起了'+p.job+'。','长成');
}
function work(s,p){
 const a=age(s,p),j=jobs[p.job],A=p.name,D=s.day;
 if(!j)return;
 const X=p.id;
 p.next=D+10+int(s,18);
 p.place=p.home;
 if(p.off!==null){
  const where=p.move,cost=p.off,earn=Math.max(0,Math.floor(cost*(.55+rng(s)*1.25)));
  p.money+=earn;p.off=p.move=null;
  log(s,[X],A+'从'+where+'回来。这趟花了'+cost+'文，换回'+earn+'文，'+(earn>cost?'连包袱都比去时沉了。':'下回得换一条路走。'),'行旅');
  return;
 }
 if(p.money>75&&X!==4&&a<65&&rng(s)<(p.trait==='洒脱'||p.job==='行商' ? .23 : .085)){
  const where=pick(s,places.filter(v=>v!==p.home)),cost=16+int(s,32);
  p.money-=cost;p.off=cost;p.move=p.place=where;p.next=D+3+int(s,7);
  log(s,[X],A+'带着'+cost+'文动身去'+where+'，想为“'+p.goal+'”多攒点钱。','行旅');
  return;
 }
 const income=4+int(s,24)+Math.floor(p.skill/10);
 p.money+=income;p.skill+=2+int(s,6);
 if(p.skill>=90){
  p.skill=35;p.money+=60;
  const cnt=p.achievement=(p.achievement||0)+1;
  let result;
  if(cnt===1)result=j[3]+'，街坊送来六十文谢礼。';
  else if(cnt===2)result='得了行家赏识，邀去'+pick(s,places)+'传授手艺，收了六十文束脩。';
  else result=pick(s,['在同行小聚上拔得头筹，得了六十文彩头。','带出的徒弟总算出师，专程送回六十文谢师钱。','接到一位旧客的回信，信里附着多年前欠下的六十文。']);
  log(s,[X],A+result,'营生');
 }else if(p.money>=900&&!p.saved){
  p.saved=true;p.money-=480;
  const old=p.goal;p.goal=pick(s,['在城南置一处小院','把手艺教给远道而来的学生','存够去江南的盘缠','开一家小小的分铺']);
  log(s,[X],A+'从多年积蓄里拨出四百八十文去办心心念念的事：“'+old+'”。往后，想'+p.goal+'。','营生');
 }else if(rng(s)<.18){
  const line=p.lastLine===j[4]?j[1]+'，挣了'+income+'文，又接了一桩新活':j[4];p.lastLine=line;
  log(s,[X],A+'在'+p.place+line+'。','营生');
 }
}
function freely(s,p){
 return p&&p.id!==0&&p.alive&&age(s,p)>=18&&p.spouse==null&&p.partner==null&&p.due==null&&
 (p.alone==null||s.day-p.alone>120)&&rel(s,p.id,0).love<15;
}
function social(s,p,adults){
 const a=p.id,A=p.name,D=s.day;
 p.bond=D+17+int(s,26);
 if(p.partner!=null){
  const q=s.people[p.partner],b=q.id;
  if(rel(s,a,b).trust<0||rel(s,b,a).trust<0){
   p.partner=q.partner=null;p.alone=q.alone=D;boost(s,a,b,0,-20);boost(s,b,a,0,-20);
   log(s,[a,b],A+'将定情信物送还给'+q.name+'。过往的心结到底没能解开。','姻缘');
  }else if(D-p.since>=42)marry(s,p,q);
  else both(s,a,b,3,5);
  return;
 }
 if(p.spouse!==null){
  const q=s.people[p.spouse],b=q.id;
  if(b!==0&&D-p.wed>=55&&p.sex==='女'&&p.due==null&&q.due==null&&
     age(s,p)<=43&&age(s,q)<60&&p.children.length<2&&q.children.length<2&&
     D-(p.lastBirth??-999)>390&&s.people.filter(x=>x.alive).length<80&&rng(s)<.19){
    planBaby(s,p,q);return;
  }
  if(rng(s)<.4){
   both(s,a,b,2,2);
   if(rng(s)<.44)log(s,[a,b],A+pick(s,['与'+q.name+'在曲江边散步，两人商量着添一架小书橱。','替'+q.name+'补好了衣袖，从针线里翻出成亲那天的红绸。','给'+q.name+'留下一碗面，煎蛋藏在碗底。']),'家事');
   return;
  }
 }
 const options=adults.filter(q=>q!==p);
 if(!options.length)return;
 let q=null;
 if(freely(s,p)&&rng(s)<.56){
  const possible=options.filter(x=>freely(s,x)&&eligible(s,a,x.id)&&Math.abs(age(s,x)-age(s,p))<15&&x.sex!==p.sex);
  if(possible.length){
   let best=-Infinity;
   for(const x of possible){
    const v=rel(s,a,x.id),r=rel(s,x.id,a);
    const score=v.love*2+v.trust+r.love+r.trust*.4+int(s,46)+(p.home===x.home?12:0);
    if(score>best){best=score;q=x}
   }
   const b=q.id,B=q.name,R=rel(s,a,b),T=rel(s,b,a);
   if(R.trust>=-5&&T.trust>=-5){
    const was=R.love;
    boost(s,a,b,8,11+int(s,7));boost(s,b,a,6,6+int(s,10));
    if(R.love>=30&&T.love>=25&&R.trust>=10&&T.trust>=10){
     p.partner=b;q.partner=a;p.since=q.since=D;
     log(s,[a,b],A+'向'+B+'表明心意。两人在河边坐到灯熄，约好择日成亲。','姻缘');
    }else if(was<10||Math.floor(was/20)!==Math.floor(R.love/20)){
     log(s,[a,b],A+pick(s,['把挑了许久的发带送给'+B+'，临了只说是路过时顺手买的。','看见'+B+'在桥下等船，故意错过了自己的那一班。','和'+B+'同逛花市，回来时各自的耳畔都别了一枝新花。','把写给'+B+'的信重写了三遍，最后只剩一句“今日天晴”。']),'姻缘');
    }
    return;
   }
  }
 }
 if(!q)q=pick(s,options);
 const b=q.id,B=q.name,R=rel(s,a,b);
 if(R.debt>0&&p.money>=R.debt){
  p.money-=R.debt;q.money+=R.debt;
  log(s,[a,b],A+'把欠的'+R.debt+'文还给'+B+'，两人把欠条折成了一只小船。','人情');
  R.debt=0;both(s,a,b,8);
 }else if(R.trust<-6&&rng(s)<(p.trait==='温厚'||p.trait==='仗义' ? .78 : .34)){
  both(s,a,b,16);
  log(s,[a,b],A+'在街头替'+B+'拦住走失的马。隔了这么久，总算说上了话。','人情');
 }else if(R.trust>19&&p.job!==q.job&&D-(p.teamDay??-999)>120&&rng(s)<.55){
  const skill=jobs[p.job]?.[1]||'办差',other=jobs[q.job]?.[1]||'办差';
  p.teamDay=q.teamDay=D;
  p.money+=18;q.money+=18;both(s,a,b,9);
  log(s,[a,b],A+'在'+p.home+skill+'，顺道把'+B+'介绍给了老客。'+B+'靠'+other+'揽到新生意，两人各得十八文。','营生');
 }else if(R.love>20&&q.spouse!=null&&q.spouse!==a&&p.spouse==null){
  const other=s.people[q.spouse];
  R.love=Math.max(0,R.love-(p.trait==='痴心'?8:20));R.trust=clamp(R.trust-3);
  log(s,[a,b,other.id],A+'无意间听见'+B+'提起与'+other.name+'成亲那日的旧事，袖中藏了许久的信终于没有送出。','姻缘');
 }else if(p.spouse!==b&&!kin(s,a,b)&&rng(s)<(p.trait==='孤傲' ? .29 : .105)){
  boost(s,a,b,-17);boost(s,b,a,-11);
  log(s,[a,b],A+'和'+B+'为一桩生意争了起来，当着街坊的面各走各路。','人情');
 }else{
  const gift=8+int(s,22);
  if(p.money>60&&rng(s)<.15&&rel(s,b,a).debt===0&&R.debt===0){
   p.money-=gift;q.money+=gift;rel(s,b,a).debt=gift;
   log(s,[a,b],A+'借给'+B+'一笔路费，共'+gift+'文。','人情');
  }else if(rng(s)<.35){
   log(s,[a,b],pick(s,[A+'和'+B+'在'+p.home+'重逢，临别交换了住址。',B+'送给'+A+'一篮时鲜，篮底还藏着一封短笺。',A+'帮'+B+'找回了丢失的行李，两人相约下次一起喝茶。',A+'请'+B+'出门听书，两人一齐猜中了后半段。']),'人情');
  }
  both(s,a,b,8);
 }
}
function tick(s){
 ++s.day;s.actions={};
 const adults=[];
 for(const p of s.people){
  if(!p.alive)continue;
  if(p.due!=null&&p.due<=s.day)due(s,p);
  if(!p.id){if(s.inn)p.home=p.place=s.inn;continue}
  if(p.id===4&&s.inn)p.home=p.place=s.inn;
  if(s.day>=p.end&&p.due==null){death(s,p);continue}
  const years=age(s,p);
  if(years<18){
   if((s.day-p.born)%YEAR===0&&[1,6,12,16].includes(years)){
    p.job=years<6?'幼儿':'学童';
    p.goal=years===1?'学会念家人的名字':years===6?'学写第一封信':years===12?'学会一门手艺':'选定将来的行当';
    log(s,[p.id,...p.parents],p.name+({1:'满周岁，抓周时抱住了算盘。',6:'六岁入学，第一次写全了自己的名字。',12:'十二岁开始跟着家人跑腿，挣来第一枚铜钱。',16:'十六岁，在街口看了整整一天各家店铺招徒的告示。'})[years],'长成');
   }
   continue;
  }
  if(years===18&&p.born+18*YEAR===s.day)adulthood(s,p);
  adults.push(p);
  if(p.next<=s.day)work(s,p);
 }
 for(const p of adults)if(p.bond<=s.day)social(s,p,adults);
 // New arrivals keep an ageing town populated without recycling anyone’s ID.
 if(s.day%MONTH===0&&adults.length<22){
  const p=newPerson(s,pick(s,['女','男']),19+int(s,13),pick(s,careers.slice(5)),pick(s,surnames));
  log(s,[p.id],p.job+p.name+'随商队进城，在'+p.home+'安顿下来。听说是为了'+p.goal+'。','行旅');
 }
 return s;
}
w.Life={create,tick,rng,rel,log,act,reason,eligible,kin,status,age};
})(window);
