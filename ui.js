'use strict';
(()=>{
const $=s=>document.querySelector(s), root=$('#root'), layer=$('#layer'), L=Life,G=Game;
let s, view='home',filter='全城',feed='全部',slot=1,slots=[],draft,setup=false,stack=[],noticeHandle,turn=false,peopleQuery='',batch=36;
let m={},large=true,locks=new Set(),historyFaces=[]; // ephemeral UI state
const esc=t=>String(t??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const n=id=>esc(s.people[id]?.name||'无名客'), age=p=>L.age(s,p),value=v=>(v>0?'+':'')+v;
const icons={
 home:'M2 10 Q7 9 12 3Q17 9 22 10M3 10H21M6 11V21H18V11M4 21H20M10 21v-7h4v7M12 2V5',
 rooms:'M4 21V4h16v17M2 21h20M12 5v16M7 8h2v4H7zM15 8h2v4h-2ZM9 16v.3M15 16v.3',
 people:'M15 20c0-4-2-6-6-6s-6 2-6 6M13 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0m3-3a3 3 0 0 1 0 6m2 3q4 1 4 6',
 news:'M4 5h16v12H9l-5 4V5Zm4 4h8m-8 4h5',
 books:'M5 3h14v18l-4-2-3 2-3-2-4 2V3Zm3 5h8m-8 4h8m-8 4h4',
 menu:'M4 6h16M4 12h16M4 18h16',
 star:'M12 3l3 6 6 1-4.5 4.5 1 6L12 18l-5.5 2.5 1-6L3 10l6-1Z',
 fast:'M4 5v14l9-7zM13 5v14l9-7Z',more:'M9 5l7 7-7 7',back:'M15 5l-7 7 7 7',close:'M6 6l12 12M18 6L6 18',
 coin:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9h6v6H9z',flower:'M12 9C4 1 2 13 9 12 1 20 13 22 12 15 20 23 22 11 15 12 23 4 11 2 12 9Z',
 dice:'M3 7Q3 4 6 4H18Q21 4 21 7V18Q21 21 18 21H6Q3 21 3 18ZM7 8v1m5 3v1m5 3v1',
 help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9a3 3 0 0 1 6 0c0 2-3 2-3 5M12 17v.1'
};
const icon=(key,size=20)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[key]+'"/></svg>';
const b=(key,txt,cl='',disabled=false,title='')=>'<button class="'+cl+'" data-go="'+key+'"'+(disabled?' disabled':'')+(title?' aria-label="'+esc(title)+'"':'')+'>'+txt+'</button>';
const link=(key,txt)=>b(key,txt,'txt');
const action=(key,txt,hint='',cl='fill',disabled=false)=>b(key,'<strong>'+txt+'</strong>'+(hint?'<span>'+hint+'</span>':icon('more',16)),'action '+cl,disabled);
const head=(h,r='')=>'<div class="row"><h2>'+h+'</h2>'+r+'</div>';
const para=t=>'<p class="dim">'+t+'</p>';
const paper=t=>'<section class="paper">'+t+'</section>';
const numline=(l,r)=>'<div class="row ledger"><span>'+l+'</span><b>'+r+'</b></div>';
const label=(x,c='')=>'<em class="tag '+c+'">'+x+'</em>';
const genes={face:'脸型',skin:'肤色',eye:'眼型',iris:'瞳色',brow:'眉形',nose:'鼻型',lip:'唇形',hair:'发式',fringe:'额发',hairColor:'发色',orn:'发饰',robe:'衣式',cloth:'衣色'};
const gKeys=Object.keys(genes),groups=[gKeys.slice(0,4),gKeys.slice(4,7),gKeys.slice(7,11),gKeys.slice(11)];
// A single queue serves the gallery, family sheet and editor. Paint the visible
// portraits first so large family trees don't hold up the next touch.
const picCache=new Map(),waiting=new Map();
let scheduled=false,artState=0;
const cacheURL=(key,u)=>{
 if(picCache.size>=96){let k=picCache.keys().next().value;URL.revokeObjectURL(picCache.get(k));picCache.delete(k)}
 picCache.set(key,u);
};
function scheduleArt(){
 if(scheduled||!artState||!waiting.size)return;
 scheduled=true;
 requestAnimationFrame(()=>{
  scheduled=false;
  const since=performance.now(),ims=[...document.querySelectorAll('img[data-ink]')];
  const pending=new Set(ims.map(x=>x.dataset.ink));
  for(const k of waiting.keys())if(!pending.has(k))waiting.delete(k);
  if(!ims.length)return;
  const vh=innerHeight;
  const list=ims.sort((a,b)=>{let rank=el=>{let y=el.getBoundingClientRect().top;return(el.closest('.sheet')?-vh:0)+Math.max(0,y,-y-100)};return rank(a)-rank(b)});
  for(const img of list){
    const key=img.dataset.ink,task=waiting.get(key);
    if(!task)continue;
    let [p,years]=task,url;
    try{url=artState===1&&InkPortrait.render(p,years)}catch{}
    if(!url)url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(Portrait(p,years));
    if(url.startsWith('data:image/jpeg;base64,')){
      const jpg=atob(url.slice(23)),bytes=new Uint8Array(jpg.length);
      for(let j=0;j<jpg.length;j++)bytes[j]=jpg.charCodeAt(j);
      url=URL.createObjectURL(new Blob([bytes],{type:'image/jpeg'}))
    }
    cacheURL(key,url);waiting.delete(key);
    for(const item of ims)if(item.dataset.ink===key){item.src=url;item.removeAttribute('data-ink')}
    if(performance.now()-since>10)break;
  }
  scheduleArt()
 });
}
function portrait(p,years,w=52,cl=''){
 const ageKey=years<4?1:years<13?7:years<18?15:years<44?24:years<56?44:years<70?60:71;
 const key=[p.sex==='男'?'m':'f',ageKey,...gKeys.map(k=>p.genes[k])].join('-');
 const src=picCache.get(key);
 if(!src){waiting.set(key,[{sex:p.sex,genes:{...p.genes}},years]);scheduleArt()}
 const attr=src?'src="'+src+'"':'data-ink="'+key+'"';
 return '<img alt="" width="'+w+'" height="'+w+'" class="face '+cl+'" '+attr+'>';
}
const face=(id,w,cl)=>portrait(s.people[id],age(s.people[id]),w,cl);
const pname=i=>b('p:'+i,n(i),'who');
const mentions=(t,ids)=>{let txt=esc(t);const list=[...new Set(ids||[])].filter(i=>s.people[i]).sort((a,c)=>n(c).length-n(a).length);
 if(!list.length)return txt;
 const names=new Map(list.map(i=>[n(i),i]));
 return txt.replace(new RegExp([...names.keys()].map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g'),m=>pname(names.get(m)))};
function toast(msg,ms=2500){clearTimeout(noticeHandle);$('#toast').textContent=msg;$('#toast').classList.add('shown');noticeHandle=setTimeout(()=>$('#toast').classList.remove('shown'),ms)}
const shades={
 skin:['ffd8b7','ffe0cd','f7c5a4','f0bb8f','ffd2bc','e9ad86'],
 hairColor:['744c3c','38384e','a95d3b','884149','6b475c','536569'],
 iris:['b5783f','686f99','d26b40','63422b','538470','a36783'],
 cloth:['7b906a','a44037','628993','49506b','d89641','957191']
};
const namesFor=(k,sex)=>({
 face:'鹅蛋 长卵 圆润 瓜子 方颐 秀长',skin:'杏仁 冷瓷 柔杏 麦芽 桃花 蜜糖',eye:'杏眼 凤眼 柳叶 猫眼 眯月 秋水',iris:'琥珀 雾蓝 赭石 茶褐 碧玉 紫棠',
 brow:'弯月 远山 柳叶 剑眉 平眉 流星',nose:'清秀 小巧 直挺 玲珑 高鼻 温润',lip:'浅笑 静默 樱唇 明笑 含笑 微启',
 hair:sex==='男'?'木簪 高髻 长尾 冠帽 半束 束带':'云髻 马尾 垂发 双鬟 高髻 侧绾',
 fringe:'清额 左拂 右拂 轻绾 左分 右分',hairColor:'乌棕 墨黑 栗色 玫棕 乌紫 青丝',orn:'素妆 花钿 垂珠 碧簪 簪花 流苏',
 robe:sex==='男'?'儒衫 披巾 护肩 官袍 绣领 短褂':'交领 斗篷 花衫 锦衣 团花 宫装',cloth:'竹青 丹砂 湖蓝 靛青 金桂 丁香'
})[k].split(' ');
function swatch(k,i){return shades[k]?'<i class="color" style="background:#'+shades[k][i]+'"></i>':namesFor(k,draft.sex)[i]}
async function save(){
 s.stamp=Date.now();const k=slot;slots[k]=s;
 try{if(!await Store.access(k,s))throw Error()}catch{toast('未能写入本机存档，请先在掌柜菜单导出备份。',4500)}
}
function close(){clearTimeout(noticeHandle);$('#toast').classList.remove('shown');stack=[];layer.innerHTML='';root.inert=false}
function pop(fn,replace=false){
 $('#toast').classList.remove('shown');if(!stack.length)root.inert=true;
 const curr=$('.inside');
 if(curr&&stack.length)stack[stack.length-1].scroll=curr.scrollTop;
 if(replace)stack.pop();
 stack.push({fn,scroll:0});showLayer()
}
function showLayer(){
 if(!stack.length)return close();
 const it=stack.at(-1),[title,html]=it.fn();
 layer.innerHTML='<div class="veil" data-go="dismiss"></div><div class="sheet" role="dialog" aria-label="'+title+'" aria-modal="true"><div class="row sheethead">'+(stack.length>1?b('back',icon('back'),'square',false,'返回'):icon('flower',23))+'<h2>'+title+'</h2>'+b('dismiss',icon('close'),'square',false,'关闭')+'</div><div class="inside">'+html+'</div></div>';
 $('.inside').scrollTop=it.scroll;
}
function refresh(){let y=$('.inside')?.scrollTop||0;render(true);if(stack.length){stack.at(-1).scroll=y;showLayer()}}
function confirmBox(t,p,ok,cl='fill'){m.confirm=ok;pop(()=>[t,para(p)+action('yes','确定','',cl)+action('back','先不改','','ghost')])}
const rand=()=>crypto.getRandomValues(new Uint32Array(1))[0]||1;
function title(){
 close();setup=false;view='title';s=null;
 const slotsOrder=slots.map((ss,k)=>ss&&[k,ss.stamp||0]).filter(Boolean).sort((a,b)=>b[1]-a[1]);
 const k=slotsOrder[0]?.[0],pr=k&&slots[k];
 root.innerHTML='<div class="cover"><div class="art"></div><div class="rain"></div><div class="frameline"></div><div class="mast"><div class="rule">一 间 客 栈　·　满 城 人 生</div><h1>长安客栈记<span>归<br>燕</span></h1></div><div class="front">'+
 (pr?'<div class="saved">'+esc(pr.people[0].name)+' · '+G.date(pr.day,true)+'</div>'+b('load:'+k,'继续掌柜人生','big gold')+b('new','新开一局','big glass'):b('new','开门迎客','big gold'))+
 '<div class="row frontlinks">'+b('saves','存档簿')+'<i></i>'+b('help','怎么玩')+'</div></div></div>';
}
function chooseSlot(){
 const id=[1,2,3].find(x=>!slots[x]);
 if(id)edit(id);else pop(()=>['选择新局位置',para('三册都已有故事。选一册开始捏脸，确认开店时才会换掉原存档。')+[1,2,3].map(x=>slotButton(x,'edit')).join('')])
}
function edit(id){
 close();setup=true;view='setup';slot=id;
 locks.clear();historyFaces=[];draft={name:'沈小满',inn:'归燕客栈',sex:'女',genes:Object.fromEntries(gKeys.map(k=>[k,0])),seed:rand(),tab:0};
 creator()
}
function creator(){
 let d=draft;
 root.innerHTML='<div class="setup"><div class="row top">'+b('title',icon('back'),'square',false,'回封面')+'<h2>初到长安</h2>'+b('help',icon('help'),'square',false,'怎么玩')+'</div><div class="createScroll"><div class="mirror"><div class="seal">掌<br>柜</div>'+b('tryOn',portrait(d,24,219,'mirrorface'),'look',false,'放大掌柜小像')+b('undo','↶ 上一张','shuffle undo',!historyFaces.length)+b('dice',icon('dice',18)+' 换相貌','shuffle')+'</div>'+
 '<div class="form"><div class="row entry"><input id="name" aria-label="掌柜姓名" maxlength="5" value="'+esc(d.name)+'" placeholder="掌柜姓名"><span class="segments">'+['女','男'].map(v=>b('sex:'+v,v,v===d.sex?'on':'')).join('')+'</span></div>'+
 '<label class="entry row">店名<input id="inn" aria-label="店名" maxlength="8" value="'+esc(d.inn)+'"></label>'+
 '<div class="pills">'+['眉目','五官','发式','衣裳'].map((v,i)=>b('gt:'+i,v,d.tab===i?'picked':'')).join('')+'</div>'+
 groups[d.tab].map(k=>'<div class="gene">'+b('lock:'+k,genes[k]+'<i>'+(locks.has(k)?'◆':'◇')+'</i>',locks.has(k)?'locked':'',false,(locks.has(k)?'解锁':'锁定')+genes[k])+'<div>'+[0,1,2,3,4,5].map(i=>b('gene:'+k+':'+i,swatch(k,i),d.genes[k]===i?'picked':'',false,genes[k]+namesFor(k,d.sex)[i])).join('')+'</div></div>').join('')+
 '<div class="lockhint">轻点 ◇ 锁住喜欢的部分，再换相貌</div><label class="row seed">世界编号 · 可重游<input id="seed" type="text" inputmode="numeric" aria-label="世界编号" maxlength="10" value="'+d.seed+'"></label></div></div><div class="footcreate">'+b('begin','挂起招牌，今日开张','big fill')+'</div></div>';
}
function start(){
 let d=draft;slot=Number(slot);if(!d.name.trim()||!d.inn.trim())return toast('给掌柜和客栈取个名字吧');
 if(!/^[\u3400-\u9fffA-Za-z0-9·]{1,5}$/.test(d.name.trim())||!/^[\u3400-\u9fffA-Za-z0-9·]{1,8}$/.test(d.inn.trim()))return toast('名字可用汉字、字母、数字或间隔号');
 if(!/^\d{1,10}$/.test(d.seed)||+d.seed>4294967295)return toast('世界编号请填 0 至 4294967295');
 const init=()=>{s=G.start(+d.seed,d.name.trim(),d.sex,d.genes,d.inn.trim());save();openGame()};
 if(slots[slot])return confirmBox('将替换第 '+slot+' 册','这会覆盖「'+esc(slots[slot].inn)+'」的本机进度。保留旧故事请先导出存档。',init,'rust');
 init()
}
function openGame(){close();setup=false;view='home';filter='全城';feed='全部';batch=36;peopleQuery='';render()}
const tabNames={home:'大堂',rooms:'客房',people:'人情',news:'街谈',books:'账房'};
function render(keep=false){
 if(!s)return;let y=keep?$('.content')?.scrollTop:0;
 root.innerHTML='<div class="game"><header>'+b('p:0',face(0,43)+'<div class="headtext"><b>'+esc(s.inn)+'</b><small>'+G.date(s.day)+' · '+G.weather(s)+'</small></div>','idcard')+
 '<div class="right">'+b('tab:books','<span>'+icon('coin',15)+s.money+' 文</span><small>声望 '+s.rep+'</small>','purse')+b('saves',icon('menu',22),'square',false,'掌柜菜单')+'</div></header><div class="content" id="'+view+'">'+({home,people,rooms,news,books}[view])()+'</div><nav>'+
 Object.entries(tabNames).map(([k,v])=>b('tab:'+k,icon(k,22)+v+(k==='news'&&s.day>(s.seenDay??0)?'<i></i>':''),view===k?'active':'')).join('')+'</nav></div>';
 $('.content').scrollTop=y||0;
}
function home(){
 const e=s.event,individuals=e.ids.filter(i=>i>0&&s.people[i]).slice(0,2);
 const row=individuals.map(i=>b('p:'+i,face(i,109)+
 '<div><b>'+n(i)+'</b><small>'+esc(s.people[i].job)+'</small></div>','castrow')).join('');
 const living=G.awake(s);
 return '<div class="lane"><div class="laneInfo">'+label('第 '+(s.day+1)+' 日　·　掌灯')+b('tab:rooms',living.length+' 间在住 '+icon('more',14))+'</div>'+(row?'<div class="actors">'+row+'</div>':'')+'</div><div class="lobby">'+
 '<div class="row eventtitle"><h2>'+esc(e.title)+'</h2>'+label(esc(e.tag),'red')+'</div>'+
 (e.from?'<div class="cause">续 · '+esc(e.from)+'　'+(s.day-e.since)+' 日前的事</div>':'')+
 '<p class="tale">'+mentions(e.text,e.ids)+'</p>'+
 '<div class="choices">'+e.choices.map((c,i)=>action('choice:'+i,esc(c.label),c.cost>s.money?'钱不够 · '+c.cost+' 文':esc(c.hint),i?'pale':'fill',c.cost>s.money)).join('')+'</div>'+
 '<div class="row util">'+b('goals','开店小愿　'+G.goals(s).filter(x=>x[1]).length+'/6')+b('skip',icon('fast',16)+' 托管快进')+'</div>'+
 (s.day===0?'<div class="tip">点头像读生平，选一次便过一夜。攒够 300 文可修西厢。</div>':(s.last?b('last','昨夜 · '+esc(s.last.title)+'　'+value(s.last.delta)+' 文　›','tip'):''))
 +'</div>';
}
function result(last){
 let people=last.ids.filter(i=>i>0);
 return ['打烊 · '+G.date(last.day),'<div class="center"><div class="duo">'+people.map(id=>b('p:'+id,face(id,74),'',false,n(id))).join('')+'</div><h2>'+esc(last.title)+'</h2></div><p class="tale">'+mentions(last.text,last.ids)+'</p>'+
 paper(numline('房钱与饭食','+'+(last.rent+last.food)+' 文')+numline('灯炭与工钱','−'+last.expense+' 文')+numline('今晚的决定',value(last.stories)+' 文')+(last.delta!==last.net+last.stories?numline('其他进出',value(last.delta-last.net-last.stories)+' 文'):'')+numline('打烊余钱',last.balance+' 文 · 声望 '+value(last.rep)))+
 (last.day===0?para(last.balance>=300?'修西厢的 300 文凑齐了，到「客房」找瓦匠吧。':'修西厢还差 '+(300-last.balance)+' 文，先留两间房照常接客。'):'')+
 (s.logs.some(x=>x.day===s.day&&x.type==='添丁')?action('babies','城里添了新生儿','去看像谁','rust'):'')+
 action('dismiss','迎接新一天',G.date(s.day))];
}
function rooms(){
 const list=s.rooms.map((r,i)=>{
  const id=r.guest,c=G.cost(r);
  return paper(head(esc(r.name),link('record:'+i,'住簿 ›'))+
   (r.level?'<div class="row room">'+(id!=null?b('p:'+id,face(id,60)+'<div><b>'+n(id)+' ›</b><small>'+esc(s.people[id].job)+' · 还住 '+(r.until-s.day)+' 晚</small></div>','castrow'):b('invite','空房　邀人小住 ›','txt'))+label(G.rate(r)+' 文 / 晚')+'</div>':para('连夜春雨，瓦漏了几处。修好后每晚可多收 40 文。'))+
    (r.level<3?action('room:'+i,r.level?'添置家具 · 房钱＋9':'修好西厢',c+' 文',!r.level?'fill':'pale',s.money<c):label('陈设齐备 · 三级')));
 }).join('');
 const items=s.story.items.map(v=>paper(head(esc(v.name),pname(v.owner))+'<small>'+G.date(v.day,true)+' 寄存</small>'+para(esc(v.desc)))).join('');
 return '<div class="page">'+head('客房',label(G.awake(s).length+' / '+s.rooms.filter(r=>r.level).length+' 间入住'))+list+head('寄存旧物',label(s.story.items.length+' 件'))+(items||para('客人托付的信和旧物会收在这里，等候失主或收信人。'))+'</div>';
}
function books(){
 let q=G.quote(s);
 return '<div class="page">'+head('今日预账',link('goals','开店小愿 ›'))+paper(numline(s.day===0?'房钱与开张礼 6 文':'房钱',q.rent+' 文')+numline(G.menus[s.menu][0],q.food+' 文')+numline('灯炭与工钱','−'+q.expense+' 文')+numline('预计净收 · 未计故事',value(q.net)+' 文'))+
 head('后厨招牌',label('每晚每客一份'))+paper(G.menus.map(([name,desc,cost,add,rep],i)=>{
 const known=s.food.includes(i),sel=s.menu===i;
 return '<div class="dish">'+head(name,sel?label('今夜上桌','red'):b('cook:'+i,known?'换这道':cost+' 文学做','mini',!known&&(s.money<cost||s.rep<rep)))+para(desc)+'<small>每客 ＋'+add+' 文'+(!known?'　需声望 '+rep:'')+'</small></div>'}).join(''))+
 head('收支簿',label('近三十一日'))+paper(s.daily.length?s.daily.map(item=>numline(G.date(item.day)+'　余 '+item.balance+' 文',value(item.delta)+' 文')).join(''):para('打烊后在此查看每日进出。'))+'</div>';
}
function goals(){return ['开店小愿',para('在长安的第 '+(s.day+1)+' 天。小愿达成后，可以继续照看城里人的一生。')+paper(G.goals(s).map(([v,yes])=>numline(v,yes?label('已如愿','red'):'待办')).join(''))+action('tab:books','去账房','看收支','pale')]}
const pills=(list,cur,cmd)=>'<div class="pills">'+list.map(x=>b(cmd+':'+x,x,cur===x?'picked':'')).join('')+'</div>';
function people(){
 const all=s.people.filter(p=>{
  const i=p.id;
  return (filter==='关注'?s.stars.includes(i):filter==='故人'?!p.alive:p.alive&&(filter==='孩童'?age(p)<18:filter==='亲友'?!i||L.kin(s,0,i)||p.spouse===0||L.rel(s,i,0).trust>=30:filter==='未婚'?i&&age(p)>=18&&p.partner==null&&p.spouse==null&&!L.kin(s,0,i):true))&&(!peopleQuery||(p.name+p.job+p.trait).includes(peopleQuery));
 });
 if(filter==='孩童')all.sort((a,b)=>b.born-a.born);
 return '<div class="page">'+head('长安人物','<div class="right">'+b('grid',large?'三列':'大图','txt switcher')+b('search',peopleQuery?'清除「'+esc(peopleQuery)+'」':'寻人 · '+all.length+' 位','txt')+'</div>')+
 pills(['全城','关注','亲友','未婚','孩童','故人'],filter,'filter')+
 (all.length?'<div class="cards '+(large?'large':'compact')+'">'+all.slice(0,batch).map(p=>b('p:'+p.id,
 face(p.id,100)+(s.stars.includes(p.id)?'<i>'+icon('star',17)+'</i>':'')+'<b>'+n(p.id)+'</b><small>'+esc(p.job)+' · '+age(p)+'岁</small><small class="golden">'+L.status(s,p.id)+'</small>','person')).join('')+'</div>':
 paper(para(filter==='孩童'?'还没有小孩子。去大堂过些日子，再回来瞧瞧。':filter==='关注'?'点人物小传右上角的星，就可以在这里找到他们。':'这一页还没有人。')))+
 (all.length>batch?action('more','再翻一页','','pale'):'')+'</div>'
}
function journal(arr){
 return arr.length?'<div class="timeline">'+arr.map(x=>'<article><div class="when">'+label(esc(x.type),['添丁','成亲','长成'].includes(x.type)?'red':'')+'<small>'+G.date(x.day,true)+'</small></div><p>'+mentions(x.text,x.ids)+'</p>'+
 (x.type==='添丁'&&x.ids.some(i=>s.people[i].born===x.day)?link('genes:'+x.ids.find(i=>s.people[i].born===x.day),'看看像谁 ›'):'')+'</article>').join('')+'</div>':para('暂时没有新消息。');
}
function news(){
 const logs=s.logs.filter(x=>feed==='全部'||(feed==='关注'?x.ids.some(i=>s.stars.includes(i)):feed==='家事'?['添丁','成亲','离世','长成','承业','家事','姻缘'].includes(x.type):feed==='客栈'?['客房','经营','客栈'].includes(x.type):x.ids.includes(0)));
 return '<div class="page">'+head('长安街谈',label('近 '+s.logs.length+' 事'))+pills(['全部','关注','家事','客栈','与我'],feed,'feed')+journal(logs.slice(0,batch))+(logs.length>batch?action('more','往前翻翻','','pale'):'')+'</div>'
}
function family(id){
 const p=s.people[id];
 let kin=[],friends=[];
 for(let q of s.people){
  let j=q.id;if(j===id)continue;
  let k=p.spouse===j?'伴侣':p.partner===j?'婚约':L.kin(s,id,j);
  if(k){kin.push([j,k]);continue}
  const r=s.links[id+':'+j],other=s.links[j+':'+id];
  let t=r?.debt?'欠 '+r.debt+' 文':other?.debt?'借出 '+other.debt+' 文':r?.love>=15?'心悦':r?.trust<0?'嫌隙':r?.trust>=30?'好友':r?.trust>0?'有交情':'';
  if(t)friends.push([j,t,r?.trust||0])
 }
 const line=([i,k])=>b('p:'+i,face(i,36)+'<div><b>'+n(i)+'</b><small>'+k+(s.people[i].alive?'':' · 故')+'</small></div>','castrow');
 const list=kin.concat(friends.sort((a,b)=>b[2]-a[2]).slice(0,10));
 return list.length?head('亲眷与往来')+'<div class="relations">'+list.map(line).join('')+'</div>':''
}
function adoption(id){
 const a=s.people[0],p=s.people[id];
 return a.sex===p.sex||age(a.sex==='女'?a:p)>45||Math.max(age(a),age(p))>62
}
function detail(id){
 const p=s.people[id],hero=s.people[0],status=L.status(s,id),star=s.stars.includes(id),r=id?L.rel(s,id,0):{},sp=s.people[p.spouse],due=p.due??sp?.due;
 let text='<div class="identity">'+b('closeup:'+id,face(id,146)+'<span>细看 ＋</span>','enlarge',false,'放大小像')+'<div><div class="row"><h2>'+n(id)+'</h2>'+b('star:'+id,icon('star',21),star?'star yes':'star',false,star?'取消关注':'关注')+'</div><div>'+label(status,'red')+' '+label(esc(p.trait))+'</div><p>'+p.sex+' · '+age(p)+' 岁 · '+esc(p.job)+'</p><small>'+esc(p.alive?(id===0||id===4?s.inn:p.place):'已故')+'　'+(id?p.money:s.money)+' 文</small></div></div>'+
 (p.alive?'<div class="cause">心愿 · '+esc(p.goal)+'</div>':'')+
 (due!=null?para('家里再过 '+(due-s.day)+' 日就要添人了。'):'')+
 (p.parents.length?action('genes:'+id,p.adopted?'一家人合影':'看看像谁',p.adopted?'收养':'双亲与遗传','pale'):link('genes:'+id,'细看相貌与衣饰 ›'));
 if(id&&p.alive){
   const love=L.eligible(s,0,id),debt=L.rel(s,0,id).debt;
   text+='<div class="row favor"><b>对你的信任 '+r.trust+'</b>'+(love?'<b>倾慕 '+r.love+'</b>':'')+'<small>来店 '+(s.visitors[id]||0)+' 回</small></div>';
   const acts=[['chat','闲谈'],['gift','送礼 · 16 文']];
   if(love&&(!sp||!sp.id)&&p.partner==null&&(hero.spouse==null||hero.spouse===id)){
    acts.push(['date','邀游 · 12 文']);
    acts.push(p.spouse===0?['child',adoption(id)?'商量收养':'商量添丁']:['marry','成亲 · 80 文']);
   }
   if(debt)acts.push(['settle','还 '+debt+' 文']);
   text+='<div class="actions">'+acts.map(([k,t])=>b('act:'+id+':'+k,t,L.reason(s,id,k)?'weak':'pale')).join('')+'</div>';
   if(acts.some(x=>x[0]==='marry'))text+=para('信任 15 可邀游，信任 40 且倾慕 35 可成亲。');
   if(age(p)>=18&&p.spouse==null&&p.partner==null)text+=action('meet:'+id,'邀人拼桌','牵线 · 茶钱 8 文','pale');
   if(G.legal(s,p)&&s.rooms.some(x=>x.level&&x.guest==null)&&!s.rooms.some(x=>x.guest===id))text+=action('invite:'+id,'邀住两晚','需信任 5','pale');
 }
 text+=family(id)+head('生平纪事')+journal(p.history);
 return ['人物小传',text]
}
function likeness(id){
 const p=s.people[id],parents=p.parents,all=parents.length?[parents[0],id,parents[1]]:[id];
 const line=all.map(i=>b('closeup:'+i,face(i,parents.length?105:262)+'<b>'+n(i)+'</b><small>'+(i===id?age(p)+' 岁':L.kin(s,id,i))+'</small>','kin')).join('');
 let text='<div class="duo family">'+line+'</div>';
 if(age(p)<18)text+=action('grow:'+id,'长大后会是什么模样','预览小像','pale');
 if(p.adopted)return ['一家人',text+para('这孩子由双亲收养，相貌独立生成。')];
 if(parents.length)text+=para('眼鼻眉唇等分别随双亲一方。发式、衣饰沿用家中搭配，幼时会换成适龄装束。');
 const table=gKeys.map(k=>{
   const v=p.genes[k],match=parents.filter(i=>s.people[i].genes[k]===v);
   const side=match.length===2?'双亲都有':match.length?n(match[0]):'';
   return '<div class="geneLine"><span>'+genes[k]+'</span><em>'+namesFor(k,p.sex)[v]+'</em><div>'+[0,1,2,3,4,5].map(i=>'<i class="'+(i===v?'chosen':'')+'"></i>').join('')+'</div><b>'+side+(side?'':'第 '+(v+1)+' 式')+'</b></div>'
 }).join('');
 return [parents.length?'看看像谁':'相貌与衣饰',text+paper(table)]
}
function slotButton(i,cmd){
 const a=slots[i];
 return a?b(cmd+':'+i,portrait(a.people[0],L.age(a,a.people[0]),46)+'<div><b>第 '+i+' 册　'+esc(a.inn)+'</b><small>'+esc(a.people[0].name)+' · '+G.date(a.day,true)+'</small></div>'+label(s&&slot===i?'当前':cmd==='load'?'读档':'选取'),'slot'):action('edit:'+i,'第 '+i+' 册 · 空白','开新局','pale')
}
function saves(){
 return ['掌柜菜单 · 绘卷版',(s?'<div class="row">'+label('世界编号 '+s.origin)+label('第 '+(s.day+1)+' 日','red')+'</div>':'')+
 para('每次行动自动保存到当前浏览器。清除网站数据可能丢失进度，请定期导出。')+
 [1,2,3].map(i=>slotButton(i,'load')).join('')+
 (s?action('export','导出本册存档','保存文件','pale'):'')+action('import','从文件恢复存档','需空白册','pale')+
 action('help','玩法小笺','','pale')+(s?action('new','新开一局','重游长安')+action('title','回到封面','','ghost'):'')];
}
function help(){
 return ['玩法小笺',head('梳妆与画像')+para('捏脸时点◇可以锁住一项，换相貌时保留它。上一张可以撤回。人情册可切换大图或三列，点进小传后再点画像即可放大。')+head('点一次，过一夜')+para('进大堂，读今晚的事，选一种做法就会打烊。点人名可以翻小传，再关掉小传继续选。退出游戏时，时间会停下。')+
 head('城里人也有自己的打算')+para('在「人情」点星关注，去「街谈」看近况。信任 15 可邀游，信任 40、倾慕 35 后，双方若都单身且没有婚约，就能成亲。成亲后在伴侣小传里商量添丁。')+
 head('去看看谁家的孩子')+para('大堂底部可托管 15 日。再到「人情 → 孩童」点进小传，看看孩子哪处像谁。孩子会长大，成年后也有自己的生活。')+
 head('让客栈热闹起来')+para('攒够 300 文可以修西厢。客房有空位时，可邀信任达到 5 的熟人小住。账房能学新菜，客房能翻旧住簿。')+
 head('重逢要靠缘分')+para('每次新开局会抽取新的世界编号。想换种选法就用原编号再开一册。试试编号 3 和 24 的第一晚，同一张桌，藏着不同的旧事。')+
 action('back','记下了')];
}
const skipMenu=()=>['托管快进',para('交给伙计接待，他会从不花钱的选项里挑一个。选择会留下后果，街坊也照常过日子。')+[1,7,15,30,90,270,360].map((x,i)=>action('pass:'+x,['一晚','七日','半个月','一个月','一季','九个月','一年'][i],x+' 日',x===15?'fill':'pale')).join('')];
function pass(days){
 if(turn)return;
 turn=true;
 try{
 let ans=G.skip(s,days);
 save(); close();view='home';render();
 const kids=s.people.filter(p=>p.born>s.day-days&&p.born<=s.day).reverse();
 pop(()=>['一转眼，过了 '+days+' 日',paper(numline('留宿人次 · 按晚计',ans.vis)+numline('钱匣进出',value(ans.delta)+' 文')+numline('客栈声望',value(ans.rep)))+
 (kids.length?head('城里添丁')+kids.slice(0,6).map(p=>action('genes:'+p.id,n(p.id)+(p.parents.includes(0)?' · 自家孩子':''),'看看像谁','rust')).join(''):'')+
 action('dismiss','回到大堂',G.date(s.day,true))+
 (ans.news.length?'<br>'+head('近来的大事')+journal(ans.news):'')+action('tab:news','翻看街谈','','pale')]);
 }catch{toast('托管中断，请重新读档。')}finally{turn=false}
}
function meetings(i){
 const p=s.people[i],list=s.people.filter(q=>q.id&&q.spouse==null&&q.partner==null&&L.eligible(s,i,q.id));
 return ['请谁来拼桌',para('替'+n(i)+'邀一位客人。今日只能请一桌，收下请帖的人也可能婉拒。')+
 (list.length?list.map(q=>{let t=L.rel(s,i,q.id);
 return b('match:'+i+':'+q.id,face(q.id,44)+'<div><b>'+n(q.id)+'</b><small>'+esc(q.job)+' · '+age(q)+' 岁</small></div>'+label(t.trust<0?'有旧怨':t.love>10?'有情意':t.trust>0?'有来往':'未相识'),'slot')}).join(''):para('一时没有适合的客人。'))]
}
function pair(i,j){
 const a=s.people[i],b=s.people[j];if(!L.eligible(s,i,j)||s.money<8||s.actions.table)return;
 const ab=L.rel(s,i,j),ba=L.rel(s,j,i);
 let text;
 s.actions.table=1;s.money-=8;
 if(Math.min(ab.trust,ba.trust)<-5||L.rng(s)<.1){
  text=a.name+'在窗边坐到茶凉，'+b.name+'只托人带话道：“有缘改日再会。”'
 }else{
  const spark=a.sex!==b.sex&&Math.abs(age(a)-age(b))<15&&L.rng(s)<.7;
  for(const r of [ab,ba]){r.trust=Math.min(100,r.trust+9);if(spark)r.love=Math.min(100,r.love+13)}
  text=a.name+'和'+b.name+(spark?'相谈甚欢。散席时，一人走出门又折了回来，问另一人明日还来不来。':'各说了一段从前的趣事。临走时，彼此留了拜帖。');
 }
 L.log(s,[i,j,0],text,'人情');save();stack.pop();showLayer();refresh();pop(()=>['一壶茶的工夫','<div class="duo">'+face(i,88)+face(j,88)+'</div><p class="tale">'+mentions(text,[i,j])+'</p>'+action('back','记下这次相遇')])
}
function doAct(id,k){
 const why=L.reason(s,id,k);if(why)return toast(why);
 const go=()=>{const reply=L.act(s,id,k);if(k==='marry'&&!s.stars.includes(id))s.stars.push(id);save();refresh();toast(reply,3400)};
 if(k==='marry')confirmBox('结为伴侣','与'+n(id)+'成亲，花 80 文摆一桌喜酒。',go,'rust');
 else if(k==='child')confirmBox('家里添人',adoption(id)?'到慈幼院申请收养，约 48 天后接孩子回家。收养的孩子会有自己的长相。':'和'+n(id)+'商量添一个孩子，约 270 天后降生。',go);
 else go();
}
function download(){
 const u=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'}));
 const a=document.createElement('a');a.href=u;a.download='长安客栈记-'+s.origin+'-第'+(s.day+1)+'日.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000)
}
function restore(){
 const i=[1,2,3].find(x=>!slots[x]);if(!i)return toast('三册已满，请用有空册的浏览器恢复。');
 const input=document.createElement('input');input.type='file';input.accept='.json,application/json';
 input.onchange=async()=>{
  try{
   const file=input.files[0];if(!file||file.size>16777216)throw Error();
   const st=await file.text();if(/[<>]/.test(st))throw Error();
   const data=JSON.parse(st,(k,v)=>{if(['__proto__','constructor','prototype'].includes(k)||typeof v==='string'&&/[<>"&]/.test(v))throw Error();return v});
   if(data.format!==1||!Number.isSafeInteger(data.day)||!Number.isSafeInteger(data.origin)||typeof data.inn!=='string'||!data.people.every((p,j)=>p.id===j&&p.history&&p.genes&&Array.isArray(p.parents)&&p.parents.every(id=>data.people[id])&&gKeys.every(k=>Number.isInteger(p.genes[k])&&p.genes[k]>=0&&p.genes[k]<=5))||!Array.isArray(data.stars)||!data.event.choices.length||data.rooms.length!==3)throw Error();
   G.skip(structuredClone(data),1);
   confirmBox('恢复第 '+i+' 册','在空白册恢复「'+esc(data.inn)+'」第 '+(data.day+1)+' 日的进度。',()=>{slot=i;s=data;save();openGame()});
  }catch{toast('请选本游戏导出的完整 JSON 存档。')}
 };input.click();
}
function toTab(k){close();view=k;batch=36;if(k==='news'){s.seenDay=s.day;save()}render()}
document.addEventListener('input',e=>{if(setup&&['name','inn','seed'].includes(e.target.id))draft[e.target.id]=e.target.value});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&stack.length){stack.pop();showLayer()}if(e.key==='Enter'&&e.target.id==='query')$('[data-go=find]').click()});
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-go]');if(!el||el.disabled||turn)return;
 const [k,a,t]=el.dataset.go.split(':'),i=Number(a);
 switch(k){
  case 'back':stack.pop();return showLayer();
  case 'dismiss':return close();
  case 'yes':{let f=m.confirm;stack.pop();showLayer();return f()}
  case 'new':close();return chooseSlot();
  case 'saves':return pop(saves);
  case 'load':s=slots[i];slot=i;save();return openGame();
  case 'edit':return edit(i);
  case 'title':return title();
  case 'help':return pop(help);
  case 'export':return download();
  case 'import':return restore();
  case 'begin':return start();
  case 'tryOn':return pop(()=>['掌柜小像','<div class="portraitPrint">'+portrait(draft,24,358)+'</div>'+action('back','继续梳妆','','pale')]);
  case 'lock':case 'undo':case 'dice':case 'sex':case 'gt':case 'gene':{
   const y=$('.createScroll').scrollTop;
   if(k==='lock'){locks.has(a)?locks.delete(a):locks.add(a);toast(genes[a]+(locks.has(a)?'已锁定，随机时会保留':'已解锁'),1100)}
   if(k==='undo'&&historyFaces.length)Object.assign(draft,historyFaces.pop());
   if(k==='dice'&&locks.size===13)return toast('已全部锁定，请先解锁喜欢变化的部位');
   if(k==='dice'||k==='gene'||k==='sex'){
    historyFaces.push({sex:draft.sex,genes:{...draft.genes}});if(historyFaces.length>25)historyFaces.shift()
   }
   if(k==='dice')for(let x of gKeys)if(!locks.has(x))draft.genes[x]=rand()%6;
   if(k==='sex')draft.sex=a;
   if(k==='gt')draft.tab=i;
   if(k==='gene')draft.genes[a]=+t;
   creator();$('.createScroll').scrollTop=y;return
  }
  case 'tab':return toTab(a);
  case 'choice':{
   if(s.event.choices[i].cost>s.money)return;
   const last=G.end(s,i);save();render();return pop(()=>result(last))
  }
  case 'last':return pop(()=>result(s.last));
  case 'goals':return pop(goals);
  case 'skip':return pop(skipMenu);
  case 'pass':return pass(i);
  case 'babies':filter='孩童';peopleQuery='';return toTab('people');
  case 'grid':large=!large;return render();
  case 'p':return pop(()=>detail(i));
  case 'closeup':return pop(()=>['长安小像','<div class="portraitPrint">'+face(i,358)+'<h2>'+n(i)+'</h2><small>'+esc(s.people[i].job)+' · '+age(s.people[i])+' 岁 · '+esc(s.people[i].trait)+'</small></div>'+action('genes:'+i,s.people[i].parents.length?'与双亲对照':'看相貌与衣饰','','pale')]);
  case 'genes':return pop(()=>likeness(i));
  case 'grow':return pop(()=>['成长小像',head(n(i))+'<div class="stages">'+[1,7,15,24].map(y=>'<div>'+portrait(s.people[i],y,133)+'<b>'+y+' 岁</b></div>').join('')+'</div>'+para('照着现在的相貌画了四幅小像。预览不会推进日子。')+action('back','再看看双亲','','pale')]);
  case 'star':s.stars=s.stars.includes(i)?s.stars.filter(x=>x!==i):s.stars.concat(i);save();refresh();return toast(s.stars.includes(i)?'已加入关注':'已取消关注');
  case 'search':if(peopleQuery){peopleQuery='';return render()}pop(()=>['找一位故人','<input id="query" placeholder="输入姓名、行当或性情" maxlength="8" aria-label="寻人">'+action('find','寻找')]);return $('#query').focus();
  case 'find':peopleQuery=$('#query').value.trim();filter='全城';close();return render();
  case 'filter':filter=a;peopleQuery='';batch=36;return render();
  case 'feed':feed=a;batch=36;return render();
  case 'more':batch+=36;return render(true);
  case 'room':{
   const r=s.rooms[i];
   return confirmBox(r.level?'添置家具':'修好西厢','花 '+G.cost(r)+' 文打理'+esc(r.name)+'，往后每晚房钱 '+(r.base+9*r.level)+' 文。',()=>{if(G.book(s,i)){save();refresh();toast('屋子已收拾妥当，声望＋2')}})
  }
  case 'cook':{
    const go=()=>{if(G.cook(s,i)){save();refresh();toast('今夜上桌 · '+G.menus[i][0])}};
    return s.food.includes(i)?go():confirmBox('学做新菜','花 '+G.menus[i][2]+' 文学做'+G.menus[i][0]+'，今夜起就能上桌。',go)
  }
  case 'record':{
   const r=s.rooms[i];return pop(()=>[r.name+' · 住簿',r.book.length?r.book.map(x=>'<div class="row ledger">'+pname(x.id)+'<small>'+G.date(x.day,true)+' · '+x.stay+' 晚</small></div>').join(''):para('这间屋还在等第一位客人。')])
  }
  case 'invite':if(!a){filter='全城';peopleQuery='';toTab('people');return toast('点开一位信任达到 5 的成年客人，邀住两晚。')}
   if(!G.invite(s,i))return toast('需要有空房，且对方信任至少为 5。');save();refresh();return toast('客房已经为客人留好了');
  case 'meet':if(s.actions.table)return toast('今日已请过一桌，明天再约吧。');if(s.money<8)return toast('请客要花 8 文茶钱。');return pop(()=>meetings(i));
  case 'match':return confirmBox('邀人拼桌','花 8 文，替'+n(i)+'和'+n(+t)+'沏一壶茶。',()=>pair(i,+t));
  case 'act':return doAct(i,t);
 }
});
(async()=>{
 const painting=window.InkPortrait?.init();
 await Store.init();for(let i=1;i<=3;i++){try{slots[i]=await Store.access(i)}catch{}}
 title();
 Promise.resolve(painting).then(ok=>{artState=ok?1:-1;scheduleArt()});
 if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();
})();
