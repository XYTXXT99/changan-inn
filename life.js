/* 城中诸人 — deterministic, pure JSON game state. No dependency on the renderer. */
(function (w) {
'use strict';
const YEAR = 360, MONTH = 30;
const GENES = 'face skin hair fringe hairColor eye iris brow nose lip robe cloth orn'.split(' ');
const variants=key=>['face','eye','brow','nose','lip','hair'].includes(key)?10:key==='robe'?9:6;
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
jobs['书院先生']=['青石巷','开馆授课','让巷中孩子都能读书','教出的第一名学生中了进士','替学生磨了一块砚台'];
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
 const r=rel(s,a,b);
 r.trust=clamp((r.trust||0)+t);
 if(l>0&&(!eligible(s,a,b)||((!a||!b)&&s.boundaries?.[a||b]))) l=0;
 r.love=clamp((r.love||0)+l);
 return r;
}
function both(s,a,b,t,l=0){boost(s,a,b,t,l);boost(s,b,a,t,l)}
const major=new Set(['添丁','成亲','长成','离世','家事','承业']);
function log(s,ids,text,type='人情',day=s.day,meta={}) {
 const e={day,ids:[...new Set(ids.filter(i=>s.people[i]))],text,type};
 if(major.has(type))e.major=true;
 Object.assign(e,meta);
 if(typeof Almanac!=='undefined')Almanac.record(s,e);
 s.logs.unshift(e); if(s.logs.length>260)s.logs.length=260;
 for(const i of e.ids) {
  const list=s.people[i].history;list.unshift(e);
  if(list.length>56){let k=list.length-1;while(k>26&&(list[k].major||major.has(list[k].type)))k--;list.splice(k,1)}
 }
 return e;
}
function kin(s,a,b) {
 const p=s.people[a], q=s.people[b]; if(!p||!q||a===b)return '';
 const sworn=edge(s,a,b).tags?.find(x=>['义父','义母','义女','义子','义亲'].includes(x));
 if(sworn)return sworn;
 if(p.parents.includes(b))return q.sex==='男'?'父亲':'母亲';
 if(q.parents.includes(a))return q.sex==='男'?'儿子':'女儿';
 if(p.parents.some(i=>q.parents.includes(i)))return '手足';
 if(p.parents.some(i=>s.people[i].parents.includes(b)))return q.sex==='女'?'祖母':'祖父';
 if(q.parents.some(i=>s.people[i].parents.includes(a)))return q.sex==='女'?'孙女':'孙子';
 if(p.parents.some(i=>s.people[i].spouse===b))return '继亲';
 if(q.parents.some(i=>s.people[i].spouse===a))return '继子女';
 if(p.parents.some(i=>q.parents.includes(s.people[i].spouse)))return '继手足';
 if(p.family===q.family||p.anc.includes(b)||q.anc.includes(a)||p.anc.some(i=>q.anc.includes(i)))return '近亲';
 return '';
}
function eligible(s,a,b) {
 const p=s.people[a], q=s.people[b];
 return !!(a!==b&&p&&q&&p.alive&&q.alive&&age(s,p)>=18&&age(s,q)>=18&&!kin(s,a,b)&&
  !forbidden(s,a,b)&&!forbidden(s,b,a)&&
  !p.parents.some(i=>q.parents.includes(s.people[i].partner))&&
  !p.children.some(i=>q.children.includes(s.people[i].spouse??s.people[i].partner)));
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
 const used=new Set(s.people.map(p=>p.name.slice(1))),fresh=names[sex].filter(n=>!used.has(n));
 let name=last+pick(s,fresh.length?fresh:names[sex]);
 const taken=new Set(s.people.map(p=>p.name));
 if(taken.has(name))name=shuffle(s,names[sex].slice()).map(n=>last+n).find(n=>!taken.has(n));
 if(!name){name=last+pick(s,names[sex]);while(taken.has(name))name=last+pick(s,[...'亭月暮小南寒初'])+name.slice(1)}
 return name;
}
function newPerson(s,sex,years,job,last,name,parents=[],adopted=false){
 const id=s.people.length;
 const genes={};
 for(const key of GENES)genes[key]=parents.length&&!adopted?s.people[pick(s,parents)].genes[key]:int(s,variants(key));
 const home=jobs[job]?.[0]||'归燕客栈';
 const p={id,sex,name:name||given(s,sex,last),born:s.day-years*YEAR-(years?int(s,YEAR):0),job,trait:pick(s,traits),
  money:years?80+int(s,480):0,goal:jobs[job]?.[2]||'学会自己穿鞋',place:home,home,genes,parents,adopted,
  anc:[...new Set(parents.flatMap(i=>[i,...s.people[i].anc]))],family:id,alive:true,history:[],spouse:null,partner:null,due:null,
  end:s.day+Math.max(2,71+int(s,20)-years)*YEAR+int(s,YEAR),children:[],next:s.day+1+int(s,22),bond:s.day+1+int(s,20),
  skill:years?10+int(s,45):0,off:null,move:null};
 s.people.push(p);
 if(parents.length)assignParents(s,p,parents);
 if(s.lifeVersion===2)profile(s,p);
 return p;
}
function assignParents(s,p,parents){
 p.parents=parents.slice();
 p.anc=[...new Set(parents.flatMap(i=>[i,...s.people[i].anc]))];
 for(const i of parents){const q=s.people[i];if(!q.children.includes(p.id))q.children.push(p.id);both(s,p.id,i,55+int(s,35))}
}
// Edges are directional. Looking up a label must not create a friendship.
const empty={trust:0,love:0,debt:0};
const edge=(s,a,b)=>s.links[a+':'+b]||empty;
const has=(s,a,b,k)=>!!edge(s,a,b).tags?.includes(k);
const forbidden=(s,a,b)=>edge(s,a,b).tags?.some(t=>['义母','义父','义子','义女','义亲','结义','养亲','受托抚养','幼师','启蒙先生'].includes(t));
function tag(s,a,b,label,add=true){
 if(a===b||!s.people[a]||!s.people[b]||typeof label!=='string'||!label)return false;
 const r=rel(s,a,b);
 if(add){
  if(label==='师父'&&age(s,s.people[a])<18)tag(s,a,b,'启蒙先生');
  if(has(s,a,b,label))return false;
  if(['义母','义父','义子','义女','结义','义亲','养亲','受托抚养','幼师','启蒙先生'].includes(label)){
   if(s.people[a].spouse===b||s.people[a].partner===b)return false;
   r.love=rel(s,b,a).love=0;
  }
  (r.tags??=[]).push(label);
 }else if(r.tags)r.tags=r.tags.filter(k=>k!==label);
 return true;
}
function pairTag(s,a,b,x,y=x,add=true){tag(s,a,b,x,add);tag(s,b,a,y,add)}
function labels(s,a,b){
 const p=s.people[a],q=s.people[b];if(!p||!q||a===b)return [];
 const r=edge(s,a,b),t=edge(s,b,a),ls=new Set(r.tags||[]);
 if(r.debt>0)ls.add('债主');
 if(t.debt>0)ls.add('欠款人');
 if(r.trust<=-20)ls.add('旧怨');
 if(p.job===q.job&&r.trust&&age(s,p)>=18&&age(s,q)>=18)ls.add('同行');
 if(p.spouse==null&&p.partner==null&&r.love>=17&&t.love<13&&eligible(s,a,b)&&!((!a||!b)&&s.boundaries?.[a||b]))ls.add('单恋');
 return [...ls];
}
// Keep causal links as event numbers. Old saves have no invented event numbers.
function event(s,ids,text,type,cause=0,major=true,extra={}){
 const meta={major,...extra};
 if(cause)meta.cause=cause;
 return log(s,ids,text,type,s.day,meta).no||0;
}
function quiet(s,k,days=180){
 if((s.quiet[k]??-9999)>s.day)return false;
 s.quiet[k]=s.day+days;return true;
}
const homes=['宣阳坊','平康坊','安仁坊','延寿坊','兴化坊','永兴坊','新昌坊','曲江池畔','布政坊','崇仁坊','通善坊'];
const origins=['家里三代都在摆摊','小时候跟着驼队长大','家道中落，独自来京','城南旧书铺里长大','自幼在渡口帮家里记账','早年随家人四处学艺','跟外婆守过一间小铺','坊里第一户识字人家','家有薄田，年年回去帮收麦','老宅被水冲过，靠乡邻接济'];
const limits=['不肯拿人情抵工钱','不把友人私事说给旁人','宁肯少赚，也不肯失约','不替旁人决定婚事','不认只讲辈分的道理','不肯连累家里还债','不接来路不明的生意','不为了名声委屈徒弟'];
const worries=['合用的铺面都涨了价','人手紧，怕误了交期','异乡口音太重，总与人讲不清价','留给自己的时间太少','旧事未了，怕重逢时无话可说','想帮家里，偏偏手头也不宽裕','想找肯交心的人，又怕交情不长','不肯抹脸求人，白白错过机会','老客只认旧做法，不肯尝试新东西','有门手艺，一到人前就怯场'];
const nearGoals=['请老主顾写一封荐书','把压了半年的旧账结清','留出一月的闲钱','和同行商量互相引荐','去西市见一位老行家','替家里攒下一份年礼','赶在节前挣够铺租','请隔壁街的铺子捎来新客'];
const quarrels=[
 ['把欠下的工钱说成了人情','拿出工钱账，一文也不肯少算'],
 ['把私事说给了茶客','把往来的书信一封封讨了回来'],
 ['在交期前突然改了约','连夜补完缺的货，第二天不肯再接新单'],
 ['替人应下了一门亲事','当着媒人的面退回了贺礼'],
 ['在算账时拿长辈的身份压人','把分账的算盘推到桌子中央，起身就走'],
 ['要拿自家老宅去抵债','连夜把亲眷牵的保书换了回来'],
 ['没问清货的来路就接了单','拦下车夫，将定金原数奉还'],
 ['将徒弟的功劳写在了自己名下','带着徒弟去找买主，当面说清了原委']
];
const secrets=[
 ['当年当掉了祖母留的笛子，才有今日这点本钱。一直没敢去赎。','赎回当票上的笛子'],
 ['一直把每月头一笔工钱寄回故乡，收钱的是当年收留自己的邻居。','回故乡看望恩人'],
 ['年少时偷偷递过一篇文章给书铺，落的是假名。那篇竟还在印。','让书铺印一回真名'],
 ['初来长安曾睡在桥洞。每到大雪，仍会去桥下放一件棉衣。','替夜归的人修一座暖亭'],
 ['不认识几个字，家里来的信全靠猜。夜里正照着招牌描字。','亲笔回一封家书'],
 ['给老宅攒的钱早已够了，迟迟不买，是怕回去再找不到旧街坊。','与旧街坊重聚'],
 ['会做一手极好的纸灯，怕同业笑话，向来只在夜里糊。','在上元夜摆一次灯摊'],
 ['离乡时答应年年回去，一晃不知过了多久。连家门前的树也长高了。','赶回故乡过一个年']
];
const familyWealth=m=>m<60?'拮据':m<240?'清寒':m<650?'温饱':m<1400?'宽裕':'殷实';
const wishSteps=['将独门手艺整理成册','为家里置一处小院','攒够三年不愁生计的盘缠','在坊里搭一座免费茶棚','给初来长安的后生留间住处','让街坊的孩子都能有书读'];
function profile(s,p){
 if(p.lifeReady)return;
 // One isolated stream per person keeps migration idempotent and opening seeds stable.
 const d={rngState:(s.seed^Math.imul(2654435761,p.id+21))>>>0},y=age(s,p);
 const parent=s.people[p.parents[0]];
 p.origin??=parent?parent.job+'人家长大':pick(d,origins);
 p.boundary??=pick(d,limits);
 p.wealth=familyWealth(!p.id?s.money:y<18&&parent?parent.money:p.money);
 p.interest??=pick(d,careers.slice(5));
 p.ambition??=y<18?'想做'+p.interest:jobs[p.job]?.[2]||p.goal;
 if(p.id&&y>=18&&p.goal===p.ambition&&s.day===0)p.goal=pick(d,nearGoals);
 p.worry??=y<6?'夜里怕黑':y<18?'想学的手艺，未必合家里人的心意':pick(d,worries);
 p.rank??=y<6?'幼年':y<18?'求学':p.id===0?'掌柜':p.skill>=43?'熟手':'入行';
 const which=int(d,secrets.length),trust=42+int(d,4)*7;
 p.secret??={text:secrets[which][0],wish:secrets[which][1],condition:'成年后，信任达到 '+trust+' 再闲谈',trust,open:false,day:null};
 p.trouble??='';
 p.crisisAt??=s.day+8+int(d,680);
 p.examAt??=s.day+36+int(d,255);
 p.moveAt??=s.day+180+int(d,1250);
 p.intimate??=pick(d,[.08,.23,.31,.38,.45,.63]);
 p.temper??=int(d,5);
 p.moves??=0;p.awayUntil??=p.off!=null?p.next:0;
 p.goalsMet??=0;p.promotion??=0;p.tradeYears??=0;
 p.childNext??=s.day+1+int(d,30);
 p.lifeReady=true;
}
function upgrade(s){
 if(s.lifeVersion===2)return s;
 s.boundaries??={};s.quiet??={};s.pacts??=[];s.actions??={};
 for(const p of s.people)profile(s,p);
 for(const r of Object.values(s.links))for(const k of ['trust','love','debt'])if(!Number.isFinite(r[k]))r[k]=0;
 s.lifeVersion=2;
 return s;
}
function reveal(s,id,cause=0){
 const p=s.people[id],v=p?.secret;
 if(!v||!p.alive||!id||v.open||age(s,p)<18||edge(s,id,0).trust<v.trust)return false;
 v.open=true;v.day=s.day;
 v.no=event(s,[0,id],p.name+'等到茶客散去，才轻声对掌柜说：“'+v.text+'”','隐情',cause);
 p.goal=v.wish;
 return true;
}
const roles={师徒:['徒弟','师父'],合伙:['合伙','合伙'],雇佣:['伙计','雇主']};
function pact(s,a,b,kind,cause=0,delay=0){
 if(!s.people[a]?.alive||!s.people[b]?.alive||a===b||!roles[kind])return;
 s.pacts??=[];
 if(s.pacts.some(x=>x.kind===kind&&x.a===a&&x.b===b))return;
 const [one,two]=roles[kind];
 pairTag(s,a,b,one,two);
 rel(s,a,b).contracted=rel(s,b,a).contracted=true;
 if(kind==='师徒'&&age(s,s.people[b])<18)tag(s,b,a,'启蒙先生');
 s.pacts.push({kind,a,b,step:0,cause,next:s.day+(delay||54+int(s,81))});
}
function seedWeb(s,men,past){
 const keep=s.rngState;
 s.rngState=(s.seed^0xf2ccb57b)>>>0;
 // New worlds only. A legacy save's character IDs and history are never remapped.
 const cook=s.people[4],other=men[5];
 other.born=-(43+int(s,9))*YEAR-int(s,YEAR);other.end=other.born+(74+int(s,14))*YEAR;
 cook.spouse=other.id;other.spouse=4;cook.wed=other.wed=-YEAR*18;
 both(s,4,other.id,59,52);
 const girl=newPerson(s,'女',16,'学童',other.name[0],null,[4,other.id]);
 girl.interest='陶师';girl.goal='做一只左手也端得稳的碗';girl.place=girl.home=cook.home;girl.skill=16;
 past.push([-128,[4,other.id,girl.id],cook.name+'和'+other.name+'想把帮厨的活交给女儿。'+girl.name+'点点头，围裙袋里还藏着一块没捏完的陶泥。','家事']);
 const others=shuffle(s,s.people.slice(6,25).filter(p=>p.id!==other.id));
 const [master,student]=others.slice(0,2).sort((a,b)=>age(s,b)-age(s,a));
 const [a,b,c,d,f,g]=others.slice(2);
 const old=(days,i,j,k,t,delay)=>{
  both(s,i.id,j.id,24);
  past.push([-days,[i.id,j.id],t,k,no=>pact(s,i.id,j.id,k,no,delay)]);
 };
 const repair=s.people[2],merchant=s.people[5];
 old(210,repair,merchant,'合伙',merchant.name+'把北地带来的琴弦全押给了'+repair.name+'。账房桌上有了两把钥匙，一人一把。',390);

 old(105,master,student,'师徒',student.name+'送了一瓮自酿的酒给'+master.name+'。第二日酒瓮空了，里头装着一本入门的手抄册。',34+int(s,48));
 old(72,a,b,'雇佣',a.name+'招人替自己跑脚，'+b.name+'接下了第一趟。说定年底分红，先按月领工钱。',8+int(s,30));
 old(136,c,d,'合伙',c.name+'负责跑外头，'+d.name+'掌账。两人在契书末尾添了一行：“赔了也一人一半。”',20+int(s,48));
 both(s,f.id,g.id,45);pairTag(s,f.id,g.id,'知己');
 past.push([-32,[f.id,g.id],f.name+'与'+g.name+'常在桥下对弈。别人只知道棋局平了，不知道两人的烦心事都说尽了。','知己']);
 const singles=others.filter(x=>x.spouse==null&&x.partner==null&&age(s,x)>=20);
 const x=singles[0],y=x&&singles.find(z=>z!==x&&eligible(s,x.id,z.id));
 if(y){
  pairTag(s,x.id,y.id,'旧爱');both(s,x.id,y.id,14);
  past.push([-170,[x.id,y.id],x.name+'要留京，'+y.name+'想回乡。两人还了信物，却谁也没烧掉旧信。','旧情']);
  const z=singles.find(z=>z!==x&&z!==y&&eligible(s,y.id,z.id));
  if(z){
   boost(s,z.id,y.id,15,25);boost(s,x.id,y.id,0,22);pairTag(s,z.id,x.id,'情敌');
   past.push([-15,[x.id,z.id,y.id],x.name+'在花铺等人包花，碰见了'+z.name+'。两张花笺上写着同一个名字，'+y.name+'。','姻缘']);
  }
 }
 const vow=others.slice(8).filter(i=>i.spouse!=null);
 const u=vow[0],v=vow.find(p=>u&&p!==u&&p.spouse!==u.id&&!kin(s,p.id,u.id));
 if(u&&v){
  pairTag(s,u.id,v.id,'义亲');both(s,u.id,v.id,40);
  past.push([-63,[u.id,v.id],u.name+'在洪水里扯住了'+v.name+'的衣带。脱险后，两人在堤上拜作义亲。','结义']);
  tag(s,v.id,u.id,'恩人');
 }
 s.rngState=keep;
}
function marry(s,p,q){
 const a=p.id,b=q.id,cause=p.promise||q.promise||(p.former??q.former);
 const again=p.former||q.former||p.widowed||q.widowed;
 p.spouse=b;q.spouse=a;p.partner=q.partner=null;p.alone=q.alone=null;
 p.wed=q.wed=s.day;both(s,a,b,12,16);
 p.strain=q.strain=0;
 pairTag(s,a,b,'旧爱','旧爱',false);
 pairTag(s,a,b,'情敌','情敌',false);
 const t=again?p.name+'与'+q.name+'成了家。这场再婚没有大操办。新门牌上端端正正写着两个人的名字。':
  pick(s,[p.name+'与'+q.name+'交换了庚帖，今夜同拜高堂。',p.name+'和'+q.name+'结了亲。门前挂起双喜灯，酒席摆到巷尾。',p.name+'与'+q.name+'今日成婚。新房里只添了两把椅子，一张琴桌。']);
 p.weddingCause=q.weddingCause=event(s,[a,b],t,'成亲',cause,true,{remarried:!!again});
 p.promise=q.promise=0;p.widowed=q.widowed=false;
 for(const [r,k] of [[p,q],[q,p]])for(const child of r.children){
  const ch=s.people[child];if(!ch?.alive||ch.parents.includes(k.id))continue;
  if(age(s,ch)<18)pairTag(s,k.id,child,'受托抚养','养亲');
 }
}

function planBaby(s,p,q){
 let adopt=p.sex===q.sex||age(s,p.sex==='女'?p:q)>45||Math.max(age(s,p),age(s,q))>62;
 let mother=p.sex==='女'?p:q;
 mother.due=s.day+(adopt?48:270);
 mother.other=mother===p?q.id:p.id;
 mother.adopting=adopt;
 const msg=p.name+'和'+q.name+(adopt?'已向慈幼院递交收养文书，约四十八天后接孩子回家。':'商量好添个孩子，约九个月后家里会多一双小筷子。');
 p.babyCause=event(s,[p.id,q.id],msg,'家事',p.weddingCause);
 return msg;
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
 if(s.sight&&Sight.allowed(s,baby.parents)){
  const mine=baby.parents.includes(0);
  Sight.meet(s,baby.id,mine?'自家孩子':'报喜');
 }
 const meeting=s.sight?.met[baby.id];
 baby.birthCause=event(s,[p.id,q.id,baby.id],text+(meeting?.how==='报喜'?'你赶去贺喜，第一次见到了孩子。':''),'添丁',p.babyCause);
 if(meeting)meeting.no=baby.birthCause;
 p.babyCause=null;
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
 seedWeb(s,men,past);
 for(const [d,ids,t,k,cb] of past.sort((a,b)=>a[0]-b[0])){
  const e=log(s,ids,t,k,d,{major:major.has(k)||!!cb});
  if(cb)cb(e.no||0);
 }
 log(s,[0],hero.name+'独自来到长安。门钥匙一响，檐下飞起两只燕子。','经营');
 return upgrade(s);
}
const costs={chat:0,gift:16,date:12,marry:80,child:0,settle:0};
function reason(s,id,key){
 const h=s.people[0],p=s.people[id];
 if(!p||!id||!p.alive||!h.alive)return '故人已远。';
 if(s.sight&&!Sight.knows(s,id))return '还没和这位客人打过照面。';
 if(!Object.prototype.hasOwnProperty.call(costs,key))return '此事今日办不了。';
 const r=rel(s,id,0),mine=rel(s,0,id);
 if(key==='settle'&&mine.debt<=0)return '你没有欠对方的钱。';
 if(key==='marry'||key==='date'){
  if(kin(s,0,id))return '这是你的亲人。';
  if(!eligible(s,0,id))return age(s,p)<18?'年满十八岁才能谈婚论嫁。':'彼此有亲长之分。';
  if(key==='marry'&&s.boundaries?.[id])return '此前说好只做朋友，先亲自相邀再说吧。';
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
 upgrade(s);const fail=reason(s,id,key); if(fail)return fail;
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
  delete s.boundaries[id];p.invited=s.day;const l=12+int(s,6);boost(s,id,0,7,l);boost(s,0,id,6,12);type='姻缘';
  const dates=['去曲江放纸鸢。风忽然停了，两个人还牵着同一根线。','泛舟到日落才归。船家忙着收篙，两个人都没说散。','共乘一把伞，回到屋檐下才发现，雨早停了。','在东市买了半袋热栗子，走到街尾时谁也舍不得吃最后一颗。','听了半出戏。后半出讲的什么，两人都说不上来。'];
  p.dateIndex=(p.dateIndex??int(s,dates.length))%dates.length;
  t=H+'与'+P+dates[p.dateIndex++]+' 倾慕＋'+l;
 } else if(key==='marry'){
  marry(s,h,p);return s.logs[0].text;
 } else if(key==='child')return planBaby(s,h,p);
 const e=log(s,[0,id],t,type);
 if(key==='chat'&&reveal(s,id,e.no))return t+' '+s.logs[0].text;
 return t;
}
// Setbacks are persistent. A later action may repay a favour, deepen a debt,
// force a change of trade, or resolve the very problem the player saw.
const setbacks=[
 ['收不回一笔尾款','交货的那家铺子连夜换了招牌。','请熟客作证，讨回尾款','对过两本账，终于找到那张没盖章的收据'],
 ['没钱续租','房东说新契上的租子要翻一番。','另找合用的住处','同邻居分租一间有天井的院子'],
 ['雨天货物进水','夜雨冲坏了库门，货只抢回一半。','赶在交期前补齐损失','请人连夜抢晒，赶在封箱前补足了数'],
 ['被冒名抢单','有人拿旧印接货，竟收了两份定金。','追回被冒用的名帖','查出送帖人的车马行，追回旧印'],
 ['老主顾散了','街口改了道，往常照应生意的人都绕去了别处。','找到新的客源','在另一条街上重新找到了主顾'],
 ['手头周转不开','亲友急需用钱，原先留作本钱的积蓄已送了出去。','筹够下一笔本钱','靠一张小小的订金收条，撑过了最难的一月'],
 ['行当与志趣不合','做完今日的活，望着隔壁的招牌出了好一阵神。','试着另学一门手艺','跟着老行家试了十天，终于想清楚往后的路']
];
function crisis(s,p,kind,cause=0){
 if(p.trouble||!p.id||!p.alive||p.retired||age(s,p)<18)return;
 const k=kind??int(s,p.id<6?6:setbacks.length),d=setbacks[k];
 p.trouble=d[0];p.goal=d[2];
 if(k<6)p.money=Math.max(0,p.money-24-int(s,90));
 const no=event(s,[p.id],p.name+'近来'+d[0]+'。'+d[1]+'眼下打算'+d[2]+'。','困境',cause);
 p.problem={kind:k,next:s.day+28+int(s,58),no};
}
function relocate(s,p,cause){
 if(p.id===4||p.awayUntil>s.day)return;
 const from=p.home,to=pick(s,homes.filter(x=>x!==from));
 p.home=p.place=to;p.moves++;p.moveAt=s.day+840+int(s,1660);
 const kids=p.children.map(i=>s.people[i]).filter(x=>x.alive&&age(s,x)<16&&x.home===from);
 for(const ch of kids)ch.place=ch.home=to;
 const reason=p.trouble==='没钱续租'?'为省下一半房租，':p.rank==='成名'?'来客太多，旧屋里站不下了。':'';
 p.residence=event(s,[p.id,...kids.map(c=>c.id)],reason+p.name+'从'+from+'迁到'+to+'。'+(kids.length?'孩子们先挑好了种花的地方。':'街坊帮着把最后一件家什搬进了新院。'),'迁居',cause);
}
function help(s,id,cause=0){
 const p=s.people[id];
 if(!p?.alive||!id||!p.trouble)return false;
 const trouble=p.trouble;
 p.trouble='';p.goal=p.ambition;p.crisisAt=s.day+420+int(s,650);
 const no=event(s,[0,id],p.name+'托掌柜一起想办法，“'+trouble+'”的难关总算过去。临走时特意留了一张有自家住址的名帖。','人情',cause||p.problem?.no);
 p.problem=null;tag(s,id,0,'恩人');boost(s,id,0,14);
 p.aidFrom=0;p.aidNo=no;
 return true;
}
function changeJob(s,p,job,cause,why){
 if(!jobs[job]||p.job===job||p.id===4||!p.alive||p.retired)return false;
 const old=p.job;
 p.job=job;p.rank='入行';p.promotion=0;p.skill=17+int(s,18);p.tradeYears=0;
 p.goal='把新行当的本事学扎实';p.ambition=jobs[job][2];
 p.examAt=s.day+200;p.tries=0;p.changed=s.day;
 p.tradeCause=event(s,[p.id],why+p.name+'放下了'+old+'的营生，转行做了'+job+'。'+(job===p.interest?'兜了这么大一圈，倒走回了小时候想走的路。':'第一笔活不挣钱，先把口碑做起来。'),'转行',cause);
 return true;
}
function handleCrisis(s,p,adults){
 const c=p.problem;if(!c||s.day<c.next)return;
 const d=setbacks[c.kind],k=c.kind;
 p.crisisAt=s.day+540+int(s,1250);
 const friend=pick(s,adults.filter(q=>q.id!==p.id&&q.money>136&&q.awayUntil<=s.day&&
   edge(s,q.id,p.id).trust>=25&&edge(s,p.id,q.id).debt===0));
 let yes=false;
 if(k===6){
  const old=p.job;
  const mentor=adults.find(q=>has(s,p.id,q.id,'师父')&&q.job!==old);
  const choice=mentor&&edge(s,p.id,mentor.id).trust>0?mentor.job:p.interest;
  yes=changeJob(s,p,choice===old?pick(s,careers.slice(5).filter(t=>t!==old)):choice,c.no,'试了几回新活，');
 }else if(friend&&rng(s)<.68){
  const loan=18+int(s,55),a=p.id,b=friend.id;
  friend.money-=loan;p.money+=loan;rel(s,a,b).debt=loan;
  tag(s,a,b,'恩人');both(s,a,b,10);
  p.aidFrom=b;
  p.aidNo=event(s,[a,b],friend.name+'听说'+p.name+p.trouble+'，把原定置办新衣的'+loan+'文借了出去。'+p.name+d[3]+'。','人情',c.no);
  yes=true;
 }else if(k===1&&p.id!==4&&s.day>=120){
  relocate(s,p,c.no);yes=true;
 }else if(p.money>170&&(p.skill>41||rng(s)<.54)){
  p.money-=96;yes=true;
  event(s,[p.id],p.name+'拿出九十六文，'+d[3]+'。','营生',c.no,false);
 }
 if(!yes){
  const lost=Math.min(p.money,240+int(s,170));p.money-=lost;
  if(p.money<60&&k!==6){
   p.money=0;p.wealth='拮据';p.failures=(p.failures||0)+1;
   p.bankrupt=event(s,[p.id],p.name+'没能熬过“'+d[0]+'”这道坎。变卖家当抵了债，从今天起只能按日找活。','破产',c.no);
   p.goal='攒够一百文，再支摊子';
   if(p.id>5&&rng(s)<.64)changeJob(s,p,p.interest,p.bankrupt,'原来的行当再做不起，');
  }else{
   event(s,[p.id],p.name+'为“'+d[0]+'”的事奔走了一阵，最后自认赔了'+lost+'文，收拾桌案从头再来。','营生',c.no,false);
   p.goal='补回这回的亏空';
  }
 }else if(p.goal===d[2])p.goal=p.ambition;
 p.problem=null;p.trouble='';p.worry=pick(s,worries);
}
function exam(s,p){
 p.examAt=s.day+YEAR;p.tries=(p.tries||0)+1;
 const cost=Math.min(p.money,38);p.money-=cost;
 const success=rng(s)<Math.min(.69,.05+p.skill/250+p.tries*.06);
 if(success){
  const no=event(s,[p.id],p.name+'在榜尾看到了自己的名字。赶回去报喜，走到街口才发现一只鞋落在了人群里。','成名',p.examCause);
  changeJob(s,p,'书院先生',no,'谢过座师，');p.examCause=null;
 }else{
  p.goal='挣够下一回赶考的钱';
  p.examCause=event(s,[p.id],p.name+'第'+p.tries+'回落榜。'+pick(s,['把带来的盘缠数了两遍，先去替人抄书。','榜前站了一炷香，转身买了半刀新纸。','没有撕掉旧文章，纸背上添了三行批语。']),'落榜',p.examCause);
  if(p.tries>=4||(p.tries>=2&&rng(s)<.5))changeJob(s,p,p.interest==='书生'?'说书人':p.interest,p.examCause,'这回不再等三年。');
 }
}
function livelihood(s,p,adults){
 const A=p.name,X=p.id,y=age(s,p),D=s.day;
 if(p.off!=null){
  const cost=p.off,earn=Math.max(0,Math.floor(cost*(.3+rng(s)*1.85)));
  p.money+=earn;p.off=null;p.move=null;p.place=p.home;p.awayUntil=0;
  if(earn<cost*.44&&p.id>5&&rng(s)<.48)crisis(s,p,2,p.tripCause);
  else if(earn>cost*1.9&&quiet(s,'return',90))event(s,[X],A+'一趟远行赚回'+(earn-cost)+'文，在城门口买了两坛酒，给替自己看家的街坊送去。','行旅',p.tripCause,false);
 }
 p.next=D+MONTH;
 if(p.retired){p.money=Math.max(0,p.money-6);return}
 if(!jobs[p.job])return;
 p.tradeYears++;
 const busy=p.trouble||p.due!=null||p.partner!=null;
 const pay=13+int(s,23)+Math.floor(p.skill/7)+p.promotion*4;
 const rent=10+int(s,15)+p.children.filter(i=>s.people[i].alive&&age(s,s.people[i])<18).length*3;
 p.money=Math.max(0,p.money+(p.trouble?Math.floor(pay*.52):pay)-rent);
 p.skill=Math.min(100,p.skill+1+int(s,4));
 p.wealth=familyWealth(p.money);
 if(p.trouble){handleCrisis(s,p,adults);return}
 if(D>=p.crisisAt&&quiet(s,'crisis',14)){crisis(s,p);return}
 if(p.job==='书生'&&D>=p.examAt){exam(s,p);return}
 if(!busy&&X!==4&&(X>5||D>=360)&&D>=p.moveAt&&quiet(s,'move',100)){
  if(rng(s)<(p.trait==='洒脱'?.65:.26)){relocate(s,p,p.tradeCause);return}
  p.moveAt=D+420+int(s,1000);
 }
 if(p.skill>=58&&!p.promotion&&quiet(s,'skill',22)){
  p.rank='熟手';p.promotion=1;p.money+=38;
  p.tradeCause=event(s,[X],A+jobs[p.job][3]+'。手上有了余钱，开始惦记“'+p.ambition+'”。','营生',p.tradeCause,false);
 }else if(p.skill>=92&&p.promotion===1&&rng(s)<.47&&quiet(s,'fame',56)){
  p.rank='成名';p.promotion=2;p.money+=85;
  p.tradeCause=event(s,[X],A+'凭着'+jobs[p.job][1]+'的本事出了名。'+pick(s,['请教的人排到巷口，纸条装了满满一竹筐。','城南的东家送来了聘书，单是定金就有八十五文。','刚换的招牌让街坊围了一整天。']),'成名',p.tradeCause);
 }else if(p.promotion>=1&&p.money>440+p.goalsMet*245&&D>=(p.nextWish??90)&&quiet(s,'wish',28)){
  const old=p.ambition;
  p.money-=280;p.goalsMet++;p.nextWish=D+1300+int(s,1040);
  (p.metWishes??=[]).push(old);
  const future=wishSteps.filter(t=>!p.metWishes.includes(t));
  p.ambition=pick(s,future.length?future:['把一生见闻讲给后辈听']);
  if(!future.length)p.nextWish=p.end+1;p.goal='为“'+p.ambition+'”存一笔钱';
  p.tradeCause=event(s,[X],A+'终于如愿，办到了“'+old+'”。把旧账本合上，又取了一本新的，头一页写着“'+p.ambition+'”。','心愿',p.tradeCause);
 }else if(p.secret?.open&&!p.secret.done&&D-p.secret.day>60&&p.money>320&&rng(s)<.24){
  p.money-=95;p.secret.done=D;p.goal=p.ambition;
  event(s,[X,0],A+'给掌柜捎来一句话：“你还记得那件事吗？我终于能'+p.secret.wish+'了。”','心愿',p.secret.no);
 }else if(!busy&&p.money>75&&X!==4&&y<65&&!s.rooms?.some(r=>r.guest===X)&&rng(s)<(p.job==='行商'?.21:.04)){
  const where=pick(s,['洛阳','扬州','陇州','成都','江陵','凉州']),cost=24+int(s,45);
  p.money-=cost;p.off=cost;p.move=p.place=where;p.awayUntil=D+7+int(s,15);p.next=p.awayUntil;
  if(quiet(s,'trip',48))p.tripCause=event(s,[X],A+'带着'+cost+'文动身去'+where+'，想为“'+p.ambition+'”攒些本钱。','行旅',p.tradeCause,false);
 }else if(p.tradeYears%23===0&&quiet(s,'daily',39)){
  event(s,[X],A+'在'+p.home+jobs[p.job][4]+'。','营生',0,false);
 }
}

function runPacts(s){
 const next=[];
 for(const r of s.pacts){
  const {a,b,kind:k}=r,p=s.people[a],q=s.people[b],[one,two]=roles[k];
  const finish=()=>pairTag(s,a,b,one,two,false);
  if(!p?.alive||!q?.alive||!has(s,a,b,one)||!has(s,b,a,two)){finish();continue}
  if(s.day<r.next||p.awayUntil>s.day||q.awayUntil>s.day){next.push(r);continue}
  const A=p.name,B=q.name,resent=Math.min(edge(s,a,b).trust,edge(s,b,a).trust)<-8;
  let text,keep=true;
  r.next=s.day+84+int(s,120);
  if(k==='师徒'){
   if(resent||(r.step>0&&rng(s)<.1)){
    both(s,a,b,-20);tag(s,b,a,'旧师');tag(s,a,b,'旧徒');
    text=B+'想另投师门，'+A+'把未学完的手抄册送到门外。两人隔着门槛，谁都没开口。';keep=false;
    if(resent)pairTag(s,a,b,'宿怨');
   }else{
    q.skill=Math.min(100,q.skill+13);both(s,a,b,10);
    if(!r.step)text=A+'把一笔急活交给徒弟'+B+'。交差时没提自己的名字，客人记住了徒弟。';
    else if(q.skill>=56||r.step>=3){
     keep=false;pairTag(s,a,b,'出师弟子','恩师');q.teacher=a;
     text=B+'终于出师。'+A+'给人递了两封荐书，一封替徒弟求职，另一封替徒弟找搭档。';
    }
   }
  }else if(k==='雇佣'){
   const wage=22+int(s,35);
   if(resent||p.money<wage||p.retired){
    keep=false;text=A+'撤了差事，'+B+'拿回工牌，托老主顾另荐一处活计。';
    if(p.money<wage){rel(s,a,b).debt=wage;boost(s,b,a,-18);text+='还有'+wage+'文工钱没拿到。'}
   }else{
    p.money-=wage;q.money+=wage;p.money+=18+int(s,54);both(s,a,b,7);
    if(!r.step)text=B+'替'+A+'追回一笔旧账，月钱加赏银一共拿了'+wage+'文。';
    else if(r.step>2){
     keep=false;text=B+'辞了'+A+'那里的差事，攒够了自己开张的本钱。两人约好有生意还照旧来往。';
    }
   }
  }else{
   const fail=resent||p.trouble||q.trouble||rng(s)<.16;
   if(r.loss||resent){
    if(resent||p.money+q.money<110||r.recovered||rng(s)<.32){
     both(s,a,b,-24);pairTag(s,a,b,'旧搭档');keep=false;
     text=A+'与'+B+'算清了最后一笔账，各留一把旧铺的钥匙，就此散伙。';
     if(resent)pairTag(s,a,b,'宿怨');
    }else{
     const rich=p.money>q.money?p:q,poor=rich===p?q:p;
     rich.money-=35;tag(s,poor.id,rich.id,'恩人');both(s,a,b,9);r.loss=false;r.recovered=true;
     text=rich.name+'拿出自己的三十五文补上缺口，没动'+poor.name+'那份分红。两人决定再合伙一年。';
    }
   }else if(fail){
    p.money=Math.max(0,p.money-26);q.money=Math.max(0,q.money-26);both(s,a,b,-16);r.loss=true;
    text=A+'与'+B+pick(s,['合接的单子被退了。两人各赔了二十六文，明年还要不要一起干，谁都没把握。','各损了二十六文。送货的车迟了整整一天，两人却都以为该由对方去催。','把铺里摔坏的货清点了一遍，各补上二十六文。这回轮到谁来管库房？']);
   }else{
    const more=28+int(s,86);p.money+=more;q.money+=more;both(s,a,b,7);
    if(!r.step)text=A+'和'+B+pick(s,['合伙接到头一笔大单，除去本钱，各分了'+more+'文。','把两处摊子合在一处。天没黑就卖空了，连推车人也跟着讨了杯喜酒。','一起跑完这笔生意，客人特意嘱咐下回还是请他们两个一道来。']);
    else if(r.step>=5&&rng(s)<.55){
     keep=false;pairTag(s,a,b,'旧搭档');
     text=A+'想把生意做到外地，'+B+'还想守老铺子。两人好聚好散，走前给对方留了老客的名帖。';
    }
   }
  }
  if(text)r.cause=event(s,[a,b],text,k,r.cause);
  r.step++;if(keep)next.push(r);else finish();
 }
 s.pacts=next;
}
function freely(s,p){
 if(!p?.id||!p.alive||age(s,p)<18||p.spouse!=null||p.partner!=null||p.due!=null||
   p.awayUntil>s.day||(p.alone!=null&&s.day-p.alone<240))return false;
 if(s.boundaries[p.id]||s.people[0].spouse!=null)return true;
 if(p.waitForHero>s.day||(p.invited??-999)+180>s.day)return false;
 const r=edge(s,p.id,0),t=edge(s,0,p.id);
 if(Math.min(r.love,t.love)>=15){
  p.hopeSince??=s.day;
  if(s.day-p.hopeSince<300)return false;
 }
 return true;
}
function breakUp(s,p,q,wed){
 const a=p.id,b=q.id;
 if(a===0||b===0||p.due!=null||q.due!=null)return;
 p.spouse=q.spouse=p.partner=q.partner=null;p.alone=q.alone=s.day;
 rel(s,a,b).love=rel(s,b,a).love=0;
 pairTag(s,a,b,'旧爱');
 const t=wed?p.name+'与'+q.name+'签了和离书。'+(p.children.some(i=>q.children.includes(i))?'孩子两边都可以去，学费照旧各出一半。':'旧宅和积蓄各分一半，门前的花留给了邻人。'):
  p.name+'将信物还给'+q.name+'。两个都不愿先开口的人，终于把婚约解了。';
 if(wed){const total=p.money+q.money;p.money=Math.floor(total/2);q.money=total-p.money}
 const no=event(s,[a,b],t,wed?'和离':'旧情',p.dispute||p.promise||p.weddingCause);
 if(wed){p.former=q.former=no||true;p.divorced=q.divorced=s.day}
 p.dispute=q.dispute=p.promise=q.promise=0;
}
function household(s,p,q){
 const a=p.id,b=q.id,D=s.day;
 if(!b||a>b||p.due!=null||q.due!=null||q.awayUntil>D)return;
 const strain=Math.min(edge(s,a,b).trust,edge(s,b,a).trust)<0||p.trouble||q.trouble;
 if(D-p.wed>240&&p.strain&&D-p.strain>94){
  if((strain||rng(s)<.29)&&D-p.wed>340){breakUp(s,p,q,true);return}
  both(s,a,b,14,7);p.strain=q.strain=0;
  event(s,[a,b],p.name+'把家用写在纸背，'+q.name+'在另一面画了往后的打算。两人把纸贴在门边，不再各说各的。','家事',p.dispute);
  p.dispute=q.dispute=0;return;
 }
 if(!p.strain&&D-p.wed>230&&rng(s)<(strain?.24:.009)&&quiet(s,'quarrel',110)){
  p.strain=q.strain=D;both(s,a,b,-14,-17);
  const why=p.trouble||q.trouble;
  p.dispute=q.dispute=event(s,[a,b],p.name+'与'+q.name+(why?'为了“'+why+'”争了几句。':'一人想去外地闯荡，一人放不下家里的铺子。')+'这阵子连早饭也错开着吃。','家事',p.problem?.no||q.problem?.no||p.weddingCause);
  return;
 }
 if(!strain&&!p.strain&&D-p.wed>=170&&Math.max(age(s,p),age(s,q))<=56&&
   age(s,p.sex==='女'?p:q)<=43&&Math.max(p.children.length,q.children.length)<2&&
   D-Math.max(p.lastBirth??-999,q.lastBirth??-999)>540&&p.money+q.money>180&&
   rng(s)<(p.children.length?.075:.16)&&s.people.filter(t=>t.alive).length<78){
  planBaby(s,p,q);return;
 }
 both(s,a,b,1,1);
}
function court(s,p,options){
 let q=null,score=-Infinity;
 for(const x of options){
  if(x.sex===p.sex||!freely(s,x)||!eligible(s,p.id,x.id)||Math.abs(age(s,p)-age(s,x))>15)continue;
  const r=edge(s,p.id,x.id),t=edge(s,x.id,p.id);
  if(r.trust<0||t.trust<0||r.tags?.includes('旧爱')||r.tags?.includes('师父')||r.tags?.includes('徒弟'))continue;
  const value=r.love*1.6+t.love+r.trust+t.trust*.55+int(s,46)+(x.home===p.home?14:0);
  if(value>score){score=value;q=x}
 }
 if(!q)return false;
 const a=p.id,b=q.id,r=rel(s,a,b),t=rel(s,b,a),A=p.name,B=q.name;
 const first=r.first??t.first??s.day;
 r.first=t.first=first;
 boost(s,a,b,7,9+int(s,10));boost(s,b,a,5,rng(s)<q.intimate+.3?7+int(s,8):1);
 if(Math.min(r.love,t.love)>=34&&Math.min(r.trust,t.trust)>=22&&s.day-first>=108){
  p.partner=b;q.partner=a;p.since=q.since=s.day;
  p.promise=q.promise=event(s,[a,b],A+'和'+B+'商量了许久，连住在哪一坊都议定了，才把庚帖送到对方家里。','定亲');
  return true;
 }
 if(r.love>=19&&!r.bloom&&quiet(s,'blush',32)){
  r.bloom=true;
  const rival=options.find(x=>x!==q&&freely(s,x)&&edge(s,x.id,b).love>=20&&!kin(s,x.id,b));
  if(rival){
   pairTag(s,a,rival.id,'情敌');both(s,a,rival.id,-9);
   event(s,[a,rival.id,b],A+'和'+rival.name+'都在桥头等'+B+'。两人各自带了一把伞，等到雨停也没说话。','姻缘',0,false);
  }else event(s,[a,b],A+pick(s,['把挑了许久的发带送给'+B+'，临了只说是路过时顺手买的。','看见'+B+'在桥下等船，故意错过了自己的那一班。','把写给'+B+'的信重写了三遍，最后只剩一句“今日天晴”。','和'+B+'沿城墙走了一整圈。快到家时，又绕去了另一头。']),'姻缘',0,false);
 }
 return true;
}
function social(s,p,adults){
 const a=p.id,A=p.name,D=s.day;
 p.bond=D+24+int(s,31);
 if(p.awayUntil>D)return;
 if(p.partner!=null){
  const q=s.people[p.partner],b=q.id;
  if(!b||!q.alive)return;
  if(Math.min(edge(s,a,b).trust,edge(s,b,a).trust)<-3){breakUp(s,p,q,false);return}
  if(q.awayUntil<=D&&D-p.since>=(p.since<0?48:126)&&eligible(s,a,b)){marry(s,p,q);return}
  both(s,a,b,3,4);
 }
 if(p.spouse!=null)household(s,p,s.people[p.spouse]);
 const choices=adults.filter(x=>x!==p&&x.awayUntil<=D&&p.spouse!==x.id&&p.partner!==x.id);
 if(!choices.length)return;
 if(freely(s,p)&&rng(s)<p.intimate&&court(s,p,choices))return;
 // Prefer actual acquaintances and a shared district to two strangers.
 const owed=choices.find(x=>edge(s,a,x.id).debt>0);
 const known=choices.filter(x=>p.home===x.home||edge(s,a,x.id).trust||edge(s,a,x.id).tags?.length);
 const q=owed||pick(s,known.length&&rng(s)<.75?known:choices);
 const b=q.id,B=q.name,r=rel(s,a,b),t=rel(s,b,a);
 if(r.debt>0&&p.money>=r.debt&&!p.trouble){
  p.money-=r.debt;q.money+=r.debt;
  event(s,[a,b],A+'把欠的'+r.debt+'文还给'+B+'。'+(has(s,a,b,'恩人')?'欠条销了，恩情仍在。':'两人把欠条折成了一只小船。'),'人情',p.aidFrom===b?p.aidNo:0,false);
  r.debt=0;both(s,a,b,8);return;
 }
 if(r.trust<-6&&rng(s)<.42){
  both(s,a,b,18);
  if(Math.min(r.trust,t.trust)>=0){
   pairTag(s,a,b,'宿怨','宿怨',false);
   event(s,[a,b],A+'在街头替'+B+'拦住走失的马。隔了这么久，两个人总算能坐下喝杯茶了。','恩怨');
  }
  return;
 }
 if(r.love>15&&q.spouse!=null&&q.spouse!==a){
  r.love=0;
  if(p.spouse==null&&quiet(s,'lose',94))event(s,[a,b],A+'听说'+B+'已成了家。拆开写了许久的信，拿纸背记下了今日的买卖。','旧情');
  return;
 }
 const enough=Math.min(r.trust,t.trust),busy=s.pacts.some(x=>x.a===a||x.b===a||x.a===b||x.b===b);
 if(enough>=20&&!busy&&!p.retired&&!q.retired&&!r.contracted&&D>60&&rng(s)<.21&&quiet(s,'contract',144)){
  const k=age(s,p)>age(s,q)+6&&p.skill>q.skill+10?'师徒':p.money>q.money*1.8?'雇佣':'合伙';
  if(k==='师徒'&&(r.love||t.love))return;
  const line=k==='师徒'?A+'见'+B+'总在一旁偷看，干脆递过去一把凳子，收作徒弟。':
    k==='雇佣'?A+'正缺人帮手。'+B+'答应先来做三个月。':A+'和'+B+(has(s,a,b,'情敌')?'虽有争风的旧事，算起账来却出奇合拍。':'把散钱和各自的老客凑到一处。')+'两个人合伙开张了。';
  pact(s,a,b,k,event(s,[a,b],line,k));return;
 }
 if(enough>=46&&!has(s,a,b,'知己')&&!kin(s,a,b)&&quiet(s,'friend',93)){
  pairTag(s,a,b,'知己');
  event(s,[a,b],A+'把压在心里的难处告诉了'+B+'。第二天出门，门口放着一笼热包子，没留字。','知己');return;
 }
 if(has(s,a,b,'知己')&&enough>=66&&!r.love&&!t.love&&!kin(s,a,b)&&quiet(s,'vow',440)){
  pairTag(s,a,b,'义亲');event(s,[a,b],A+'与'+B+'约好守望相助，摆了两碗茶，拜作义亲。','结义');return;
 }
 if(enough>=12&&!kin(s,a,b)&&rng(s)<(p.trait==='孤傲'?.12:.045)&&quiet(s,'feud',70)){
  both(s,a,b,-38);pairTag(s,a,b,'宿怨');pairTag(s,a,b,'知己','知己',false);
  const [problem,response]=quarrels[limits.indexOf(p.boundary)]||quarrels[0];
  event(s,[a,b],A+'听说'+B+problem+'，'+response+'。两人从此有了嫌隙。','恩怨');return;
 }
 if(enough>=8&&!r.debt&&!t.debt&&p.money>125&&q.money<120&&rng(s)<.42){
  const gift=8+int(s,22);p.money-=gift;q.money+=gift;t.debt=gift;tag(s,b,a,'恩人');
  q.aidNo=event(s,[a,b],A+'借给'+B+'一笔路费，共'+gift+'文。','人情');q.aidFrom=a;
 }
 both(s,a,b,6);
}

function childhood(s,p){
 const y=age(s,p),D=s.day,A=p.name,a=p.id;
 const parents=p.parents.map(i=>s.people[i]).filter(q=>q?.alive);
 const ids=[a,...parents.map(q=>q.id)];
 p.childNext=D+MONTH;
 if(y>=6){
  p.rank='求学';p.job='学童';p.skill=Math.min(56,p.skill+int(s,2));
  const q=pick(s,s.people.filter(t=>t.id!==a&&t.alive&&age(s,t)>=5&&age(s,t)<18&&Math.abs(age(s,t)-y)<=4));
  if(q){
   const first=edge(s,a,q.id).trust===0;
   both(s,a,q.id,2);
   if(first&&quiet(s,'play',150)){
    pairTag(s,a,q.id,'儿时玩伴');
    event(s,[a,q.id],A+'和'+q.name+'一道去学堂。雨后石阶打滑，两人一人扶着书袋，一人扶着人。','长成',p.birthCause,false);
   }
  }
 }
 if(![1,6,9,12,16].includes(y)||p.marks?.includes(y))return;
 (p.marks??=[]).push(y);
 let text,extra=[];
 if(y===1){p.goal='学会念家人的名字';text='满周岁，抓周时一手揽住算盘，一手捏着糖。'}
 if(y===6){p.worry='想学的手艺，未必合家里人的心意';p.goal='自己写一封信';text='六岁入学，写满整张纸，最后才挤下了自己的名字。'}
 if(y===9){
  const mentor=pick(s,s.people.filter(q=>q.id&&q.alive&&q.job===p.interest&&q.awayUntil<=D));
  if(mentor){tag(s,a,mentor.id,'启蒙先生');both(s,a,mentor.id,23);extra.push(mentor.id);p.teacher=mentor.id}
  p.goal='学'+p.interest+'的手艺';
  text='九岁了，想做'+p.interest+'。'+(mentor?mentor.name+'送来一本旧册子，封皮上还沾着当年的墨迹。':'到处托人打听哪家铺子肯收学徒。');
 }
 if(y===12){
  const poor=parents.find(q=>q.trouble||q.money<120);
  if(poor){p.money+=8;p.goal='帮家里渡过难关';text='十二岁，听说家里周转不开，放学后替'+poor.name+'记账。头一回挣来的八文一枚没花。'}
  else{p.goal='凑一份拜师礼';text='十二岁，给街坊跑腿挣来第一笔钱。小荷包上绣着“拜师”两个字。'}
 }
 if(y===16){
  p.goal='选定将来的行当';
  const mentor=pick(s,s.people.filter(q=>q.id&&q.alive&&q.job===p.interest&&q.awayUntil<=D&&!p.parents.includes(q.id)));
  if(mentor&&!s.people.some(q=>q.alive&&has(s,a,q.id,'师父'))){
   extra.push(mentor.id);p.teacher=mentor.id;both(s,a,mentor.id,19);
   pact(s,mentor.id,a,'师徒',p.growingCause);
   text='十六岁，自己上门拜了'+mentor.name+'为师。家人盼着接班，学的却是自己喜欢的'+p.interest+'本事。';
  }else text='十六岁，抄下两张招徒的帖子，一张给家里看，另一张留在自己枕下。';
 }
 p.growingCause=event(s,[...ids,...extra],A+text,'长成',p.growingCause||p.birthCause);
}
function adulthood(s,p){
 const parents=p.parents.map(i=>s.people[i]).filter(q=>jobs[q.job]);
 const teacher=s.people.find(q=>q.alive&&(has(s,p.id,q.id,'师父')||has(s,p.id,q.id,'恩师')));
 const want=teacher?.job||p.interest;
 const family=parents.find(x=>x.job===want)||parents[0];
 const take=family&&(family.job===want||rng(s)<(teacher?.12:family.money<90?.58:.29));
 const job=take?family.job:(p.interest==='陶师'&&p.goal.includes('陶')?'陶师':want);
 p.job=jobs[job]?job:pick(s,careers.slice(5));p.home=p.place=jobs[p.job][0];
 p.rank='入行';p.worry=pick(s,worries);p.skill=Math.min(60,Math.max(p.skill,12));p.goal='独自接下第一桩生意';
 p.ambition=jobs[p.job][2];p.next=s.day+1;p.bond=s.day+15+int(s,60);
 p.crisisAt=s.day+90+int(s,520);p.examAt=s.day+120+int(s,240);p.moveAt=s.day+420+int(s,540);
 const text=take?'接过家里的手艺，':teacher?'照着师父指点的路，':family?'婉拒了接班的提议，':'自己选了一条路，';
 p.tradeCause=event(s,[p.id,...p.parents.filter(i=>s.people[i].alive),...(teacher?[teacher.id]:[])],p.name+'十八岁了，'+text+'在'+p.home+'做起了'+p.job+'。','长成',p.growingCause||p.birthCause);
 // A child may seek a parent's old business contact without inheriting a grudge.
 const old=pick(s,s.people.filter(q=>q.id&&q.alive&&age(s,q)>=18&&!kin(s,p.id,q.id)&&
  parents.some(x=>edge(s,x.id,q.id).trust>40||has(s,x.id,q.id,'宿怨'))));
 if(old){
  const trust=parents.some(x=>has(s,x.id,old.id,'宿怨'));
  const accept=!trust||rng(s)<.55;
  if(accept){both(s,p.id,old.id,16);tag(s,p.id,old.id,'长辈故交');p.money+=24}
  event(s,[p.id,old.id],old.name+'听说'+p.name+'已能独当一面，送来一笔小生意。'+(accept?(trust?'两家的旧怨不必传给下一辈。':'旧日的交情又续上了。'):'旧账还未算清，这回只收了名帖。'),'承业',p.tradeCause);
 }
}
function retire(s,p,adults){
 p.retired=true;p.rank='歇业';p.goal='找个愿意接手的人';p.worry='怕没人愿意接下旧物';
 p.trouble='';p.problem=null;
 const children=p.children.map(i=>s.people[i]).filter(c=>c.alive&&age(s,c)>=18);
 const child=children.find(c=>c.job===p.job||c.interest===p.job);
 const pupil=adults.find(q=>has(s,p.id,q.id,'徒弟')||has(s,p.id,q.id,'出师弟子'));
 const who=child||pupil||adults.find(q=>q!==p&&q.job===p.job&&age(s,q)<56)||pick(s,children);
 const heirloom=pick(s,['一本记满人名的旧账册','一枚用了半辈子的木印','一匣手写的行规','一封写给后来人的长信']);
 const note=p.goalsMet?p.ambition:jobs[p.job]?.[2]||p.ambition;
 const why=children.length&&!child?'孩子另有打算，便不强求。':'';
 p.will={to:who?.id??null,heirloom,note};
 p.will.no=event(s,[p.id,...(who?[who.id]:[])],p.name+'慢慢歇了手里的活。'+why+(who?'把'+heirloom+'交给'+who.name+'。':'把'+heirloom+'封进木箱里。')+'余下一个愿望：“'+note+'。”','遗愿',p.tradeCause);
 if(who){
  const yes=who.job===p.job||rng(s)<.53;
  if(yes){
   who.skill=Math.min(100,who.skill+12);who.inherited=p.id;tag(s,who.id,p.id,'传业人');
   event(s,[who.id,p.id],who.name+'翻开'+p.name+'的旧册，把老客的名帖一张张抄下来，试着接手旧生意。','承业',p.will.no);
  }
 }
}
function death(s,p){
 p.alive=false;p.died=s.day;p.place='故园';p.awayUntil=0;
 const ids=[p.id],r=s.people[p.spouse??p.partner];
 let text=p.name+'于'+age(s,p)+'岁辞世。';
 if(r?.alive){
  if(p.spouse!=null){tag(s,r.id,p.id,'故侣');r.widowed=true}
  r.spouse=r.partner=null;r.alone=s.day;r.promise=r.strain=0;ids.push(r.id);
  text+=r.name+'把旧信收进了床头的木匣。';
 }
 p.spouse=p.partner=null;
 const heirs=p.children.filter(i=>s.people[i].alive&&i!==0);
 const friend=s.people[p.will?.to];
 if(!heirs.length&&friend?.alive&&friend.id)heirs.push(friend.id);
 if(!heirs.length&&r?.alive&&r.id)heirs.push(r.id);
 if(heirs.length&&p.money){
  const gift=Math.floor(p.money/heirs.length),left=p.money%heirs.length;
  heirs.forEach((i,j)=>s.people[i].money+=gift+(j===0?left:0));ids.push(...heirs);
  text+='留下'+p.money+'文，分给了'+heirs.map(i=>s.people[i].name).join('、')+'。';p.money=0;
 }
 if(!heirs.length&&p.money){text+='积蓄捐给坊学，添作孩子的纸墨钱。';p.money=0}
 const no=event(s,ids,text,'离世',p.will?.no);
 const next=friend?.alive?friend:s.people[heirs[0]];
 if(next&&p.will)(next.bequests??=[]).push({from:p.id,cause:no,next:s.day+64+int(s,360),note:p.will.note});
}
function legacy(s,p){
 const b=p.bequests[0];if(!b||b.next>s.day||p.awayUntil>s.day||age(s,p)<18)return;
 p.bequests.shift();
 const ancestor=s.people[b.from];
 const yes=p.money>=80&&(p.inherited===b.from||rng(s)<.62);
 let line;
 if(yes){p.money-=80;line='拿出八十文，将“'+b.note+'”这件事办完。'}
 else line='没有勉强自己走同一条路。旧物送到坊学，让想学这门手艺的人取用。';
 event(s,[p.id],p.name+'重读故人'+ancestor.name+'的遗愿。'+line,yes?'还愿':'遗赠',b.cause,true,{legacyFrom:b.from});
}
function tick(s){
 upgrade(s);++s.day;s.actions={};
 const adults=[];
 for(const p of s.people){
  if(!p.alive)continue;
  if(p.due!=null&&p.due<=s.day)due(s,p);
  if(!p.id||p.id===4){if(s.inn)p.home=p.place=s.inn;if(!p.id){p.wealth=familyWealth(s.money);continue}}
  const years=age(s,p);
  if(s.day>=p.end&&p.due==null){death(s,p);continue}
  if(years<18){
   if((s.day-p.born)%YEAR===0||s.day>=p.childNext)childhood(s,p);
   continue;
  }
  if(p.job==='学童'||p.job==='幼儿')adulthood(s,p);
  if(s.day%MONTH===0)p.wealth=familyWealth(p.money);
  adults.push(p);
 }
 for(const p of adults){
  if(p.bequests?.length)legacy(s,p);
  if(!p.retired&&p.awayUntil<=s.day&&(age(s,p)>=63+p.temper||p.end-s.day<YEAR))retire(s,p,adults);
  if(p.next<=s.day)livelihood(s,p,adults);
 }
 runPacts(s);
 for(const p of adults)if(p.bond<=s.day)social(s,p,adults);
 if(s.day%MONTH===0&&adults.length<22){
  const p=newPerson(s,pick(s,['女','男']),19+int(s,13),pick(s,careers.slice(5)),pick(s,surnames));
  event(s,[p.id],p.job+p.name+'随商队进城，在'+p.home+'安顿下来。听说是为了'+p.goal+'。','行旅');
 }
 return s;
}

w.Life={variants,pact,create,tick,rng,rel,log,act,reason,eligible,kin,status,age,upgrade,labels,boost,tag,help,reveal};
})(window);
