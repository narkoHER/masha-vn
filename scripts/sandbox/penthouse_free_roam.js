// Интерактивная детективная песочница Intro_4 (4 комнаты апартаментов Маши на Пресне),
// каталог предметов, зацепок, карточный расклад «4 Королевы» и второй iPhone Маши (PIN: 1408).
// Строго без голоса рассказчика (только мысли ГГ `mct` и прямая речь персонажей).

const KATYA_CROSS_ITEM = {
  id: "katya_cross",
  title: "Старый крестик Кати",
  subtitle: "Память на прощание у ворот",
  desc: "Потёртый серебряный крестик на тонком шнурке. Единственная вещь, которая осталась у Кати от её семьи."
};

export const ITEMS_CATALOG = {
  orphanage_referral: {
    id: "orphanage_referral",
    title: "Справка о выпуске и направление",
    subtitle: "Интернат • Общежитие в Текстильщиках",
    desc: "Выдана на проходной вместе с тощим конвертом подъёмных. Заселиться в общежитие можно только с понедельника."
  },
  father_watch: {
    id: "father_watch",
    title: "Механические часы отца",
    subtitle: "Стальной корпус • Треснувшее стекло",
    desc: "Стрелки замерли на без четверти девять. Единственное, что у меня не отняли в шесть лет при приёме в интернат."
  },
  katya_cross: KATYA_CROSS_ITEM,
  // Обратная совместимость со старыми сохранениями
  katya_strap: KATYA_CROSS_ITEM,
  sky_lounge_card: {
    id: "sky_lounge_card",
    title: "Карта «SKY LOUNGE • 54 ЭТАЖ»",
    subtitle: "Башня Империя • Металлический пропуск",
    desc: "Тяжёлая матовая клубная карта без имени. Лежала под салфеткой рядом с бокалами и конвертом пятитысячных купюр."
  }
};

export const CLUES_CATALOG = {
  clue_monpansier: {
    id: "clue_monpansier",
    title: "Двойная проверка Маши",
    tag: "Детство • Доверие",
    summary: "При первом звонке Маша упомянула какого-то Вадима и его босса, а потом проверила меня тайником за батареей и ловушкой про Сочи.",
    detail: "Маша явно ждёт удара со стороны некоего Вадима. Только точные детали из их общей детской на втором этаже заставили её поверить."
  },
  clue_father_week: {
    id: "clue_father_week",
    title: "Последняя неделя отца",
    tag: "Дело отца",
    summary: "Перед исчезновением отец почти не спал, звонил кому-то с лестничной площадки и по три раза за ночь проверял замки.",
    detail: "В тот вечер пропали отложенные деньги Вероники и документы Виктора, но вёл он себя как человек, за которым гонятся."
  },
  clue_realtor_cover: {
    id: "clue_realtor_cover",
    title: "Легенда про «риэлтора» и Porsche",
    tag: "Двойная жизнь",
    summary: "Маша прячет экран второго iPhone, ездит на ночном Porsche якобы от агентства и срывается к некому Артуру в «ложу к 11:00».",
    detail: "Она уверяет, что продаёт элитные пентхаусы в Москва-Сити занятым клиентам по вечерам, но путается в деталях и нервничает при звонках."
  },
  clue_sky_lounge: {
    id: "clue_sky_lounge",
    title: "Бокалы вина и пропуск «SKY LOUNGE»",
    tag: "Гостиная • Улика",
    image: "./assets/items/lounge_card_wine.webp",
    summary: "От второго бокала тянет мужским табачным парфюмом. Под салфеткой спрятаны пропуск на 54-й этаж башни Империя и пачка пятитысячных.",
    detail: "Вчера поздно вечером в гостиной Маши был состоятельный мужчина. Закрытый лаунж находится прямо в башне напротив её окон."
  },
  clue_calla_note: {
    id: "clue_calla_note",
    title: "Букет белых калл и открытка «К.»",
    tag: "Кухня-бар • Улика",
    image: "./assets/items/calla_bouquet.webp",
    summary: "На пустой кухне стоит букет белых калл с открыткой: «За безупречную выдержку в среду. В пятницу жду в том же составе, без опозданий. К.»",
    detail: "Дома Маша совсем не готовит: в холодильнике только сухое шампанское, ресторанные роллы и голубика. В пятницу её снова ждёт некто «К.»."
  },
  clue_swing_photo: {
    id: "clue_swing_photo",
    title: "Снимок на качелях: дата «14.08»",
    tag: "Спальня • Ключ к PIN",
    image: "./assets/items/swing_photo_1408.webp",
    summary: "У изголовья кровати Маша двенадцать лет хранила наше детское фото на дворовых качелях. В углу подписано «14.08».",
    detail: "Карточка снята за неделю до исчезновения отца. Цифры «1408» подходят к паролю на рабочем телефоне Маши."
  },
  clue_masha_phone: {
    id: "clue_masha_phone",
    title: "Переписки во втором iPhone Маши",
    tag: "Спальня • Главный инсайд",
    summary: "Куратор Артур вызвал Машу на ужин с Градовым ради подписи бумаг, Ленка шутит про визит на кофе, а Вероника ругает дочь за поиски Виктора.",
    detail: "Артур требует держать голову холодной, пока юристы везут папку на подпись. А из сообщения Вероники ясно, что Маша сама тайком искала моего отца."
  },
  clue_katya_archive: {
    id: "clue_katya_archive",
    title: "Архивный бланк Кати: ателье на Арбате",
    tag: "Катя • Зацепка Главы 1",
    image: "./assets/story/intro_1/doc_watch.webp",
    summary: "За три дня до интерната часы чинили в ателье на Арбате, а этой весной неизвестный мужчина через курьера узнавал дату моего выпуска.",
    detail: "Катя нашла в сейфе канцелярии старую опись приёма. Мастерская на Старом Арбате рядом с Пресней, и кто-то заранее ждал моего выхода."
  },
  clue_midnight_card_confession: {
    id: "clue_midnight_card_confession",
    title: "Ночной расклад: личное признание Маши",
    tag: "01:48 • Разговор за картами",
    summary: "Проиграв спор на Бубновой Даме, Маша смущённо призналась, что при входе прятала интимную игрушку — мужчины у неё давно не было.",
    detail: "Она сразу закрыла тему, но проговорилась о своём одиночестве. И невольно заставила задуматься: воспринимает ли она его как взрослого мужчину?"
  },
  clue_lenka_penthouse_owner: {
    id: "clue_lenka_penthouse_owner",
    title: "Намёки Ленки про двойную жизнь Маши",
    tag: "Глава 2 • Сомнения",
    image: "./assets/story/ch2/04_lenka_sofa_mystery.webp",
    summary: "Оставшись наедине, Ленка прямо заявила, что никакой подруги из Дубая нет, а на чёрный Porsche и пентхаус в двадцать два года риэлтором не заработать.",
    detail: "Ленка отказалась выкладывать подробности, но дала понять: за красивым фасадом Машиной жизни скрывается тайна, о которой она боится рассказать брату."
  },
  clue_vadim_custody: {
    id: "clue_vadim_custody",
    title: "След Вадима Коршунова («Контур-Гарант»)",
    tag: "Глава 3 • Архив 2014",
    image: "./assets/story/ch3/05_katya_archive_folder.webp",
    summary: "Экстренное оформление меня в интернат за сутки провёл начальник СБ «Контур-Гаранта» Вадим Коршунов.",
    detail: "Тот же самый Вадим, от чьего имени Маша в панике шарахнулась при моём первом звонке. Весной его курьер выяснял дату моего выпуска."
  },
  clue_father_watch_cache: {
    id: "clue_father_watch_cache",
    title: "Тайник под двойной крышкой часов отца",
    tag: "Глава 3 • Главная улика",
    image: "./assets/story/ch3/06_macro_father_dossier.webp",
    summary: "За три дня до исчезновения Виктор заказал в ателье на Старом Арбате не ремонт стекла, а потайную внутреннюю крышку с микрогравировкой.",
    detail: "Отец никого не грабил и не сбегал по своей воле: ключ к его исчезновению двенадцать лет лежал внутри старых часов на моём запястье."
  }
};

export const QUEENS_SPREAD_CARDS = [
  {
    id: "queen_hearts",
    suit: "♥",
    suitColor: "red",
    rank: "Q",
    title: "Дама Червей",
    archetype: "Чистое сердце из прошлого",
    heroineHint: "Линия Кати",
    mashaMood: "spr_masha_warm_smile",
    mashaLine:
      "Ого, первой под твоей рукой легла Червовая Дама. Добрая, преданная душа, которая осталась ждать тебя за закрытыми воротами. Колись давай, Соколов: оставил в интернате девчонку, которая по тебе вздыхает?"
  },
  {
    id: "queen_diamonds",
    suit: "♦",
    suitColor: "red",
    rank: "Q",
    title: "Дама Бубен",
    archetype: "Золотая витрина и чужая тайна",
    heroineHint: "Линия Маши",
    mashaMood: "spr_masha_nervous_lie",
    mashaLine:
      "А вот и Бубновая Королева прямо в изголовье. Светская блондинка в шелках, у которой за красивым фасадом семь замков и вечный недосып. Интересно даже, на кого это колода так нагло намекает…"
  },
  {
    id: "queen_spades",
    suit: "♠",
    suitColor: "dark",
    rank: "Q",
    title: "Дама Пик",
    archetype: "Искушение без тормозов",
    heroineHint: "Линия Ленки",
    mashaMood: "spr_masha_playful_tease",
    mashaLine:
      "От Пиковой Дамы держись подальше, братец. Хищная кареглазая бестия без стыда и тормозов. Такая заявится с утра на каблуках и за пять минут проверит все твои слабые места."
  },
  {
    id: "queen_clubs",
    suit: "♣",
    suitColor: "dark",
    rank: "Q",
    title: "Дама Треф",
    archetype: "Холодный расчёт и старый счёт",
    heroineHint: "Тень Вероники",
    mashaMood: "spr_masha_warm_smile",
    mashaLine:
      "И Трефовая Дама отвернулась к прошлому. Холодная гордая женщина, старая обида и чужие деньги, из-за которых двенадцать лет назад всё пошло наперекосяк."
  }
];

export const MASHA_WORK_PHONE_CHATS = {
  lenka: {
    id: "lenka",
    title: "Ленка (Лучшая подруга)",
    subtitle: "Закреплённый диалог • в сети",
    avatarKey: "lenka",
    messages: [
      {
        dir: "out",
        sender: "Маша",
        time: "21:28",
        text: "Ленка, караул!! Ко мне реально объявился мой мелкий брат {mc}, сегодня выпустился из интерната! Высоченный вымахал, краснеет с полуслова — веду к себе, а дома вино со вчерашнего не убрано. Я с перепугу ляпнула ему, что работаю риэлтором!"
      },
      {
        dir: "in",
        sender: "Ленка",
        time: "21:30",
        text: "Подожди, живой восемнадцатилетний скромник прямо у тебя на диване?! Машка, да ты сорвала джекпот! Смотри не спались со своими ночными выездами к Артуру. Как-нибудь на днях заскочу к тебе на кофе — лично проверю твоего братика на прочность!"
      },
      {
        dir: "out",
        sender: "Маша",
        time: "21:31",
        text: "Даже думать не смей к нему клеиться, хищница! Парень совсем чистый, не ломай ему голову!"
      }
    ]
  },
  artur: {
    id: "artur",
    title: "Артур • Куратор (Сити)",
    subtitle: "Рабочий контакт • Башня Империя",
    avatarKey: "artur",
    messages: [
      {
        dir: "in",
        sender: "Артур",
        time: "22:05",
        text: "Мария, время. Сегодня в ложе на 54-м закрытый ужин с Градовым. Дресс-код вечерний. Улыбаешься, держишь паузу и не даёшь ему уехать до полуночи, пока юристы не привезут папку на подпись. Бокал только для вида, голова должна быть трезвой."
      }
    ]
  },
  veronika: {
    id: "veronika",
    title: "Мама (Вероника)",
    subtitle: "Личный контакт • вчера",
    avatarKey: "veronika",
    messages: [
      {
        dir: "in",
        sender: "Вероника",
        time: "вчера, 19:40",
        text: "Маша, прекрати присылать мне переводы, у нас с Игорем полный достаток. И мне вчера передали, что ты опять наводила справки через старых знакомых Виктора. Оставь эту историю в прошлом, он сломал нам жизнь и не стоит твоих нервов."
      }
    ]
  }
};

export const SANDBOX_ROOMS = {
  living: {
    id: "living",
    emoji: "🛋",
    shortLabel: "🛋 Гостиная",
    title: "Гостиная • панорама Москва-Сити",
    locationBadge: "ГОСТИНАЯ • 22:24",
    bg: "./assets/locations/penthouse/livingroom/rain_evening.webp",
    bgByTime: {
      rain_evening: "./assets/locations/penthouse/livingroom/rain_evening.webp",
      night_clear: "./assets/locations/penthouse/livingroom/night_clear.webp",
      dawn_mist: "./assets/locations/penthouse/livingroom/dawn_mist.webp",
      morning_sun: "./assets/locations/penthouse/livingroom/morning_sun.webp"
    },
    fxShader: "moscow_city_night",
    fxByTime: {
      rain_evening: "moscow_city_night",
      night_clear: "moscow_city_calm",
      dawn_mist: "none",
      morning_sun: "morning_sun"
    },
    visualProps: [],
    hotspots: [
      {
        id: "living_wine_card",
        propKey: "living_table_clue",
        icon: "search",
        imgSrc: "./assets/items/cutout_wine_card.webp",
        shortTag: "Бокалы и пропуск",
        label: "Осмотреть столик с вином и салфеткой",
        x: 64,
        y: 72
      },
      {
        id: "guest_sofa",
        icon: "moon",
        shortTag: "Диван",
        label: "Погасить свет и лечь на диван",
        x: 26,
        y: 63,
        isExit: true
      }
    ]
  },
  kitchen: {
    id: "kitchen",
    emoji: "🍷",
    shortLabel: "🍷 Кухня",
    title: "Кухня-бар • камень и латунь",
    locationBadge: "КУХНЯ-БАР • 22:28",
    bg: "./assets/locations/penthouse/kitchen/rain_evening.webp",
    bgByTime: {
      rain_evening: "./assets/locations/penthouse/kitchen/rain_evening.webp",
      night_clear: "./assets/locations/penthouse/kitchen/night_clear.webp",
      dawn_mist: "./assets/locations/penthouse/kitchen/dawn_mist.webp",
      morning_sun: "./assets/locations/penthouse/kitchen/morning_sun.webp"
    },
    fxShader: "moscow_city_night",
    fxByTime: {
      rain_evening: "moscow_city_night",
      night_clear: "moscow_city_calm",
      dawn_mist: "none",
      morning_sun: "morning_sun"
    },
    visualProps: [],
    hotspots: [
      {
        id: "kitchen_calla",
        propKey: "kitchen_calla_clue",
        icon: "sparkle",
        imgSrc: "./assets/items/cutout_calla_note.webp",
        shortTag: "Букет калл",
        label: "Осмотреть букет и открытку на острове",
        x: 54,
        y: 56
      }
    ]
  },
  bathroom: {
    id: "bathroom",
    emoji: "🚿",
    shortLabel: "🚿 Ванная",
    title: "Ванная комната • мрамор и зеркало",
    locationBadge: "ВАННАЯ • 22:32",
    bg: "./assets/locations/penthouse/bathroom/rain_evening.webp",
    bgByTime: {
      rain_evening: "./assets/locations/penthouse/bathroom/rain_evening.webp",
      night_clear: "./assets/locations/penthouse/bathroom/night_clear.webp",
      dawn_mist: "./assets/locations/penthouse/bathroom/dawn_mist.webp",
      morning_sun: "./assets/locations/penthouse/bathroom/morning_sun.webp"
    },
    fxShader: "moscow_city_night",
    fxByTime: {
      rain_evening: "moscow_city_night",
      night_clear: "moscow_city_calm",
      dawn_mist: "none",
      morning_sun: "shower_steam"
    },
    visualProps: [],
    hotspots: [
      {
        id: "bathroom_rail",
        propKey: "bathroom_lace_dilemma",
        icon: "eye",
        imgSrc: "./assets/items/cutout_silk_lace.webp",
        shortTag: "Шёлк у зеркала",
        label: "Полотенцесушитель и флаконы духов",
        x: 76,
        y: 50
      }
    ]
  },
  bedroom: {
    id: "bedroom",
    emoji: "🛏",
    shortLabel: "🛏 Спальня",
    title: "Спальня Маши • ночник у кровати",
    locationBadge: "СПАЛЬНЯ МАШИ • 22:36",
    bg: "./assets/locations/penthouse/bedroom/rain_evening.webp",
    bgByTime: {
      rain_evening: "./assets/locations/penthouse/bedroom/rain_evening.webp",
      night_clear: "./assets/locations/penthouse/bedroom/night_clear.webp",
      dawn_mist: "./assets/locations/penthouse/bedroom/dawn_mist.webp",
      morning_sun: "./assets/locations/penthouse/bedroom/morning_sun.webp"
    },
    fxShader: "moscow_city_night",
    fxByTime: {
      rain_evening: "moscow_city_night",
      night_clear: "moscow_city_calm",
      dawn_mist: "none",
      morning_sun: "morning_sun"
    },
    visualProps: [],
    hotspots: [
      {
        id: "bedroom_photo",
        propKey: "bedroom_swing_photo",
        icon: "search",
        imgSrc: "./assets/items/cutout_swing_frame.webp",
        shortTag: "Рамка 14.08",
        label: "Серебряная фоторамка у изголовья",
        x: 78,
        y: 64
      },
      {
        id: "bedroom_phone",
        propKey: "bedroom_masha_phone",
        icon: "phone",
        shortTag: "iPhone Маши",
        label: "Рабочий iPhone на зарядке",
        x: 60,
        y: 78
      }
    ]
  }
};

export function countExploredSandboxGoals(state) {
  const rp = state.roomProps || {};
  let done = 0;
  if (rp.living_table_clue?.taken) done += 1;
  if (rp.kitchen_calla_clue?.taken) done += 1;
  if (rp.bathroom_lace_dilemma?.taken) done += 1;
  if (rp.bedroom_swing_photo?.taken && state.flags.masha_phone_unlocked) done += 1;
  return done;
}

export function getHotspotSequence(spotId, state) {
  const rp = state.roomProps || {};

  switch (spotId) {
    case "living_wine_card": {
      if (rp.living_table_clue?.taken) {
        return [
          {
            role: "mct",
            speaker: "{mc}",
            portraitMood: "calm",
            prop: "./assets/items/lounge_card_wine.webp",
            text: "Карта «SKY LOUNGE • 54 ЭТАЖ» и конверт с купюрами лежат под салфеткой ровно так, как она их оставила. Значит, уехала она именно в ту башню напротив."
          }
        ];
      }
      return [
        {
          role: "mct",
          speaker: "{mc}",
          portraitMood: "calm",
          prop: "./assets/items/lounge_card_wine.webp",
          fx: "glass_clink",
          text: "На одном бокале след Машиного блеска, от второго тянет тяжёлым мужским парфюмом с табаком. Вчера вечером она здесь была не одна."
        },
        {
          role: "mct",
          speaker: "{mc}",
          portraitMood: "calm",
          prop: "./assets/items/lounge_card_wine.webp",
          effect: (s, api) => {
            api.markPropTaken("living_table_clue");
            api.addItem("sky_lounge_card");
            api.addClue("clue_sky_lounge");
          },
          text: "Под салфеткой металл: пропуск «SKY LOUNGE • 54 ЭТАЖ • БАШНЯ ИМПЕРИЯ» и конверт с пачкой пятитысячных. Точно не задаток за квартиру. Пятьдесят четвёртый этаж горит прямо напротив окон."
        }
      ];
    }

    case "kitchen_calla": {
      if (rp.kitchen_calla_clue?.taken) {
        return [
          {
            role: "mct",
            speaker: "{mc}",
            portraitMood: "calm",
            prop: "./assets/items/calla_bouquet.webp",
            text: "Пустая каменная столешница и белые каллы с карточкой от некоего «К.». В пятницу её снова ждут без опозданий."
          }
        ];
      }
      return [
        {
          role: "mct",
          speaker: "{mc}",
          portraitMood: "calm",
          text: "Плита блестит как новая — ни кастрюли, ни сковородки. В холодильнике только шампанское, роллы и голубика. Типичный рацион «я тут не готовлю». А в букете торчит открытка…"
        },
        {
          role: "mct",
          speaker: "{mc}",
          portraitMood: "calm",
          prop: "./assets/items/calla_bouquet.webp",
          fx: "cloth",
          effect: (s, api) => {
            api.markPropTaken("kitchen_calla_clue");
            api.addClue("clue_calla_note");
          },
          text: "«За безупречную выдержку в среду. В пятницу жду в том же составе, без опозданий. К.» Внутри закипает злость — не на Машу, а на того, чьи сломанные часы висят у меня на руке. Пока я рос на всём готовом за забором, она выкручивалась в Москве сама."
        }
      ];
    }

    case "bathroom_rail": {
      if (rp.bathroom_lace_dilemma?.taken) {
        return [
          {
            role: "mct",
            speaker: "{mc}",
            portraitMood: "shy",
            text: state.flags.touched_lace
              ? "В воздухе всё ещё держится шлейф Машиных духов. Хватит испытывать себя у этого зеркала."
              : "Я уже умылся холодной водой. Нечего лишний раз заглядывать в её вещи."
          }
        ];
      }
      return [
        {
          role: "mct",
          speaker: "{mc}",
          portraitMood: "shy",
          text: "После интернатского умывальника с хозяйственным мылом эта ванная — просто космодром. Тёплый мрамор, батарея флаконов у зеркала и тонкий шлейф Машиных духов."
        },
        {
          role: "mct",
          speaker: "{mc}",
          portraitMood: "shy",
          fx: "heartbeat",
          text: "Взгляд цепляется за полотенцесушитель: тонкие чулки и невесомое светлое кружево. Родной крови между нами нет, в квартире ни души…"
        },
        {
          choices: [
            {
              text: "Коснуться тёплого кружева",
              onPick: (s, api) => {
                s.flags.touched_lace = true;
                api.markPropTaken("bathroom_lace_dilemma");
                api.changeStats({ risk: 1 }, ["Риск +1"]);
                api.fx("cloth");
              },
              next: [
                {
                  role: "mct",
                  speaker: "{mc}",
                  portraitMood: "shy",
                  fx: "heartbeat",
                  text: "Ткань тёплая, невесомая под пальцами — и тот самый аромат, что сбил меня с толку на улице. Одёргиваю руку. Приехали, Соколов: первый вечер у сестры, а тормоза уже на нуле."
                }
              ]
            },
            {
              text: "Умыться холодной водой и выйти",
              onPick: (s, api) => {
                s.flags.touched_lace = false;
                api.markPropTaken("bathroom_lace_dilemma");
                api.changeStats({ loyalty: 1 }, ["Доверие Маши выросло"]);
              },
              next: [
                {
                  role: "mct",
                  speaker: "{mc}",
                  portraitMood: "calm",
                  text: "Холодная вода быстро приводит в чувство. Маша единственная в этом городе не закрыла передо мной дверь — шарить по её вещам я точно не стану."
                }
              ]
            }
          ]
        }
      ];
    }

    case "bedroom_photo": {
      if (rp.bedroom_swing_photo?.taken) {
        return [
          {
            role: "mct",
            speaker: "{mc}",
            portraitMood: "calm",
            prop: "./assets/items/swing_photo_1408.webp",
            text: "Наша старая карточка на дворовых качелях прямо у изголовья. В правом нижнем углу ручкой выведено «14.08»."
          }
        ];
      }
      return [
        {
          role: "mct",
          speaker: "{mc}",
          portraitMood: "calm",
          text: "На стойке — вечерние платья в чехлах, а у подушки в свете ночника лежат две вещи: потёртая серебряная фоторамка и рабочий iPhone на зарядке."
        },
        {
          role: "mct",
          speaker: "{mc}",
          portraitMood: "shy",
          prop: "./assets/items/swing_photo_1408.webp",
          effect: (s, api) => {
            s.flags.saw_lake_photo_date = true;
            api.markPropTaken("bedroom_swing_photo");
            api.addClue("clue_swing_photo");
          },
          text: "Горло перехватывает. Среди всего этого лоска она двенадцать лет держала у кровати наш старый дворовый снимок на качелях. В углу рукой отца подписано: «14.08» — за неделю до того, как он пропал."
        }
      ];
    }

    case "bedroom_phone":
      return "OPEN_MASHA_PHONE";

    case "guest_sofa":
      return "CONFIRM_SLEEP";

    default:
      return [];
  }
}

export function buildPostPhoneUnlockSequence() {
  return [
    {
      role: "mct",
      speaker: "{mc}",
      portraitMood: "calm",
      fx: "tap",
      text: "Кладу телефон обратно точно под тем же углом. В голове каша: закрытые ночные ужины с каким-то Градовым под присмотром Артура, подруга Ленка, нацелившаяся заскочить «на кофе»… И слова Вероники, что Маша сама тайком искала моего отца."
    }
  ];
}
