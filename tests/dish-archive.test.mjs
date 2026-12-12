import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import ts from 'typescript';

const read=path=>readFile(new URL('../app/'+path,import.meta.url),'utf8');
async function load(path) {
  const output=ts.transpileModule(await read(path),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText;
  return import('data:text/javascript;base64,'+Buffer.from(output).toString('base64'));
}
const {catalog,retailSources}=JSON.parse(await read('dish-costs.json'));
const {baseWeeks}=await load('plan-data.ts');
const {futureMenuWeeks,futureWeekFiveOutcomes}=await load('future-plan-data.ts');
const {novemberMenuWeeks}=await load('november-plan-data.ts');
const {cookedHistory}=await load('december-data.ts');
const plans=[...baseWeeks,...futureMenuWeeks,...novemberMenuWeeks];
const versions=catalog.flatMap(c=>c.variants);
const group=id=>catalog.find(c=>c.variants.some(v=>v.id===id));
const byId=id=>versions.find(v=>v.id===id);

test('every one of 152 menu slots resolves once, including reused servings',()=>{
  const keys=[];
  for(const v of versions){
    if(v.index<0){assert.equal(v.state,'cooked');continue;}
    const meal=plans[v.week-1].meals[v.index];
    assert.equal(v.title,meal.title);
    assert.equal(v.day,meal.day);
    assert.equal(v.type,meal.type);
    assert.equal(v.id,String(v.week)+String.fromCharCode(v.index+97));
    keys.push(v.id);
    if(v.carry){
      const c=v.carry;
      assert.equal(c.title,plans[v.week-1].meals[c.id.at(-1).charCodeAt(0)-97].title);
      keys.push(c.id);
    }
  }
  assert.equal(plans.length,16);
  const target=plans.flatMap(w=>w.meals.map((_,i)=>String(w.number)+String.fromCharCode(97+i)));
  assert.equal(target.length,152);
  assert.deepEqual(keys.sort(),target.sort());
  assert.equal(versions.filter(v=>v.index<0).length,4);
});
test('one card per dish, distinct week variants and title aliases preserved',()=>{
  assert.equal(catalog.length,123);
  const names=catalog.map(c=>c.title.toLowerCase().replaceAll('ё','е').replace(/[^а-яa-z0-9]/g,''));
  assert.equal(new Set(names).size,names.length);
  const originalTitles=new Map();
  for(const c of catalog){
    assert(c.variants.length);
    let prior=17;
    for(const v of c.variants){
      assert(v.week<prior);prior=v.week;
      if(originalTitles.has(v.title))assert.equal(originalTitles.get(v.title),c.title);
      originalTitles.set(v.title,c.title);
    }
  }
  for(const ids of [['3c','5h','9b','12i'],['4a','5a'],['10d','15c','16c'],['9f','11f'],['4apple','14i'],['15e','16e']]){
    assert.deepEqual(group(ids[0]).variants.map(v=>v.id),ids.reverse());
  }
  assert.equal(catalog.filter(c=>c.variants.length>1).length,21);
});
test('costs use integer kopecks, declared yield and separate price provenance',()=>{
  assert.equal(new Set(versions.map(v=>v.id)).size,versions.length);
  for(const v of versions){
    assert(Number.isInteger(v.amount)&&v.amount>0);
    for(const [label,cost,basis,source] of v.lines){
      assert(label&&basis&&Number.isInteger(cost)&&cost>=0);
      if(source)assert.match(retailSources[source],/^https:\/\/lenta\.com\//);
    }
    assert.equal(v.amount,v.lines.reduce((a,l)=>a+l[1],0));
    if(v.count)assert.equal(v.each,Math.round(v.amount/v.count));
    else {assert.equal(v.id,'3d');assert.equal(v.each,null);}
    if(v.carry){
      assert.equal(v.count,4);
      assert.equal(v.carry.added,v.carry.lines.reduce((a,l)=>a+l[1],0));
      assert.equal(v.carry.amount,Math.round(v.amount/2)+v.carry.added);
    }
  }
  assert.equal(byId('8g').carry.added,0);
  assert.equal(byId('3c').lines.find(l=>l[0].startsWith('Кетчуп')),undefined);
  assert.equal(byId('1c').lines.some(l=>l[2].includes('60 г')),true);
  assert.equal(byId('14i').count,6);
  assert.equal(byId('1e').amount,40573+Math.round(11999*80/320)+Math.round(6999*20/50));
});
test('only seven reported dishes are marked cooked, skip reports retained',()=>{
  assert.deepEqual(versions.filter(v=>v.state==='cooked').map(v=>v.title).sort(),cookedHistory.map(c=>c.title).sort());
  for(const c of cookedHistory)if(!c.partial)assert.equal(versions.find(v=>v.title===c.title).amount,c.amount);
  assert.deepEqual(versions.filter(v=>v.state==='skipped').map(v=>v.id).sort(),Object.entries(futureWeekFiveOutcomes).filter(([,v])=>v.outcome==='not_eaten').map(([idx])=>'5'+String.fromCharCode(97+Number(idx))).sort());
});
