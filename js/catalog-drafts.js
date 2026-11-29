// Works that are still in the workroom and not shown on the site. No page loads this file:
// it only keeps their descriptions ready. To publish a work, move its entry from here
// into the "copies" list in catalog-data.js and remove its card from workroom.html.
const catalogDrafts = [
  {
    "id": "madonna",
    "title": "Мадонна с веретеном",
    "details": "Рукописная копия · 50 × 40 см",
    "image": "images/copies/madonna.jpg",
    "attribution": {
      "author": "Леонардо да Винчи",
      "date": "1501",
      "size": "50,2 × 34,6 см",
      "location": "Частное собрание, США"
    },
    "frame": {
      "image": "images/copies/madonna-framed.jpg"
    }
  },
  {
    "id": "roses",
    "title": "Натюрморт с розами в стеклянной вазе",
    "details": "Рукописная копия · 40 × 30 см",
    "image": "images/copies/roses.jpg"
  },
  {
    "id": "laughing-boy",
    "title": "Смеющийся мальчик",
    "details": "Рукописная копия · 40 см",
    "image": "images/copies/laughing-boy.jpg",
    "attribution": {
      "author": "Франс Халс",
      "date": "около 1625",
      "size": "диаметр 30,45 см",
      "location": "Маурицхёйс, Гаага"
    }
  },
  {
    "id": "battle-of-anghiari",
    "title": "Битва при Ангиари",
    "details": "Рукописная копия · 50 × 70 см",
    "image": "images/copies/battle-of-anghiari.jpg",
    "attribution": {
      "author": "Питер Пауль Рубенс",
      "size": "45,2 × 63,7 см",
      "location": "Лувр, Париж",
      "note": "Рисунок Рубенса с утраченной росписи Леонардо да Винчи (1503–1506)."
    }
  },
  {
    "id": "elevation-of-the-cross",
    "title": "Воздвижение креста (триптих)",
    "details": "Рукописная копия · 91 × 30, 91 × 67 и 91 × 30 см",
    "image": "images/copies/elevation-of-the-cross.jpg",
    "attribution": {
      "author": "Питер Пауль Рубенс",
      "date": "1610",
      "size": "462 × 341 см (центральная часть)",
      "location": "Собор Антверпенской Богоматери, Антверпен"
    }
  },
  {
    "id": "swan-princess",
    "title": "Царевна-Лебедь",
    "details": "Рукописная копия · 90 × 60 см",
    "image": "images/copies/swan-princess.jpg",
    "attribution": {
      "author": "Михаил Врубель",
      "date": "1900",
      "size": "142 × 83 см",
      "location": "Государственная Третьяковская галерея, Москва"
    }
  },
  {
    "id": "flowers-in-decorative-vase",
    "title": "Натюрморт с цветами в декоративной вазе",
    "details": "Рукописная копия · 60 × 45 см",
    "image": "images/copies/flowers-in-decorative-vase.jpg",
    "attribution": {
      "author": "Мария ван Остервейк",
      "date": "1670–1675",
      "size": "62 × 47,5 см",
      "location": "Маурицхёйс, Гаага"
    }
  },
  {
    "id": "hands-of-christ",
    "title": "Руки Христа",
    "details": "Рукописная копия · 80 × 60 см",
    "image": "images/copies/hands-of-christ.jpg",
    "attribution": {
      "author": "Джованни Гаспарро",
      "date": "2019",
      "size": "130 × 100 см",
      "location": "Частное собрание"
    }
  },
  {
    "id": "burial",
    "title": "Погребение",
    "details": "Рукописная копия · 80 × 80 см",
    "image": "images/copies/burial.jpg",
    "attribution": {
      "author": "Питер Пауль Рубенс",
      "date": "около 1612",
      "size": "131,1 × 130,2 см",
      "location": "Центр Гетти, Лос-Анджелес"
    }
  },
  {
    "id": "blind-leading-the-blind",
    "title": "Притча о слепых",
    "details": "Рукописная копия · 50 × 90 см",
    "image": "images/copies/blind-leading-the-blind.jpg",
    "attribution": {
      "author": "Питер Брейгель Старший",
      "date": "1568",
      "size": "86 × 154 см",
      "location": "Музей Каподимонте, Неаполь"
    }
  },
  {
    "id": "virgin-of-the-rocks",
    "title": "Мадонна в скалах",
    "details": "Рукописная копия · 100 × 70 см",
    "image": "images/copies/virgin-of-the-rocks.jpg",
    "attribution": {
      "author": "Леонардо да Винчи",
      "date": "1499–1506",
      "size": "199 × 122 см",
      "location": "Лувр, Париж"
    }
  },
  {
    "id": "still-life-with-oysters",
    "title": "Натюрморт с устрицами, фруктами и фарфором",
    "details": "Рукописная копия · 60 × 50 см",
    "image": "images/copies/still-life-with-oysters.jpg",
    "attribution": {
      "author": "Абрахам Миньон",
      "date": "после 1660",
      "size": "55 × 45 см",
      "location": "Рейксмузеум, Амстердам"
    }
  },
  {
    "id": "vase-of-flowers",
    "title": "Ваза с цветами",
    "details": "Рукописная копия · 80 × 60 см",
    "image": "images/copies/vase-of-flowers.jpg",
    "attribution": {
      "author": "Ян Давидс де Хем",
      "date": "1670",
      "size": "74 × 53 см",
      "location": "Маурицхёйс, Гаага"
    }
  },
  {
    "id": "benois-madonna",
    "title": "Мадонна Бенуа",
    "details": "Рукописная копия · 50 × 35 см",
    "image": "images/copies/benois-madonna.jpg",
    "attribution": {
      "author": "Леонардо да Винчи",
      "date": "1478–1480",
      "size": "48 × 31,5 см",
      "location": "Эрмитаж, Санкт-Петербург"
    }
  },
  {
    "id": "grapes-medlars-and-butterfly",
    "title": "Натюрморт с висящей гроздью винограда, двумя мушмулами и бабочкой",
    "details": "Рукописная копия · 40 × 30 см",
    "image": "images/copies/grapes-medlars-and-butterfly.jpg",
    "attribution": {
      "author": "Адриан Корте",
      "date": "1687",
      "location": "Частное собрание"
    }
  },
  {
    "id": "charles-de-longueval",
    "title": "Портрет Шарля де Лонгваля",
    "details": "Рукописная копия · 60 × 50 см",
    "image": "images/copies/charles-de-longueval.jpg",
    "attribution": {
      "author": "Питер Пауль Рубенс",
      "date": "1621",
      "size": "62 × 50 см",
      "location": "Эрмитаж, Санкт-Петербург"
    }
  },
  {
    "id": "flowers-and-butterfly",
    "title": "Натюрморт с цветами и бабочкой на каменной скамье",
    "details": "Рукописная копия · 40 × 30 см",
    "image": "images/copies/flowers-and-butterfly.jpg",
    "attribution": {
      "author": "Рашель Рюйш",
      "date": "около 1700",
      "location": "Частное собрание"
    }
  },
  {
    "id": "alonso-ercilla",
    "title": "Портрет поэта Алонсо Эрсиль-и-Суньиги",
    "details": "Рукописная копия · 40 × 40 см",
    "image": "images/copies/alonso-ercilla.jpg",
    "attribution": {
      "author": "Эль Греко",
      "date": "1570-е",
      "size": "44,3 × 41,5 см",
      "location": "Эрмитаж, Санкт-Петербург"
    }
  },
  {
    "id": "infanta-isabella-lady",
    "title": "Портрет камеристки инфанты Изабеллы",
    "details": "Рукописная копия · 60 × 45 см",
    "image": "images/copies/infanta-isabella-lady.jpg",
    "attribution": {
      "author": "Питер Пауль Рубенс",
      "date": "1625",
      "size": "64 × 48 см",
      "location": "Эрмитаж, Санкт-Петербург"
    }
  }
];
