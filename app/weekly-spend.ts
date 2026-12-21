// Historical amounts and the December food budget in kopecks.
export const lastExpenses = [
  {label:'Яндекс Еда · продукты, заказ 12 декабря',amount:455292,approx:false},
  {label:'Доставка заказа',amount:25800,approx:false},
  {label:'Сервисный сбор',amount:9900,approx:false},
  {label:'Мак',amount:74900,approx:false},
  {label:'Пирожные · два захода вместе',amount:70000,approx:true},
  {label:'Сливки и молоко к торту',amount:44500,approx:true}
];
export const weeklySpend = [
  {
    "week": 1,
    "amount": 504899,
    "lines": 19
  },
  {
    "week": 2,
    "amount": 378539,
    "lines": 25
  },
  {
    "week": 3,
    "amount": 669115,
    "lines": 30
  },
  {
    "week": 4,
    "amount": 507551,
    "lines": 24
  },
  {
    "week": 5,
    "amount": 333130,
    "lines": 22
  },
  {
    "week": 6,
    "amount": 467516,
    "lines": 27
  },
  {
    "week": 7,
    "amount": 264656,
    "lines": 17
  },
  {
    "week": 8,
    "amount": 607362,
    "lines": 26
  },
  {
    "week": 9,
    "amount": 378039,
    "lines": 25
  },
  {
    "week": 10,
    "amount": 486964,
    "lines": 27
  },
  {
    "week": 11,
    "amount": 491345,
    "lines": 19
  },
  {
    "week": 12,
    "amount": 508353,
    "lines": 37
  },
  {
    "week": 13,
    "amount": 501051,
    "lines": 29
  },
  {
    "week": 14,
    "amount": 335931,
    "lines": 21
  },
  {
    "week": 15,
    "amount": 782710,
    "lines": 28
  },
  {
    week:19, amount:lastExpenses.reduce((sum,item)=>sum+item.amount,0),
    lines:lastExpenses.length, partial:true, approx:true
  }
];
