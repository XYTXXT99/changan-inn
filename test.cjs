/* Node 18+ · 在项目目录执行 node test.cjs，无需安装依赖。 */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
globalThis.window = globalThis;
for (const file of ['portrait.js','almanac.js','life.js','story.js','calendar.js','threads.js','visits.js','game.js']) {
  vm.runInThisContext(fs.readFileSync(path.join(__dirname,file),'utf8'), {filename:file});
}
const features='face skin hair fringe hairColor eye iris brow nose lip robe cloth orn'.split(' ');
const genes=Object.fromEntries(features.map((k,i)=>[k,i%6]));
const start=(seed,sex='女')=>Game.start(seed,'沈小满',sex,genes,'归燕客栈');
const clone=s=>JSON.parse(JSON.stringify(s));
const allEvents=new Set(), opening=new Set(), worlds=new Set(), plots=new Set();
const branches=new Set();
const inherited=Object.fromEntries(features.map(k=>[k,new Set()]));
const ledger=(s,coinBefore)=> {
  const b=s.daily[0];
  assert.equal(b.day,s.day-1);
  assert.equal(b.balance,s.money);
  assert.equal(b.net,b.rent+b.food+b.extra-b.expense);
  assert.equal(b.delta,s.money-coinBefore);
  assert.ok(Number.isSafeInteger(s.money)&&s.money>=0);
};
function inspect(s){
  const guests=Game.awake(s).map(r=>r.guest);
  assert.equal(guests.length,new Set(guests).size);
  for(const id of guests)assert.ok(Game.legal(s,s.people[id]));
  const ev=s.event;
  assert.ok(ev.key&&ev.title&&ev.text&&ev.choices.length>=2);
  assert.ok(ev.choices.some(c=>!c.cost),'必须有不花钱的选项：'+ev.key);
  assert.ok(ev.ids.every(id=>s.people[id]?.alive),'事件引用失效：'+ev.key);
  for(const c of ev.choices) {
    for(const key of ['coin','cost','rep','a','b','bond'])
      assert.ok(Number.isFinite(c[key]),ev.title+' / '+c.label+' / '+key+' 应是数值');
    assert.equal(c.cost,Math.max(0,-c.coin));
  }
  assert.doesNotMatch(JSON.stringify(ev),/undefined|NaN|\[object Object\]/);
  allEvents.add(ev.key);
}
function familyTree(s){
  for(const [id,p] of s.people.entries()){
    assert.equal(p.id,id);
    assert.ok(p.history.length>0&&p.history.length<=56);
    assert.ok(Number.isFinite(p.money)&&p.money>=0);
    if(p.spouse!=null) {
      assert.equal(s.people[p.spouse].spouse,id);
      assert.ok(Life.eligible(s,id,p.spouse),'婚姻须成年且非近亲');
    }
    if(p.partner!=null){
      assert.equal(s.people[p.partner].partner,id);
      assert.ok(Life.eligible(s,id,p.partner));
      assert.equal(p.spouse,null);
    }
    for(const key of features){
      const v=p.genes[key];
      assert.ok(Number.isInteger(v)&&v>=0&&v<Life.variants(key));
      if(p.parents.length&&!p.adopted)
        assert.ok(p.parents.some(i=>s.people[i].genes[key]===v),p.name+' 的 '+key+' 未取自父母');
    }
    for(const i of p.parents){
      assert.ok(s.people[i].children.includes(id));
      assert.ok(!Life.eligible(s,i,id));
    }
  }
  assert.ok(s.logs.length<=260);
  for(const edge of Object.values(s.links))
    for(const v of [edge.trust,edge.love,edge.debt])assert.ok(v>=-100&&v<=100,JSON.stringify(edge)+' @'+s.seed+' day '+s.day);
}
// 100 种子各经营 90 天，轮流试不同选项；每一晚必须能正常结算。
for(let seed=0;seed<100;seed++){
  const s=start(seed);
  assert.equal(s.people.length,26);
  assert.equal(new Set(s.people.map(p=>p.name)).size,26);
  assert.equal(s.money,240);
  assert.equal(s.day,0);
  worlds.add(JSON.stringify(s.people.map(p=>[p.spouse,p.parents,p.partner])));
  assert.equal(s.event.key,'arrival');
  assert.equal(Object.keys(s.sight.met).length,0);
  assert.equal(s.post.inbox.length,0);
  const chain=[];
  for(let d=0;d<90;d++){
    assert.ok(Sight.allowed(s,s.event.ids));
    if(d===1)opening.add(s.event.key);
    inspect(s);chain.push(s.event.key);
    const {key,item,choices}=s.event, index=(d+seed)%choices.length;
    const i=choices[index].cost<=s.money?index:choices.findIndex(c=>!c.cost);
    const cash=s.money, net=Game.quote(s).net;
    Game.end(s,i);
    assert.equal(s.day,d+1);
    assert.equal(s.money,cash+net+choices[i].coin+(s.daily[0].after||0));
    ledger(s,cash);
    if(item)assert.ok(!s.story.items.some(it=>it.token===item),'寄存物已归还');
    if(choices[i].follow){
      const next=choices[i].follow;
      assert.ok(s.story.queue.some(q=>q.start===d&&q.due===d+next.days&&q.type===next.type));
      if(key==='half'&&i===0)branches.add(next.type);
    }
    if(s.day===12){
      const baby=s.people.find(p=>p.born>0&&p.parents.length===2);
      assert.ok(baby,'首个新生儿');
      const [a,b]=baby.parents.map(id=>s.people[id].genes);
      for(const k of features)if(a[k]!==b[k])inherited[k].add(baby.genes[k]===a[k]?0:1);
    }
  }
  familyTree(s);
  assert.equal(s.daily.length,31);
  assert.ok(s.logs.some(e=>e.type==='成亲'&&e.day>0&&!e.ids.includes(0)),'城中自发婚姻');
  plots.add(chain.join(','));
}
assert.equal(worlds.size,100);
assert.equal(plots.size,100);
assert.ok(opening.size>=5);
assert.ok(allEvents.size>=20);
assert.ok(branches.has('debt')&&branches.has('score'),'同一个拼桌决定应因人际关系不同而分支');
for(const k of features)assert.equal(inherited[k].size,2,k+' 应有机会来自任一方');
console.log('100 局 × 90 日通过。关系网',worlds.size,'种，初识事件',opening.size,'种，累计事件键',allEvents.size,'种。');

// 相同编号、相同决策、存读档和分段快进应给出相同的结局。
const a=start(4294967295),b=start(4294967295);
Game.skip(a,90);
Game.skip(b,30);
const restored=clone(b);
Game.skip(restored,60);
assert.ok(JSON.stringify(a)===JSON.stringify(restored),'存读档一致');
assert.ok(Game.goals(a).find(([label])=>label.includes('一季'))?.[1]);

// 账本包含同日装修、菜谱与人情支出。已付费菜谱切换不可重扣。
const shop=start(72), initial=shop.money;
assert.equal(Game.book(shop,2),false);
assert.equal(shop.money,initial);
Game.skip(shop,7);
const capital=shop.money, repair=Game.cost(shop.rooms[2]);
assert.ok(Game.book(shop,2));
assert.equal(shop.money,capital-repair);
assert.ok(Game.cook(shop,1));
const afterMenu=shop.money;
assert.equal(afterMenu,capital-repair-Game.menus[1][2]);
assert.ok(Game.cook(shop,0)&&Game.cook(shop,1));
assert.equal(shop.money,afterMenu);
const friend=+Object.keys(shop.sight.met)[0];Life.act(shop,friend,'gift');
const afterGift=shop.money;
Life.act(shop,friend,'gift');
assert.equal(shop.money,afterGift,'当日重复送礼不再扣款');
Game.end(shop,shop.event.choices.findIndex(c=>!c.cost));
ledger(shop,capital);

// 玩家从陌生到结亲，出生、收养、幼儿保护与长大后的亲缘限制。
for(const [sex,id,wait] of [['女',2,270],['男',1,270],['女',1,48]]){
  const s=start(125,sex),me=s.people[0],mate=s.people[id];
  assert.ok(Life.reason(s,id,'chat'));Sight.meet(s,id,'试验','柜前相识');
  assert.ok(Life.reason(s,id,'marry'));
  for(let i=0;i<3;i++){
    for(const k of ['chat','gift','date']){
      assert.equal(Life.reason(s,id,k),'');
      Life.act(s,id,k);
    }
    Game.skip(s,1);
  }
  assert.equal(Life.reason(s,id,'marry'),'');
  Life.act(s,id,'marry');
  assert.equal(me.spouse,id); assert.equal(mate.spouse,0);
  Life.act(s,id,'child');
  assert.ok(Life.reason(s,id,'child'),'不能重复约育');
  Game.skip(s,wait-1);
  assert.equal(me.children.length,0);
  Game.skip(s,1);
  const baby=s.people[me.children[0]];
  assert.ok(baby.parents.includes(0)&&baby.parents.includes(id));
  assert.equal(baby.adopted,wait===48);
  assert.equal(Life.age(s,baby),0);
  assert.ok(Life.reason(s,baby.id,'date'));
  assert.ok(!Game.legal(s,baby));
  familyTree(s);
  for(const years of [0,8,17,24,65]){
    const art=Portrait(baby,years);
    assert.match(art,/<svg/);
    assert.ok(!/undefined|NaN|Infinity/.test(art),'立绘含有异常值');
  }
  if(sex==='男'){
    for(let i=0;i<18*360;i++)Life.tick(s);
    assert.equal(Life.age(s,baby),18);
    assert.ok(!Life.eligible(s,0,baby.id));
    assert.ok(baby.job!=='幼儿'&&baby.job!=='学童');
    familyTree(s);
  }
}
console.log('分段快进、JSON 读档、账本、男女掌柜婚育、收养、亲子外貌与成长通过。');

// 一整局快进十年，再单独推进城中人生，检查死亡、老人年龄及人口延续。
const long=start(808);
for(let y=1;y<=10;y++){
  const before=long.money,result=Game.skip(long,360);
  assert.equal(result.delta,long.money-before);
  assert.equal(long.day,360*y);
  familyTree(long); inspect(long);
}
const ten=long.people.length;
for(let i=0;i<80*360;i++)Life.tick(long);
const dead=long.people.filter(p=>!p.alive);
assert.ok(dead.length&&long.people.some(p=>p.alive&&p.id!==0&&Life.age(long,p)>=18));
const frozen=Life.age(long,dead[0]);
for(let d=0;d<360;d++)Life.tick(long);
assert.equal(Life.age(long,dead[0]),frozen);
familyTree(long);
console.log('完整十年通过，共有',ten,'人。继续验证至第 91 年，人口和亲缘检查通过。');
