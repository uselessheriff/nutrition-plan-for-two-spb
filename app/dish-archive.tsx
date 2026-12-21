import {useState, type MouseEvent} from 'react';
import weekTwenty from './week-twenty-data.json';
import {rubles, downloadCSV, type MenuCard} from './december-shopping';
import {formatPlanWeekRange, PLAN_WEEK_RANGES} from './plan-calendar';
import data from './dish-costs.json';

type Line=[label:string, amount:number, basis:string, source:string];
type Version={
  id:string; mealId?:string; week:number; index:number; title:string; state:'cooked'|'planned'|'skipped';
  type:string; day:string; note:string; amount:number; each:number|null;
  count:number; unit:string; lines:Line[];
  carry?:{id:string;day:string;type:string;title:string;amount:number;added:number;lines:Line[]};
};
type Dish={title:string;variants:Version[]};
type OpenRecipe=(week:number, index:number, target:HTMLButtonElement)=>void;
type Props={current:MenuCard[];cooked:string[]; openMeal:(meal:MenuCard,event:MouseEvent<HTMLButtonElement>)=>void; openRecipe:OpenRecipe};
const {catalog:original,retailSources}=data as unknown as {catalog:Dish[];retailSources:Record<string,string>};
const catalog=original.map(d=>({...d,variants:[...d.variants]}));
const groups:Record<string,[string,string]>={
  dec2:['Курица с грибами в молочном соусе и гречка','Курица с грибами и гречкой'],
  dec4:['Пицца с курицей, грибами и томатами','Пицца с курицей и томатами'],
  dec7:['Банановые панкейки','Банановые панкейки']
};
for(const variant of weekTwenty.additions as unknown as Version[]){
  const [key,title]=groups[variant.id]??[variant.title,variant.title];
  const dish=catalog.find(row=>row.title===key);
  if(dish){dish.title=title;dish.variants.unshift(variant);}
  else catalog.push({title,variants:[variant]});
}
const normalize=(value:string)=>value.toLowerCase().replaceAll('ё','е').replace(/[^а-яa-z0-9]+/g,' ').trim();
const matches=(value:string,terms:string[])=>terms.every(t=>normalize(value).includes(t));
const status={cooked:'Готовили',planned:'В меню',skipped:'Не готовили'};
const range=(n:number)=>n===18?"13 декабря":formatPlanWeekRange(PLAN_WEEK_RANGES[n-1]).replace(' 2026','');
const per=(v:Version)=>v.each===null?'Выход неизвестен':rubles(v.each)+' за '+v.unit;
const units=(v:Version)=>v.count?(v.unit==='кусок'?v.count+(v.count===4?' куска':' кусков'):(v.count===4.5?'≈ 4,5':v.count)+' порции'):'Выход неизвестен';
const weeks=(vs:Version[])=>[...new Set(vs.map(v=>v.week))].sort((a,b)=>a-b).join(', ');
const price=(n:number)=>(n/100).toFixed(2).replace('.',',');
function csv(rows:Dish[]){
  const header=['Блюдо','Недели','Неделя расчёта','За блюдо, ₽','Выход','За порцию или кусок, ₽','Версии и стоимость'];
  const values=rows.map(({title,variants})=>{
    const v=variants[0];
    return [title,weeks(variants),String(v.week),price(v.amount),units(v),v.each===null?'':price(v.each),
      variants.map(item=>['Нед. '+item.week,item.title,status[item.state],rubles(item.amount),per(item)].join(' · ')).join(' | ')];
  });
  return '\uFEFF'+[header,...values].map(line=>line.map(field=>'"'+field.replaceAll('"','""')+'"').join(';')).join('\r\n')+'\r\n';
}
function Costs({lines}:{lines:Line[]}){
  return <div className="ingredient-costs">{lines.map(([label,amount,basis,source],i)=>
    <div key={i}><span>{label}<small>{source&&retailSources[source]?
      <a href={retailSources[source]} target="_blank" rel="noopener noreferrer">{basis}</a>:basis}</small></span><b>{rubles(amount)}</b></div>)}</div>;
}

function Variant({v,only,openRecipe}:{v:Version;only:boolean;openRecipe:OpenRecipe}){
  const carry=v.carry;
  return <article className="archive-version" data-version={v.id}>
    <div className="version-caption"><span>Неделя {v.week} · {range(v.week)} · {v.day&&v.day+' · '}{v.type}</span>
      <span className={'archive-state '+v.state}>{status[v.state]}</span></div>
    <h3>{v.title}</h3>
    <div className="version-total"><strong>{rubles(v.amount)} за всё блюдо</strong>
      {v.count>0&&<span>{units(v)} · {per(v)}</span>}
      {v.index>=0&&<button type="button" onClick={event=>openRecipe(v.week,v.index,event.currentTarget)}>Открыть рецепт</button>}
    </div>
    {v.note&&<p>{v.note}</p>}
    <details className="price-breakdown" open={only||undefined}>
      <summary>Стоимость ингредиентов</summary><Costs lines={v.lines}/>
    </details>
    {carry&&<div className="carry-portion">
      <strong>{carry.day} · {carry.type} · {carry.title}</strong>
      <p>Половина готового блюда{carry.added?' с дополнениями':''} на двоих — {rubles(carry.amount)}.
      {' '}{carry.added?'Из них на дополнения ушло '+rubles(carry.added)+'.':'Дополнительных продуктов нет.'} Само блюдо учтено один раз.</p>
      <Costs lines={carry.lines}/>
    </div>}
  </article>;
}

function DishRow({dish,openRecipe}:{dish:Dish;openRecipe:OpenRecipe}){
  const [expanded,setExpanded]=useState(false);
  const {title,variants}=dish;
  const v=variants[0];
  const mult=variants.length>1;
  return <details className="archive-dish" data-dish={v.id} onToggle={event=>setExpanded(event.currentTarget.open)}>
    <summary className="history-summary"><span><strong>{title}</strong>
      <small>{mult?'Недели '+weeks(variants):'Неделя '+v.week+' · '+range(v.week)}
        {variants.some(a=>a.state==='cooked')&&<em>Готовили</em>}
        {!mult&&v.state==='skipped'&&<em>Не готовили</em>}
      </small></span>
      <span>{rubles(v.amount)}<small>{per(v)}</small></span>
    </summary>
    {expanded&&<div className="archive-versions">
      {variants.map(item=><Variant key={item.id} v={item} only={!mult} openRecipe={openRecipe}/>)}
    </div>}
  </details>;
}
export function DishArchive({current,cooked,openMeal,openRecipe}:Props){
  const [query,setQuery]=useState('');
  const [period,setPeriod]=useState(0);
  const [confirmed,setConfirmed]=useState(false);
  const [order,setOrder]=useState('recent');
  const terms=normalize(query).split(' ').filter(Boolean);
  const rows=catalog.flatMap(({title,variants})=>{
    const eligible=variants.map((v):Version=>v.mealId&&v.state!=='cooked'&&cooked.includes(v.mealId)?
      {...v,state:'cooked',note:'Отмечено на этом устройстве. Количества и цены из плана.'}:v).filter(v=>(period===0||period===v.week)&&(!confirmed||v.state==='cooked'));
    const searchable=[title,...eligible.flatMap(v=>[v.title,v.carry?.title||'',...v.lines.map(l=>l[0]),...(v.carry?.lines||[]).map(l=>l[0])])].join(' ');
    return eligible.length&&matches(searchable,terms)?[{title,variants:eligible}]:[];
  });
  rows.sort((a,b)=>{
    const x=a.variants[0],y=b.variants[0];
    if(order==='name')return a.title.localeCompare(b.title,'ru');
    if(order==='cheap')return (x.each??Infinity)-(y.each??Infinity);
    return y.week-x.week||x.index-y.index;
  });
  const marked=[...current,...weekTwenty.plans.flatMap(p=>p.meals)].filter((m,i,all)=>
    m.amount>0&&all.findIndex(x=>x.id===m.id)===i&&cooked.includes(m.id)&&!period&&matches(m.title,terms));
  return <section className="cooked-list dish-catalog">
    <div className="archive-heading"><h2>Блюда по 20 декабря</h2>
      <button className="export-dishes" disabled={!rows.length} type="button" onClick={()=>downloadCSV(csv(rows),'Архив-блюд-по-20-декабря.csv')}>Скачать список CSV</button></div>
    <div className="dish-controls">
      <label>Поиск<input type="search" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Блюдо или ингредиент"/></label>
      <label>Период<select value={period} onChange={event=>setPeriod(Number(event.target.value))}>
        <option value="0">Все недели</option>
        {PLAN_WEEK_RANGES.filter(w=>w.number<=16||w.number===18||w.number===19).map(w=><option key={w.number} value={w.number}>{w.number} · {range(w.number)}</option>)}
      </select></label>
      <label>Сортировка<select value={order} onChange={event=>setOrder(event.target.value)}>
        <option value="recent">Сначала новые</option><option value="name">По алфавиту</option><option value="cheap">По цене порции</option>
      </select></label>
    </div>
    <div className="dish-results"><span aria-live="polite">Показано {rows.length} из {catalog.length}</span>
      <label><input type="checkbox" checked={confirmed} onChange={event=>setConfirmed(event.target.checked)}/> Только то, что готовили</label>
      {(query||period!==0||confirmed)&&<button type="button" onClick={()=>{setQuery('');setPeriod(0);setConfirmed(false)}}>Сбросить фильтры</button>}
    </div>
    <details className="archive-legend"><summary>Как рассчитана себестоимость</summary>
      <p>В списке указана стоимость всего блюда и одной порции по последней выбранной неделе. Внутри карточки можно сравнить версии. Для выпечки указана цена куска.</p>
      <p>Учитываем только количество продуктов в рецепте, включая запасы. Для расчёта берём цены из покупок за соответствующую неделю или из предыдущих чеков. Если ранних цен нет, берём первую доступную. Цены аналогов, оценки из меню и розничные ориентиры указаны отдельно. Воду и приправы по вкусу без веса не оцениваем.</p>
      <p>Пометка «Готовили» основана на ваших сообщениях и отметках на этом устройстве. Остальные блюда сохранены как план. Набор для выпечки за 780 ₽ учтён в расходах один раз. Суммы в архиве не прибавляются к чекам.</p>
    </details>
    {marked.length>0&&<aside className="recent-cooked"><h3>Отметки за 21–27 декабря на этом устройстве</h3>{marked.map(m=>
      <button key={m.id} type="button" className="history-summary current-cooked" onClick={event=>openMeal(m,event)}>
        <span><strong>{m.title}</strong><small>{m.date} декабря</small></span>
        <span>{rubles(m.amount)}<small>{rubles(Math.round(m.amount/m.yieldCount))} за порцию</small></span>
      </button>)}</aside>}
    {!rows.length&&<p className="dish-empty">В архиве с такими фильтрами блюд нет. Попробуйте выбрать все недели или сократить запрос.</p>}
    {rows.map(dish=><DishRow key={dish.title} dish={dish} openRecipe={openRecipe}/>)}
  </section>;
}
