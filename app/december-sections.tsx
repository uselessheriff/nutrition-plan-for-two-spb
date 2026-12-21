import {useState,type MouseEvent} from 'react';
import {downloadCSV,rubles,type MenuCard} from './december-shopping';
import {weeklySpend,lastExpenses} from './weekly-spend';
import {formatPlanWeekRange,PLAN_WEEK_RANGES} from './plan-calendar';
import week from './week-twenty-data.json';

export type PlanOptions={backup:boolean;swap:boolean};
type Choices={options:PlanOptions;change:(options:PlanOptions)=>void};
export const selectedPlan=({backup,swap}:PlanOptions)=>week.plans[Number(backup)+2*Number(swap)];
const {purchase}=week;
const shortRange=(week:number)=>formatPlanWeekRange(PLAN_WEEK_RANGES[week-1]).replace(' 2026','');
const weeksWithData=weeklySpend.length;
const sum=weeklySpend.reduce((s,w)=>s+w.amount,0);
const highest=Math.max(...weeklySpend.map(w=>w.amount));
const historyRows=PLAN_WEEK_RANGES.filter(w=>w.number<20).map(range=>{
  const record=weeklySpend.find(r=>r.week===range.number);
  return {week:range.number,label:shortRange(range.number),amount:record?.amount??null,approx:record?.approx};
}).reverse();

function ChoicesBox({options,change}:Choices){
  return <section className="option-list week-choices">
    <h2>Варианты на неделю</h2>
    <label><input type="checkbox" checked={options.swap} onChange={event=>change({...options,swap:event.target.checked})}/>
      <span><b>Суп с булгуром</b><small>Если горох молотый или вид неясен, используйте 1 пакетик булгура. Для горохового супа нужны колотые половинки.</small></span></label>
    <label><input type="checkbox" checked={options.backup} onChange={event=>change({...options,backup:event.target.checked})}/>
      <span><b>Гречка в пятницу</b><small>Если готовых порций не хватит, перенесём морковь и лук из субботнего ужина в гречку.</small></span></label>
  </section>;
}
type MenuProps=Choices & {cooked:string[];today?:string;showShopping:()=>void;openMeal:(meal:MenuCard,event:MouseEvent<HTMLButtonElement>)=>void};
export function Menu({options,change,openMeal,cooked,today,showShopping}:MenuProps){
  const plan=selectedPlan(options);
  return <div className="planner-grid">
    <div>
      {['Будни · 21–25 декабря','Выходные · 26–27 декабря'].map((title,index)=>
        <section className="menu-group" key={title}>
          <h2>{title}</h2>
          {plan.meals.filter(card=>index===0?card.date<26:card.date>=26).map(card=>
            <button type="button" className="menu-line" key={card.id} aria-haspopup="dialog"
              data-date={card.date} onClick={event=>openMeal(card,event)}>
              <span className="meal-date"><b>{card.day}, {card.date}</b><small>{card.type}</small></span>
              <span className="menu-name"><strong>{card.title}</strong>
                <small>{card.amount?card.minutes+' мин · '+card.serves+' порции':card.batch}
                  {today==='2026-12-'+card.date&&<em>Сегодня</em>}{cooked.includes(card.id)&&<em>Готовили</em>}</small>
              </span>
              {card.amount?<span className="menu-cost">≈ {rubles(Math.round(card.amount/card.yieldCount))}<small>за порцию</small></span>:
                <span className="menu-cost">{card.date===21?'5 мин':'На выбор'}<small>{card.date===21?'из запаса':'без докупки'}</small></span>}
            </button>
          )}
        </section>)}
      <section className="panel-detail kitchen-notes">
        <h2>Одна сковорода индейки на два ужина</h2>
        <p>В четверг приготовьте сразу 600 г фарша с луком и морковью. Разделите готовую смесь пополам до добавления риса. Одну часть добавьте к рису, вторую быстро охладите в неглубоком контейнере и заморозьте в тот же вечер. В субботу вечером переложите её в холодильник.</p>
        <p>Подсказки по <a href="https://www.foodsafety.gov/food-safety-charts/meat-poultry-charts" target="_blank" rel="noreferrer">температуре приготовления</a> и <a href="https://ask.fsis.usda.gov/article/How-do-I-handle-leftovers-safely" target="_blank" rel="noreferrer">хранению готовых порций</a>.</p>
      </section>
    </div>
    <aside className="planner-side">
      <section className="basket-summary">
        <h2>Докупить на неделю</h2><strong>≈ {rubles(purchase.amount)}</strong>
        <div><span>«Вкусная соль» Restoria</span><b>400 г</b></div>
        <button className="primary-button" onClick={showShopping}>Что купить</button>
      </section>
      <ChoicesBox options={options} change={change}/>
      <section className="portion-box"><h2>Как делим порции</h2>
        <p>В понедельник доедаем пасту. Со вторника готовим по три порции на будничные ужины и ужин в воскресенье. Третья порция — на следующий обед.</p>
        <p>Завтраки, субботний ужин и шарлотка в воскресенье — на двоих.</p>
        <p>Стоимость ингредиентов из запасов и покупки составит примерно <b>{rubles(plan.total)}</b>. Паста уже учтена в прошлой неделе.</p>
      </section>
    </aside>
  </div>;
}

export const saltCSV='\uFEFFПродукт;Нужно;Купить;Останется;Ориентир за пачку, ₽\r\n'+purchase.name+';6 г;1 × 400 г;394 г;125,00\r\n';
export function Purchases({options,change}:Choices){
  const salt=selectedPlan(options).stock.find(item=>item.id==='mix')!;
  return <>
    <div className="section-lead"><div><h1>Покупки на 21–27 декабря</h1><p>Одна упаковка. Все остальные продукты уже есть дома.</p></div>
      <button className="text-button" onClick={()=>downloadCSV(saltCSV,'Покупки-21-27-декабря.csv')}>Скачать список CSV</button></div>
    <div className="planner-grid">
      <section className="panel-detail single-purchase">
        <h2>{purchase.name}</h2>
        <div className="balanced-row"><span>Купить</span><strong>1 пачку · {salt.buy} г</strong></div>
        <div className="balanced-row"><span>Для трёх приготовлений</span><strong>{salt.need}</strong></div>
        <div className="balanced-row"><span>Останется в шкафу</span><strong>{salt.remaining}</strong></div>
        <p>По 2 г во вторник к курице, в четверг на всю индейку и в субботу к картофелю. Если этой приправы нет, можно обойтись домашними специями и обычной солью по вкусу.</p>
        <p>Цена взята как <a href={purchase.source} target="_blank" rel="noreferrer">розничный ориентир</a>. Фактическая цена в Яндекс Еде, доставка и сбор пока неизвестны.</p>
      </section>
      <aside className="planner-side"><section className="basket-summary"><h2>Ориентир за пачку</h2><strong>≈ {rubles(purchase.amount)}</strong>
      <div><span>Новых расходов по чеку пока нет</span></div></section>
      <ChoicesBox options={options} change={change}/></aside>
    </div>
  </>;
}

export function Stock({options,change}:Choices){
  const plan=selectedPlan(options);
  return <>
    <div className="section-lead"><div><h1>Остатки на 21–27 декабря</h1><p>Расход по выбранному меню. Крупы считаем по 60 г в пакетике.</p></div></div>
    <div className="planner-grid stock-grid">
      <section><h2>Что будет после 27 декабря</h2>
        <div className="stock-list">{plan.stock.map(r=>
          <div className="balanced-row" key={r.id} data-stock={r.id}><span>{r.name}<small>{r.buy?'Купим '+r.buy+' г':'Есть '+r.initial} · используем {r.need}</small></span><strong>{r.remaining}</strong></div>)}</div>
      </section>
      <aside className="planner-side">
        <ChoicesBox options={options} change={change}/>
        <section className="portion-box"><h2>Открыть и использовать</h2>
          <p>Во вторник весь огурец, все помидоры и одна баночка йогурта 180 г уйдут в салат.</p>
          <p>В субботу на сырники пойдут 300 г творога и 60 г йогурта. Ещё 200 г творога и 120 г йогурта оставьте к картофелю. Обе упаковки закончатся в тот же день.</p>
          <p>Масса грудки указана до разморозки, рёбер — с костями. Мука, горчица и овсяные хлопья взвешены приблизительно.</p>
          <p>Сахар есть в шкафу, понадобится {plan.consumed.sugar} г. Соль и специи есть дома. Какао Nesquik 630 г остаётся в запасе.</p>
        </section>
        <details className="panel-detail"><summary>Что не заложено в рецепты</summary>
          <p>Открытые молоко и пассата, бананы, киви и старые шампиньоны в расчёт не входят. Остаток открытых макарон не подтверждён. Вся упаковка бекона 260 г ушла в прошлую партию пасты.</p>
        </details>
      </aside>
    </div>
  </>;
}

export function Spending(){
  const [oldestFirst,setOldestFirst]=useState(false);
  const rows=oldestFirst?[...historyRows].reverse():historyRows;
  return <>
    <div className="section-lead"><div><h1>Траты по неделям</h1><p>Расходы на питание за {weeksWithData} недель с записями · 2026 год</p></div></div>
    <div className="spend-metrics">
      <section><span>Всего учтено</span><strong>≈ {rubles(sum)}</strong></section>
      <section><span>В среднем за неделю</span><strong>≈ {rubles(Math.round(sum/weeksWithData))}</strong></section>
      <section><span>Самая дорогая неделя</span><strong>{rubles(highest)}</strong><small>{shortRange(weeklySpend.find(r=>r.amount===highest)!.week)}</small></section>
    </div>
    <section className="panel-detail last-expenses">
      <h2>13–20 декабря · ≈ {rubles(weeklySpend.at(-1)!.amount)}</h2>
      <p>К неделе 19 отнесён заказ на меню 13–20 декабря. Из 4 909,92 ₽ за заказ 357 ₽ ушло на доставку и сбор.</p>
      {lastExpenses.map(item=><div key={item.label} className="balanced-row"><span>{item.label}</span><strong>{item.approx?'≈ ':''}{rubles(item.amount)}</strong></div>)}
      <p>Суммы за пирожные и покупки для торта приблизительные. Итог неполный. Цена Nesquik и суммы других доставок неизвестны. Прогноз закупки на 21–27 декабря в расходы не входит.</p>
    </section>
    <div className="chart-head"><h2>Расходы на питание</h2><button className="text-button" onClick={()=>setOldestFirst(!oldestFirst)}>{oldestFirst?'Сначала новые':'Сначала ранние'}</button></div>
    <div className="week-chart">{rows.map(row=>
      <div className="spending-row" key={row.week} data-week={row.week}>
        <span>{row.week===19?'13–20 декабря':row.label}<small>Неделя {row.week}{row.approx?' · неполные данные':''}</small></span>
        {row.amount!==null?<div className="bar-track" aria-hidden="true"><div className={row.amount===highest?'peak-bar':''} style={{width:(100*row.amount/highest)+'%'}}/></div>:<div className="no-record"/>}
        <strong>{row.amount===null?'Нет данных':(row.approx?'≈ ':'')+rubles(row.amount)}</strong>
      </div>)}</div>
    <p className="help-line">Среднее рассчитано только по неделям с данными. За недели 16–18 нет отдельных сумм. За неделю 11 неизвестна стоимость разовой доставки. За 17 ноября учтены четыре видимые позиции заказа.</p>
  </>;
}
