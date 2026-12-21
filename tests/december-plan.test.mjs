import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import ts from 'typescript';
import {decemberMeals,weekdayExtras,drinkingMilk} from '../plan-source/december-menu.mjs';
import {decemberData,prices} from '../plan-source/december-plan.mjs';

const read=name=>readFile(new URL('../app/'+name,import.meta.url),'utf8');
const asModule=code=>'data:text/javascript;base64,'+Buffer.from(code).toString('base64');
const dataURL=asModule(await read('december-data.ts'));
const {december,cookedHistory}=await import(dataURL);
const {weeklySpend}=await import(asModule(await read('weekly-spend.ts')));
const compiled=ts.transpileModule(await read('december-shopping.ts'),{
  compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}
}).outputText;
const {basket,shoppingCSV,initialOptions}=await import(asModule(compiled.replace('./december-data',dataURL)));

test('13 December and the next seven days cover all servings and one fish dinner',()=>{
  assert.deepEqual(december,decemberData);
  assert.equal(december.meals.length,12);
  assert.deepEqual(december.meals.filter(m=>m.type==='Ужин').map(m=>[m.date,m.serves]),
    [[13,3],[14,3],[15,3],[16,3],[17,3],[18,3],[19,2],[20,3]]);
  assert.deepEqual(december.meals.filter(m=>m.type==='Завтрак').map(m=>[m.date,m.serves]),[[13,2],[19,2],[20,2]]);
  const lunch=december.meals.filter(m=>m.type==='Обед');
  assert.equal(lunch.length,1);assert.deepEqual([lunch[0].date,lunch[0].serves,lunch[0].yieldCount],[20,2,4]);
  assert.equal(decemberMeals.filter(m=>m.items.saltedTrout).length,1);
  assert.equal(decemberMeals.filter(m=>m.items.chicken).length,2);
  for(const meal of december.meals){
    assert(meal.amount>0 && meal.energy>0);assert(meal.recipe.steps.length>=3);
    assert.doesNotMatch(meal.recipe.ingredients.join(' '),/пангасиус|белокочан|перловка|фарш из филе/i);
  }
});
test('shopping covers the ingredient ledger once, including pantry choices and two-stage buying',()=>{
  const demand={};
  for(const use of [...decemberMeals,drinkingMilk,weekdayExtras]){
    for(const [id,n] of Object.entries(use.items))demand[id]=(demand[id]??0)+n;
  }
  assert.equal(demand.milk,1400);assert.equal(demand.egg,10);assert.equal(demand.butter,137);
  const primary=basket(initialOptions);
  assert.equal(primary.total,572910);assert.equal(primary.reserve,28700);
  assert.equal(basket(initialOptions,'first').total,105806);
  assert.equal(basket({...initialOptions,extras:false}).total,467913);
  assert.equal(basket({...initialOptions,stockRice:true}).total,572910-9499);
  assert.deepEqual(Object.fromEntries(primary.rows.map(r=>[r.id,r.used])),demand);
  for(const extras of [true,false])for(const stockRice of [true,false])for(const buyBase of [[],['flour','salt','sugar','spices']]){
    const options={extras,stockRice,buyBase};
    const whole=basket(options),first=basket(options,'first'),rest=basket(options,'rest');
    assert.equal(first.total+rest.total,whole.total);
    for(const [idx,r] of whole.rows.entries()){
      assert.equal(r.purchase%prices[r.id].increment,0);
      assert.equal(first.rows[idx].purchase+rest.rows[idx].purchase,r.purchase);
      if(r.closing===null)continue;
      assert.equal(r.opening+r.purchase,r.used+r.closing);
      assert.equal(first.rows[idx].closing,rest.rows[idx].opening);
      assert.equal(rest.rows[idx].closing,r.closing);
    }
    for(const period of ['all','first','rest']){
      const csv=shoppingCSV(options,period);
      assert.equal(csv.charCodeAt(0),0xfeff);
      const rows=csv.trim().split('\r\n').slice(1);
      const current=basket(options,period);
      assert.equal(rows.length,current.purchases.length);
      const cents=rows.reduce((s,line)=>s+Math.round(Number(line.split('";"')[8].replace(',','.'))*100),0);
      assert.equal(cents,current.total);
    }
  }
});
test('confirmed cooking and paid weeks exclude missing amounts and old plans',()=>{
  assert.equal(cookedHistory.length,7);
  for(const record of cookedHistory)assert.equal(record.lines.reduce((s,r)=>s+r.amount,0),record.amount);
  assert.equal(cookedHistory.find(r=>r.title.startsWith('Пицца')).partial,true);
  assert.equal(cookedHistory.find(r=>r.title.startsWith('Творожно-овсяные')).servings,4);
  assert.deepEqual(weeklySpend.slice(0,15).map(w=>w.week),Array.from({length:15},(_,i)=>i+1));
  assert.equal(weeklySpend.slice(0,15).reduce((s,r)=>s+r.amount,0),7217161);
  assert.equal(weeklySpend[14].amount,782710);
});
