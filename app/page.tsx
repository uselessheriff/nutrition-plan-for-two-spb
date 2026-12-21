"use client";
import {week12ActualItems,week12Household,actual15,actual14,actual13} from "./november-stock-data";
import "./compact-workspace.css";
import "./december.css";
import "./dish-archive.css";
import {DishArchive} from "./dish-archive";
import {Menu,Stock,Purchases,Spending,selectedPlan,type PlanOptions} from "./december-sections";
import weekTwenty from "./week-twenty-data.json";
import {initialOptions,rubles,downloadCSV,shoppingCSV,type MenuCard} from "./december-shopping";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { baseWeeks, expenses, weekFourPurchases, type Meal, type Week } from "./plan-data";
import { recipeDetails } from "./recipe-details";
import { futureMenuWeeks, futureExtras, futureWeekTotals, futurePlanTotal, futureConfirmedTotal, futureCurrentCycleActual, futureWeekFiveOutcomes } from "./future-plan-data";
import { novemberMenuWeeks, novemberMenuExtras, travelMenuExtras } from "./november-plan-data";
import { getMealHistoryByMenuKey, getWeekMealHistory, mealOutcomeLabels, mealPreferenceLabels, weekMealHistoryNotes, weekMealHistorySummaries, type MealHistoryWeek, type MealOutcome, type MealPreference } from "./meal-history";
import { fetchNetworkNow, formatPlanWeekRange, getPlanCalendar, millisecondsUntilNextMoscowMidnight, PLAN_WEEK_RANGES, type ClockSource } from "./plan-calendar";

const money = (value: number) => new Intl.NumberFormat("ru-RU", {maximumFractionDigits:2}).format(value) + " ₽";
const receiptMoney = (kopecks: number) => new Intl.NumberFormat("ru-RU", {minimumFractionDigits:2, maximumFractionDigits:2}).format(kopecks/100) + " ₽";
const budget = 25_000;
const recipeCount = baseWeeks.reduce((sum,week)=>sum+week.meals.length,0);
if (Object.keys(recipeDetails).length !== recipeCount) throw new Error("Неполный архив рецептов");
const historicalWeeks: Week[] = baseWeeks.map(week=>({...week,meals:week.meals.map(meal=>{
 const details=recipeDetails[`${week.number}:${meal.title}`];
 if(!details) throw new Error("Нет рецепта "+meal.title);
 return {...meal,recipe:{...meal.recipe,ingredients:[...meal.recipe.ingredients,...(details.addIngredients??[])],steps:details.steps,note:details.note??meal.recipe.note}};
})}));
const menuWeeks=[...historicalWeeks,...futureMenuWeeks,...novemberMenuWeeks];
const archiveWeeks:Week[]=[...menuWeeks,...weekTwenty.previous.map(week=>({...week,focus:"",variety:[],shopping:[],prep:[]}))];
const pastWeek=(number:number)=>archiveWeeks.find(w=>w.number===number)!;
const preferenceKey="peterburg-ration.2026-12-21";
const historicalTotals=historicalWeeks.map(week=>week.number===4?weekFourPurchases.reduce((sum,item)=>sum+item.price,0):week.actualTotal??0);
const confirmedPurchases=[...expenses,...weekFourPurchases.map(item=>({source:item.source,name:item.name,category:item.category,amount:item.price}))];
const confirmedTotal=confirmedPurchases.reduce((sum,item)=>sum+item.amount,0);
if(Math.abs(historicalTotals.reduce((sum,n)=>sum+n,0)-confirmedTotal)>0.01) throw new Error("Исторические расходы не сходятся");
const pageTabs=[{id:"archive",label:"Меню и архив"},{id:"purchases",label:"Закупки"},{id:"stock",label:"Остатки"},{id:"expenses",label:"Расходы"}] as const;
type PageId=(typeof pageTabs)[number]["id"];
type RecipeOutcome=MealOutcome|"planned";
const recipeOutcomeLabels: Record<RecipeOutcome,string>={...mealOutcomeLabels,planned:"План"};
function MealHistoryBadges({ outcome, preference }: { outcome: RecipeOutcome; preference: MealPreference }) {
  return <span className="meal-history-badges">
    <span className={`meal-outcome outcome-${outcome}`}>{recipeOutcomeLabels[outcome]}</span>
    {preference && <span className={`meal-outcome preference-${preference}`}>{mealPreferenceLabels[preference]}</span>}
  </span>;
}

function WeekHistoryAudit({ week }: { week: number }) {
  if (week < 1 || week > 3) return null;
  const historyWeek = week as MealHistoryWeek;
  const summary = weekMealHistorySummaries[historyWeek];
  const previousMenuEntries = getWeekMealHistory(historyWeek).filter((entry) => entry.origin === "history_only");

  return <section className="week-history-audit" aria-label={`Факт приготовления недели ${week}`}>
    <div className="week-history-head">
      <div><span className="eyebrow">Проверка по сообщениям</span><h3>Что готовили и что убрали</h3></div>
      <p>Расходы и наличие рецепта не доказывают готовку. Здесь факт, предварительный план и отсутствие отчёта разделены.</p>
    </div>
    <div className="week-history-stats">
      <article><span>Готовили</span><strong>{summary.outcomes.cooked}</strong><small>Подтверждено сообщением</small></article>
      <article><span>Не ели</span><strong>{summary.outcomes.not_eaten}</strong><small>Подтверждённый пропуск</small></article>
      <article><span>Планировали пропустить</span><strong>{summary.outcomes.planned_to_skip}</strong><small>Итог ещё не подтверждён</small></article>
      <article><span>Без подтверждения</span><strong>{summary.outcomes.unconfirmed}</strong><small>Не считаем приготовленным</small></article>
    </div>
    <ul className="week-history-notes">{weekMealHistoryNotes[historyWeek].map((note) => <li key={note}>{note}</li>)}</ul>
    {previousMenuEntries.length > 0 && <div className="previous-menu-entries">
      <div className="subhead"><h3>Строки, убранные из итогового меню</h3><span>Сохраняем причину и уровень уверенности</span></div>
      {previousMenuEntries.map((entry) => <article key={entry.id}>
        <div><span>{entry.day} · {entry.mealType}</span><h4>{entry.title}</h4><p>{entry.note}</p></div>
        <MealHistoryBadges outcome={entry.outcome} preference={entry.preference} />
      </article>)}
    </div>}
  </section>;
}

type LiveClock = {
  now: Date;
  source: ClockSource;
};

function useMoscowClock() {
  const [clock, setClock] = useState<LiveClock | null>(null);

  useEffect(() => {
    let stopped = false;
    let source: ClockSource = "device";
    let onlineOffsetMs = 0;
    let midnightTimer = 0;

    const currentInstant = () => new Date(Date.now() + onlineOffsetMs);
    const update = () => {
      if (!stopped) setClock({ now: currentInstant(), source });
    };
    const scheduleMidnightRefresh = () => {
      window.clearTimeout(midnightTimer);
      midnightTimer = window.setTimeout(() => {
        update();
        scheduleMidnightRefresh();
      }, millisecondsUntilNextMoscowMidnight(currentInstant()) + 150);
    };
    const syncOnline = async () => {
      try {
        const onlineNow = await fetchNetworkNow(window.fetch.bind(window), window.location.href);
        if (stopped) return;
        onlineOffsetMs = onlineNow.getTime() - Date.now();
        source = "network";
      } catch {
        if (source !== "network") {
          onlineOffsetMs = 0;
          source = "device";
        }
      }
      update();
      scheduleMidnightRefresh();
    };
    const refreshAfterReturn = () => {
      if (document.visibilityState === "visible") {
        update();
        void syncOnline();
      }
    };

    update();
    scheduleMidnightRefresh();
    void syncOnline();
    const tickTimer = window.setInterval(update, 30_000);
    const syncTimer = window.setInterval(() => void syncOnline(), 10 * 60_000);
    window.addEventListener("focus", refreshAfterReturn);
    window.addEventListener("pageshow", refreshAfterReturn);
    document.addEventListener("visibilitychange", refreshAfterReturn);

    return () => {
      stopped = true;
      window.clearInterval(tickTimer);
      window.clearInterval(syncTimer);
      window.clearTimeout(midnightTimer);
      window.removeEventListener("focus", refreshAfterReturn);
      window.removeEventListener("pageshow", refreshAfterReturn);
      document.removeEventListener("visibilitychange", refreshAfterReturn);
    };
  }, []);

  return clock;
}


function PlanFrame({view,november=false}:{view:"shopping"|"stock"|"expenses";november?:boolean}) {
 const frame=useRef<HTMLIFrameElement>(null);
 const [height,setHeight]=useState(850);
 useEffect(()=>{
  const receive=(event:MessageEvent)=>{
   if(event.origin!==window.location.origin||event.source!==frame.current?.contentWindow||event.data?.type!=="nutrition-frame-size")return;
   const next=Number(event.data.height);
   if(Number.isFinite(next)&&next>=100&&next<=25000)setHeight(next);
  };
  window.addEventListener("message",receive);
  return ()=>window.removeEventListener("message",receive);
 },[]);
 return <iframe ref={frame} className="workspace-frame" style={{height}} src={november?'./november-plan.html?embed=1':`./nutrition-plan.html?embed=1&view=${view}`} title={november?"Закупки ноября · недели 13–16":view==="shopping"?"Закупки недель 5–12":view==="stock"?"Остатки продуктов":"Записать расходы"} />;
}
type CurrentOrPast = {meal:Meal; label:string; current?:MenuCard};
type PlanView = "menu" | "archive";
const cookedKey="peterburg-ration.cooked.dec2026";

export default function Home(){
  const [activePage,setActivePage]=useState<PageId>("archive");
  const [view,setView]=useState<PlanView>("menu");
  const [weekNumber,setWeekNumber]=useState(19);
  const [selected,setSelected]=useState<CurrentOrPast|null>(null);
  const [options,setOptions]=useState<PlanOptions>({skipFriday:false,swap:false});
  const [cooked,setCooked]=useState<string[]>([]);
  const [storageFailed,setStorageFailed]=useState(false);
  const [ledgerOpen,setLedgerOpen]=useState(false);
  const [oldShopping,setOldShopping]=useState(false);
  const [shoppingCycle,setShoppingCycle]=useState<"october"|"november">("november");
  const [recipeTrigger,setRecipeTrigger]=useState<HTMLButtonElement|null>(null);
  const closeButton=useRef<HTMLButtonElement>(null);
  const toggleButton=useRef<HTMLButtonElement>(null);
  const clock=useMoscowClock();
  const calendar=clock?getPlanCalendar(clock.now):null;
  const archived=pastWeek(weekNumber);
  function choose(next:PlanOptions){
    setOptions(next);
    try{localStorage.setItem(preferenceKey,JSON.stringify(next));}catch{/* The session still works without storage. */}
  }
  useEffect(()=>{
    try{
      const data=JSON.parse(localStorage.getItem(preferenceKey)??'null');
      if(data)setOptions({skipFriday:data.skipFriday===true,swap:data.swap===true});
    }catch{/* Start with the default menu. */}
  },[]);
  useEffect(()=>{
    try{
      const data=JSON.parse(localStorage.getItem(cookedKey)??'[]');
      if(Array.isArray(data))setCooked(data.filter(id=>typeof id==='string'));
    }catch{setStorageFailed(true);}
  },[]);
  useEffect(()=>{
    if(!selected)return;
    document.body.classList.add("modal-open");
    closeButton.current?.focus();
    const keyboard=(event:KeyboardEvent)=>{
      if(event.key==="Escape")setSelected(null);
      if(event.key==="Tab"){
        event.preventDefault();
        if(document.activeElement===closeButton.current&&toggleButton.current)toggleButton.current.focus();
        else closeButton.current?.focus();
      }
    };
    document.addEventListener("keydown",keyboard);
    return ()=>{
      document.body.classList.remove("modal-open");
      document.removeEventListener("keydown",keyboard);
      recipeTrigger?.focus();
    };
  },[selected,recipeTrigger]);

  function markCooked(id:string){
    const next=cooked.includes(id)?cooked.filter(value=>value!==id):[...cooked,id];
    setCooked(next);
    try{localStorage.setItem(cookedKey,JSON.stringify(next));setStorageFailed(false);}
    catch{setStorageFailed(true);}
  }
  useEffect(()=>{
    const followLink=()=>{
      if(window.location.hash==="#archive"){
        setSelected(null);
        setActivePage("archive");
        setView("archive");
        window.scrollTo({top:0});
      }
    };
    followLink();
    window.addEventListener("hashchange",followLink);
    return ()=>window.removeEventListener("hashchange",followLink);
  },[]);
  function selectMenu(next:PlanView){
    setView(next);
    if(next==="archive"||window.location.hash==="#archive"){
      const url=new URL(window.location.href);
      url.hash=next==="archive"?"archive":"";
      window.history.replaceState(window.history.state,"",url);
    }
    window.scrollTo({top:0});
  }
  function showPage(page:PageId){
    setSelected(null);
    setActivePage(page);
    selectMenu("menu");
  }
  function openMeal(card:MenuCard,event:MouseEvent<HTMLButtonElement>){
    setRecipeTrigger(event.currentTarget);
    setSelected({meal:card,current:card,label:card.date+" декабря · "+card.type});
  }
  const meal=selected?.meal, card=selected?.current;
  return <>
    <header className="topbar">
      <div className="shell topbar-inner">
        <button className="brand" onClick={()=>showPage("archive")}><span className="brand-mark">ПР</span><span>Петербургский рацион</span></button>
        <span className="location">На двоих · 25 000 ₽ на 4 недели</span>
      </div>
      <div className="page-tabs-shell">
        <div className="shell page-tabs" role="tablist" aria-label="Разделы сайта">
          {pageTabs.map(tab=><button key={tab.id} id={'page-tab-'+tab.id} role="tab" aria-selected={activePage===tab.id} aria-controls={'page-'+tab.id} className={activePage===tab.id?"active":""} onClick={()=>showPage(tab.id)}>{tab.label}</button>)}
        </div>
      </div>
    </header>
    <main className="shell december-workspace">
      {activePage==="archive"&&<section id="page-archive" role="tabpanel" aria-labelledby="page-tab-archive">
        <div className="section-lead">
          <div><h1>{view==="menu"?"21–27 декабря":"Архив блюд"}</h1>
            <p>{view==="menu"?"Меню на двоих":'В списке указана цена последней версии. Раскройте блюдо, чтобы сравнить недели.'}{calendar&&view==="menu"?' · '+calendar.russianDate+' · '+calendar.moscowTime+' МСК':''}</p>
          </div>
          <div className="segments">
            <button aria-pressed={view==="menu"} onClick={()=>selectMenu("menu")}>Меню</button>
            <button aria-pressed={view==="archive"} id="open-archive" onClick={()=>selectMenu("archive")}>Архив</button>
          </div>
        </div>
        {view==="menu"?<Menu change={choose} openMeal={openMeal} options={options} cooked={cooked} today={calendar?.moscowDateKey} showShopping={()=>showPage("purchases")}/>:<>
          <div className="past-plans">
          <details className="panel-detail menu-library">
            <summary>Прошлые меню · по 20 декабря</summary>
            <p>Откройте неделю, чтобы посмотреть меню по дням.</p>
            <div className="library-selector"><label htmlFor="archive-period">Выберите неделю</label>
              <select id="archive-period" value={weekNumber} onChange={event=>setWeekNumber(Number(event.target.value))}>
                {[...archiveWeeks].reverse().map(week=><option key={week.number} value={week.number}>{week.number} · {week.number===18?'13 декабря':formatPlanWeekRange(PLAN_WEEK_RANGES[week.number-1]).replace(' 2026','')}</option>)}
              </select>
            </div>
            <h2>{archived.title}</h2>
            {weekNumber>=18&&<p>Сохранён план на 13–20 декабря. Из него подтверждена паста с беконом. Отдельно учитываются ваши отметки на этом устройстве.</p>}
            <div className="meal-list">{archived.meals.map((entry,index)=>{
              const history=weekNumber<=3?getMealHistoryByMenuKey(weekNumber+':'+entry.title):weekNumber===5?futureWeekFiveOutcomes[index]:undefined;
              return <button className="archived-meal" type="button" aria-haspopup="dialog" key={index} onClick={event=>{
                setRecipeTrigger(event.currentTarget);
                setSelected({meal:entry,current:weekNumber>=18?entry as MenuCard:undefined,label:'Неделя '+weekNumber+' · '+entry.day+' · '+entry.type});
              }}><span>{entry.day} · {entry.type}</span><strong>{entry.title}</strong>
                <small>{weekNumber>=18?(cooked.includes((entry as MenuCard).id)||(entry as MenuCard).id==='2026-12-20-Ужин'?'Готовили':'В меню'):history?.outcome&&history.outcome!=="unconfirmed"?mealOutcomeLabels[history.outcome]:'Рецепт'}</small>
              </button>;
            })}</div>
            {weekNumber>4&&weekNumber<=16&&<details className="panel-detail"><summary>Подготовка и дополнения</summary>
              <ul>{archived.prep.map(line=><li key={line}>{line}</li>)}</ul>
              {(weekNumber===16?travelMenuExtras:weekNumber>=13?novemberMenuExtras:futureExtras[weekNumber-5]).map(extra=><article key={extra.title}><h3>{extra.title}</h3><p>{extra.how}</p><small>{extra.quantity}</small></article>)}
            </details>}
            {weekNumber<=3&&<WeekHistoryAudit week={weekNumber}/>}
          </details>
          <details className="panel-detail" onToggle={event=>setOldShopping(event.currentTarget.open)}>
            <summary>Архив списков покупок</summary>
            <p><button className="text-button" onClick={()=>downloadCSV(shoppingCSV(initialOptions,"all"),"План-13-20-декабря.csv")}>Скачать план закупки на 13–20 декабря · CSV</button></p>
            <div className="segments">
              <button aria-pressed={shoppingCycle==="october"} onClick={()=>setShoppingCycle("october")}>Недели 5–12</button>
              <button aria-pressed={shoppingCycle==="november"} onClick={()=>setShoppingCycle("november")}>Недели 13–16</button>
            </div>
            {oldShopping&&<PlanFrame view="shopping" november={shoppingCycle==="november"}/>}
          </details>
          </div>
          <DishArchive openMeal={openMeal} cooked={cooked} current={selectedPlan(options).meals} openRecipe={(week,index,target)=>{
            const past=pastWeek(week).meals[index];
            setRecipeTrigger(target);
            setSelected({meal:past,current:week>=18?past as MenuCard:undefined,label:'Неделя '+week+' · '+past.day+' · '+past.type});
          }}/>
        </>}
      </section>}
      {activePage==="purchases"&&<section id="page-purchases" role="tabpanel" aria-labelledby="page-tab-purchases"><Purchases options={options} change={choose}/></section>}
      {activePage==="stock"&&<section id="page-stock" role="tabpanel" aria-labelledby="page-tab-stock"><Stock options={options} change={choose}/></section>}
      {activePage==="expenses"&&<section id="page-expenses" role="tabpanel" aria-labelledby="page-tab-expenses">
        <Spending/>
        <details className="panel-detail receipts-log" onToggle={event=>setLedgerOpen(event.currentTarget.open)}><summary>Чеки, докупки и журнал расходов</summary>
          {ledgerOpen&&<>
            <div className="shell"><h2>Расходы за 16–22 ноября · неделя 15</h2><p>Всего по трём покупкам <strong>{receiptMoney(actual15.foodKopecks)}</strong>.</p>{actual15.rows.map(receipt=><details key={receipt.date}><summary>{receipt.label} · {receiptMoney(receipt.kopecks)}</summary><p>{receipt.evidence==="sum_of_visible_lines"?"Сумма четырёх видимых позиций. Итог заказа на снимке не показан.":receipt.evidence==="printed_total"?"Итог напечатан в кассовом чеке.":"Итог показан в заказе."}</p>{receipt.items.map((item,i)=><div className="expense-row" key={i}><span>{item.name}<small>{item.quantity}</small></span><strong>{receiptMoney(item.kopecks)}</strong></div>)}</details>)}</div><div className="shell"><h2>Расходы за 9–15 ноября · неделя 14</h2><p>Продукты по чеку — {money(actual14.receiptsKopecks/100)}. Сметана и сгущёнка вместе — {money(actual14.extraKopecks/100)}. Всего <strong>{money(actual14.foodKopecks/100)}</strong>.</p><details><summary>Чек и докупка недели 14</summary>{actual14.rows.map(r=><div className="expense-row" key={r.label}><span>{r.label}</span><strong>{money(r.kopecks/100)}</strong></div>)}</details></div>
 <div className="shell"><h2>Расходы за 2–8 ноября · неделя 13</h2><p>Три чека — {money(actual13.receiptsKopecks/100)}. Дополнительно на «Сан-Себастьян» — {money(actual13.extraKopecks/100)}. Всего на продукты <strong>{money(actual13.foodKopecks/100)}</strong>.</p><details><summary>Чеки и докупка недели 13</summary>{actual13.rows.map(r=><div className="expense-row" key={r.label}><span>{r.label}</span><strong>{money(r.kopecks/100)}</strong></div>)}</details><p>Состав и цены отдельных ингредиентов чизкейка не сообщены. В закупку следующей недели эта сумма не входит.</p></div><div className="shell"><h2>Неделя 12 ·26 октября–1 ноября</h2><p>Чек 3962,51 ₽: еда 3683,53 ₽ и бытовые товары 278,98 ₽. Докупки 1400 ₽. Итого еда 5083,53 ₽; все сообщённые траты 5362,51 ₽.</p><details><summary>Покупки еды и докупки</summary>{week12ActualItems.map((r,i)=><div className="expense-row" key={i}><span>{r.name}<small>{r.date}</small></span><strong>{money(r.amount)}</strong></div>)}</details><details><summary>Бытовые товары отдельно ·278,98 ₽</summary>{week12Household.map((r,i)=><div className="expense-row" key={i}><span>{r.name}</span><strong>{money(r.amount)}</strong></div>)}</details></div>
  <div className="shell section"><div className="section-heading"><div><span className="eyebrow">Расходы</span><h2>Предыдущие периоды</h2></div></div>
   <div className="expense-period-cards"><article className="panel"><h2>Недели 9–12 · сообщённые покупки</h2><strong className="finance-total">{money(futurePlanTotal)}</strong><p>Лимит {money(budget)} на четыре недели. За недели 9–12 сообщено {money(futureCurrentCycleActual)} на еду. Неделя 12: 3 683,53 ₽ по чеку и 1 400 ₽ докупок, всего 5 083,53 ₽. Бытовые товары 278,98 ₽ показаны отдельно. Полнота расходов за цикл не подтверждена; стоимость доставки недели 11 не сообщена.</p><div className="compact-totals">{futureWeekTotals.slice(4).map((n,i)=><span key={i}>Неделя {i+9} · сообщено<strong>{money(n)}</strong></span>)}</div></article>
   <article className="panel"><h2>Недели 5–8 · сообщённые покупки</h2><strong className="finance-total">{money(futureConfirmedTotal)}</strong><p>Неделя 8: чек 27.09 — 5 103,62 ₽; дополнительные покупки — 970 ₽, всего 6 073,62 ₽. До неё было сообщено 10 653,02 ₽. Полнота расходов за цикл не подтверждена; прежние прогнозы не превращены в факт.</p><details className="expenses"><summary>Подробности в журнале расходов</summary><p>Покупки и недели разнесены по чекам и сообщениям. Воду 120 ₽ учли только в прошлом факте, в будущих корзинах её нет.</p></details></article>
   <article className="panel"><h2>Недели 1–4 · факт</h2><strong className="finance-total">{money(confirmedTotal)}</strong><p>10 августа — 6 сентября. Только учтённые покупки; новые недели сюда не добавляются.</p><div className="compact-totals">{historicalTotals.map((n,i)=><span key={i}>Неделя {i+1}<strong>{money(n)}</strong></span>)}</div><details className="expenses"><summary>Показать прошлые покупки</summary><div className="receipt-history">{confirmedPurchases.map((item,i)=><div key={i}><span>{item.name}<small>{item.source}</small></span><strong>{money(item.amount)}</strong></div>)}</div></details></article></div>
  </div><PlanFrame view="expenses"/>

          </>}
        </details>
      </section>}
    </main>
    <footer><div className="shell">Санкт-Петербург · стоимость блюд и калорийность на порцию рассчитаны по ингредиентам</div></footer>
    {selected&&meal&&<div className="backdrop">
      <button className="backdrop-dismiss" tabIndex={-1} aria-label="Закрыть рецепт" onClick={()=>setSelected(null)}/>
      <section className="recipe" role="dialog" aria-modal="true" aria-labelledby="recipe-title">
        <div className="recipe-head"><div><span>{selected.label}</span><h2 id="recipe-title">{meal.title}</h2></div>
          <button ref={closeButton} type="button" aria-label="Закрыть рецепт" onClick={()=>setSelected(null)}>×</button></div>
        <div className="recipe-meta"><span>{meal.recipe.time}</span><span>{meal.batch}</span></div>
        {card&&card.amount>0&&<div className="recipe-cost"><span>Всё блюдо ≈ <b>{rubles(card.amount)}</b></span><span>На порцию ≈ <b>{rubles(Math.round(card.amount/card.yieldCount))}</b></span></div>}
        <div className="recipe-body">
          <div><h3>{card?.date===24?'На всю начинку и рис':card?.amount===0?'Что понадобится':'Ингредиенты на '+meal.recipe.portions}</h3><ul>{meal.recipe.ingredients.map((s,i)=><li key={i}>{s}</li>)}</ul></div>
          <div><h3>Пошаговое приготовление</h3><ol>{meal.recipe.steps.map((s,i)=><li key={i}>{s}</li>)}</ol></div>
        </div>
        {meal.recipe.note&&<p className="recipe-note">{meal.recipe.note}</p>}
        {card?.date===25&&!card.amount&&<button type="button" className="primary-button" onClick={()=>{
          const next={...options,skipFriday:false};
          choose(next);
          const dish=selectedPlan(next).meals.find(m=>m.date===25)!;
          setSelected({...selected,meal:dish,current:dish});
          closeButton.current?.focus();
        }}>Вернуть кесадилью на пятницу</button>}
        {card&&card.amount>0&&card.id!=="2026-12-20-Ужин"&&<div className="cooked-action">
          <button ref={toggleButton} className="primary-button" aria-pressed={cooked.includes(card.id)} onClick={()=>markCooked(card.id)}>{cooked.includes(card.id)?"Снять отметку «Готовили»":"Отметить как приготовленное"}</button>
          <small>{storageFailed?'Отметка доступна до перезагрузки страницы.':'Отметка видна в архиве на этом устройстве.'}</small>
        </div>}
      </section>
    </div>}
  </>;
}
