/* 灯下人间 · 从任意目录执行 node lantern-test.cjs。Node 18+，无网络及安装依赖。
 * 所有日期均用游戏时钟。所有断言使用内存中的新局，不会接触真实存档。
 */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
globalThis.window = globalThis;
for (const file of ['almanac','life','story','calendar','threads','visits','game','scrolls']) {
  const filename = path.join(__dirname,file+'.js');
  vm.runInThisContext(fs.readFileSync(filename,'utf8'),{filename});
}
const clone = obj=>JSON.parse(JSON.stringify(obj));
const traits='face skin hair fringe hairColor eye iris brow nose lip robe cloth orn'.split(' ');
const genes=Object.fromEntries(traits.map((k,i)=>[k,(i+1)%6]));
const start=seed=>Game.start(seed,'沈小满','女',genes,'归燕客栈');
const load=s=>Game.upgrade(clone(s));
const records=s=>s.chronicle.events;
const pending=(s,no)=>s.post.inbox.find(c=>c.ref===no);
const firstThread=s=>s.post.inbox.find(c=>c.isThread&&c.step===0);
const where=s=>'开局 '+s.origin+'，第 '+s.day+' 日';
let checks=0;
function test(label,fn){
  try {
    const detail=fn();
    console.log('✓ '+label+(detail?'　'+detail:''));
    checks++;
  } catch(err) {
    console.error('× '+label);
    throw err;
  }
}
function audit(s){
  const all=records(s);
  for(const [i,e] of all.entries()){
    const location=where(s)+'，记录 '+(i+1);
    assert.equal(e.no,i+1,location);
    assert.equal(Almanac.get(s,e.no),e,location);
    assert.ok(e.day<=s.day&&Number.isInteger(e.day),location);
    assert.ok(e.ids.every(id=>s.people[id]),location);
    assert.ok(e.text&&!/undefined|NaN|\[object Object\]/.test(e.text),location);
    if(e.cause){
      const cause=Almanac.get(s,e.cause);
      assert.ok(cause&&cause.no<e.no&&cause.day<=e.day,location+' 的前因必须更早');
    }
    if(e.type==='回音')assert.equal(Almanac.get(s,e.cause)?.type,'来信',location);
    if(Almanac.milestones.has(e.type))assert.ok(e.major,location);
  }
  for(const c of s.post.inbox){
    assert.equal(Almanac.get(s,c.ref)?.type,'来信',where(s));
    assert.ok(c.until>s.day&&Visits.valid(s,c),where(s)+' 不得给过期来信回话');
    assert.ok(c.choices.length>=2&&c.ids.every(i=>s.people[i]?.alive),where(s));
  }
}
function arrangeHeart(s){
  // 设置单身常客已有好感、明日有约，来信仍由日结时的访客筛选器抽取。
  Sight.meet(s,1,'测试相识');Life.boost(s,1,0,35,25);
  s.post.promise={id:1,day:1};
}
function noCommitments(s,first){
  const hero=s.people[0],list=records(s).slice(first);
  assert.equal(hero.spouse,null,where(s));assert.equal(hero.partner,null,where(s));
  assert.equal(hero.due,null,where(s));assert.equal(hero.children.length,0,where(s));
  assert.ok(!s.post.promise&&!s.post.later.length&&!s.story.items.length&&!s.story.queue.length,where(s));
  assert.ok(s.daily.every(b=>b.stories===0),where(s)+' 伙计不得动用私事款项');
  for(const e of list){
    assert.ok(!e.impact,where(s)+' 未回应的旧事被标记为掌柜的决定 '+e.no);
    if(e.type==='回音')assert.ok(!e.ids.includes(0)&&!e.text.includes('你答道'),where(s)+' 自动代答 '+e.no);
    if(['客栈','成亲','和离','定亲','添丁'].includes(e.type))
      assert.ok(!e.ids.includes(0),where(s)+' 掌柜未经选择参与 '+e.type);
  }
}
function inspectReport(s,r){
  const seen=records(s).slice(r.first,r.until);
  assert.equal(r.n,s.day-r.start);
  assert.equal(r.until,records(s).length);
  assert.equal(r.major,seen.filter(e=>e.major&&Sight.visible(s,e)).length,'摘要大事总数');
  assert.ok(r.rows.length<=3);
  assert.equal(new Set(r.rows.map(x=>x.no)).size,r.rows.length);
  for(const [i,row] of r.rows.entries()){
    assert.ok(row.no>r.first&&row.no<=r.until,'摘要引用本时段以外的记录');
    assert.equal(r.news[i],Almanac.get(s,row.no));
  }
}
let bowlSave;
test('40 个种子生成不同的家庭、长线来信和大堂故事',()=>{
  const families=new Set(),openers=new Set(),threads=new Set(),plots=new Set();
  for(let seed=0;seed<40;seed++){
    const s=start(seed);
    assert.equal(s.post.inbox.length,0);
    assert.deepEqual(s.event.ids,[0]);
    assert.equal(JSON.stringify(s),JSON.stringify(start(seed)),'同种子重开不一致 '+seed);
    for(const p of s.people.slice(1)){
      assert.ok(p.origin&&p.ambition&&p.boundary&&p.goal&&p.secret?.text,p.name+' 小传不全');
      assert.ok(!Scrolls.profile(s,p.id).includes(p.secret.text),'隐情泄漏 '+p.name);
    }

    families.add(JSON.stringify(s.people.map(p=>[p.parents,p.spouse,p.partner])));
    const flow=[];
    for(let t=0;t<30;t++){
      Game.end(s,-1);flow.push(s.event.key);
      if(!t)openers.add(s.event.key);
    }
    const letter=firstThread(s);
    assert.ok(letter&&letter.choices.length>=2,where(s));threads.add(letter.key);
    plots.add(flow.join('/'));
    for(let t=0;t<250&&!bowlSave;t++){
      const found=s.post.inbox.find(c=>c.isThread&&c.step===0&&c.key==='bowl');
      if(found)bowlSave=clone(s);else Game.end(s,-1)
    }
    audit(s);
  }
  assert.equal(families.size,40);assert.equal(plots.size,40);
  assert.ok(openers.size>=4&&threads.size>=5);
  assert.ok(bowlSave!=null,'没有抽到左耳碗');
  return '初识 '+openers.size+' 种，首封长信 '+threads.size+' 种';
});

test('逐日核对年度大事，滚动日志清理后仍可追溯',()=>{
  // 在记录入口旁观每次写入，以独立于已落册名单的计数核对遗漏。
  let total=0;
  const actual=Almanac.record;
  const annual=start(7);
  try {
    Almanac.record=(s,e)=>{
      const keep=e.major||Almanac.milestones.has(e.type);
      const before=records(s).length;
      actual(s,e);
      if(keep){
        total++;
        assert.equal(e.no,before+1,'漏记大事 '+e.type+' '+e.day);
        assert.equal(Almanac.get(s,e.no),e);
      }
    };
    const r=Game.skip(annual,360);
    assert.equal(r.n,360);assert.equal(r.stop,0);
    inspectReport(annual,r);noCommitments(annual,r.first);
    assert.ok(total>0);assert.equal(total,records(annual).slice(r.first).filter(e=>e.major).length);
    assert.ok(r.major<total,'未相识者的大事应在后台发生');
  } finally {Almanac.record=actual}
  const kept=records(annual).filter(e=>e.major);
  const r=Game.skip(annual,720);
  assert.ok(annual.logs.length<=260&&!annual.logs.some(e=>e.no===kept[0].no));
  for(const e of kept){
    assert.equal(Almanac.get(annual,e.no),e);
    for(const id of e.ids)assert.equal(Almanac.forPerson(annual,id).some(x=>x.no===e.no),Sight.visible(annual,e));
  }
  audit(annual);noCommitments(annual,r.first);
  return '年内 '+total+' 件大事，第三年复查';
});

test('十年连续托管，无强制停顿、代答或私自成家',()=>{
  const s=start(5),r=Game.skip(s,3600);
  assert.equal(r.n,3600);assert.equal(r.stop,0);
  inspectReport(s,r);audit(s);noCommitments(s,r.first);
  for(const p of s.people){
    if(p.born>=0){
      assert.ok(records(s).some(e=>e.type==='添丁'&&e.day===p.born&&e.ids.includes(p.id)),p.name+' 缺少出生记录');
      if(!p.adopted)for(const k of traits)assert.ok(p.parents.some(i=>s.people[i].genes[k]===p.genes[k]),p.name+' '+k);
    }
    if(!p.alive)assert.ok(records(s).some(e=>e.type==='离世'&&e.day===p.died&&e.ids[0]===p.id));
    if(p.wed>=0&&p.wed!=null)assert.ok(records(s).some(e=>e.type==='成亲'&&e.day===p.wed&&e.ids.includes(p.id)));
  }
  return s.people.length+' 人，'+records(s).length+' 件旧事';
});

test('快进依偏好停在首封委托、情书或关注人物的大事',()=>{
  for(const pref of ['big','heart','star']){
    const s=start(8),preg=s.people.find(p=>p.due!=null);
    for(const i of [preg.id,preg.spouse])Sight.meet(s,i,'测试相识');
    s.stars=[preg.id];s.prefs[pref]=true;
    if(pref==='heart')arrangeHeart(s);
    const silent=load(s);
    const r=Game.skip(s,120);
    inspectReport(s,r);
    assert.ok(r.stop&&r.n<120,pref+' 应提前停下');
    const e=Almanac.get(s,r.stop),c=pending(s,e.no);
    assert.equal(e.day,s.day,pref);
    if(pref==='star')assert.ok(e.major&&e.ids.includes(preg.id));
    if(pref==='heart')assert.equal(c?.kind,'情意');
    if(pref==='big')assert.ok(c?.isThread||c?.kind==='托付');
    const before=records(s).length;
    const q=Game.skip(silent,120,{silent:true});
    assert.equal(q.n,120);assert.equal(q.stop,0);
    assert.ok(JSON.stringify(records(silent).slice(0,before))===JSON.stringify(records(s)),'静默快进改变了事情的走向');
    assert.equal(silent.prefs[pref],true);
  }
});

test('追人停在本人首件大事或来信，不被他人牵走',()=>{
  const s=start(27);
  const target=s.people.find(p=>p.due!=null);
  for(const i of [target.id,target.spouse])Sight.meet(s,i,'测试相识');
  s.prefs.big=s.prefs.heart=s.prefs.star=true;
  s.stars=s.people.map(p=>p.id);
  const initial=load(s),check=Game.skip(initial,90,{silent:true});
  const first=records(initial).slice(check.first).find(e=>Sight.visible(initial,e)&&(e.major||e.visit)&&e.ids.includes(target.id));
  const r=Game.skip(s,90,{track:target.id});
  assert.ok(first&&r.stop&&r.n<90);
  assert.equal(r.n,first.day);assert.equal(r.stop,first.no);assert.equal(r.track,target.id);
  assert.deepEqual(Almanac.get(s,r.stop),first);
  assert.ok(r.rows.some(x=>Almanac.get(s,x.no).ids.includes(target.id)));
  inspectReport(s,r);
  const quiet=start(27);Game.skip(quiet,31);const snapshot=load(quiet);
  const base=Game.skip(snapshot,12,{silent:true});
  const activity=records(snapshot).slice(base.first).filter(e=>e.major||e.visit);
  assert.ok(activity.length);
  const idle=quiet.people.find(p=>p.id&&Sight.knows(quiet,p.id)&&!activity.some(e=>e.ids.includes(p.id)));
  assert.ok(idle);
  quiet.stars=quiet.people.map(p=>p.id);
  quiet.prefs.star=quiet.prefs.big=true;
  const full=Game.skip(quiet,12,{track:idle.id});
  assert.equal(full.n,12);assert.equal(full.stop,0);
});

test('婉拒后不再追求，故人旧信失效且不再登门',()=>{
  const s=start(8);arrangeHeart(s);s.prefs.heart=true;
  const r=Game.skip(s,120),letter=pending(s,r.stop);
  assert.equal(letter?.key,'heart');
  const id=letter.ids[0],ref=letter.ref,other=load(s);
  assert.ok(Visits.answer(s,ref,2));
  assert.equal(s.boundaries[id],true);
  for(let d=0;d<1080;d++){
    Game.end(s,-1);
    for(const c of s.post.inbox){
      if(c.ids.includes(id))assert.ok(c.kind!=='情意'&&c.key!=='spark',where(s)+' 拒绝后又来追求');
    }
  }
  assert.equal(s.links[id+':0'].love,0);
  assert.equal(s.links['0:'+id].love,0);
  // 在另一个存档模拟写信人在回复前辞世，不能替亡者受领答复。
  other.people[id].end=other.day+1;
  Game.end(other,-1);
  assert.equal(other.people[id].alive,false);
  assert.ok(records(other).some(e=>e.type==='离世'&&e.ids[0]===id&&e.day===other.day));
  assert.equal(pending(other,ref),undefined);
  assert.equal(Visits.answer(other,ref,0),undefined);
  const q=Game.skip(other,360,{silent:true});
  assert.ok(!records(other).slice(q.first).some(e=>e.visit&&e.ids[0]===id));
  audit(other);
});

test('长信可搁置，超期当事人自行打算',()=>{
  const s=load(bowlSave),letter=s.post.inbox.find(c=>c.key==='bowl'&&c.step===0),{ref,until,thread}=letter;
  const q=Game.skip(s,until-s.day-1);
  assert.ok(pending(s,ref));assert.equal(s.day,until-1);
  const restored=load(s);
  assert.deepEqual(pending(restored,ref),clone(letter));
  Game.skip(restored,1);
  assert.equal(pending(restored,ref),undefined);
  const replies=records(restored).filter(e=>e.type==='回音'&&e.cause===ref);
  assert.equal(replies.length,1);assert.equal(replies[0].day,until);
  const threadState=restored.threads.active.find(x=>x.id===thread);
  assert.equal(threadState?.x,-1);
  Game.skip(restored,threadState.due-restored.day);
  const consequence=records(restored).find(e=>e.cause===replies[0].no&&e.type==='人情');
  assert.ok(consequence&&!consequence.ids.includes(0),'逾期后，别人的行动不应成为掌柜亲历的往事');
  assert.equal(Visits.answer(restored,ref,0),undefined);
  noCommitments(restored,q.first);audit(restored);
});

test('左耳碗，两次回复、两次读档和不同选择的后果',()=>{
  const s=load(bowlSave),letter=s.post.inbox.find(c=>c.key==='bowl'&&c.step===0),{ref,thread}=letter;
  const broke=load(s);broke.money=0;
  const cost=letter.choices[0].cost;
  assert.ok(cost>0);
  assert.equal(Visits.answer(broke,ref,0),undefined);assert.ok(pending(broke,ref));
  const alternative=load(s),cash=s.money;
  const a=Visits.answer(s,ref,0),b=Visits.answer(alternative,ref,1);
  assert.ok(a&&b);assert.notEqual(a.text,b.text);
  assert.equal(s.money,cash-cost);assert.equal(alternative.money,cash);
  assert.equal(Almanac.get(s,a.ref).cause,ref);
  assert.equal(Visits.answer(s,ref,0),undefined,'不能重复扣款');
  const resumed=load(s);
  const later=t=>t.post.inbox.find(c=>c.thread===thread&&c.step===1);
  for(let d=0;d<120&&!later(s);d++)Game.end(s,-1);
  assert.ok(later(s),'没有收到第二封信');
  Game.skip(resumed,s.day-resumed.day);
  assert.ok(JSON.stringify(resumed)===JSON.stringify(s),'首封回复读档后分歧');
  const {ref:second,cause}=later(s);
  assert.equal(Almanac.get(s,cause).cause,a.ref,'第二封信应接着上次回复后的行动');
  const response=Visits.answer(s,second,0);
  assert.equal(Almanac.get(s,response.ref).cause,second);
  const again=load(s);
  Game.skip(s,180);Game.skip(again,90);Game.skip(again,90);
  assert.ok(JSON.stringify(again)===JSON.stringify(s),'第二封回复读档后分歧');
  assert.ok(records(s).some(e=>e.cause===response.ref&&e.impact&&e.day>Almanac.get(s,response.ref).day));
  audit(s);
});

// 用 1.1 字段白名单重建 JSON 存档。旧档的历史与街谈记录互为副本，
// 不带新编号，也没有第 26 人、隐情、长线来信和新关系字段。
function legacy(){
  const base=start(17),cut=(x,keys)=>Object.fromEntries(keys.split(' ').filter(k=>k in x).map(k=>[k,x[k]]));
  const old=cut(base,'format seed rngState day money rep origin inn guestsSeen visitors stars menu daily food rooms flags opening story event actions');
  old.people=base.people.slice(0,25).map(p=>cut(p,'id sex name born job trait money goal place home genes parents adopted anc family alive spouse partner due end children next bond skill off move other adopting wed since'));
  for(const p of old.people)p.children=p.children.filter(i=>i<25);
  old.links=Object.fromEntries(Object.entries(base.links).filter(([key])=>key.split(':').every(i=>+i<25)).map(([k,v])=>[k,cut(v,'trust love debt')]));
  old.logs=base.logs.filter(e=>e.ids.every(i=>i<25)&&['家事','成亲','人情','姻缘'].includes(e.type)).map(e=>cut(e,'ids text day type'));
  for(const p of old.people)p.history=old.logs.filter(e=>e.ids.includes(p.id));
  // 加入一件仅个人保留的旧事，模拟街谈已滚走的情形。
  old.people[1].history.push({day:-811,type:'人情',ids:[1],text:'年少时第一次押镖。'});
  return clone(old);
}
test('模拟 1.1 存档迁移，外貌、关系、当夜选择和旧记录不变',()=>{
  const old=legacy(),s=load(old);
  assert.equal(s.version,2);assert.equal(s.people.length,old.people.length);
  for(const k of ['rngState','day','money','story','event','links','rooms'])assert.deepEqual(s[k],old[k],k);
  for(const p of s.people){
    const q=old.people[p.id];
    for(const k of ['name','sex','born','genes','parents','children','spouse','partner'])assert.deepEqual(p[k],q[k],k);
    assert.ok(p.ambition&&p.secret&&!p.secret.open&&p.origin);
  }
  assert.equal(s.post.inbox.length,0);
  assert.equal(records(s).length,old.logs.length+1,'旧记录只应恢复一次');
  assert.ok(records(s).some(e=>e.day===-811&&e.ids.includes(1)));
  assert.ok(JSON.stringify(load(s))===JSON.stringify(s),'重复升级应无副作用');
  Game.skip(s,40);
  assert.equal(s.day,40);audit(s);
});
test('几位常客同时有好感时，回访者仍是当初约定的人',()=>{
  for(let seed=0;seed<8;seed++){
    const s=start(seed);
    for(const id of [1,2,3,5]){Sight.meet(s,id,'测试相识');Life.boost(s,id,0,25,30)}
    s.day=29;s.post.next=200;s.post.promise={id:2,day:30};
    Game.end(s,-1);
    assert.equal(s.post.inbox.find(c=>c.key==='heart'&&c.day===30)?.ids[0],2);
  }
});
test('对掌柜隐藏未相识者，同日稍早的旧闻不倒灌',()=>{
  for(let seed=0;seed<12;seed++){
    let s=start(seed);
    assert.deepEqual(s.sight.met,{});
    assert.equal(Game.awake(s).length,0);
    assert.deepEqual(s.event.ids,[0]);assert.equal(s.post.inbox.length,0);
    assert.ok(!Object.keys(s.links).some(k=>k.startsWith('0:')||k.endsWith(':0')));
    assert.ok(s.logs.filter(e=>Sight.visible(s,e)).every(e=>!e.ids.some(Boolean)));
    for(const p of s.people.slice(1)){
      assert.equal(Almanac.forPerson(s,p.id).length,0);
      assert.equal(Scrolls.profile(s,p.id),'');
    }
    Game.end(s,seed%2);assert.equal(Object.keys(s.sight.met).length,1+seed%2);
    const who=Game.awake(s)[0].guest;
    const other=s.sight.locals.find(i=>!Sight.knows(s,i));
    const old=Life.log(s,[who,other],s.people[other].name+'托人送来一枝花。','旧事');
    const unlisted=Life.log(s,[who],s.people[other].name+'摘的花。','家事');
    assert.ok(!Sight.visible(s,old)&&!Sight.visible(s,unlisted));
    Sight.meet(s,other,'桥头','今日在桥头见过'+s.people[other].name+'。');
    s=load(s);
    for(const no of [old.no,unlisted.no]){
      assert.ok(!Sight.visible(s,Almanac.get(s,no)));
      assert.ok(!Almanac.forPerson(s,who).some(e=>e.no===no));
    }
    const both=Life.log(s,[who,other],'新泡的茶。','旧事');assert.ok(Sight.visible(s,both));
    const report=Game.skip(s,30);
    assert.ok(report.news.every(e=>Sight.visible(s,e)));
    assert.ok(records(s).slice(report.first).some(e=>e.veiled&&e.ids.length>1));
    assert.ok(s.post.inbox.every(c=>Sight.allowed(s,c.ids)&&!Sight.privateNames(s,c.body)));
    for(const id of [0,...Object.keys(s.sight.met).map(Number)]){
      for(const mode of ['tree','memo','net']){
        const html=Scrolls.render(s,id,mode);
        assert.ok(!Sight.privateNames(s,html),where(s)+' '+mode);
        for(const v of html.matchAll(/data-go="(?:p|genes|scroll|flip):(\d+)/g))assert.ok(Sight.knows(s,+v[1]));
      }
    }
  }
});
test('出门与引见共用一次机会，见面后才有个人记录',()=>{
  const s=start(5);Game.end(s,0);
  assert.equal(Object.keys(s.sight.met).length,1);
  const first=Game.stroll(s,1);
  assert.ok(first&&first.meeting&&first.ids.includes(0));
  assert.ok(!Game.stroll(s,0));assert.equal(s.day,1);
  Game.skip(s,2);
  const list=Game.introductions(s,4);
  assert.ok(list.length);
  const second=Game.stroll(s,null,4);
  assert.ok(second&&second.ids.includes(4)&&list.some(p=>second.ids.includes(p.id)));
  assert.ok(!Game.stroll(s,2));
  const reloaded=load(s);assert.deepEqual(reloaded.sight,s.sight);
  assert.ok(!Game.stroll(reloaded,1));
});
console.log('灯下人间共 '+checks+' 组回归测试通过。');
