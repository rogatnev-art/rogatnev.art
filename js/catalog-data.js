// Every painting on the site. Pages and the artwork dialog are built from this list.
const catalogData = {
  "copies": [
    {
      "id": "brazier",
      "inStock": true,
      "title": "Натюрморт с жаровней",
      "details": "Рукописная копия · 70 × 55 см",
      "image": "images/copies/brazier.jpg",
      "attribution": {
        "author": "Вилем Кальф",
        "date": "1644",
        "size": "99,1 × 78,7 см.",
        "location": "Частная коллекция"
      },
      "certificates": [
        "images/certificates/brazier-1.jpg",
        "images/certificates/brazier-2.jpg"
      ],
      "frame": {
        "image": "images/copies/brazier-framed.jpg",
        "crop": [
          0.053,
          0.133,
          0.925,
          0.961
        ],
        "aspect": 0.8917
      },
      "staging": {
        "photo": "images/interiors/placement-still.jpg",
        "x": 51,
        "top": 25.8,
        "width": 21.6
      }
    },
    {
      "id": "casti-connubii",
      "inStock": true,
      "title": "Целомудренный брак",
      "details": "Рукописная копия · 50 × 40 см",
      "image": "images/copies/casti-connubii.jpg",
      "attribution": {
        "author": "Giovanni Gasparro",
        "date": "2013",
        "size": "50 × 40",
        "location": "США, кафедра ЮНЕСКО по биоэтике и правам человека"
      },
      "frame": {
        "image": "images/copies/casti-connubii-framed.jpg",
        "crop": [
          0.036,
          0.061,
          0.972,
          0.892
        ],
        "aspect": 0.8448
      },
      "staging": {
        "photo": "images/interiors/placement-still.jpg",
        "x": 51,
        "top": 27.9,
        "width": 18.2
      }
    },
    {
      "id": "flagon-glass-jug-and-bridle",
      "inStock": true,
      "title": "Эмблематический натюрморт с большим сосудом, бокалом, кувшином и уздечкой",
      "details": "Рукописная копия · 40 × 40 см",
      "image": "images/copies/flagon-glass-jug-and-bridle.jpg",
      "attribution": {
        "author": "Johannes (Jan) Symonsz van der Beeck",
        "date": "1614",
        "size": "52 × 50,2 см.",
        "location": "Rijksmuseum, Амстердам"
      }
    },
    {
      "id": "still-life-flowers",
      "inStock": true,
      "title": "Натюрморт с цветами",
      "details": "Рукописная копия · 40 × 30 см",
      "image": "images/copies/still-life-flowers.jpg",
      "attribution": {
        "author": "Сесил Кеннеди"
      }
    },
    {
      "id": "clara-serena-rubens",
      "inStock": true,
      "title": "Портрет Клары Серены",
      "details": "Рукописная копия · 40 × 30 см",
      "image": "images/copies/clara-serena-rubens.jpg",
      "attribution": {
        "author": "Питер Пауль Рубенс",
        "date": "1623",
        "size": "35,6 × 26 см.",
        "location": "Частное собрание",
        "note": "На портрете изображена Клара Серена, дочь Рубенса и Изабеллы Брант. Прямой взгляд девочки подчёркивает личный характер работы."
      },
      "frame": {
        "image": "images/copies/clara-serena-rubens-framed.jpg",
        "crop": [
          0,
          0,
          1,
          1
        ],
        "aspect": 0.7907
      },
      "staging": {
        "photo": "images/interiors/placement-still.jpg",
        "x": 51,
        "top": 28.9,
        "width": 15.9
      }
    },
    {
      "id": "melon-and-pears",
      "inStock": true,
      "title": "Натюрморт с дыней и грушами",
      "details": "Рукописная копия · 45 × 60 см",
      "image": "images/copies/melon-and-pears.jpg",
      "attribution": {
        "author": "Луис Мелендес",
        "date": "1770",
        "size": "63,8 × 85,1 см.",
        "location": "Museo Nacional del Prado, Мадрид, Испания"
      }
    },
    {
      "id": "two-satyrs",
      "inStock": true,
      "title": "Два сатира",
      "details": "Рукописная копия · 70 × 60 см",
      "image": "images/copies/two-satyrs.jpg",
      "attribution": {
        "author": "Питер Пауль Рубенс",
        "date": "1618–19",
        "size": "76 × 66 см.",
        "location": "Alte Pinakothek, Мюнхен, Германия",
        "note": "Рубенс изобразил двух сатиров, мифологических спутников Диониса. Полотно имеет небольшой для мастера формат."
      }
    },
    {
      "id": "madonna-litta",
      "inStock": true,
      "title": "Мадонна Литта",
      "details": "Рукописная копия · 40 × 30 см",
      "image": "images/copies/madonna-litta.jpg",
      "attribution": {
        "author": "Леонардо да Винчи",
        "date": "1490–91",
        "size": "42 × 33 см.",
        "location": "Эрмитаж, Санкт-Петербург"
      },
      "frame": {
        "image": "images/copies/madonna-litta-framed.jpg",
        "crop": [
          0.075,
          0.096,
          0.912,
          0.86
        ],
        "aspect": 0.8217
      },
      "staging": {
        "photo": "images/interiors/placement-still.jpg",
        "x": 51,
        "top": 28.9,
        "width": 16.5
      }
    },
    {
      "id": "boy-blowing-on-an-ember",
      "inStock": true,
      "title": "Мальчик, зажигающий свечу",
      "details": "Рукописная копия · 50 × 40 см",
      "image": "images/copies/boy-blowing-on-an-ember.jpg",
      "attribution": {
        "author": "Эль Греко",
        "date": "1570–75",
        "size": "60 × 50 см.",
        "location": "Museo di Capodimonte, Неаполь, Италия"
      }
    },
    {
      "id": "disrobing-of-christ",
      "inStock": true,
      "title": "Совлечение одежд с Христа («Эсполио»)",
      "details": "Рукописная копия · 100 × 70 см",
      "image": "images/copies/disrobing-of-christ.jpg",
      "attribution": {
        "author": "Эль Греко",
        "date": "1577–79",
        "size": "285 × 173 см.",
        "location": "Catedral Primada Santa María de Toledo, Толедо, Испания"
      },
      "certificates": [
        "images/certificates/disrobing-of-christ-1.jpg"
      ],
      "frame": {
        "image": "images/copies/disrobing-of-christ-framed.jpg",
        "crop": [
          0,
          0,
          1,
          1
        ],
        "aspect": 0.738
      },
      "staging": {
        "photo": "images/interiors/placement-still.jpg",
        "x": 51,
        "top": 22.8,
        "width": 20.9
      }
    },
    {
      "id": "christ-carrying-the-cross",
      "inStock": true,
      "title": "Христос, несущий крест",
      "details": "Рукописная копия · 70 × 50 см",
      "image": "images/copies/christ-carrying-the-cross.jpg",
      "attribution": {
        "author": "Эль Греко",
        "date": "1580–90",
        "size": "105 × 79 см.",
        "location": "Metropolitan Museum of Art, Нью-Йорк, США"
      },
      "frame": {
        "image": "images/copies/christ-carrying-the-cross-framed.jpg",
        "crop": [
          0,
          0,
          1,
          1
        ],
        "aspect": 0.754
      },
      "staging": {
        "photo": "images/interiors/placement-still.jpg",
        "x": 51,
        "top": 25.8,
        "width": 18.3
      }
    },
    {
      "id": "glass-of-wine-and-pewter-jug",
      "inStock": true,
      "title": "Натюрморт с бокалом вина, оловянным кувшином и другими предметами",
      "details": "Рукописная копия · 70 × 50 см",
      "image": "images/copies/glass-of-wine-and-pewter-jug.jpg",
      "attribution": {
        "author": "Ян Янс Трек",
        "date": "1641",
        "size": "81,8 × 57,8 см.",
        "location": "Museo Nacional Thyssen-Bornemisza, Мадрид, Испания"
      },
      "certificates": [
        "images/certificates/glass-of-wine-and-pewter-jug-1.jpg",
        "images/certificates/glass-of-wine-and-pewter-jug-2.jpg"
      ],
      "frame": {
        "image": "images/copies/glass-of-wine-and-pewter-jug-framed.jpg",
        "crop": [
          0.075,
          0.123,
          0.904,
          0.933
        ],
        "aspect": 0.7458
      },
      "staging": {
        "photo": "images/interiors/placement-still.jpg",
        "x": 51,
        "top": 25.8,
        "width": 18.1
      }
    },
    {
      "id": "eternal-father",
      "inStock": true,
      "title": "Бог отец и Святой дух",
      "details": "Рукописная копия · 60 × 70 см",
      "image": "images/copies/eternal-father.jpg",
      "attribution": {
        "author": "Paolo Calian (Veronese)",
        "date": "1580",
        "size": "61,5 × 76,5 см.",
        "location": "Королевский монастырь Сан-Лоренцо-ди-Эль-Эскориал, Мадрид"
      },
      "frame": {
        "image": "images/copies/eternal-father-framed.jpg",
        "crop": [
          0,
          0,
          1,
          1
        ],
        "aspect": 1.1355
      },
      "staging": {
        "photo": "images/interiors/placement-still.jpg",
        "x": 51,
        "top": 26.9,
        "width": 26
      }
    },
    {
      "id": "oysters-and-wine-glasses",
      "inStock": true,
      "title": "Натюрморт с устрицами, бокалами вина, засахаренными сладостями и орехами",
      "details": "Рукописная копия · 60 × 70 см",
      "image": "images/copies/oysters-and-wine-glasses.jpg",
      "attribution": {
        "author": "Осиас Берт",
        "date": "1606",
        "size": "54 × 43 см.",
        "location": "Museo Nacional del Prado, Мадрид, Испания"
      },
      "frame": {
        "image": "images/copies/oysters-and-wine-glasses-framed.jpg",
        "crop": [
          0.053,
          0.197,
          0.94,
          0.932
        ],
        "aspect": 1.1054
      },
      "staging": {
        "photo": "images/interiors/placement-still.jpg",
        "x": 51,
        "top": 26.9,
        "width": 25.3
      }
    },
    {
      "id": "cat-knocking-over-a-vase",
      "inStock": true,
      "title": "Натюрморт с котом и падающей вазой с цветами",
      "details": "Рукописная копия · 80 × 70 см",
      "image": "images/copies/cat-knocking-over-a-vase.jpg",
      "attribution": {
        "author": "Абрахам Миньон",
        "date": "1660–79",
        "size": "89,5 × 71,5 см.",
        "location": "Rijksmuseum, Амстердам",
        "note": "Кошка опирается на мышеловку рядом с опрокидывающейся вазой. Букет ещё держит форму, хотя вода уже выливается на край стола."
      },
      "certificates": [
        "images/certificates/cat-knocking-over-a-vase-1.jpg",
        "images/certificates/cat-knocking-over-a-vase-2.jpg"
      ],
      "frame": {
        "image": "images/copies/cat-knocking-over-a-vase-framed.jpg",
        "crop": [
          0.059,
          0.123,
          0.923,
          0.936
        ],
        "aspect": 0.892
      },
      "staging": {
        "photo": "images/interiors/placement-still.jpg",
        "x": 51,
        "top": 24.8,
        "width": 22.8
      }
    },
    {
      "id": "flowers-in-a-chinese-vase",
      "inStock": true,
      "title": "Цветы в китайской вазе",
      "details": "Рукописная копия · 70 × 50 см",
      "image": "images/copies/flowers-in-a-chinese-vase.jpg",
      "attribution": {
        "author": "Амброзиус Босхарт Старший",
        "date": "1607",
        "size": "68,6 × 50,8 см.",
        "location": "Thyssen-Bornemisza Museum, Мадрид"
      },
      "frame": {
        "image": "images/copies/flowers-in-a-chinese-vase-framed.jpg",
        "crop": [
          0,
          0,
          1,
          1
        ],
        "aspect": 0.7573
      },
      "staging": {
        "photo": "images/interiors/placement-still.jpg",
        "x": 51,
        "top": 25.8,
        "width": 18.4
      }
    },
    {
      "id": "flowers-with-shells-and-insects",
      "inStock": true,
      "title": "Цветы в вазе, раковины и насекомое",
      "details": "Рукописная копия · 50 × 40 см",
      "image": "images/copies/flowers-with-shells-and-insects.jpg",
      "attribution": {
        "author": "Бальтазар ван дер Аст",
        "date": "1630",
        "size": "47 × 36,8 см.",
        "location": "National Gallery, Лондон, Великобритания"
      },
      "frame": {
        "image": "images/copies/flowers-with-shells-and-insects-framed.jpg",
        "crop": [
          0,
          0,
          1,
          1
        ],
        "aspect": 0.8327
      },
      "staging": {
        "photo": "images/interiors/placement-still.jpg",
        "x": 51,
        "top": 27.9,
        "width": 17.9
      }
    },
    {
      "id": "pomegranates",
      "inStock": true,
      "title": "Гранаты",
      "details": "Рукописная копия · 35 × 50 см",
      "image": "images/copies/pomegranates.jpg",
      "attribution": {
        "author": "Антонио Понсе",
        "date": "1640",
        "size": "25 × 35 см.",
        "location": "Museo Nacional del Prado, Мадрид, Испания"
      },
      "frame": {
        "image": "images/copies/pomegranates-framed.jpg",
        "crop": [
          0,
          0,
          1,
          1
        ],
        "aspect": 1.3429
      },
      "staging": {
        "photo": "images/interiors/placement-still.jpg",
        "x": 51,
        "top": 29.4,
        "width": 26.1
      }
    },
    {
      "id": "vanitas",
      "inStock": true,
      "title": "Ванитас",
      "details": "Рукописная копия · 30 × 40 см",
      "image": "images/copies/vanitas.jpg",
      "attribution": {
        "author": "Филипп де Шампань",
        "date": "1671",
        "size": "28 × 37 см.",
        "location": "Musee de Tesse, Франция",
        "note": "Натюрморт относится к барочному жанру vanitas. Череп, песочные часы и цветок напоминают о быстротечности жизни."
      }
    },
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
        "author": "Giovanni Gasparro",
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
  ],
  "series": [
    {
      "id": "peterburgskie-paradnye",
      "title": "Петербургские парадные",
      "cover": "images/series/peterburgskie-paradnye/staircase-room.jpg",
      "coverType": "«Спиральная лестница» в интерьере",
      "description": "Спирали лестниц, резные арки и парадные с атлантами. Четыре композиции и варианты их размещения.",
      "works": [
        {
          "id": "staircase",
          "title": "Спиральная лестница",
          "details": "Эскиз",
          "madeToOrder": true,
          "image": "images/series/peterburgskie-paradnye/staircase.jpg",
          "interior": "images/series/peterburgskie-paradnye/staircase-room.jpg"
        },
        {
          "id": "pp-arch",
          "title": "Зал с резной аркой",
          "details": "Эскиз",
          "madeToOrder": true,
          "image": "images/series/peterburgskie-paradnye/arch.jpg",
          "interior": "images/series/peterburgskie-paradnye/arch-room.jpg"
        },
        {
          "id": "pp-marches",
          "title": "Лестничные марши",
          "details": "Эскиз",
          "madeToOrder": true,
          "image": "images/series/peterburgskie-paradnye/marches.jpg",
          "interior": "images/series/peterburgskie-paradnye/marches-room.jpg"
        },
        {
          "id": "pp-atlantes",
          "title": "Парадная с атлантами",
          "details": "Эскиз",
          "madeToOrder": true,
          "image": "images/series/peterburgskie-paradnye/atlantes.jpg",
          "interior": "images/series/peterburgskie-paradnye/atlantes-room.jpg"
        }
      ],
      "variants": [
        {
          "id": "pp-marches-olive",
          "title": "Лестничные марши · оливковый вариант",
          "image": "images/series/peterburgskie-paradnye/marches-olive.jpg",
          "details": "Вариант эскиза",
          "madeToOrder": true
        },
        {
          "id": "pp-marches-blue",
          "title": "Лестничные марши · сине-зелёный вариант",
          "image": "images/series/peterburgskie-paradnye/marches-blue.jpg",
          "details": "Вариант эскиза",
          "madeToOrder": true
        },
        {
          "id": "pp-atlantes-small",
          "title": "Парадная с атлантами · малый формат",
          "image": "images/series/peterburgskie-paradnye/atlantes-small.jpg",
          "details": "Визуализация в интерьере"
        },
        {
          "id": "pp-atlantes-olive",
          "title": "Парадная с атлантами · оливково-серая стена",
          "image": "images/series/peterburgskie-paradnye/atlantes-olive.jpg",
          "details": "Визуализация в интерьере"
        },
        {
          "id": "pp-ladder-plain",
          "title": "Лестница без фигуры",
          "image": "images/series/peterburgskie-paradnye/ladder-plain.jpg",
          "details": "Вариант эскиза",
          "madeToOrder": true
        },
        {
          "id": "pp-ladder-plain-room",
          "title": "Лестница без фигуры · в интерьере",
          "image": "images/series/peterburgskie-paradnye/ladder-plain-room.jpg",
          "details": "Визуализация в интерьере"
        },
        {
          "id": "pp-ladder-figure",
          "title": "Лестница с фигурой у перил",
          "image": "images/series/peterburgskie-paradnye/ladder-figure.jpg",
          "details": "Вариант эскиза",
          "madeToOrder": true
        },
        {
          "id": "pp-ladder-green",
          "title": "Лестница с зеленоватыми стенами",
          "image": "images/series/peterburgskie-paradnye/ladder-green.jpg",
          "details": "Вариант эскиза",
          "madeToOrder": true
        },
        {
          "id": "pp-ladder-green-room",
          "title": "Лестница с зеленоватыми стенами · в интерьере",
          "image": "images/series/peterburgskie-paradnye/ladder-green-room.jpg",
          "details": "Визуализация в интерьере"
        },
        {
          "id": "pp-ladder-grey",
          "title": "Лестница с серо-голубыми стенами",
          "image": "images/series/peterburgskie-paradnye/ladder-grey.jpg",
          "details": "Вариант эскиза",
          "madeToOrder": true
        }
      ]
    },
    {
      "id": "tikhiy-natyurmort",
      "title": "Тихий натюрморт",
      "cover": "images/series/tikhiy-natyurmort/room.jpg",
      "coverType": "Визуализация в интерьере",
      "description": "Кувшин, плоды и посуда в мягком боковом свете.",
      "works": [
        {
          "id": "still-life",
          "title": "Кувшин и груши",
          "details": "Эскиз · Предложенный формат 120 × 90 см",
          "madeToOrder": true,
          "image": "images/series/tikhiy-natyurmort/life.jpg",
          "interior": "images/series/tikhiy-natyurmort/room.jpg"
        },
        {
          "id": "still-pear",
          "title": "Груша в чаше",
          "details": "Эскиз",
          "madeToOrder": true,
          "image": "images/series/tikhiy-natyurmort/pear.jpg",
          "staging": {
            "photo": "images/interiors/placement-still.jpg",
            "x": 52,
            "top": 18,
            "width": 26
          }
        },
        {
          "id": "still-blue",
          "title": "Сине-серый натюрморт",
          "details": "Эскиз",
          "madeToOrder": true,
          "image": "images/series/tikhiy-natyurmort/blue.jpg",
          "staging": {
            "photo": "images/interiors/placement-still.jpg",
            "x": 53,
            "top": 15,
            "width": 24
          }
        }
      ]
    },
    {
      "id": "arkhitektura-sveta",
      "title": "Архитектура света",
      "cover": "images/series/arkhitektura-sveta/arcade-vertical-room.jpg",
      "coverType": "«Аркада» в интерьере",
      "description": "Свет на камне, мягкие тени и ритм архитектурных проёмов.",
      "works": [
        {
          "id": "light-arcade-vertical",
          "title": "Аркада · вертикальная композиция",
          "details": "Эскиз",
          "madeToOrder": true,
          "image": "images/series/arkhitektura-sveta/arcade-vertical.jpg",
          "interior": "images/series/arkhitektura-sveta/arcade-vertical-room.jpg"
        },
        {
          "id": "light-stairs-vertical",
          "title": "Лестница · вертикальная композиция",
          "details": "Эскиз",
          "madeToOrder": true,
          "image": "images/series/arkhitektura-sveta/stairs-vertical.jpg",
          "interior": "images/series/arkhitektura-sveta/stairs-vertical-room.jpg"
        },
        {
          "id": "light-doorway",
          "title": "Дверной проём",
          "details": "Эскиз",
          "madeToOrder": true,
          "image": "images/series/arkhitektura-sveta/doorway.jpg",
          "interior": "images/series/arkhitektura-sveta/doorway-room.jpg"
        },
        {
          "id": "arch",
          "title": "Арка",
          "details": "Эскиз",
          "madeToOrder": true,
          "image": "images/series/arkhitektura-sveta/arch.jpg",
          "staging": {
            "photo": "images/interiors/placement-light.jpg",
            "x": 51,
            "top": 17,
            "width": 23
          }
        },
        {
          "id": "light-stairs",
          "title": "Лестница",
          "details": "Эскиз",
          "madeToOrder": true,
          "image": "images/series/arkhitektura-sveta/stairs.jpg",
          "staging": {
            "photo": "images/interiors/placement-light.jpg",
            "x": 48,
            "top": 15,
            "width": 24
          }
        },
        {
          "id": "light-circle",
          "title": "Круг света",
          "details": "Эскиз",
          "madeToOrder": true,
          "image": "images/series/arkhitektura-sveta/circle.jpg",
          "staging": {
            "photo": "images/interiors/placement-light.jpg",
            "x": 52,
            "top": 17,
            "width": 24
          }
        },
        {
          "id": "light-arcade",
          "title": "Аркада",
          "details": "Эскиз",
          "madeToOrder": true,
          "image": "images/series/arkhitektura-sveta/arcade.jpg",
          "staging": {
            "photo": "images/interiors/placement-light.jpg",
            "x": 50,
            "top": 22,
            "width": 33
          }
        }
      ]
    },
    {
      "id": "gorodskaya-tishina",
      "title": "Городская тишина",
      "cover": "images/series/gorodskaya-tishina/cover.jpg",
      "coverType": "Визуализация в интерьере",
      "description": "Дворы, ставни и набережные в приглушённой городской палитре.",
      "works": [
        {
          "id": "city-courtyard",
          "title": "Двор за аркой",
          "details": "Эскиз",
          "madeToOrder": true,
          "image": "images/series/gorodskaya-tishina/courtyard.jpg",
          "interior": "images/series/gorodskaya-tishina/cover.jpg"
        },
        {
          "id": "city-shutters",
          "title": "Закрытые ставни",
          "details": "Эскиз",
          "madeToOrder": true,
          "image": "images/series/gorodskaya-tishina/shutters.jpg",
          "interior": "images/series/gorodskaya-tishina/shutters-room.jpg"
        },
        {
          "id": "city-canal",
          "title": "Утренний канал",
          "details": "Эскиз",
          "madeToOrder": true,
          "image": "images/series/gorodskaya-tishina/canal.jpg",
          "interior": "images/series/gorodskaya-tishina/canal-room.jpg"
        },
        {
          "id": "city-river",
          "title": "Утренняя набережная",
          "details": "Эскиз",
          "madeToOrder": true,
          "image": "images/series/gorodskaya-tishina/river.jpg",
          "interior": "images/series/gorodskaya-tishina/river-room.jpg"
        }
      ]
    },
    {
      "id": "antichny-ornament",
      "title": "Античный орнамент",
      "cover": "images/series/antichny-ornament/cover.jpg",
      "coverType": "Визуализация в интерьере",
      "description": "Листья аканта, розетки и геометрические мотивы античного орнамента.",
      "works": [
        {
          "id": "ornament-acanthus",
          "title": "Акант",
          "details": "Эскиз",
          "madeToOrder": true,
          "image": "images/series/antichny-ornament/acanthus.jpg",
          "interior": "images/series/antichny-ornament/cover.jpg"
        },
        {
          "id": "ornament-rosette",
          "title": "Розетка",
          "details": "Эскиз",
          "madeToOrder": true,
          "image": "images/series/antichny-ornament/rosette.jpg",
          "interior": "images/series/antichny-ornament/rosette-room.jpg"
        },
        {
          "id": "ornament-meander",
          "title": "Меандр",
          "details": "Эскиз",
          "madeToOrder": true,
          "image": "images/series/antichny-ornament/meander.jpg",
          "interior": "images/series/antichny-ornament/meander-room.jpg"
        },
        {
          "id": "ornament-palmette",
          "title": "Серебристая пальметта",
          "details": "Эскиз",
          "madeToOrder": true,
          "image": "images/series/antichny-ornament/palmette.jpg",
          "interior": "images/series/antichny-ornament/palmette-room.jpg"
        }
      ]
    }
  ]
};
