import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {weekTwenty as w} from '../plan-source/week-twenty.mjs';
import {decemberMeals} from '../plan-source/december-menu.mjs';
const read=path=>readFile(new URL('../app/'+path,import.meta.url),'utf8');

test('21–27 December published data follows the menu and balances all four variants',async()=>{
  assert.deepEqual(JSON.parse(await read('week-twenty-data.json')),w);
  for(const [index,p] of w.plans.entries()){
    const skipFriday=index%2===1,swap=index>=2;
    assert.deepEqual(p.meals.map(m=>m.date),[21,22,23,24,25,26,26,27,27,27]);
    assert.deepEqual(p.meals.map(m=>m.serves),[2,3,3,3,skipFriday?2:3,2,2,2,2,3]);
    assert.equal(p.meals[0].amount,0);
    assert.equal(p.meals[4].amount>0,!skipFriday);
    assert.equal(p.meals[8].type,'Обед');
    assert.match(p.meals[8].title,/шарлотка/);
    assert.equal(new Set(p.meals.map(m=>m.id)).size,10);
    for(const m of p.meals.filter(m=>m.amount)){
      assert(m.recipe.steps.length>=4&&m.recipe.ingredients.length>=3&&m.energy>0);
      assert(m.recipe.ingredients.every(s=>/\d/.test(s)),m.title);
    }
    const balance=Object.fromEntries(p.stock.map(r=>[r.id,r.left]));
    for(const r of p.stock){
      assert(r.left>=0 && r.left===r.start+r.buy-r.used);
      if(!['carrot','cheese','bulgur','buckwheat','peas','oats','flour','oil','butter','mix','mustard'].includes(r.id))assert.equal(r.left,0,r.id);
    }
    assert.equal(balance.bulgur,swap?0:60);
    assert.equal(balance.peas,swap?470:320);
    assert.equal(balance.buckwheat,300);
    assert.deepEqual([balance.carrot,balance.oil,balance.butter,balance.flour,balance.oats,balance.mustard],[200,skipFriday?80:70,95,550,120,65]);
    assert.equal(p.consumed.turkeymince,600);
    assert.equal(p.consumed.yogurt,360);
    assert.equal(p.consumed.curd,500);
    for(const id of ['milk','pasta','passata','bacon','banana','fishwhole'])assert(!p.consumed[id]);
    assert.deepEqual(p.shopping.map(r=>[r.id,r.weight,r.need,r.left]),[
      ...(skipFriday?[]:[['chicken',450,450,0],['mushrooms',250,250,0],['pita',400,400,0]]),
      ['cheese',180,skipFriday?60:180,skipFriday?120:0],['pork',400,400,0],['mix',400,6,394]]);
    assert.equal(p.buyTotal,skipFriday?44299:93847);
    assert.equal(p.consumed.chicken,skipFriday?424:874);
    assert.equal(p.consumed.egg,3);
    assert.equal(p.consumed.potato,2000);
    assert.equal(p.consumed.cheese,skipFriday?60:180);
    assert.equal(p.consumed.mushrooms,skipFriday?undefined:250);
    assert.equal(p.consumed.pork,400);
    assert.equal(p.consumed.buckwheat,undefined);
    assert.equal(balance.mix,394);
    assert.match(p.meals[5].title,/Сырники/);
    assert.match(p.meals[6].title,/отбивные.*аэрогриля/);
    assert.doesNotMatch(JSON.stringify(p),/кремом|карамелизованным луком/);
    if(!skipFriday)assert.match(p.meals[4].title,/кесадилья/);
    assert.equal(p.total,p.meals.reduce((sum,m)=>sum+m.amount,0));
    assert.match(p.meals[3].recipe.steps.join(' '),/заморозьте/);
    assert.match(p.meals[9].recipe.ingredients.join(' '),/½ смеси четверга/);
  }
  assert.equal(w.purchase.amount,12500);
});
test('all twelve December archive versions resolve to their menu cards and costs',()=>{
  assert.equal(w.additions.length,12);
  assert.deepEqual(w.previous.map(v=>v.meals.length),[2,10]);
  assert.deepEqual(w.additions.filter(v=>v.state==='cooked').map(v=>v.mealId),['2026-12-20-Ужин']);
  assert.equal(w.additions.at(-1).count,4.5);
  const last=w.previous.at(-1).meals.at(-1);
  assert.match(last.recipe.ingredients.join(' '),/280 г.*260 г/);
  assert.doesNotMatch(last.recipe.steps.join(' '),/три порции/);
  assert.equal(decemberMeals.at(-1).items.pasta,210);
  for(const v of w.additions){
    const card=w.previous.find(p=>p.number===v.week).meals[v.index];
    assert.equal(card.id,v.mealId);
    assert.equal(card.amount,v.lines.reduce((a,line)=>a+line[1],0));
    assert.equal(v.each,Math.round(v.amount/v.count));
  }
});
test('December records separate exact amounts, approximations and weeks without reports',async()=>{
  const {weeklySpend,lastExpenses}=await import('data:text/javascript;base64,'+Buffer.from(await read('weekly-spend.ts')).toString('base64'));
  assert.equal(weeklySpend.length,16);
  assert.deepEqual(weeklySpend.filter(w=>w.week>15).map(w=>w.week),[19]);
  assert.equal(lastExpenses.filter(x=>!x.approx).reduce((s,w)=>s+w.amount,0),565892);
  assert.equal(lastExpenses.filter(x=>x.approx).reduce((s,w)=>s+w.amount,0),114500);
  assert.equal(weeklySpend.at(-1).amount,680392);
  assert(weeklySpend.at(-1).partial && weeklySpend.at(-1).approx);
  assert.equal(weeklySpend.reduce((s,w)=>s+w.amount,0),7897553);
});
