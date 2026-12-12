import {writeFile} from 'node:fs/promises';
import {decemberData,portionCost,prices} from './december-plan.mjs';

// Paid units from earlier weeks. Oats and vegetable oil use the original menu estimates.
const olderUnits = {
  drumstick:['Куриные голени','шт.',6,30000], champignons:['Шампиньоны','г',250,8299],
  plum:['Сливы','г',381,6477], oats:['Овсяные хлопья','г',500,10000], oil:['Растительное масло','г',1000,17000],
  pangasius:['Пангасиус','г',1008,36287], greenbeans:['Стручковая фасоль','г',400,12999],
  mustard:['Горчица','г',100,3299], cutlets:['Готовые котлеты','шт.',6,16000],
  puff:['Слоёное тесто','г',500,15499]
};
const archivePrices={...prices};
for(const [id,[name,unit,increment,pricePerIncrementKopecks]] of Object.entries(olderUnits)){
  archivePrices[id]={name,unit,increment,pricePerIncrementKopecks};
}
const batches=[
  {week:5,title:'Банановые панкейки',servings:2,unit:'порция',method:'Пример на двоих',
    note:'Известна замена овсяных панкейков банановыми. Для расчёта взят простой вариант на молоке.',
    items:{banana:300,egg:1,flour:130,milk:150,butter:15}},
  {week:5,title:'Пюре с котлетами и малосольными огурцами',servings:3,unit:'порция',method:'Пример на троих',
    note:'Для оценки взяты три покупные котлеты и домашние малосольные огурцы. Точный выход блюда неизвестен.',
    items:{cutlets:3,potato:600,butter:20,milk:120,cucumber:150,salt:5}},
  {week:4,title:'Яблочная шарлотка',servings:6,unit:'кусок',method:'Пример для пирога 600 г',
    note:'Вес готового пирога известен. Оценка дана для шести кусков по 100 г по примерной рецептуре.',
    items:{apple:350,egg:3,flour:110,sugar:100,butter:5}},
  {week:4,title:'Два яблочных штруделя',servings:12,unit:'кусок',method:'Пример для 1,8 кг',
    note:'Известен общий вес двух штруделей. Для оценки взяты слоёное тесто и яблочная начинка, 12 кусков по 150 г.',
    items:{puff:1000,apple:1200,sugar:60,butter:50}},
  {week:3,title:'Пангасиус с картофелем, фасолью и лимонным соусом',servings:0,unit:'',method:'По рецепту',
    note:'Готовили большую партию. Количество съеденных порций неизвестно. В последующие меню белую рыбу не включаем.',
    items:{pangasius:700,potato:800,greenbeans:400,yogurt:120,lemon:15,mustard:10,oil:15}},
  {week:1,title:'Творожно-овсяные панкейки',servings:4,unit:'порция',method:'Двойная партия',
    note:'Две нормы исходного рецепта, расчётно четыре порции. Для хлопьев и масла взяты оценки старого плана, для пудры — цена сахара.',
    items:{curd:500,oats:160,egg:4,milk:200,banana:300,yogurt:270,plum:200,sugar:20,oil:10}},
  {week:1,title:'Пицца с курицей, грибами и томатами',servings:4,unit:'часть',method:'По основным продуктам',
    note:'Всё блюдо делили на четыре части. Два помидора оценены в 200 г, луковица в 100 г. Для кетчупа и петрушки нет отдельных цен, поэтому сумма частичная.',
    items:{dough:400,drumstick:2,champignons:100,tomato:200,cheese:100,onion:100},partial:true}
];
const cooked=batches.map(({items,...entry})=>{
  const lines=Object.entries(items).map(([id,n])=>({
    label:archivePrices[id].name+' · '+n+' '+archivePrices[id].unit,
    amount:portionCost(id,n,archivePrices)
  }));
  return {...entry,partial:!!entry.partial,amount:lines.reduce((sum,r)=>sum+r.amount,0),lines};
});
const out=new URL('../app/december-data.ts',import.meta.url);
await writeFile(out,'// Generated from plan-source/december-build.mjs.\nexport const december = '+
  JSON.stringify(decemberData,null,2)+';\nexport const cookedHistory = '+JSON.stringify(cooked,null,2)+';\n');
console.log(JSON.stringify({meals:decemberData.meals.length,first:decemberData.first,recipes:decemberData.recipes,
  full:decemberData.total,extras:decemberData.extras,buffer:decemberData.reserve,cooked:cooked.length}));
