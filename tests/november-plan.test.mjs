import {menuWeeks as travelMenus,pricesForWeek as travelPricesForWeek,weekSixteenPrices as travelPrices,weekSixteenStock,fridge16,weekSixteen,week16MealsOnly,flightIncrementKopecks,extrasIncrementKopecks,forecast as travelForecast,actual15} from '../plan-source/november-from-week16.mjs';
import test from 'node:test';
import {menuWeeks as latestMenus,pricesForWeek,weekFifteenPrices as latestPrices,weekFifteenStock,week15MealsOnly,forecast as latestForecast,actual14,householdMilk15} from '../plan-source/november-from-week15.mjs';
import {activeMenus,planningPrices,weekFourteenStock,currentPrices,actual13,currentForecast as activeForecast,week14MealsOnly} from '../plan-source/november-current.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import ts from 'typescript';
import {novemberWeeks,novemberPrices,novemberOpeningStock,novemberExtras,calculateNovember} from '../plan-source/november-plan.mjs';

test('four November weeks contain 24 dinners for three and 12 meals for two',()=>{
 assert.deepEqual(novemberWeeks.map(w=>[w.number,w.start,w.end]),[[13,'2026-11-02','2026-11-08'],[14,'2026-11-09','2026-11-15'],[15,'2026-11-16','2026-11-22'],[16,'2026-11-23','2026-11-29']]);
 for(const w of novemberWeeks){
  assert.equal(w.meals.length,w.number===13?10:9);
  assert.deepEqual(w.meals.filter(m=>!m.yieldPieces).map(m=>m.portions),[3,3,3,3,3,2,2,2,3]);
  for(const m of w.meals){assert(m.steps.length>=5);assert(!/капуст|перлов|печ[её]ночн.*олад|индейк.*горох/i.test(m.title));for(const [id,n] of Object.entries(m.items)){assert(n>0&&Number.isFinite(n));assert(novemberPrices[id],id);}}
 }
 assert.equal(new Set(novemberWeeks.flatMap(w=>w.meals.map(m=>m.id))).size,37);
});
test('every weekly purchase balances inventory, whole packs, recipe demand and integer kopecks',()=>{
 for(const useProjectedStock of [true,false]){
  const result=calculateNovember({useProjectedStock});
  let last=useProjectedStock?novemberOpeningStock:{};let total=0;
  for(const [i,w] of result.weeks.entries()){
   const demand={...novemberExtras.items};for(const m of novemberWeeks[i].meals)for(const [id,n] of Object.entries(m.items))demand[id]=(demand[id]||0)+n;
   let food=0;const next={};
   for(const r of w.rows){const p=novemberPrices[r.id];assert.equal(r.used,demand[r.id]||0,r.id);
    if(r.household){assert.equal(r.opening,null);assert.equal(r.closing,null);assert.equal(r.costKopecks,0);continue;}
    assert.equal(r.opening,last[r.id]||0);assert.equal(r.opening+r.purchase-r.used,r.closing);assert(r.closing>=0);assert.equal(r.purchase%p.increment,0);
    const n=r.purchase/p.increment;if(n>0&&p.pricePerIncrementKopecks===null){assert.equal(r.costKopecks,null);assert(w.unknownPurchases.includes(r.id));}else{assert.equal(r.costKopecks,n*p.pricePerIncrementKopecks);assert(Number.isInteger(r.costKopecks));}food+=r.costKopecks;next[r.id]=r.carryForward;
    if(p.storage==='weekly')assert.equal(r.carryForward,0);
   }
   assert.equal(w.foodKopecks,food);assert.equal(w.bufferKopecks,Number((BigInt(food)*5n+9999n)/10000n)*100);assert.equal(w.totalKopecks,food+w.bufferKopecks);total+=w.totalKopecks;last=next;
  }
  assert.equal(result.totalKopecks,total);assert.equal(result.totalKopecks,result.foodKopecks+result.bufferKopecks);
 }
});
test('known scenario totals, unknown household prices and conditional base stay distinct',()=>{
 const withStock=calculateNovember(),without=calculateNovember({useProjectedStock:false});
 assert.deepEqual(withStock.weeks.map(w=>w.totalKopecks),[380885,540940,487795,456316]);
 assert.equal(withStock.totalKopecks,1865936);assert.equal(withStock.hasUnpricedPurchases,false);assert.equal(without.hasUnpricedPurchases,true);assert.deepEqual(without.weeks[0].unknownPurchases.sort(),["cutlets","oats","semolina"]);
 assert.deepEqual(withStock.baseNeeds.map(r=>r.id).sort(),["oil","spices","sugar"]);
 assert(withStock.conditionalPricedBaseKopecks>0);assert.deepEqual(withStock.unpricedBase,["oil"]);
 assert.equal(novemberPrices.oil.pricePerIncrementKopecks,null);assert.equal(novemberPrices.salt.pricePerIncrementKopecks,5000);assert.equal(novemberPrices.salt.source,null);assert(novemberPrices.salt.estimateSource.url);
 assert.throws(()=>calculateNovember({stockOverrides:{pork:-1}}));assert.throws(()=>calculateNovember({stockOverrides:{unknown:100}}));
 assert.equal(calculateNovember({stockOverrides:{bulgur:0}}).weeks[0].rows.find(r=>r.id==='bulgur').opening,0);
});
test('receipt forms and quantities do not turn whole fish into fillets or unknown bags into grams',()=>{
 assert.match(novemberPrices.fishwhole.name,/целая/);assert.equal(novemberPrices.fishwhole.source.unit,'kg');
 assert.equal(novemberPrices.bulgur.increment,400);assert.equal(novemberPrices.bulgur.source.date,'2026-10-25');
 assert.equal(novemberPrices.milk.unit,'мл');assert.equal(novemberPrices.milk.source.unit,'l');assert.equal(novemberPrices.milk.storage,'freeze');
 assert.equal(novemberPrices.corn.increment,340);assert.match(novemberPrices.corn.name,/заливк/);
 const fishMeals=novemberWeeks.flatMap(w=>w.meals).filter(m=>m.items.fishwhole);assert.equal(fishMeals.length,1);for(const m of fishMeals){assert.equal(m.items.fishwhole,1000);assert.match(m.note,/не 1 кг филе/);}
 for(const [id,p] of Object.entries(novemberPrices)){if(p.pricePerIncrementKopecks===null||p.estimateSource)continue;assert(p.source?.observationId,id);assert(p.source.paidKopecks>0&&p.source.quantity>0);assert(Number.isInteger(p.pricePerIncrementKopecks));}
});
test('native recipe amounts and generated shopping use the same November source',async()=>{
 const source=await readFile(new URL('../app/november-plan-data.ts',import.meta.url),'utf8');const js=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText;
 const generated=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
 assert.equal(generated.novemberTotal,travelForecast.cycleKopecks/100);
 for(const [i,w] of generated.novemberMenuWeeks.entries()){for(const [j,m] of w.meals.entries()){const raw=travelMenus[i].meals[j],prices=travelPricesForWeek(w);assert.equal(m.recipe.portions,raw.yieldPieces?`1 пирог (${raw.yieldPieces} кусочков)`:raw.portions+' порции');assert.deepEqual(m.recipe.steps,raw.steps);assert.deepEqual(m.recipe.ingredients,Object.entries(raw.items).map(([id,n])=>prices[id].name+' — '+n+' '+prices[id].unit));}}
 const html=await readFile(new URL('../public/november-plan.html',import.meta.url),'utf8');assert(html.includes('id="use-stock"'));assert(html.includes('id="all-csv"'));assert(!html.includes('/*MODEL*/'));assert.doesNotMatch(html,/check\.yandex|nutrition-memory|E:\\|fn=|fpd=/i);
});
test('downloaded CSV has a UTF-8 BOM, real newlines and the selected stock scenario',async()=>{
 const html=await readFile(new URL('../public/november-plan.html',import.meta.url),'utf8');
 const start=html.indexOf('function csv(weeks,'),end=html.indexOf('function download(',start);assert(start>0&&end>start);
 const csv=new Function('novemberPrices','calculation',html.slice(start,end)+';return csv(calculation.weeks);');
 const calculation=travelForecast,text=csv(travelPrices,calculation);
 assert.equal(text.charCodeAt(0),0xfeff);assert(!text.includes('\\r\\n'));
 assert.equal(text.split('\r\n').length,1+calculation.weeks.reduce((n,w)=>n+w.rows.filter(r=>r.purchase>0).length,0));
 assert(text.includes('Остатки на 23 ноября'));assert(!text.includes('Расчётный перенос'));

});

test('actual week13 inventory, baking and week12 reported purchases stay separate',async()=>{
 const {weekTwelvePurchases,weekTwelveExtras,weekTwelveHousehold,weekTwelveReportedTotal}=await import('../plan-source/week-twelve-actual.mjs');
 assert.equal(weekTwelvePurchases.length,27);assert.equal(weekTwelveExtras.length,10);assert.equal(weekTwelveHousehold.length,2);
 const sum=rows=>Math.round(rows.reduce((n,r)=>n+r.amount,0)*100);
 assert.equal(sum(weekTwelvePurchases),368353);assert.equal(sum(weekTwelveExtras),140000);assert.equal(sum(weekTwelveHousehold),27898);assert.equal(weekTwelveReportedTotal,5083.53);
 assert.equal(weekTwelveExtras.filter(r=>r.name.startsWith('Зефир')).length,2);
 assert.equal(novemberOpeningStock.bulgur,180);assert.equal(novemberOpeningStock.cutlets,120);assert.equal(novemberOpeningStock.pork,485);
 const w=calculateNovember().weeks[0],row=id=>w.rows.find(r=>r.id===id);
 for(const id of ['bulgur','cutlets','curd','milk','pork','mince','passata','carrot','pepper','cucumber','mushrooms','freshlemon','flour','oats','semolina'])assert.equal(row(id).purchase,0,id);
 assert.equal(row('salt').purchase,1000);assert.equal(row('peas').closing,680);assert.equal(row('milk').closing,500);assert.equal(row('flour').closing,590);
 const baking=novemberWeeks[0].meals.filter(m=>m.yieldPieces);assert.equal(baking.length,1);assert.equal(baking[0].portions,2);assert.equal(baking[0].items.pear,600);assert.equal(row('pear').used,1300);
});


test('fish frequency is at most once per 14 days and week13 lunch is the one baked pie',()=>{
 const dayOffset={Пн:0,Вт:1,Ср:2,Чт:3,Пт:4,Сб:5,Вс:6},dayMs=86400000;
 const fishDates=novemberWeeks.flatMap(w=>w.meals.filter(m=>Object.keys(m.items).some(id=>id.startsWith('fish'))).map(m=>Date.parse(w.start)+dayOffset[m.day]*dayMs)).sort((a,b)=>a-b);
 const dates=[Date.parse('2026-10-30'),...fishDates]; // Previous planned fish dinner; not a claim of cooking.
 for(let i=1;i<dates.length;i++)assert((dates[i]-dates[i-1])/dayMs>=14);
 assert.deepEqual(fishDates.map(t=>new Date(t).toISOString().slice(0,10)),['2026-11-20']);
 const plan=novemberWeeks[0],purchase=calculateNovember().weeks[0],row=id=>purchase.rows.find(r=>r.id===id);
 assert(plan.meals.every(m=>!Object.keys(m.items).some(id=>id.startsWith('fish'))));
 assert(!row('fishwhole'));assert.equal(row('turkey').purchase,480);assert.equal(row('turkey').costKopecks,41999);
 assert.equal(row('sourcream').used,180);assert.equal(row('sourcream').purchase,180);assert.equal(row('freshlemon').closing,140);
 const sunday=plan.meals.filter(m=>m.day==='Вс');assert.deepEqual(sunday.map(m=>m.type),['Завтрак','Обед','Ужин']);
 assert.deepEqual(sunday.map(m=>m.portions),[2,2,3]);assert.equal(sunday[1].yieldPieces,6);assert.equal(sunday[1].leftoverPieces,2);
 assert.equal(plan.meals.filter(m=>m.id==='n13-baking').length,1);assert.equal(row('pear').used,1300);assert.equal(row('flour').used,210);assert.equal(row('egg').used,9);
});


test('mince is bought as mince, never made from fillets, and prices match the purchased pack',()=>{
 const p=novemberPrices.turkeymince;
 assert.equal(p.increment,450);assert.equal(p.pricePerIncrementKopecks,24999);
 assert.equal(p.source.observationId,'legacy-expense-53');assert.equal(p.source.date,'2026-08-22');assert.equal(p.source.quantity,450);assert.equal(p.source.unit,'g');
 const m13=novemberWeeks[0].meals.find(m=>m.id==='n13-3'),m16=novemberWeeks[3].meals.find(m=>m.id==='n16-0');
 for(const m of [m13,m16]){assert.equal(m.items.turkeymince,450);assert.equal(m.items.chicken,undefined);assert.equal(m.items.turkey,undefined);assert(m.steps.some(s=>s.includes('покупного сырого фарша')));assert.equal(m.portions,3);}
 for(const w of novemberWeeks)for(const m of w.meals)for(const step of m.steps)assert.doesNotMatch(step,/(?:куриц|индейк|филе|мяс)[^.,;]{0,80}(?:измельчите|прокрутите|мелко порубите)|измельчите[^.]{0,80}в фарш|мясорубк/iu,m.id);
 const calc=calculateNovember();for(const i of [0,3]){const r=calc.weeks[i].rows.find(r=>r.id==='turkeymince');assert.equal(r.used,450);assert.equal(r.purchase,450);assert.equal(r.costKopecks,24999);assert.equal(r.closing,0);}
 const chicken=calc.weeks[0].rows.find(r=>r.id==='chicken');assert.equal(chicken.used,900);assert.equal(chicken.purchase,900);
 const oats=novemberWeeks[0].meals.find(m=>m.id==='n13-7');assert(oats.steps[0].includes('разомните вилкой'));assert.equal(oats.items.oats,120);assert.equal(oats.items.milk,250);
});

test('week 14 uses measured stock instead of projections; all milk and bread consumed early',()=>{
 const w=activeMenus[1],calc=activeForecast.weeks[0],row=id=>calc.rows.find(r=>r.id===id);
 assert.deepEqual(w.meals.filter(m=>m.items.milk).map(m=>[m.day,m.items.milk]),[['Пн',500],['Вт',400]]);
 assert.deepEqual(w.meals.filter(m=>m.items.yogurt).map(m=>[m.day,m.items.yogurt]),[['Пн',150],['Вт',100]]);
 assert.equal(w.meals[0].items.bread,260);assert.equal(w.meals[0].items.chicken,280);
 for(const [id,n] of Object.entries(weekFourteenStock))assert.equal(row(id).opening,n,id);
 assert.equal(row('rice').opening,8*60);assert.equal(row('pork').used,215);assert.equal(row('cutlets').used,120);
 assert.deepEqual(w.meals.filter(m=>m.day==='Вс').map(m=>[m.type,m.portions]),[['Завтрак',2],['Обед',2],['Ужин',3]]);
 assert.deepEqual(w.meals.filter(m=>m.type==='Ужин').map(m=>m.portions),[3,3,3,3,3,2,3]);
 assert(w.meals.every(m=>m.steps.length>=4&&!/рыб|капуст|перлов/i.test(m.title)));
 for(const id of ['milk','bread','turkeymince','yogurt','cutlets','pork','rice','broccoli','apple','freshlemon','onion','peas','oats','semolina','pasta','tomato','ginger'])assert.equal(row(id).purchase,0,id);
 for(const id of ['milk','bread','turkeymince','yogurt','cutlets','pork','broccoli','apple','freshlemon','onion','tomato'])assert.equal(row(id).closing,0,id);
 const lunch=w.meals.find(m=>m.day==='Вс'&&m.type==='Обед');
 assert.equal(lunch.title,'Шарлотка с яблоками');
 assert.equal(lunch.items.apple,450);
 assert.equal(lunch.items.egg,3);
 assert.equal(row('apple').used,710);
 const eggs=row('egg');
 assert.deepEqual([eggs.used,eggs.opening,eggs.purchase,eggs.closing,eggs.costKopecks],[7,4,10,7,12999]);
 assert.equal(row('chicken').purchase,750);assert.equal(row('chicken').used,1030);assert.equal(row('peas').closing,480);
 assert.equal(row('flour').opening,null);assert.equal(row('flour').used,213);assert.equal(row('salt').opening,null);
});
test('November actuals, core basket and extras reconcile without double counting',()=>{
 assert.deepEqual(actual13.rows.map(r=>r.kopecks),[299917,42166,58968,100000]);assert.equal(actual13.foodKopecks,501051);
 const w=activeForecast.weeks[0];assert.equal(week14MealsOnly.foodKopecks,130383);assert.equal(w.foodKopecks,204780);assert.equal(w.bufferKopecks,10300);assert.equal(w.totalKopecks,215080);
 assert.equal(activeForecast.cycleKopecks,actual13.foodKopecks+activeForecast.weeks.reduce((sum,w)=>sum+w.totalKopecks,0));
 assert.equal(activeForecast.hasUnpricedPurchases,false);
 let stock=weekFourteenStock;
 for(const [i,week] of activeForecast.weeks.entries()){
  const demand={...novemberExtras.items},next={};for(const m of activeMenus[i+1].meals)for(const [id,n] of Object.entries(m.items))demand[id]=(demand[id]||0)+n;
  for(const r of week.rows){assert.equal(r.used,demand[r.id]||0,r.id);if(r.household)continue;
   assert.equal(r.opening,stock[r.id]||0);assert.equal(r.opening+r.purchase-r.used,r.closing);
   const p=currentPrices[r.id];assert.equal(r.purchase%p.increment,0);if(r.purchase)assert.equal(r.costKopecks,(r.purchase/p.increment)*p.pricePerIncrementKopecks);
   next[r.id]=r.carryForward;
  }stock=next;
 }
 assert.equal(currentPrices.turkeymince.source.date,'2026-11-01');assert.equal(currentPrices.turkeymince.pricePerIncrementKopecks,19999);assert.equal(currentPrices.salt.source.paidKopecks,5499);
});

test('November 16 pantry replaces the projection and the milk reserved for drinking is counted once',()=>{
 const week=latestMenus[2],w=latestForecast.weeks[0],rows=Object.fromEntries(w.rows.map(r=>[r.id,r]));
 assert.deepEqual(week.meals.filter(m=>m.type==='Ужин').map(m=>m.portions),[3,3,3,3,3,2,3]);
 assert.deepEqual(week.meals.filter(m=>m.day==='Вс').map(m=>[m.type,m.portions]),[['Завтрак',2],['Обед',2],['Ужин',3]]);
 assert.equal(week.meals.filter(m=>m.type==='Ужин'&&m.items.chicken).length,2);
 assert.deepEqual(latestMenus.flatMap(w=>w.meals.filter(m=>m.items.fishwhole||m.items.saltedPinkSalmon).map(m=>[w.number,m.day])),[[15,'Пт']]);
 assert(!rows.fishwhole);
 const soup=week.meals.find(m=>m.day==='Ср'),fish=week.meals.find(m=>m.day==='Пт');
 assert.match(soup.title,/Гороховый суп/);assert.deepEqual([soup.items.peas,soup.items.smokedRibs,soup.items.carrot],[200,500,120]);
 assert.deepEqual([fish.items.saltedPinkSalmon,fish.items.rice,fish.items.broccoli,fish.items.bread,fish.items.leafLettuce],[300,180,400,90,1]);
 assert.deepEqual([rows.smokedRibs.purchase,rows.smokedRibs.costKopecks,rows.leafLettuce.purchase,rows.leafLettuce.costKopecks],[500,39999,1,6999]);
 assert.deepEqual([rows.saltedPinkSalmon.purchase,rows.saltedPinkSalmon.costKopecks,rows.bread.purchase],[300,50997,330]);
 assert.equal(latestPrices.smokedRibs.source.date,'2026-09-12');assert.equal(latestPrices.leafLettuce.source.date,'2026-08-29');
 assert(!latestPrices.saltedPinkSalmon.source);assert.equal(latestPrices.saltedPinkSalmon.estimateSource.retailer,'Перекрёсток');
 for(const [id,n] of Object.entries(weekFifteenStock))assert.equal(rows[id].opening,n,id);
 for(const id of ['egg','sourcream','cheese','passata','freshlemon','tomato','cutlets','carrot','potato','pasta','rice']){
  assert.equal(rows[id].purchase,0,id);assert.equal(rows[id].closing,0,id);
 }
 assert.deepEqual([rows.rice.used,rows.cutlets.used,rows.peas.closing,rows.oats.closing,rows.semolina.closing],[180,120,480,120,120]);
 assert.deepEqual([rows.butter.opening,rows.butter.purchase,rows.butter.used,rows.butter.closing],[0,180,114,66]);
 const milkForFood=week.meals.reduce((sum,m)=>sum+(m.items.milk||0),0);
 assert.equal(milkForFood,960);assert.equal(householdMilk15.items.milk,440);assert.equal(rows.milk.purchase,1400);
 assert.equal(rows.milk.used,milkForFood+440);assert.equal(rows.milk.closing,0);
 assert.deepEqual(w.rows.filter(r=>r.household).map(r=>r.id).sort(),['salt','spices','sugar']);
});
test('week 14 receipts and week 15 purchases reconcile independently in kopecks',()=>{
 assert.deepEqual([actual14.receiptsKopecks,actual14.extraKopecks,actual14.foodKopecks],[316931,19000,335931]);
 assert.equal(week15MealsOnly.foodKopecks,333927);
 const w=latestForecast.weeks[0];
 assert.deepEqual([w.foodKopecks,w.bufferKopecks,w.totalKopecks],[438924,22000,460924]);
 assert.deepEqual(latestForecast.weeks.map(w=>w.number),[15,16]);
 let stock=weekFifteenStock;
 for(const [i,planned] of latestForecast.weeks.entries()){
  const demand={...novemberExtras.items};if(i===0)demand.milk=(demand.milk||0)+householdMilk15.items.milk;
  for(const meal of latestMenus[i+2].meals)for(const [id,n] of Object.entries(meal.items))demand[id]=(demand[id]||0)+n;
  const next={};
  for(const r of planned.rows){
   assert.equal(r.used,demand[r.id]||0,r.id);if(r.household)continue;
   assert.equal(r.opening,stock[r.id]||0,r.id);assert.equal(r.opening+r.purchase-r.used,r.closing,r.id);
   const p=latestPrices[r.id];assert.equal(r.purchase%p.increment,0);if(r.purchase)assert.equal(r.costKopecks,(r.purchase/p.increment)*p.pricePerIncrementKopecks);
   next[r.id]=r.carryForward;
  }stock=next;
  assert.equal(planned.unknownPurchases.length,0);assert.equal(planned.foodKopecks,planned.rows.reduce((a,r)=>a+r.costKopecks,0));
 }
 assert.equal(latestForecast.cycleActualKopecks,actual13.foodKopecks+actual14.foodKopecks);
 assert.equal(latestForecast.cycleKopecks,1839630);
});

test('short week clears the fridge, uses the fish in one salad and preserves intact freezer portions',()=>{
 const weekly=travelForecast.weeks[0],rows=Object.fromEntries(weekly.rows.map(row=>[row.id,row]));
 assert.deepEqual(weekSixteen.meals.map(m=>[m.day,m.type,m.portions]),[
  ['Пн','Ужин',3],['Вт','Ужин',3],['Ср','Ужин',3],['Чт','Ужин',3],['Пт','Ужин',3],
  ['Сб','Завтрак',2],['Сб','Ужин',2],['Сб','В дорогу',2]]);
 for(const id of [...fridge16,'saltedTrout','onion','potato','beef','pork','buckwheat']){
  assert.equal(rows[id].used,weekSixteenStock[id],id);assert.equal(rows[id].closing,0,id);assert.equal(rows[id].purchase,0,id);
 }
 const friday=weekSixteen.meals[4];assert.deepEqual(['saltedTrout','rice','broccoli','bread','leafLettuce'].map(id=>friday.items[id]),[385,180,400,90,1]);
 assert.equal(weekSixteen.meals.filter(m=>m.items.saltedTrout).length,1);
 assert.deepEqual([rows.smokedRibs.used,rows.smokedRibs.closing,rows.cutlets.closing],[430,435,120]);
 assert.deepEqual([rows.bulgur.closing,rows.peas.closing,rows.rice.closing,rows.oats.closing,rows.semolina.closing],[60,485,320,50,220]);
 assert.equal(rows.egg.used,10);assert.equal(rows.egg.closing,0);
 for(const id of ['sourcream','bread','carrot','broccoli','leafLettuce','freshlemon','mandarin','fruitDrink','bar'])assert.equal(rows[id].closing,0,id);
 assert.equal(weekly.rows.filter(r=>r.purchase>0).length,12);
 assert.deepEqual([week16MealsOnly.foodKopecks,flightIncrementKopecks,extrasIncrementKopecks,weekly.foodKopecks,weekly.bufferKopecks,weekly.totalKopecks],[63324,3699,46597,113620,5700,119320]);
 assert.equal(weekly.rows.reduce((s,r)=>s+r.costKopecks,0),weekly.foodKopecks);
 assert.deepEqual(actual15.rows.map(r=>r.kopecks),[683424,52288,46998]);
 for(const r of actual15.rows)assert.equal(r.items.reduce((s,i)=>s+i.kopecks,0),r.kopecks);
 assert.equal(actual15.rows[1].evidence,'sum_of_visible_lines');assert.equal(actual15.foodKopecks,782710);
 assert.equal(travelForecast.cycleKopecks,1739012);
});
