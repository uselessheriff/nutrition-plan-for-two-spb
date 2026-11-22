import {weekFifteenPrices} from './week-fifteen-prices.mjs';
const updates = {
  "saltedTrout": {
    "name": "Филе форели малосолёное",
    "unit": "г",
    "increment": 100,
    "storage": "freeze",
    "pricePerIncrementKopecks": 22000,
    "priceRule": "Ориентир по оплаченной покупке",
    "incrementBasis": "Фасовка или весовой шаг из расчёта",
    "note": "Два домашних филе весят 385 г вместе. Покупка форели на этой неделе не требуется.",
    "source": {
      "observationId": "receipt-week15-2026-11-15:items:6",
      "date": "2026-11-15",
      "name": "Форель ЛF радужная филе на коже малосолёное, вес",
      "paidKopecks": 152899,
      "quantity": 0.695,
      "unit": "kg",
      "massBasis": "purchased_weight_or_volume"
    }
  },
  "smokedRibs": {
    "name": "Рёбрышки свиные варёно-копчёные, с костями",
    "unit": "г",
    "increment": 100,
    "storage": "freeze",
    "pricePerIncrementKopecks": 9000,
    "priceRule": "Ориентир по оплаченной покупке",
    "incrementBasis": "Фасовка или весовой шаг из расчёта",
    "note": "Вес включает кости. В суп идёт один целый пакет 430 г.",
    "source": {
      "observationId": "receipt-week15-2026-11-15:items:14",
      "date": "2026-11-15",
      "name": "Рёбрышки ЛЕНТА FRESH свиные копчёно-варёные, вес",
      "paidKopecks": 54899,
      "quantity": 0.61,
      "unit": "kg",
      "massBasis": "purchased_weight_or_volume"
    }
  },
  "leafLettuce": {
    "name": "Салат листовой",
    "unit": "шт.",
    "increment": 1,
    "storage": "fresh",
    "pricePerIncrementKopecks": 7999,
    "priceRule": "Ориентир по оплаченной покупке",
    "incrementBasis": "Фасовка или весовой шаг из расчёта",
    "note": "",
    "source": {
      "observationId": "receipt-week15-2026-11-15:items:10",
      "date": "2026-11-15",
      "name": "Салат листовой Премиум 1 шт",
      "paidKopecks": 7999,
      "quantity": 1,
      "unit": "pcs",
      "massBasis": "purchased_weight_or_volume"
    }
  },
  "broccoli": {
    "name": "Брокколи замороженная",
    "unit": "г",
    "increment": 400,
    "storage": "freeze",
    "pricePerIncrementKopecks": 13999,
    "priceRule": "Ориентир по оплаченной покупке",
    "incrementBasis": "Фасовка или весовой шаг из расчёта",
    "note": "",
    "source": {
      "observationId": "receipt-week15-2026-11-15:items:13",
      "date": "2026-11-15",
      "name": "Капуста СВОЙ УРОЖАЙ брокколи замороженная 400 г",
      "paidKopecks": 13999,
      "quantity": 400,
      "unit": "g",
      "massBasis": "purchased_weight_or_volume"
    }
  },
  "butter": {
    "name": "Масло сливочное 82,5%",
    "unit": "г",
    "increment": 180,
    "storage": "freeze",
    "pricePerIncrementKopecks": 21999,
    "priceRule": "Ориентир по оплаченной покупке",
    "incrementBasis": "Фасовка или весовой шаг из расчёта",
    "note": "",
    "source": {
      "observationId": "receipt-week15-2026-11-15:items:21",
      "date": "2026-11-15",
      "name": "Масло сливочное ВКУСНОТЕЕВО Традиционное 82,5% 180 г",
      "paidKopecks": 21999,
      "quantity": 180,
      "unit": "g",
      "massBasis": "purchased_weight_or_volume"
    }
  },
  "buckwheat": {
    "name": "Гречка сухая",
    "unit": "г",
    "increment": 400,
    "storage": "dry",
    "pricePerIncrementKopecks": 7499,
    "priceRule": "Ориентир по оплаченной покупке",
    "incrementBasis": "Фасовка или весовой шаг из расчёта",
    "note": "В этом чеке 5 × 80 г. Два сообщённых домашних пакетика считаются по 60 г.",
    "source": {
      "observationId": "receipt-week15-2026-11-15:items:20",
      "date": "2026-11-15",
      "name": "Крупа гречневая АГРО-АЛЬЯНС 80 г × 5 пак",
      "paidKopecks": 7499,
      "quantity": 400,
      "unit": "g",
      "massBasis": "purchased_weight_or_volume"
    }
  },
  "tomatoPaste": {
    "name": "Томатная паста",
    "unit": "г",
    "increment": 740,
    "storage": "fresh",
    "pricePerIncrementKopecks": 32499,
    "priceRule": "Ориентир по оплаченной покупке",
    "incrementBasis": "Фасовка или весовой шаг из расчёта",
    "note": "",
    "source": {
      "observationId": "receipt-week14-2026-11-08:items:19",
      "date": "2026-11-08",
      "name": "Томатная паста GREEN RAY Ящ Астр пом740г",
      "paidKopecks": 32499,
      "quantity": 740,
      "unit": "g",
      "massBasis": "purchased_weight_or_volume"
    }
  },
  "fruitDrink": {
    "name": "Морс клюквенный",
    "unit": "мл",
    "increment": 1000,
    "storage": "fresh",
    "pricePerIncrementKopecks": 18999,
    "priceRule": "Ориентир по оплаченной покупке",
    "incrementBasis": "Фасовка или весовой шаг из расчёта",
    "note": "",
    "source": {
      "observationId": "receipt-week15-2026-11-18:items:1",
      "date": "2026-11-18",
      "name": "Морс O!Life клюква, 1 л",
      "paidKopecks": 18999,
      "quantity": 1000,
      "unit": "ml",
      "massBasis": "purchased_weight_or_volume"
    }
  },
  "crackers": {
    "name": "Крекер фигурный",
    "unit": "г",
    "increment": 200,
    "storage": "dry",
    "pricePerIncrementKopecks": 3699,
    "priceRule": "Ориентир по оплаченной покупке",
    "incrementBasis": "Фасовка или весовой шаг из расчёта",
    "note": "",
    "source": {
      "observationId": "receipt-week14-2026-11-08:items:16",
      "date": "2026-11-08",
      "name": "Крекер 365 ДНЕЙ Фигурный 200г",
      "paidKopecks": 3699,
      "quantity": 200,
      "unit": "g",
      "massBasis": "purchased_weight_or_volume"
    }
  },
  "picklesDrained": {
    "name": "Корнишоны маринованные без рассола",
    "unit": "г",
    "increment": 1,
    "storage": "fresh",
    "pricePerIncrementKopecks": null,
    "priceRule": "Домашний вес без рассола",
    "incrementBasis": "Вес съедобной порции",
    "note": "Банка 720 мл в чеке не задаёт вес огурцов без рассола."
  },
  "flour": {
    "name": "Мука пшеничная из домашнего запаса",
    "unit": "г",
    "increment": 2000,
    "storage": "home",
    "pricePerIncrementKopecks": 9999,
    "priceRule": "Цена выбранной подтверждённой покупки, пересчитанная на её фасовку",
    "incrementBasis": "Выбранная историческая фасовка / количество",
    "note": "Есть дома, массу запаса не сообщали.",
    "source": {
      "observationId": "receipt-2026-09-06:items:12",
      "date": "2026-09-06",
      "name": "Мука УВЕЛКА пшеничная в/с, 2 кг",
      "paidKopecks": 9999,
      "quantity": 2,
      "unit": "kg",
      "massBasis": "purchased_weight_or_volume"
    }
  },
  "pork": {
    "name": "Свиные эскалопы",
    "unit": "г",
    "increment": 100,
    "storage": "freeze",
    "pricePerIncrementKopecks": 3700,
    "priceRule": "Ориентир по оплаченной покупке",
    "incrementBasis": "Фасовка или весовой шаг из расчёта",
    "note": "",
    "source": {
      "observationId": "receipt-week15-2026-11-15:items:11",
      "date": "2026-11-15",
      "name": "Свинина карбонад б/к кусок охл, вес",
      "paidKopecks": 24937,
      "quantity": 0.674,
      "unit": "kg",
      "massBasis": "purchased_weight_or_volume"
    }
  },
  "beef": {
    "name": "Говядина для гуляша",
    "unit": "г",
    "increment": 100,
    "storage": "freeze",
    "pricePerIncrementKopecks": 9900,
    "priceRule": "Ориентир по оплаченной покупке",
    "incrementBasis": "Фасовка или весовой шаг из расчёта",
    "note": "",
    "source": {
      "observationId": "receipt-week15-2026-11-15:items:8",
      "date": "2026-11-15",
      "name": "П/ф Говядина гуляш б/к кат. Б охл, вес",
      "paidKopecks": 104345,
      "quantity": 1.054,
      "unit": "kg",
      "massBasis": "purchased_weight_or_volume"
    }
  },
  "mushrooms": {
    "name": "Шампиньоны свежие",
    "unit": "г",
    "increment": 250,
    "storage": "fresh",
    "pricePerIncrementKopecks": 9999,
    "priceRule": "Ориентир по оплаченной покупке",
    "incrementBasis": "Фасовка или весовой шаг из расчёта",
    "note": "",
    "source": {
      "observationId": "receipt-week15-2026-11-15:items:9",
      "date": "2026-11-15",
      "name": "Грибы ЛЕНТА FRESH шампиньоны 250 г",
      "paidKopecks": 9999,
      "quantity": 250,
      "unit": "g",
      "massBasis": "purchased_weight_or_volume"
    }
  },
  "bulgur": {
    "name": "Булгур сухой",
    "unit": "г",
    "increment": 400,
    "storage": "dry",
    "pricePerIncrementKopecks": 8999,
    "priceRule": "Цена выбранной подтверждённой покупки, пересчитанная на её фасовку",
    "incrementBasis": "Выбранная историческая фасовка / количество",
    "note": "Дома четыре пакетика по 60 г. В новом чеке шесть пакетиков без указания веса.",
    "source": {
      "observationId": "receipt-week12-2026-10-25:items:25",
      "date": "2026-10-25",
      "name": "Булгур УВЕЛКА 80г*5 пак 400г",
      "paidKopecks": 8999,
      "quantity": 400,
      "unit": "g",
      "massBasis": "purchased_weight_or_volume"
    }
  },
  "rice": {
    "name": "Рис сухой",
    "unit": "г",
    "increment": 500,
    "storage": "dry",
    "pricePerIncrementKopecks": 9499,
    "priceRule": "Цена и фасовка из подтверждённой покупки; текущая цена может отличаться",
    "incrementBasis": "Упаковка 500 г по чеку",
    "note": "Для салата отмерьте 180 г сухого риса. Остаток в сухом виде — 320 г.",
    "source": {
      "observationId": "receipt-week13-2026-11-01:items:11",
      "date": "2026-11-01",
      "name": "Рис PROSTO д/гарнира 62,5г*8 пак 500г",
      "paidKopecks": 9499,
      "quantity": 500,
      "unit": "g",
      "massBasis": "purchased_weight_or_volume"
    }
  }
};
export const weekSixteenPrices = {...weekFifteenPrices, ...updates};
