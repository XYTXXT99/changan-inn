/* 人物志。只读卷册，翻页不会调用随机数，也不会给素不相识的人新建关系。
 * UI 在启动时注入 Scrolls.face，以复用人物页的小像缓存。
 * scroll:id:mode,page 打开下一卷，flip:id:mode,page 在本卷换页。 */
const Scrolls = (() => {
 'use strict';
 const esc=x=>String(x??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
 const book={memo:'回忆录',net:'关系网',tree:'家族谱'};
 const lines={
   memo:'M3 4h14a3 3 0 0 1 3 3v12h-3M3 4a2 2 0 0 1 2 2v12a2 2 0 0 0 2 2h11a2 2 0 1 1 0-4H7a2 2 0 0 0-2 2M9 8h7m-7 4h4',
   net:'M15 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM8 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0Zm14 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM6 15l4-7m4 0 4 7m-10 3h8',
   tree:'M9 3h6v5H9zM2 16h6v5H2zm14 0h6v5h-6zM12 8v4M5 16v-4h14v4',
   more:'M9 5l7 7-7 7',down:'M5 9l7 7 7-7',
   lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 5v2'
 };
 const glyph=(k,w=18)=>'<svg aria-hidden="true" width="'+w+'" height="'+w+'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.65" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+lines[k]+'"/></svg>';
 const btn=(key,text,cls='',label='')=>'<button type="button" class="'+cls+'" data-go="'+esc(key)+'"'+(label?' aria-label="'+esc(label)+'"':'')+'>'+text+'</button>';
 const open=(id,k)=>'scroll:'+id+':'+k+',0';
 const pages=(id,k,n=0)=>'flip:'+id+':'+k+','+n;
 const face=(i,w=58)=>Scrolls.face?.(i,w)||'';
 const years=(s,p)=>Life.age(s,p);
 const name=p=>esc(p.name);
 const lifespan=(s,p)=>(p.alive?'':'故 · ')+years(s,p)+' 岁';
 const date=d=>esc(Game.date(d,true));
 const unique=list=>[...new Set(list.filter(x=>x!=null))];
 const logs=(s,p)=>typeof Almanac!=='undefined'&&Almanac.forPerson?Almanac.forPerson(s,p.id):p.history||[];
 const blank=t=>'<p class="sc-blank">'+t+'</p>';
 function tabs(id,active=''){
   return '<div class="sc-tabs">'+Object.keys(book).map(k=>btn(active?pages(id,k):open(id,k),glyph(k)+book[k],k===active?'on':'')).join('')+'</div>';
 }
 function heading(s,p,k){
   return btn('p:'+p.id,face(p.id,65)+'<span><b>'+name(p)+'</b><small>'+lifespan(s,p)+' · '+esc(p.job)+' · '+esc(p.trait)+'</small></span><em>'+book[k]+'</em>'+glyph('more',15),'sc-title','查看'+p.name+'的人物小传');
 }
 function profile(s,id){
   const p=s.people[id];if(!p||!Sight.knows(s,id))return '';
   const row=(a,b,c='')=>b&&!Sight.privateNames(s,b)?'<div class="'+c+'"><dt>'+a+'</dt><dd>'+esc(b)+'</dd></div>':'';
   const secret=p.id?p.secret:null;
   const rumor=secret?.open&&!Sight.privateNames(s,secret.text)?
      esc(secret.text)+(secret.no&&Sight.visible(s,Almanac.get(s,secret.no))?btn('event:'+secret.no,'看那日的谈话 ›','sc-reveal'):secret.day!=null?'<small>'+date(secret.day)+' 吐露</small>':''):
      '<span class="sc-lock">'+glyph('lock',15)+(p.alive?'尚未吐露':'生前未曾吐露')+'</span>'+
      (secret?.condition&&p.alive?'<small>'+esc(secret.condition)+'</small>':'');
   const notes=row('出身',p.origin)+row('家境',p.wealth)+row('长愿',p.ambition!==p.goal?p.ambition:'')+row('底线',p.boundary)+
     (secret?'<div><dt>秘密</dt><dd>'+rumor+'</dd></div>':'');
   return '<div class="sc-profile">'+tabs(id)+'<dl>'+row(p.alive?p.goal===p.ambition?'心愿':'眼下':'生前',p.goal)+row(p.trouble?'困境':'烦恼',p.alive?p.trouble||p.worry:'',p.trouble?'sc-warn':'')+'</dl>'+
     (notes?'<details><summary>出身与心事<span>'+esc(p.rank||'')+glyph('down',15)+'</span></summary><dl>'+notes+'</dl></details>':'')+'</div>';
 }
 function filters(id,mode,opts){
   return '<div class="sc-filters">'+opts.map(([k,v])=>btn(pages(id,k),v,mode===k?'sc-on':'')).join('')+'</div>';
 }
 function paginate(list,id,mode,page,limit,draw){
   const last=Math.max(0,Math.ceil(list.length/limit)-1),cur=Math.max(0,Math.min(page|0,last));
   const nav=last?'<div class="sc-nav">'+(cur?btn(pages(id,mode,cur-1),'‹ 上一页'):'<span></span>')+
     '<small>'+(cur+1)+' / '+(last+1)+'</small>'+(cur<last?btn(pages(id,mode,cur+1),'下一页 ›'):'<span></span>')+'</div>':'';
   return draw(list.slice(cur*limit,cur*limit+limit))+nav;
 }
 const fam=/家事|成亲|定亲|和离|姻缘|婚|添丁|领养|收养|长成|托孤|离世|亲情|承业|遗赠|遗愿|结义/;
 const trade=/营生|生计|行旅|经营|谋生|行当|生意|师徒|客房|手艺|承业|合伙|迁居|出师|拜师|雇佣|破产|转行|成名|落榜/;
 const major=e=>!!(e.major||e.impact||/添丁|成亲|离世|长成|迁居|承业|出师|和离|改行/.test(e.type));
 function bio(s,p){
   const text=(t)=>t?esc(t)+(/[！。？”]$/.test(t)?'':'。'):'';
   const life=years(s,p);
   const craft=p.rank?esc(p.rank):esc(p.job);
   const residence=esc((p.id===0||p.id===4)&&s.inn?s.inn:p.home||p.place);
   const home=life<18?'':residence&&residence!=='故园'?' · '+residence:'';
   const info=[p.origin,p.ambition&&p.ambition!==p.goal?'长愿是「'+p.ambition+'」':''].map(text).join('');
   const wish=p.goal?(p.goal===p.ambition?'心愿是':'眼下惦记着')+'「'+esc(p.goal)+'」。':'';
   return '<div class="sc-bio"><div><strong>小传</strong><span>'+craft+home+(life>=18&&p.skill!=null?' · 手艺 '+esc(p.skill):'')+'</span></div>'+
     '<p>'+info+(p.alive?wish:'于'+date(p.died??s.day)+'辞世。')+'</p></div>';
 }
 function entry(s,p,e){
   const age=Math.floor((e.day-p.born)/360);
   const line='<span class="sc-when"><em class="'+(major(e)?'sc-red':'')+'">'+esc(e.type)+'</em>'+date(e.day)+(age>=0?'<i>'+age+' 岁</i>':'')+'</span>'+
     '<span>'+esc(e.text)+'</span>'+(e.no!=null?'<small>'+(e.cause!=null&&Sight.visible(s,Almanac.get(s,e.cause))?'因何而来':'翻看旧事')+glyph('more',13)+'</small>':'');
   return e.no!=null?btn('event:'+e.no,line,'sc-event'):'<div class="sc-event">'+line+'</div>';
 }
 function memoir(s,p,mode,page){
   const id=p.id,all=logs(s,p),pair=mode.startsWith('pair-')&&Sight.knows(s,+mode.slice(5))?s.people[+mode.slice(5)]:null;
   const segment=e=>{
     if(e.day<0)return 'past';
     const age=Math.floor((e.day-p.born)/360);
     return age<13?'child':age<18?'teen':age<35?'young':age<56?'middle':'old';
   };
   const stages={past:'开店前',child:'幼时',teen:'年少',young:'青年',middle:'中年',old:'晚年'};
   const present=new Set(all.map(segment));
   const stageFilters=Object.entries(stages).filter(([k])=>present.has(k));
   const opts=[['memo','全部'],['turn','大事'],['ours',id?'与我':'往来'],['family','家事'],['work','营生']];
   const test={ours:e=>e.ids.includes(0)&&e.ids.length>1,family:e=>fam.test(e.type),work:e=>trade.test(e.type),turn:major};
   const predicate=pair?e=>e.ids.includes(pair.id):test[mode]||(mode in stages?e=>segment(e)===mode:()=>true);
   const list=all.filter(predicate);
   const lead=pair?btn('p:'+pair.id,face(pair.id,42)+'与'+name(pair)+'的往事'+glyph('more',15),'sc-pair'):mode==='memo'&&!page?bio(s,p):'';
   const stageBar=!pair&&stageFilters.length?'<div class="sc-stages"><small>阶段</small>'+stageFilters.map(([k,v])=>btn(pages(id,mode===k?'memo':k),v,k===mode?'on':'')).join('')+'</div>':'';
   return lead+filters(id,mode,opts)+stageBar+'<div class="sc-count">'+(stages[mode]||opts.find(o=>o[0]===mode)?.[1]||'两人往事')+' · '+list.length+' 则</div>'+
     (list.length?paginate(list,id,mode,page,10,ls=>'<div class="sc-timeline">'+ls.map(e=>entry(s,p,e)).join('')+'</div>'):blank('这一页还没有留下笔墨。'));
 }
 // The same person can be a sibling, a business partner and a creditor.
 // Keep the label list distinct from each direction of a personal feeling.
 function kin(s,p,q){
   if(p.spouse===q.id)return '伴侣';
   if(p.partner===q.id)return '婚约';
   const k=Life.kin(s,p.id,q.id);
   if(p.parents.includes(q.id)&&p.adopted)return q.sex==='男'?'养父':'养母';
   if(q.parents.includes(p.id)&&q.adopted)return q.sex==='男'?'养子':'养女';
   return k;
 }
 const labels=(s,p,q)=>Life.labels?.(s,p.id,q.id)||[];
 function sentiment(r,romance){
   const t=r.trust||0,l=r.love||0;
   const trust=t< -35?'深怀芥蒂':t<0?'心存嫌隙':t>=70?'深信不疑':t>=45?'肯托心事':t>=25?'颇为信任':t>0?'有些交情':'未有深交';
   const love=romance?(l>=60?'情深':l>=35?'倾心':l>=15?'心动':l<0?'无意':''):'';
   return '<span class="'+(t<0?'sc-warn':'')+'">'+trust+'</span>'+(love?' · <em>'+love+'</em>':'')+(r.debt?' · <em>欠 '+esc(r.debt)+' 文</em>':'');
 }
 function pairCard(s,p,item){
   const {q,tags,x,y,romance,shared}=item;
   const feelings=(who,r)=>'<div><b>'+name(who)+'</b><span>'+sentiment(r,romance)+'</span></div>';
   const route=open(q.id,'net');
   const link=shared.length?btn(open(p.id,'pair-'+q.id),'两人往事 '+shared.length+' 则'+glyph('more',13),''):'<small>暂无往事</small>';
   return '<section class="sc-thread">'+
     '<div class="sc-neighbor">'+btn('p:'+q.id,face(q.id,49),'','查看'+q.name+'的小传')+
     btn(route,'<span><b>'+name(q)+'</b> <small>'+lifespan(s,q)+'</small><span class="sc-badges">'+tags.map(t=>'<em>'+esc(t)+'</em>').join('')+'</span></span>'+glyph('more',18),'sc-other','查看'+q.name+'的关系网')+'</div>'+
     '<div class="sc-feels">'+feelings(p,x)+feelings(q,y)+'</div>'+
     '<div class="sc-links">'+link+btn(route,'从此人看'+glyph('more',13))+'</div></section>';
 }
 function network(s,p,mode,page){
   const id=p.id,connections=[],shared=new Map();
   for(const e of logs(s,p))for(const i of e.ids){
     if(i===id)continue;
     if(!shared.has(i))shared.set(i,[]);
     shared.get(i).push(e);
   }
   for(const q of s.people){
     const j=q.id;if(j===id||!Sight.knows(s,j))continue;
     const x=s.links[id+':'+j]||{},y=s.links[j+':'+id]||{};
     const k=kin(s,p,q),other=labels(s,p,q),both=shared.get(j)||[];
     const strong=Math.max(Math.abs(x.trust||0),Math.abs(y.trust||0));
     const love=Math.max(x.love||0,y.love||0);
     const debt=x.debt||y.debt;
     if(!k&&!other.length&&!strong&&!love&&!debt&&!both.length)continue;
     const chosen=other.some(t=>/结义|义亲|养亲|受托抚养/.test(t));
     const agreed=(!id||!j)&&s.boundaries?.[id||j];
     const romance=(!k||['婚约','伴侣'].includes(k))&&years(s,p)>=18&&years(s,q)>=18&&!chosen&&!agreed;
     const affection=romance&&(love>=15||k||other.some(t=>/旧爱|旧情|故侣/.test(t)));
     const conflict=x.trust<0||y.trust<0||debt||other.some(t=>/仇|怨|嫌隙|债|恩/.test(t));
     const tags=unique([k,...other.map(t=>t==='单恋'?'所慕之人':t),labels(s,q,p).includes('单恋')?'倾慕者':'',agreed?'只做朋友':'',debt&&!other.some(t=>/债|欠/.test(t))?'借贷':'',
       (x.trust<0||y.trust<0)&&!other.includes('旧怨')?'有隙':''].filter(Boolean));
     if(!tags.length)tags.push(affection?'情愫':strong>=45?'深交':strong?'相识':'有过交集');
     const weight=(k?180:0)+(other.length?120:0)+(debt?60:0)+strong+love+Math.min(both.length,35);
     connections.push({q,x,y,tags,shared:both,weight,romance,family:k||chosen||other.includes('故侣'),love:affection,debt:conflict,trade:other.some(t=>/徒|师|伙|同门|同行|生意|搭档|雇主/.test(t))||both.some(e=>trade.test(e.type))});
   }
   const opts=[['net','全部'],['net-family','亲眷'],['net-love','情缘'],['net-trade','共事'],['net-debt','恩怨']];
   const col=mode.split('-')[1];
   const list=connections.filter(x=>!col||x[col]).sort((a,b)=>b.weight-a.weight||a.q.id-b.q.id);
   return filters(id,mode,opts)+'<div class="sc-count">'+list.length+' 人 · 只记你认识的人</div>'+
    (list.length?paginate(list,id,mode,page,6,ls=>'<div class="sc-net">'+ls.map(x=>pairCard(s,p,x)).join('')+'</div>'):blank('这一页还没有相应的牵系。'));
 }
 // Walk one family at a time. Only a person's own descendants are shown, even
 // when a new partner has joined the household. Adoption stays visible.
 function tree(s,p){
   const people=ids=>unique(ids).filter(i=>Sight.knows(s,i)).map(i=>s.people[i]).filter(Boolean);
   const parents=people(p.parents),children=people(p.children);
   const siblings=people(parents.flatMap(q=>q.children)).filter(q=>q.id!==p.id);
   const partners=people([p.spouse,p.partner,...s.people.filter(q=>q.id!==p.id&&labels(s,p,q).includes('故侣')).map(q=>q.id)]);
   const member=(q,relation,focus=false)=>btn(focus?'p:'+q.id:open(q.id,'tree'),
     '<span>'+esc(relation)+'</span>'+face(q.id,focus?67:53)+'<b>'+name(q)+'</b><small>'+lifespan(s,q)+'</small>',
     'sc-member'+(focus?' sc-focus':'')+(q.alive?'':' sc-late'),(focus?'查看小传':'翻到家族谱')+' · '+q.name);
   const row=(k,list)=>list.length?'<div class="sc-generation '+k+'">'+list.join('')+'</div>':'';
   const branch=t=>'<div class="sc-branch">'+t+'</div>';
   const relatives=(who,rs)=>rs.map(q=>member(q,kin(s,who,q)));
   const related=(title,list)=>list.length?'<div class="sc-related"><small>'+title+'</small>'+list.map(q=>btn(open(q.id,'tree'),face(q.id,32)+name(q)+glyph('more',13))).join('')+'</div>':'';
   const side=new Map();
   for(const q of s.people){
     if(q.id===p.id||!Sight.knows(s,q.id))continue;
     const k=kin(s,p,q);
     const roles=unique([k,...labels(s,p,q)]).filter(t=>['继亲','继手足','继子女','结义','义亲','养亲','受托抚养','义母','义父','义子','义女'].includes(t));
     for(const role of roles){
       if(!side.has(role))side.set(role,[]);
       side.get(role).push(q);
     }
   }
   const collaterals=related('手足',siblings)+[...side].map(([title,list])=>related(title,list)).join('');
   const others=(child)=>people(child.parents).filter(x=>x.id!==p.id);
   const ancestors=parents.filter(q=>people(q.parents).length).map(q=>branch(name(q)+' 的双亲')+row('',relatives(q,people(q.parents)))).join('');
   const elders=parents.length?row('',relatives(p,parents)):'';
   const center=row(partners.length===1&&p.spouse!=null?'sc-center sc-wed':'sc-center',[member(p,'本人',true),...partners.map(q=>member(q,kin(s,p,q)||'故侣'))]);
   const byParent=new Map();
   for(const ch of children){
     const q=others(ch)[0],key=q?.id??null;
     if(!byParent.has(key))byParent.set(key,[]);
     byParent.get(key).push(ch);
   }
   const descendant=[...byParent].map(([j,kids])=>{
     const co=s.people[j];
     return branch(co?'与 '+btn(open(j,'tree'),name(co))+' 的子女':'子女')+row('',relatives(p,kids));
   }).join('');
   const third=children.filter(q=>people(q.children).length).map(q=>branch(name(q)+' 的子女')+row('',relatives(q,people(q.children)))).join('');
   const tipped=parents.length||partners.length||children.length||collaterals;
   return '<div class="sc-count">'+(tipped?'只画你见过的亲友':'家谱从这一页写起')+'</div><div class="sc-lineage">'+
     ancestors+(ancestors?branch('上一辈'):'')+elders+(elders?branch('本辈'):'')+center+collaterals+descendant+third+'</div>'+
     (tipped?'':blank('还没有记入谱中的亲人。'))+
     (parents.length?btn('genes:'+p.id,p.adopted?'看一家人合影':'与双亲比一比眉眼', 'sc-end'):btn(open(p.id,'memo'),'翻开回忆录','sc-end'));
 }
 function render(s,id,mode='memo',page=0){
   const p=s.people[id];if(!p||!Sight.knows(s,id))return '';
   const k=mode==='tree'?'tree':mode.startsWith('net')?'net':'memo';
   const body=k==='tree'?tree(s,p):k==='net'?network(s,p,mode,page):memoir(s,p,mode,page);
   return '<div class="sc-book">'+heading(s,p,k)+tabs(id,k)+body+'</div>';
 }
 return {profile,render};
})();
