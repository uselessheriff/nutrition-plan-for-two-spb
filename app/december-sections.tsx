import {useState, type MouseEvent} from 'react';
import {december,cookedHistory} from './december-data';
import {basket,downloadCSV,periods,rubles,shoppingCSV,type BasketOptions,type MenuCard,type Period} from './december-shopping';
import {weeklySpend} from './weekly-spend';
import {formatPlanWeekRange,PLAN_WEEK_RANGES} from './plan-calendar';

const shortRange=(week:number)=>formatPlanWeekRange(PLAN_WEEK_RANGES[week-1]).replace(' 2026','');
const weeksWithData=weeklySpend.length;
const sum=weeklySpend.reduce((s,w)=>s+w.amount,0);
const highest=Math.max(...weeklySpend.map(w=>w.amount));
const historyRows=PLAN_WEEK_RANGES.filter(w=>w.number<19).map(range=>{
  const record=weeklySpend.find(r=>r.week===range.number);
  return {week:range.number,label:shortRange(range.number),amount:record?.amount??null,lines:record?.lines??null};
}).reverse();

type OpenMeal=(card:MenuCard,event:MouseEvent<HTMLButtonElement>)=>void;
type MenuActions={openMeal:OpenMeal; cooked:string[]};
type ShoppingState={options:BasketOptions; change:(value:BasketOptions)=>void};

export function Menu({options,openMeal,cooked,today,showShopping}:MenuActions & {
  options:BasketOptions; today?:string; showShopping:()=>void
}){
  const whole=basket(options),first=basket(options,'first');
  return <div className="planner-grid">
    <div>
      {['Воскресенье, 13 декабря','Неделя 14–20 декабря'].map((title,index)=>
        <section className="menu-group" key={title}>
          <h2>{title}</h2>
          {december.meals.filter(card=>index===0?card.date===13:card.date!==13).map(card=>
            <button type="button" className="menu-line" key={card.id} aria-haspopup="dialog"
              data-date={card.date} onClick={event=>openMeal(card,event)}>
              <span className="meal-date"><b>{card.day}, {card.date}</b><small>{card.type}</small></span>
              <span className="menu-name"><strong>{card.title}</strong>
                <small>{card.minutes} мин · {card.yieldCount===4?'4 порции, 2 на обед':card.serves+' порции'}
                  {today==='2026-12-'+card.date&&<em>Сегодня</em>}{cooked.includes(card.id)&&<em>Готовили</em>}</small>
              </span>
              <span className="menu-cost">{rubles(Math.round(card.amount/card.yieldCount))}<small>за порцию</small></span>
            </button>
          )}
        </section>)}
    </div>
    <aside className="planner-side">
      <section className="basket-summary">
        <h2>Покупки на 8 дней</h2>
        <strong>{rubles(whole.total)}</strong>
        <div><span>Первая покупка</span><b>{rubles(first.total)}</b></div>
        <div><span>Докупить на неделю</span><b>{rubles(whole.total-first.total)}</b></div>
        <button className="primary-button" onClick={showShopping}>Что купить</button>
      </section>
      <section className="portion-box"><h2>Как делим порции</h2>
        <p>В будни и оба воскресенья две порции ужина съедаем вечером, третью оставляем на следующий обед.</p>
        <p>Субботний ужин и завтраки — на двоих. В воскресенье 20 декабря на обед будет творожная шарлотка.</p>
      </section>
      <details className="panel-detail"><summary>Что подготовить заранее</summary><ul>{december.prep.map(line=><li key={line}>{line}</li>)}</ul></details>
    </aside>
  </div>;
}

export function StockOptions({options,change}:ShoppingState){
  const base=december.shopping.filter(r=>r.base);
  return <div className="option-list">
    <label><input type="checkbox" checked={options.stockRice} onChange={event=>change({...options,stockRice:event.target.checked})}/>
      <span>В шкафу осталось 320 г риса<small>В блюда пойдёт 300 г. Отметьте, если проверили остаток.</small></span></label>
    <h3>Если в шкафу закончилось</h3>
    {base.map(item=><label key={item.id}>
      <input type="checkbox" checked={options.buyBase.includes(item.id)} onChange={event=>{
        const buyBase=event.target.checked?[...options.buyBase,item.id]:options.buyBase.filter(id=>id!==item.id);
        change({...options,buyBase});
      }}/>
      <span>{item.name}<small>Нужно {item.used} {item.unit} · купить {item.step} {item.unit}</small></span>
      <span>{rubles(item.stepCost)}</span>
    </label>)}
    <p>На специи заложена цена одной упаковки смеси. Для сладких блюд нужна корица, для остальных — перец, травы и паприка.</p>
  </div>;
}

export function Purchases({options,change}:ShoppingState){
  const [period,setPeriod]=useState<Period>('all');
  const current=basket(options,period),full=basket(options);
  const groups=Array.from(new Set(current.purchases.map(p=>p.group)));
  const file={all:'13-20',first:'13',rest:'14-20'}[period];
  return <>
    <div className="section-lead"><div><h1>Закупки</h1><p>13–20 декабря · цены по предыдущим покупкам</p></div>
      <button className="primary-button" onClick={()=>downloadCSV(shoppingCSV(options,period),'Покупки-'+file+'-декабря-2026.csv')}>Скачать CSV</button></div>
    <div className="segments period-switch">{(Object.keys(periods) as Period[]).map(key=>
      <button key={key} aria-pressed={key===period} onClick={()=>setPeriod(key)}>{periods[key]}</button>)}</div>
    <div className="planner-grid shop-grid"><div>
      <div className="shop-heading"><h2>{period==='rest'?'После первой покупки':periods[period]}</h2><strong id="basket-total">{rubles(current.total)}</strong></div>
      {period==='rest'&&<p className="help-line">Молоко, яйца, сыр, хлеб и масло уже куплены 13 декабря. Их остатки учтены в рецептах недели.</p>}
      {groups.map(name=><section className="shop-group" key={name}>
        <h3>{name==='Проверить в шкафу'?'Дополнительно в шкаф':name}</h3>
        {current.purchases.filter(p=>p.group===name).map(row=>
          <details className="product-detail" key={row.id} data-product={row.id}>
            <summary><span>{row.name}</span><span>{row.purchase} {row.unit}</span><strong>{rubles(row.cost)}</strong></summary>
            <div className="line-explanation">
              <p>На выбранный период нужно {row.used} {row.unit}. После него останется {row.closing} {row.unit}.</p>
              <p>Цена за {row.step} {row.unit} — {rubles(row.stepCost)}. {row.sourceName}{row.sourceDate?' · '+row.sourceDate.split('-').reverse().join('.'):''}.</p>
              <ul>{row.allocations.map(item=><li key={item}>{item}</li>)}</ul>
            </div>
          </details>)}
      </section>)}
    </div>
    <aside className="planner-side"><section className="basket-summary">
      <h2>На все восемь дней</h2><strong>{rubles(full.total)}</strong>
      <div><span>Запас на цены, 5%</span><b>{rubles(full.reserve)}</b></div>
      <div><span>С запасом</span><b>{rubles(full.total+full.reserve)}</b></div>
    </section>
    <div className="option-list"><label><input type="checkbox" checked={options.extras} onChange={event=>change({...options,extras:event.target.checked})}/>
      <span>Добавить фрукты, сок и сырки<small>Мандарины 1,5 кг, груши 700 г, бананы 500 г, сок 2 л и два сырка · {rubles(december.extras)}</small></span></label></div>
    <details className="panel-detail"><summary>Проверить запасы дома</summary><StockOptions options={options} change={change}/></details>
    <p className="help-line">Первая покупка включает целые упаковки. Вторая покрывает оставшуюся потребность. Раскройте строку продукта, чтобы увидеть расчёт.</p>
    </aside></div>
  </>;
}

export function Stock({options,change}:ShoppingState){
  const left=basket(options).rows.filter(r=>r.closing!==null&&r.closing>0);
  return <>
    <div className="section-lead"><div><h1>Остатки</h1><p>Перед закупкой 13 декабря холодильник пуст.</p></div></div>
    <div className="planner-grid stock-grid">
      <section><h2>Проверить в шкафу</h2><p>В расчёте мука, сахар, соль и специи есть дома. Отметки сразу меняют список покупок.</p>
        <StockOptions options={options} change={change}/>
        <details className="panel-detail"><summary>Ноябрьские запасы для сверки</summary>
          <p>По прошлому плану могли остаться рис 320 г, булгур 60 г, горох 485 г, овсянка 50 г, манка 220 г, в морозилке — рёбра 435 г и две котлеты общим весом 120 г. Из этого списка на неделе нужен только рис.</p>
        </details>
      </section>
      <aside className="planner-side"><section className="portion-box"><h2>После 20 декабря</h2>
        <p>Расчётный остаток купленных продуктов и отмеченных запасов</p>
        {left.map(row=><div key={row.id} className="balanced-row"><span>{row.name}</span><strong>{row.closing} {row.unit}</strong></div>)}
        <p>Ещё четыре куска шарлотки можно заморозить. Одна порция пасты с беконом — на обед 21 декабря.</p></section>
      </aside>
    </div>
  </>;
}

export function CookedArchive({openMeal,cooked}:MenuActions){
  return <section className="cooked-list">
    <h2>Что готовили</h2>
    <p className="help-line">Себестоимость по количеству ингредиентов в блюде. Раскройте строку, чтобы увидеть состав и допущения. Цены взяты из справочника покупок, недостающие оценки помечены.</p>
    {december.meals.filter(m=>cooked.includes(m.id)).map(m=>
      <button key={m.id} type="button" className="history-summary current-cooked" onClick={event=>openMeal(m,event)}>
        <span><strong>{m.title}</strong><small>{m.date} декабря · отметка на этом устройстве</small></span>
        <span>{rubles(m.amount)}<small>{rubles(Math.round(m.amount/m.yieldCount))} за порцию</small></span>
      </button>)}
    {cookedHistory.map(entry=>
      <details className="archive-dish" key={entry.title}>
        <summary className="history-summary"><span><strong>{entry.title}</strong>
          <small>{shortRange(entry.week)} · {entry.method}</small></span>
          <span>{entry.partial?'Учтено ':'≈ '}{rubles(entry.amount)}
            <small>{entry.servings?rubles(Math.round(entry.amount/entry.servings))+' за '+(entry.unit==='порция'?'порцию':entry.unit):'за всё блюдо'}</small>
          </span>
        </summary>
        <div className="line-explanation"><p>{entry.note}</p>
          {entry.lines.map(line=><div className="balanced-row" key={line.label}><span>{line.label}</span><b>{rubles(line.amount)}</b></div>)}
        </div>
      </details>)}
    <p className="help-line">Набор для выпечки за 780 ₽ учтён в расходах одной покупкой. Суммы для штруделей и шарлотки рассчитаны по примерным рецептам.</p>
  </section>;
}

export function Spending(){
  const [oldestFirst,setOldestFirst]=useState(false);
  const rows=oldestFirst?[...historyRows].reverse():historyRows;
  return <>
    <div className="section-lead"><div><h1>Траты по неделям</h1><p>Покупки продуктов за {weeksWithData} недель с записями · 2026 год</p></div></div>
    <div className="spend-metrics">
      <section><span>Всего учтено</span><strong>{rubles(sum)}</strong></section>
      <section><span>В среднем за неделю</span><strong>{rubles(Math.round(sum/weeksWithData))}</strong></section>
      <section><span>Самая дорогая неделя</span><strong>{rubles(highest)}</strong><small>{shortRange(weeklySpend.find(r=>r.amount===highest)!.week)}</small></section>
    </div>
    <div className="chart-head"><h2>Расходы на продукты</h2><button className="text-button" onClick={()=>setOldestFirst(!oldestFirst)}>{oldestFirst?'Сначала новые':'Сначала ранние'}</button></div>
    <div className="week-chart">{rows.map(row=>
      <div className="spending-row" key={row.week} data-week={row.week}>
        <span>{row.label}<small>Неделя {row.week}</small></span>
        {row.amount!==null?<div className="bar-track" aria-hidden="true"><div className={row.amount===highest?'peak-bar':''} style={{width:(100*row.amount/highest)+'%'}}/></div>:<div className="no-record"/>}
        <strong>{row.amount===null?'Нет данных':rubles(row.amount)}</strong>
      </div>)}</div>
    <p className="help-line">В среднем учтены только недели с покупками. За 23 ноября – 13 декабря сумм пока нет. В неделю 11 стоимость разовой доставки неизвестна. За 17 ноября учтены четыре видимые позиции заказа.</p>
  </>;
}
