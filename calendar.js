/* 季节会改变来客、营生与店里收支。风波过后，人物也会彼此相助。 */
'use strict';
const City=(()=>{
 const list=[
  ['春闱','书生 驿使 说书人','贡院贴榜前，长安多了一城睡不着的人。夜里来投宿的书生总要多借一盏灯。',5,'替同乡寻到了考棚','替病中的考生誊清书信','租下东市小院，给落第的同乡讲学'],
  ['花朝','卖花人 画师 绣师','街头支了十几架花棚。要出城赏花的客人天未亮就来叩门。',4,'找回了被风吹走的纸鸢','借出一架花车，替同伴解了围','一同在城外租了半亩地种花'],
  ['春汛','船家 行镖人 木匠','河水涨了三尺，渡船停航。来客少了，水边的铺子正忙着搬货。',-5,'带人赶在水头前抢出两车货','把旧门板锯作浮桥','合力把水毁的栈桥重新搭好'],
  ['龙舟赛','船家 酿酒师 后厨师傅','曲江池上彩旗连天。每逢击鼓，吃粽子的人都要跑到窗边去看。',4,'临时顶上了空缺的鼓手','把一锅粽子分给了落后的队伍','约好了每年端午替船队备饭'],
  ['长夏旱','医师 茶商 木匠','井水见底，街坊轮流取水。后厨为了熬汤，得从城外挑水来。',-4,'领着街坊清出了旧井','自掏腰包架起了凉棚','给巷口安了一口常满的茶缸'],
  ['七夕乞巧','绣师 乐师 卖花人','少女们围坐穿针，桥头新挂的彩灯亮了一河。',3,'在灯架下找回了走失的孩子','替人收好了无人来认的河灯','约好下次在桥头开一间绣坊'],
  ['西市开坊','行商 陶师 茶商','远商入城，街口卸下一筐没见过的香料。南北客商都在找下榻的地方。',6,'一眼辨出货单上重算的银两','为外乡客垫付路费','谈成了往来南北的第一笔生意'],
  ['中秋月','乐师 修琴师 说书人','月台搭起，城里请来了外地的戏班。夜半仍有客人进来添茶。',5,'救下被烛火燎着的戏箱','替忘词的伶人接住了下一句','合写了台上那出新戏的后半折'],
  ['南道改线','行镖人 驿使 行商','旧驿道上落了碎石。马队绕道北门，多走整整两日。',-3,'在道旁石碑上认出一条近道','连夜赶路把积压的家信送完','沿着新路合设了一个歇脚的茶铺'],
  ['初雪','木匠 巡城捕头 医师','雪压断了北门外的树枝。灶房要多添一倍的炭。',-5,'挨家检查了房梁','把滞留城外的一家人带了回来','搭起粥棚，街坊们轮流去帮忙'],
  ['冬藏集','陶师 酿酒师 后厨师傅','冬至前后，酒肆家家忙着开坛。邻里来店里换年货。',3,'从破坛里抢救出一半陈酿','用棉布把送远路的瓷罐一只只裹好','拿出积蓄，合开了一间南货铺'],
  ['上元灯市','画师 乐师 巡城捕头','城门今夜不闭。打马而来的看灯客一直排到街尾。',6,'在一千盏灯里寻到了失主的那一盏','扶着迷路的老者找到了家','相约来年一起给巷里的孩子做走马灯']
 ];
 function tick(s){
  const season=Math.floor(((s.day+36)%360)/90),t=s.city;
  if(t&&s.day>=t.until){
   const pals=t.ids.map(i=>s.people[i]).filter(p=>p?.alive);
   if(pals.length===2){
    const [a,b]=pals,trust=Life.rel(s,a.id,b.id).trust,success=trust>=0&&Life.rng(s)<.72,d=list[t.id];
    if(success){Life.boost(s,a.id,b.id,10);Life.boost(s,b.id,a.id,8);a.money+=22;b.money+=22}
    else{Life.boost(s,a.id,b.id,-4);Life.boost(s,b.id,a.id,-4)}
    Life.log(s,t.ids,a.name+'与'+b.name+(success?d[6]+'。总算有了两份进项。':'本想合办一桩差事，却为了谁担风险起了争执，各自另找出路。'),'城事',s.day,{cause:t.cause,major:true});
   }
   s.city=null;
  }
  if(s.day<(s.marketDue??6)||s.city)return;
  const candidates=[season*3,season*3+1,season*3+2].filter(x=>x!==s.recentFairs?.[season]);
  const id=candidates[Math.floor(Life.rng(s)*candidates.length)],d=list[id],jobs=d[1].split(' ');
  const pool=s.people.filter(p=>p.id&&p.alive&&jobs.includes(p.job)&&Life.age(s,p)>=18);
  const ids=[];while(pool.length&&ids.length<2)ids.push(pool.splice(Math.floor(Life.rng(s)*pool.length),1)[0].id);
  const days=5+Math.floor(Life.rng(s)*8);
  s.marketDue=s.day+39+Math.floor(Life.rng(s)*33);
  (s.recentFairs||(s.recentFairs={}))[season]=id;
  const e=Life.log(s,ids,d[0]+' · '+d[2]+(ids.length?s.people[ids[0]].name+d[4+Math.floor(Life.rng(s)*2)]+'。':''),'城事',s.day,{major:true});
  s.city={id,title:d[0],rate:d[3],until:s.day+days,ids,cause:e.no,jobs};
 }
 return {tick};
})();
