import {novemberWeeks,novemberExtras,novemberPrices,calculateNovember} from './november-plan.mjs';
import {weekFourteen,weekFourteenStock,stock14Notes,storage14} from './week-fourteen.mjs';
import {currentPrices} from './week-fourteen-prices.mjs';
import {actual13} from './week-thirteen-actual.mjs';
export {weekFourteenStock,currentPrices,stock14Notes,storage14,actual13};
export const activeMenus=[novemberWeeks[0],weekFourteen,...novemberWeeks.slice(2)];
export const planningPrices=week=>week.number===13?novemberPrices:currentPrices;
export function forecastFromStock({extras=novemberExtras,stock=weekFourteenStock,weeks=activeMenus.slice(1)}={}){
 const f=calculateNovember({openingStock:stock,weeksToPlan:weeks,prices:currentPrices,extras});
 return {...f,period:'9–29 ноября 2026',cycleKopecks:actual13.foodKopecks+f.totalKopecks};
}
export const currentForecast=forecastFromStock();
export const week14MealsOnly=forecastFromStock({weeks:[weekFourteen],extras:{title:'',items:{}}}).weeks[0];
export const previousForecast13=calculateNovember().weeks[0];

