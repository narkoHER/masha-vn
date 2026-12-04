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
        text: "Падаю на диван перевести дух, но понятие «личное пространство» Ленке явно не знакомо. Вжимается бедром вплотную и лениво крутит шнурок моего крестика."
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
        text: "Тянется через меня поправить плед — и «случайно» опускает ладонь мне между бёдер. Пальцы замирают на секунду, и по телу бьёт разряд."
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
        text: "Упс… Или тебе понравилось? Слушай, {mc}, только честно. Я всю осень думаю грудь сделать. У твоей Машки формы — закачаешься, мужики шеи сворачивают, а у меня мелкие совсем…"
      },
      {
        role: "mc",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Э-э… Да брось, тёть Лен. По-моему, у тебя всё… вроде ничего. Очень даже красиво сидит."
      },
      {
        fx: "heartbeat",
        role: "lenka",
        speaker: "Ленка (с усмешкой)",
        portraitMood: "lenka",
        text: "Ну какая я тебе «тётя Лена», малыш?.. Посмотри на меня. Разве на «тётю» так смотрят — да ещё и с таким румянцем? Когда мы вдвоём, называй меня просто Леночка… И повторяй свой комплимент чуть смелее."
      },
      {
        choices: [
          {
            text: "Развить тему: ««Вроде ничего» — ещё мягко сказано, Леночка. У тебя шикарная грудь, тебе точно нечего исправлять»",
            onPick: (s, api) => {
              api.changeStats({ alpha: 1, risk: 1 }, [
                "Вектор характера: Альфа",
                "Опасная игра: Риск +1"
              ]);
            },
            goto: "Ch2_4_boobs_offer"
          },
          {
            text: "Свести на нет: «Леночка, ты правда отлично выглядишь. Только давай притормозим, Маша скоро вернётся»",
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
        text: "Мм… «Леночка» из твоих уст звучит чертовски сладко. Ишь как осмелел наш скромный волчонок… Только пустым словам я не верю, малыш. Хочешь доказать — потрогай сам. Дай почувствовать, как сильно я тебе нравлюсь."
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
            text: "Отвести взгляд и отстраниться: «Не искушай, Леночка. Я не буду этого делать»",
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
        text: "Сама перехватывает мои запястья и прижимает к чёрному топу. Под ладонями — горячая упругая грудь и затвердевшие соски. Прогибается навстречу, губы в сантиметре."
      },
      {
        role: "lenka",
        speaker: "Ленка (горячо)",
        portraitMood: "lenka",
        text: "Ах… У тебя ладони горячие, как огонь, малыш. Не стесняйся, сожми чуть крепче… Ну что, эксперт, через ткань всё понял или хватит духу заглянуть под топик?"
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
            text: "Остановиться и убрать руки: «Хватит, Леночка, дальше я не пойду»",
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
        text: "Голова отключается. Подцепляю край топа, тяну вверх по загорелой коже — Леночка резко втягивает воздух и закусывает губу."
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
        text: "Ай, полегче, зверёк!! Ишь как разошёлся за три секунды — аж руки дрожат! Раз ты у меня такой горячий и без тормозов, теперь моя очередь сверху рулить. Ложись и не дёргайся!"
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
        text: "Боже, какой правильный… «Маша вернётся», «притормозим». Языком вы все святые, малыш. Только твоё тело кричит совсем другое — давай-ка проверим."
      },
      {
        // *#Крупный план: стояк под серыми спортивками и острый ноготок Ленки*
        bg: "./assets/story/ch2/08h_lenka_groin_bulge_nail.webp",
        video: "./assets/videos/loops/ch2_lenka_groin_stroke_5s.mp4",
        videoMode: "loop",
        sprite: null,
        cam: "none",
        fx: "cloth",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Скрывать уже нечего: мой причиндал на взводе. Леночка опускает взгляд, довольно прикусывает губу и медленно ведёт кончиком тёмного ногтя вдоль штанины."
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
        text: "Ну и кому ты тут врёшь, правильный? Тут под штанами уже настоящий пожар… Кажется, я должна его потушить."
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
        text: "Одним движением валит меня на подушки и перекидывает ногу сверху. Волосы падают завесой вокруг лица — пути к отступлению отрезаны."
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
        text: "Расслабься, Соколов… В Москве все играют без правил. Неужели прямо сейчас попросишь меня слезть?"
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
        text: "За топик будешь расплачиваться по-крупному, маленький наглец… Попался. Хочу видеть, как ты задыхаешься подо мной и еле держишься, чтобы не сорваться."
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
        text: "Всё ещё будешь твердить про осторожность, малыш?.. Я же чувствую, как ты подо мной пульсируешь — твёрдый как камень. Просто отдайся мне…"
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
        text: "Упирается в мои плечи и приподнимается в тугих джинсах, зависая сверху. Играет со мной, как кошка с мышкой."
      },
      {
        // *#Стоп-моушен кадр 2: резкое движение вниз на ГГ — плотное трение*
        bg: "./assets/story/ch2/10f_ride_drop_rear_grind.webp",
        video: "./assets/videos/loops/ch2_lenka_ride_5s.mp4",
        videoMode: "loop",
        sprite: null,
        cam: "none",
        fx: "heartbeat",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "И всем весом опускается обратно, медленно проезжаясь бёдрами вперёд. Пальцы сами впиваются в её талию — от этого трения через ткань темнеет в глазах."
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
        video: "./assets/videos/oneshots/ch2_lenka_ass_grab_5s.mp4",
        videoMode: "once",
        sprite: null,
        cam: "none",
        fx: "cloth",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Срываюсь. Ладони съезжают с талии ниже, сгребая её упругую задницу в тугих джинсах, и я вдавливаю её в себя ещё плотнее…"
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
        text: "Эй! А ну убрал руки с моей задницы!"
      },
      {
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Звонкий шлепок сбивает мои руки обратно на талию — но сама она тут же вжимается в пах ещё сильнее и щурится через плечо."
      },
      {
        role: "lenka",
        speaker: "Ленка (с усмешкой)",
        portraitMood: "lenka",
        text: "Не наглей раньше времени, малыш. Ишь, дорвался… Держи руки на талии — иначе я сама не сдержусь раньше времени."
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
        text: "Господи, {mc}… Как же ты заводишь. Не останавливайся, прошу… Ещё одна секунда — и мне плевать, кто сюда зайдёт…"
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
            text: "Из последних сил перехватываю её за плечи: «Стой… Слезай немедленно!»",
            onPick: (s, api) => {
              s.flags.lenka_temptation = "resisted";
              api.changeStats({ loyalty: 1 }, ["Остановился в шаге: Доверие Маши +1"]);
            },
            goto: "Ch2_4_resisted"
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
        text: "Тормоза срывает окончательно: стискиваю её бёдра и с силой притягиваю к себе — и ровно в эту секунду в прихожей звонко щёлкает электронный замок!"
      },
      { goto: "Ch2_5_caught" }
    ],


    Ch2_4_resisted: [
      {
        bg: "./assets/story/ch2/10b_lenka_straddle_waist.webp",
        sprite: null,
        cam: "zoom-slow",
        fx: "heartbeat",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "tense",
        text: "Из последних сил перехватываю её за плечи, пытаясь оттолкнуть — и ровно в эту секунду в прихожей звонко щёлкает электронный замок!"
      },
      { goto: "Ch2_5_caught" }
    ]
};
