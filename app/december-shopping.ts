import {december} from './december-data';

export type MenuCard = typeof december.meals[number];
export type BasketOptions = {extras:boolean; stockRice:boolean; buyBase:string[]};
export type Period = 'all' | 'first' | 'rest';
export const periods:Record<Period,string> = {
  all:'Все 8 дней', first:'На 13 декабря', rest:'Докупить на 14–20 декабря'
};
export const initialOptions:BasketOptions = {extras:true,stockRice:false,buyBase:[]};
export const rubles = (kopecks:number) => new Intl.NumberFormat('ru-RU',{
  style:'currency',currency:'RUB',minimumFractionDigits:2
}).format(kopecks/100);

export function basket(options:BasketOptions,period:Period='all') {
  const rows=december.shopping.map(product=>{
    const required=product.used-(options.extras?0:product.extra);
    const home=product.id==='rice'&&options.stockRice?320:0;
    const base=product.base&&!options.buyBase.includes(product.id);
    const roundToPack=(amount:number)=>base?0:Math.ceil(Math.max(0,amount)/product.step)*product.step;
    const first=roundToPack(product.firstUse-home);
    const all=roundToPack(required-home);
    const purchase=period==='all'?all:period==='first'?first:all-first;
    const used=period==='first'?product.firstUse:period==='rest'?required-product.firstUse:required;
    const opening=period==='rest'?home+first-product.firstUse:home;
    const closing=base?null:opening+purchase-used;
    return {...product,used,opening,closing,purchase,cost:purchase/product.step*product.stepCost};
  });
  const purchases=rows.filter(product=>product.purchase>0);
  const total=purchases.reduce((sum,row)=>sum+row.cost,0);
  return {rows,purchases,total,reserve:Math.ceil(total*0.05/100)*100};
}

export function shoppingCSV(options:BasketOptions,period:Period) {
  const headers=['Отдел','Продукт','Нужно','Есть до покупки','Купить','Единица','Фасовка или шаг','Цена за шаг, ₽','Сумма, ₽','Источник цены','Дата цены'];
  const decimal=(n:number)=>(n/100).toFixed(2).replace('.',',');
  const data=basket(options,period).purchases.map(row=>[
    row.base?'Бакалея':row.group,row.name,row.used,row.opening,row.purchase,row.unit,row.step,
    decimal(row.stepCost),decimal(row.cost),row.sourceName,row.sourceDate||'Дата не указана'
  ]);
  const quote=(x:string|number)=>'"'+String(x).replaceAll('"','""')+'"';
  return '\uFEFF'+[headers,...data].map(line=>line.map(quote).join(';')).join('\r\n')+'\r\n';
}

export function downloadCSV(csv:string,file:string){
  const href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
  const link=document.createElement('a');
  link.href=href;
  link.download=file;
  link.click();
  window.setTimeout(()=>URL.revokeObjectURL(href),30000);
}
