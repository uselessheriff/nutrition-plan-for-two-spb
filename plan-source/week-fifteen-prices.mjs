import {currentPrices as previousPrices} from './week-fourteen-prices.mjs';
const updates={
  "chicken": {
    "name": "Филе куриной грудки",
    "unit": "г",
    "increment": 100,
    "storage": "freeze",
    "pricePerIncrementKopecks": 5900,
    "priceRule": "Верхняя оплаченная цена на трёх последних датах покупки подходящего товара",
    "incrementBasis": "Для весовой покупки считаем с шагом 100 г",
    "note": "",
    "source": {
      "observationId": "receipt-week14-2026-11-08:items:11",
      "date": "2026-11-08",
      "name": "Филе кур ПЕТЕЛИНКА подлож охл вес 1кг",
      "paidKopecks": 48143,
      "quantity": 0.816,
      "unit": "kg",
      "massBasis": "purchased_weight_or_volume"
    }
  },
  "potato": {
    "name": "Картофель, до очистки",
    "unit": "г",
    "increment": 100,
    "storage": "weekly",
    "pricePerIncrementKopecks": 600,
    "priceRule": "Верхняя оплаченная цена на трёх последних датах покупки подходящего товара",
    "incrementBasis": "Для весовой покупки считаем с шагом 100 г",
    "note": "",
    "source": {
      "observationId": "receipt-week14-2026-11-08:items:7",
      "date": "2026-11-08",
      "name": "Картофель красный вес 1кг",
      "paidKopecks": 9310,
      "quantity": 1.552,
      "unit": "kg",
      "massBasis": "purchased_weight_or_volume"
    }
  },
  "carrot": {
    "name": "Морковь",
    "unit": "г",
    "increment": 100,
    "storage": "weekly",
    "pricePerIncrementKopecks": 600,
    "priceRule": "Верхняя оплаченная цена на трёх последних датах покупки подходящего товара",
    "incrementBasis": "Для весовой покупки считаем с шагом 100 г",
    "note": "",
    "source": {
      "observationId": "receipt-week14-2026-11-08:items:1",
      "date": "2026-11-08",
      "name": "Морковь мытая вес 1кг",
      "paidKopecks": 1962,
      "quantity": 0.327,
      "unit": "kg",
      "massBasis": "purchased_weight_or_volume"
    }
  },
  "mandarin": {
    "name": "Мандарины, с кожурой",
    "unit": "г",
    "increment": 100,
    "storage": "weekly",
    "pricePerIncrementKopecks": 3600,
    "priceRule": "Верхняя оплаченная цена на трёх последних датах покупки подходящего товара",
    "incrementBasis": "Для весовой покупки считаем с шагом 100 г",
    "note": "",
    "source": {
      "observationId": "receipt-week14-2026-11-08:items:9",
      "date": "2026-11-08",
      "name": "Мандарины медовые Honey Gold вес",
      "paidKopecks": 59218,
      "quantity": 1.645,
      "unit": "kg",
      "massBasis": "purchased_weight_or_volume"
    }
  },
  "banana": {
    "name": "Бананы, с кожурой",
    "unit": "г",
    "increment": 100,
    "storage": "weekly",
    "pricePerIncrementKopecks": 1150,
    "priceRule": "Верхняя оплаченная цена на трёх последних датах покупки подходящего товара",
    "incrementBasis": "Для весовой покупки считаем с шагом 100 г",
    "note": "",
    "source": {
      "observationId": "receipt-week14-2026-11-08:items:10",
      "date": "2026-11-08",
      "name": "Бананы вес 1кг",
      "paidKopecks": 16214,
      "quantity": 1.41,
      "unit": "kg",
      "massBasis": "purchased_weight_or_volume"
    }
  },
  "sourcream": {
    "name": "Сметана 20%",
    "unit": "г",
    "increment": 180,
    "storage": "weekly",
    "pricePerIncrementKopecks": 7299,
    "priceRule": "Цена выбранной упаковки в чеке от 8 ноября",
    "incrementBasis": "Фасовка по чеку",
    "note": "",
    "source": {
      "observationId": "receipt-week14-2026-11-08:items:4",
      "date": "2026-11-08",
      "name": "Сметана ПРОСТОКВАШИНО 20% п/ст 180г",
      "paidKopecks": 7299,
      "quantity": 180,
      "unit": "g",
      "massBasis": "purchased_weight_or_volume"
    }
  },
  "mushrooms": {
    "name": "Шампиньоны",
    "unit": "г",
    "increment": 250,
    "storage": "weekly",
    "pricePerIncrementKopecks": 9999,
    "priceRule": "Цена выбранной упаковки в чеке от 8 ноября",
    "incrementBasis": "Фасовка по чеку",
    "note": "",
    "source": {
      "observationId": "receipt-week14-2026-11-08:items:8",
      "date": "2026-11-08",
      "name": "Грибы ЛЕНТА FRESH шампиньоны 250г",
      "paidKopecks": 9999,
      "quantity": 250,
      "unit": "g",
      "massBasis": "purchased_weight_or_volume"
    }
  },
  "cheese": {
    "name": "Сыр полутвёрдый",
    "unit": "г",
    "increment": 180,
    "storage": "freeze",
    "pricePerIncrementKopecks": 16999,
    "priceRule": "Цена выбранной упаковки в чеке от 8 ноября",
    "incrementBasis": "Фасовка по чеку",
    "note": "",
    "source": {
      "observationId": "receipt-week14-2026-11-08:items:12",
      "date": "2026-11-08",
      "name": "Сыр БРЕСТ-ЛИТОВСК Классический 45% 180г",
      "paidKopecks": 16999,
      "quantity": 180,
      "unit": "g",
      "massBasis": "purchased_weight_or_volume"
    }
  },
  "curd": {
    "name": "Творог 9%, пачка 500 г",
    "unit": "г",
    "increment": 500,
    "storage": "freeze",
    "pricePerIncrementKopecks": 19999,
    "priceRule": "Цена выбранной упаковки в чеке от 8 ноября",
    "incrementBasis": "Фасовка по чеку",
    "note": "",
    "source": {
      "observationId": "receipt-week14-2026-11-08:items:13",
      "date": "2026-11-08",
      "name": "Творог ИСКРЕННЕ ВАШ рассыпч 9% пак 500г",
      "paidKopecks": 19999,
      "quantity": 500,
      "unit": "g",
      "massBasis": "purchased_weight_or_volume"
    }
  },
  "egg": {
    "name": "Яйца",
    "unit": "шт.",
    "increment": 10,
    "storage": "eggs",
    "pricePerIncrementKopecks": 12999,
    "priceRule": "Цена выбранной упаковки в чеке от 8 ноября",
    "incrementBasis": "Фасовка по чеку",
    "note": "",
    "source": {
      "observationId": "receipt-week14-2026-11-08:items:14",
      "date": "2026-11-08",
      "name": "Яйцо кур СИНЯВИНСКОЕ К завтраку С0 10шт",
      "paidKopecks": 12999,
      "quantity": 10,
      "unit": "pcs",
      "massBasis": "purchased_weight_or_volume"
    }
  },
  "smokedRibs": {
    "name": "Свиные рёбрышки варёно-копчёные, с костью",
    "unit": "г",
    "increment": 500,
    "storage": "fresh",
    "pricePerIncrementKopecks": 39999,
    "priceRule": "Цена ранее оплаченного количества",
    "incrementBasis": "Количество по прошлой покупке",
    "source": {
      "observationId": "receipt-2026-09-12:items:20",
      "date": "2026-09-12",
      "name": "Рёбрышки ЛЕНТА FRESH свиные копчёно-варёные",
      "paidKopecks": 39999,
      "quantity": 0.5,
      "unit": "kg",
      "massBasis": "purchased_weight_or_volume"
    }
  },
  "leafLettuce": {
    "name": "Листовой салат в горшочке",
    "unit": "шт.",
    "increment": 1,
    "storage": "fresh",
    "pricePerIncrementKopecks": 6999,
    "priceRule": "Цена ранее оплаченного количества",
    "incrementBasis": "Количество по прошлой покупке",
    "source": {
      "observationId": "legacy-week4-4",
      "date": "2026-08-29",
      "name": "Салат листовой в горшочке",
      "paidKopecks": 6999,
      "quantity": 1,
      "unit": "pcs",
      "massBasis": "purchased_weight_or_volume"
    }
  },
  "saltedPinkSalmon": {
    "name": "Филе горбуши слабосолёное, ломтики",
    "unit": "г",
    "increment": 100,
    "storage": "fresh",
    "pricePerIncrementKopecks": 16999,
    "priceRule": "Розничный ориентир по карточке «Дивный Берег» в «Перекрёстке»",
    "incrementBasis": "Упаковка 100 г",
    "note": "Цена в вашем магазине может отличаться.",
    "estimateSource": {
      "retailer": "Перекрёсток",
      "checkedOn": "2026-11-15",
      "url": "https://www.perekrestok.ru/product/gorbusha-divnyy-bereg-slabosolyonaya-narezka-100g--2112799"
    }
  },
  "flour": {
    "name": "Мука пшеничная",
    "unit": "г",
    "increment": 2000,
    "storage": "dry",
    "pricePerIncrementKopecks": 9999,
    "priceRule": "Цена выбранной подтверждённой покупки, пересчитанная на её фасовку",
    "incrementBasis": "Выбранная историческая фасовка / количество",
    "note": "На 16 ноября мука не указана. На неделе 15 для блюд она не требуется.",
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
  "milk": {
    "name": "Молоко, жирность не сообщена",
    "unit": "мл",
    "increment": 1400,
    "storage": "freeze",
    "pricePerIncrementKopecks": 14000,
    "priceRule": "Цена выбранной подтверждённой покупки, пересчитанная на её фасовку",
    "incrementBasis": "Выбранная историческая фасовка / количество",
    "note": "Ориентир по сообщённой покупке 1,4 л за 140 ₽.",
    "source": {
      "observationId": "week12-extras-reported-2026-11-01:items:3",
      "date": null,
      "name": "Молоко, жирность не сообщена",
      "paidKopecks": 14000,
      "quantity": 1.4,
      "unit": "l",
      "massBasis": "purchased_weight_or_volume"
    }
  },
  "oil": {
    "name": "Растительное масло",
    "unit": "г",
    "increment": null,
    "storage": "home",
    "unknownPrice": true,
    "pricePerIncrementKopecks": null,
    "source": null,
    "note": "На неделе 15 используется сливочное масло. Запас растительного масла для следующей недели нужно проверить."
  }
};
export const weekFifteenPrices={...previousPrices,...updates};
