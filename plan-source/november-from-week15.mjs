import {calculateNovember,novemberExtras} from './november-plan.mjs';
import {activeMenus as olderMenus,planningPrices as olderPrices,currentForecast as priorForecast,previousForecast13,actual13} from './november-current.mjs';
import {weekFifteen,weekFifteenStock,stock15Notes,storage15,householdMilk15} from './week-fifteen.mjs';
import {weekFifteenPrices} from './week-fifteen-prices.mjs';
import {actual14} from './week-fourteen-actual.mjs';

export {weekFifteenStock,weekFifteenPrices,stock15Notes,storage15,actual13,actual14,householdMilk15};
export const menuWeeks=[olderMenus[0],olderMenus[1],weekFifteen,olderMenus[3]];
export const pricesForWeek=week=>week.number<15?olderPrices(week):weekFifteenPrices;
const settings={openingStock:weekFifteenStock,prices:weekFifteenPrices};
const remaining=calculateNovember({...settings,weeksToPlan:menuWeeks.slice(2),extras:novemberExtras,additionalUses:{15:[householdMilk15]}});
export const forecast={...remaining,period:'16–29 ноября 2026',cycleActualKopecks:actual13.foodKopecks+actual14.foodKopecks,
 cycleKopecks:actual13.foodKopecks+actual14.foodKopecks+remaining.totalKopecks};
export const week15MealsOnly=calculateNovember({...settings,weeksToPlan:[weekFifteen],extras:{title:'',items:{}}}).weeks[0];
export const purchasesByWeek=Object.fromEntries([previousForecast13,priorForecast.weeks[0],...forecast.weeks].map(w=>[w.number,w]));
