import {calculateNovember} from './november-plan.mjs';
import {weekSixteenPrices} from './week-sixteen-prices.mjs';
import {decemberMeals,decemberPrep,drinkingMilk,weekdayExtras} from './december-menu.mjs';

const names = {
  chicken:'Куриное филе', pork:'Свинина без кости', turkeymince:'Готовый фарш индейки', mince:'Говяжий фарш',
  salt:'Соль', spices:'Перец, паприка, травы и корица', sugar:'Сахар', flour:'Пшеничная мука',
  apple:'Яблоки', pear:'Груши', pepper:'Сладкий перец', mandarin:'Мандарины', banana:'Бананы',
  bread:'Хлеб для тостов', potato:'Картофель', freshlemon:'Лимон', carrot:'Морковь', tomato:'Помидоры',
  onion:'Репчатый лук', juice:'Сок или нектар', milk:'Молоко', curd:'Творог 9%', pasta:'Короткая паста',
  yogurt:'Греческий йогурт', passata:'Пассата', butter:'Сливочное масло', dough:'Дрожжевое тесто'
};
export const prices = Object.fromEntries(Object.entries(weekSixteenPrices).map(([id,price])=>[
  id,{...price,name:names[id]??price.name}
]));
prices.bacon={name:'Бекон', unit:'г', increment:200, pricePerIncrementKopecks:17999, storage:'freeze',
  source:{date:'2026-10-03',name:'Бекон Лента, 200 г'}};

// kcal/g of purchased ingredients, except eggs, which are per piece. Whole fruit includes peel/core loss.
const kcal={egg:72,milk:0.55,tomato:0.18,cheese:3.55,bread:2.55,butter:7.48,pork:1.75,potato:0.70,apple:0.45,
  carrot:0.36,onion:0.36,chicken:1.13,mushrooms:0.25,sourcream:2.06,buckwheat:3.43,turkeymince:1.6,rice:3.5,
  passata:0.3,dough:2.55,mince:2.1,saltedTrout:1.85,cucumber:0.15,yogurt:0.7,freshlemon:0.12,banana:0.60,
  flour:3.34,pepper:0.23,curd:1.59,sugar:4,pasta:3.5,broccoli:0.34,bacon:4.2,salt:0,spices:0};

export function portionCost(id,amount,priceList=prices){
  const price=priceList[id];
  if(!price?.increment || !price.pricePerIncrementKopecks)throw Error('Missing unit price: '+id);
  return Math.round(price.pricePerIncrementKopecks*amount/price.increment);
}
const quantity=(id,n)=>n+' '+prices[id].unit;
const namesByDay=['Вс','Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
const groupNames={
  'Мясо и рыба':['pork','chicken','turkeymince','mince','saltedTrout','bacon'],
  'Молочное и яйца':['egg','milk','cheese','butter','sourcream','yogurt','curd','bar'],
  'Овощи, фрукты и грибы':['potato','carrot','onion','mushrooms','tomato','cucumber','pepper','freshlemon','apple','banana','mandarin','pear'],
  'Хлеб, бакалея и заморозка':['bread','dough','rice','buckwheat','pasta','passata','broccoli','juice'],
  'Проверить в шкафу':['flour','sugar','salt','spices']
};
const groups=Object.entries(groupNames).flatMap(([group,ids])=>ids.map(id=>({group,id})));

export function getRecipe(meal){
  const yieldCount=meal.yieldPortions??meal.portions;
  const entries=Object.entries(meal.items);
  const energy=Math.round(entries.reduce((sum,[id,n])=>sum+n*kcal[id],0)/yieldCount);
  const amount=entries.reduce((sum,[id,n])=>sum+portionCost(id,n),0);
  const seasoning=meal.type==='Обед'||(meal.day===20 && meal.type==='Завтрак')?'Корица':
    meal.day===16?'Сушёные травы':[13,15,19].includes(meal.day)&&meal.type==='Ужин'?'Паприка':'Чёрный перец';
  const ingredients=entries.map(([id,n])=>(id==='spices'?seasoning:prices[id].name)+' — '+quantity(id,n));
  const portions=meal.yieldPortions?'1 пирог · 8 кусков':meal.portions+' порции';
  return {id:'2026-12-'+meal.day+'-'+meal.type,date:meal.day,day:namesByDay[meal.day-13],type:meal.type,
    title:meal.title,minutes:meal.minutes,serves:meal.portions,yieldCount,energy,amount,
    batch:(meal.yieldPortions?'4 порции · 2 к обеду':portions)+' · ≈ '+energy+' ккал на порцию',
    recipe:{time:meal.minutes+' мин',portions,ingredients,steps:meal.steps,note:meal.note??''}};
}
const datedMeals=decemberMeals.map(m=>({...m,day:m.day+' дек. ·'}));
const firstMeals=datedMeals.slice(0,2);
const core=(meals,extras,milk)=>calculateNovember({
  weeksToPlan:[{number:19,label:'13–20 декабря',meals}],openingStock:{},prices,
  extras:extras??{title:'',items:{}},additionalUses:{19:milk?[drinkingMilk]:[]}
}).weeks[0];
export const complete=core(datedMeals,weekdayExtras,true);
export const first=core(firstMeals,null,false);
export const dishesOnly=core(datedMeals,null,true);
const firstById=new Map(first.rows.map(row=>[row.id,row]));

export const shopping=groups.flatMap(({group,id})=>{
  const row=complete.rows.find(r=>r.id===id);
  if(!row)return [];
  const price=prices[id], sunday=firstById.get(id);
  const extra=weekdayExtras.items[id]??0;
  const units=(amount)=>Math.ceil(amount/price.increment)*price.increment;
  const firstPack=units(sunday?.used??0);
  const allPacks=units(row.used);
  return [{id,group,name:price.name,unit:price.unit,step:price.increment,stepCost:price.pricePerIncrementKopecks,
    sourceDate:price.source?.date??'',sourceName:price.source?.name??'',used:row.used,firstUse:sunday?.used??0,
    firstPack,allPacks,extra,base:row.household, allocations:row.alloc.map(([title,n])=>title+' · '+quantity(id,n))}];
});
if(shopping.length!==complete.rows.length||shopping.some(r=>!r.stepCost))throw Error('Missing price or department');
export const decemberData={
  meals:decemberMeals.map(getRecipe),shopping,prep:decemberPrep,
  total:complete.foodKopecks,reserve:complete.bufferKopecks,first:first.foodKopecks,
  recipes:dishesOnly.foodKopecks,extras:complete.foodKopecks-dishesOnly.foodKopecks
};
