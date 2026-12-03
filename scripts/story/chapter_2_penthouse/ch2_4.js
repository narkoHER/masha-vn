// Глава 2 • Сцена 4: Провокация и горячее сближение с Ленкой на диване
// Каждая сцена — отдельный независимый скрипт (по архитектуре Amnesia).

export const scene_ch2_4 = {

    // =========================================================================
    // CH2_4: СЛУЧАЙНЫЕ КАСАНИЯ, ПРОВОКАЦИЯ С ГРУДЬЮ, ВЫБОР И РАЗВЯЗКА НА ДИВАНЕ
    // =========================================================================
    Ch2_4: [
      {
        location: "ГОСТИНАЯ • 08:54",
        bg: "./assets/story/ch2/08_sofa_tension_closeup.webp",
        sprite: null,
        cam: "zoom-slow",
        fx: "heartbeat",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Сажусь перевести дух на край дивана, перекинув полотенце через шею, но Ленка даже не думает держать дистанцию. Прижимается бедром вплотную; от её загорелой кожи тянет сладким миндалём, а тонкие пальцы с татуировкой на запястье скользят по шнурку крестика у меня на ключице."
      },
      {
        // *#Случайное касание: Ленка тянется за пледом и "нечаянно" кладёт ладонь прямо на пах поверх спортивок*
        bg: "./assets/story/ch2/08c_lenka_accidental_touch.webp",
        sprite: null,
        cam: "zoom-slow",
        fx: "cloth",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "В следующую секунду она тянется через меня поправить сползший плед — и «случайно» опускает ладонь прямо мне между бёдер, на секунду задержав тёплые пальцы на мягкой ткани серых спортивок. По всему телу мгновенно прошибает током."
      },
      {
        // *#Ленка откидывается на подушки, переводит разговор на тело и Машу*
        bg: "./assets/story/ch2/08d_lenka_boobs_tease.webp",
        sprite: null,
        cam: "zoom-slow",
        fx: "heartbeat",
        role: "lenka",
        speaker: "Ленка",
        portraitMood: "lenka",
        text: "Упс, извини… Или тебе понравилось? Слушай, {mc}, скажи честно, только не ври. Я тут всю осень думаю себе грудь сделать. У твоей сестрёнки Машки формы — закачаешься, все мужики шеи сворачивают, а у меня мелкие совсем…"
      },
      {
        role: "mc",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Э-э… Да брось, Лен, ты чего. По-моему, у тебя всё… вроде ничего. Очень даже красиво всё сидит."
      },
      {
        choices: [
          {
            text: "Развить тему: ««Вроде ничего» — ещё мягко сказано. Тебе точно нечего исправлять»",
            onPick: (s, api) => {
              api.changeStats({ alpha: 1, risk: 1 }, [
                "Вектор характера: Альфа",
                "Опасная игра: Риск +1"
              ]);
            },
            goto: "Ch2_4_boobs_offer"
          },
          {
            text: "Свести на нет: «Лен, правда нормально выглядишь. Только давай закроем тему, Маша скоро приедет»",
            onPick: (s, api) => {
              api.changeStats({ vanilla: 1, loyalty: 1 }, [
                "Вектор характера: Ваниль",
                "Выдержка: Доверие Маши +1"
              ]);
            },
            goto: "Ch2_4_lap_bulge_route"
          }
        ]
      }
    ],


    Ch2_4_boobs_offer: [
      {
        // *#Ленка ставит колено на подушку и шепчет прямо у губы*
        bg: "./assets/story/ch2/08b_lenka_knee_between.webp",
        sprite: null,
        cam: "zoom-slow",
        fx: "heartbeat",
        role: "lenka",
        speaker: "Ленка (тихим шёпотом)",
        portraitMood: "lenka",
        text: "Ого, да наш скромный интернатовский волчонок умеет говорить комплименты? Вежливым словам я не верю, Соколов. Хочешь доказать — потрогай сам и скажи честно, стоит резать или так сойдёт."
      },
      {
        choices: [
          {
            text: "Поддаться на провокацию и осторожно коснуться её груди поверх топика",
            onPick: (s, api) => {
              api.changeStats({ risk: 1 }, ["Перешёл черту: Риск +1"]);
            },
            goto: "Ch2_4_touch_chest"
          },
          {
            text: "Одернуть взгляд и отстраниться: «Не дури, Лен. Я не буду этого делать»",
            onPick: (s, api) => {
              api.changeStats({ loyalty: 1 }, ["Сдержался: Доверие Маши +1"]);
            },
            goto: "Ch2_4_lap_bulge_route"
          }
        ]
      }
    ],


    Ch2_4_touch_chest: [
      {
        // *#Заготовка под будущую анимацию: ладони ГГ на чёрном топике, Ленка накрывает его запястья*
        bg: "./assets/story/ch2/08e_mc_hands_on_top.webp",
        sprite: null,
        cam: "zoom-slow",
        fx: "cloth",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Она сама перехватывает мои запястья и прижимает ладони к тонкому чёрному хлопку топика. Под пальцами тепло, часто стучит сердце, а её тёмные глаза блестят в миллиметре от моего лица — будто проверяет, хватит ли духу пойти дальше."
      },
      {
        role: "lenka",
        speaker: "Ленка",
        portraitMood: "lenka",
        text: "Мм… У тебя ладони горячие, как кипяток. Ну что, эксперт, через тряпку всё понял или смелости хватит проверить по-настоящему?"
      },
      {
        choices: [
          {
            text: "Рискнуть и потянуть край её чёрного топика наверх",
            onPick: (s, api) => {
              api.changeStats({ alpha: 1, risk: 2 }, [
                "Вектор характера: Альфа",
                "Предел накала: Риск +2"
              ]);
            },
            goto: "Ch2_4_lift_top"
          },
          {
            text: "Остановиться и убрать руки: «Хватит, Лен, дальше я не пойду»",
            onPick: (s, api) => {
              api.changeStats({ loyalty: 1 }, ["Стоп вовремя: Доверие Маши +1"]);
            },
            goto: "Ch2_4_lap_bulge_route"
          }
        ]
      }
    ],


    Ch2_4_lift_top: [
      {
        // *#Горячий кадр: край чёрного топика задирается вверх вдоль рёбер*
        bg: "./assets/story/ch2/08f_lift_top_underbust.webp",
        sprite: null,
        cam: "zoom-slow",
        fx: "heartbeat",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Больше не думая о последствиях, подцепляю пальцами нижний край чёрного топика и резко тяну ткань вверх. Загорелая кожа под руками обжигает, Ленка судорожно втягивает воздух с приоткрытым ртом."
      },
      {
        // *#Ленка звонко бьёт ГГ по рукам и берёт верх*
        bg: "./assets/story/ch2/08g_lenka_slaps_hands.webp",
        sprite: null,
        cam: "zoom-slow",
        fx: "tap",
        shake: true,
        effect: (s) => {
          s.flags.lenka_behavior = "bold";
        },
        role: "lenka",
        speaker: "Ленка",
        portraitMood: "lenka",
        text: "Ай, полегче, хищник!! Ишь как осмелел за три секунды! Раз ты у нас такой дерзкий без тормозов — теперь моя очередь рулить. Даже не дёргайся!"
      },
      { goto: "Ch2_4_straddle_climax" }
    ],


    Ch2_4_lap_bulge_route: [
      {
        bg: "./assets/story/ch2/08b_lenka_knee_between.webp",
        sprite: null,
        cam: "zoom-slow",
        fx: "heartbeat",
        role: "lenka",
        speaker: "Ленка",
        portraitMood: "lenka",
        text: "Боже, какой правильный… «Маша приедет», «не буду». Языком вы все святые, {mc}. Давай-ка лучше спросим не твою голову, а кое-что пооткровеннее."
      },
      {
        // *#Крупный план: стояк под серыми спортивками и острый ноготок Ленки*
        bg: "./assets/story/ch2/08h_lenka_groin_bulge_nail.webp",
        sprite: null,
        cam: "zoom-slow",
        fx: "cloth",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Скрывать уже нечего: тонкий серый трикотаж спортивок натянулся откровенным бугром. Ленка опускает взгляд вниз, довольно прикусывает губу и медленно, дразняще ведёт кончиком тёмного ногтя прямо вдоль напряжённого силуэта под тканью."
      },
      {
        // *#POV снизу: хищная торжествующая ухмылка Ленки*
        bg: "./assets/story/ch2/08i_lenka_groin_smirk_pov.webp",
        sprite: null,
        cam: "zoom-slow",
        fx: "heartbeat",
        effect: (s) => {
          s.flags.lenka_behavior = "teased";
        },
        role: "lenka",
        speaker: "Ленка (торжествующе)",
        portraitMood: "lenka",
        text: "Ну и кому ты тут врёшь, правильный? Тут под штанами уже настоящий пожар… Кажется, без меня ты сегодня точно не остынешь."
      },
      { goto: "Ch2_4_straddle_climax" }
    ],


    Ch2_4_straddle_climax: [
      {
        // *#POV снизу: Ленка толкает в грудь на подушки и перекидывает ногу*
        bg: "./assets/story/ch2/09_lenka_leaning_over_pov.webp",
        sprite: null,
        cam: "zoom-slow",
        fx: "cloth",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Одним кошачьим движением она толкает меня на спинку дивана и перекидывает колено прямо через мои бёдра. Чёрные волосы падают завесой по обе стороны моего лица."
      },
      {
        // *#Исправленный боковой ракурс: Ленка садится верхом на бёдра с естественной посадкой ног*
        bg: "./assets/story/ch2/10_lenka_straddle_side.webp",
        sprite: null,
        cam: "zoom-slow",
        fx: "heartbeat",
        role: "lenka",
        speaker: "Ленка (шёпотом)",
        portraitMood: "lenka",
        text: "Расслабься, Соколов… В этой квартире все играют без правил. Неужели прямо сейчас попросишь меня слезть?"
      },
      {
        branchByState: (s) => (s.flags.lenka_behavior === "bold" ? "Ch2_4_dom_throat" : "Ch2_4_dom_lap")
      }
    ],


    Ch2_4_dom_throat: [
      {
        // *#Если ГГ дерзил с топиком — Ленка игриво прихватывает за горло и прижимает к подушке*
        bg: "./assets/story/ch2/10c_lenka_throat_hold.webp",
        sprite: null,
        cam: "zoom-slow",
        fx: "heartbeat",
        role: "lenka",
        speaker: "Ленка (горячо)",
        portraitMood: "lenka",
        text: "За топик будешь расплачиваться по-крупному… Попался, маленький наглец. Сейчас посмотрим, насколько у тебя хватит выдержки, когда я прямо на тебе."
      },
      { goto: "Ch2_4_ride_climax" }
    ],


    Ch2_4_dom_lap: [
      {
        // *#Если ГГ держал дистанцию — Ленка сжимает пах через штаны прямо в седле сверху*
        bg: "./assets/story/ch2/10d_lenka_lap_grab_straddle.webp",
        sprite: null,
        cam: "zoom-slow",
        fx: "heartbeat",
        role: "lenka",
        speaker: "Ленка (горячо)",
        portraitMood: "lenka",
        text: "Всё ещё будешь говорить про осторожность?.. Чувствуешь, как ты сам подо мной пульсируешь? Просто отдайся моменту…"
      },
      { goto: "Ch2_4_ride_climax" }
    ],


    Ch2_4_ride_climax: [
      {
        // *#Стоп-моушен кадр 1: вид сзади — Ленка приподнимает бёдра в обтягивающих джинсах*
        bg: "./assets/story/ch2/10e_ride_rise_rear_angle.webp",
        sprite: null,
        cam: "pan-up-reveal",
        fx: "cloth",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Она упирается ладонями мне в голые плечи, чуть приподнимает обтянутые тугими джинсами бёдра и на секунду зависает сверху — солнечный свет скользит по открытой полоске спины и прогибу поясницы."
      },
      {
        // *#Стоп-моушен кадр 2: резкое движение вниз на ГГ — плотное трение*
        bg: "./assets/story/ch2/10f_ride_drop_rear_grind.webp",
        sprite: null,
        cam: "zoom-slow",
        fx: "heartbeat",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "А потом медленно, всем весом опускается обратно прямо мне на пах и ведёт бёдрами вперёд. Мои пальцы помимо воли впиваются в её узкую талию; между нами лишь два слоя ткани, и от этого сладкого трения темнеет в глазах."
      },
      {
        choices: [
          {
            text: "Опустить ладони ниже и крепко сжать её упругую попку",
            onPick: (s, api) => {
              s.flags.lenka_ass_grab = true;
              api.changeStats({ alpha: 1, risk: 1 }, ["Дерзкая хватка: Альфа +1, Риск +1"]);
            },
            goto: "Ch2_4_ass_grab"
          },
          {
            text: "Удержать руки на её узкой талии и не наглеть",
            onPick: (s, api) => {
              s.flags.lenka_ass_grab = false;
              api.changeStats({ vanilla: 1 }, ["Выдержка: Ваниль +1"]);
            },
            goto: "Ch2_4_ride_close"
          }
        ]
      }
    ],


    Ch2_4_ass_grab: [
      {
        // *#Клоуз-ап сзади: ладони ГГ соскальзывают ниже и впиваются в упругую попку Ленки в тугих джинсах*
        bg: "./assets/story/ch2/10f2_lenka_ass_grab_closeup.webp",
        sprite: null,
        cam: "zoom-slow",
        fx: "cloth",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Не выдерживаю — ладони сами соскальзывают с талии ниже и с силой впиваются в её упругую, округлую попку под тугим тёмным денимом. Пальцы сжимают горячие половинки, притягивая её бёдра ещё плотнее к себе…"
      },
      {
        // *#Ленка оглядывается через плечо и звонко трескает ГГ по рукам*
        bg: "./assets/story/ch2/10f3_lenka_slap_hands.webp",
        sprite: null,
        cam: "none",
        fx: "tap",
        shake: true,
        role: "lenka",
        speaker: "Ленка",
        portraitMood: "lenka",
        text: "Эй, шаловливые ручки! А ну убери с моей задницы!"
      },
      {
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Она звонко трескает меня ладонью по кистям, сбивая пальцы обратно на свою узкую талию — но при этом сама только сильнее вжимается в мой пах и хитро щурится через плечо."
      },
      {
        role: "lenka",
        speaker: "Ленка (с усмешкой)",
        portraitMood: "lenka",
        text: "Не наглей раньше времени, Соколов. Ишь, дорвался… Держи руки повыше — я ещё с тобой не закончила."
      },
      { goto: "Ch2_4_ride_close" }
    ],


    Ch2_4_ride_close: [
      {
        // *#Стоп-моушен кадр 3: лица в сантиметре, сбитое дыхание на грани срыва*
        bg: "./assets/story/ch2/10g_ride_close_chest_breath.webp",
        sprite: null,
        cam: "zoom-slow",
        fx: "heartbeat",
        role: "lenka",
        speaker: "Ленка (на выдохе)",
        portraitMood: "lenka",
        text: "Боже, {mc}… Не останавливайся сейчас. Ещё одна секунда — и я реально не слезу…"
      },
      {
        choices: [
          {
            text: "Потерять голову на грани и сжать ладони у неё на бёдрах",
            onPick: (s, api) => {
              s.flags.lenka_temptation = "yielded";
              api.changeStats({ risk: 2 }, ["Опасный срыв: Риск +2"]);
            },
            goto: "Ch2_4_yielded"
          },
          {
            text: "Из последних сил перехватить её за плечи: «Стой… Слезай немедленно!»",
            onPick: (s, api) => {
              s.flags.lenka_temptation = "resisted";
              api.changeStats({ loyalty: 1 }, ["Остановился в шаге: Доверие Маши +1"]);
            },
            goto: "Ch2_5_caught"
          }
        ]
      }
    ],


    Ch2_4_yielded: [
      {
        bg: "./assets/story/ch2/10b_lenka_straddle_waist.webp",
        sprite: null,
        cam: "zoom-slow",
        fx: "heartbeat",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Тормоза окончательно срывает — ладони крепко сжимают её бёдра, притягивая вплотную к себе, и ровно в эту секунду в прихожей звонко щёлкает электронный замок!"
      },
      { goto: "Ch2_5_caught" }
    ]
};
