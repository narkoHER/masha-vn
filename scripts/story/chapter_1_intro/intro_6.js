// Глава 1 • Сцена 6: 07:30 утра — душ, полотенце, архив Кати и домофон Ленки
// Каждая сцена — отдельный независимый скрипт (по архитектуре Amnesia).

export const scene_intro_6 = {

    // =========================================================================
    // INTRO_6: 07:30 УТРА, МНОГОРАКУРСНЫЙ ДУШ, ПРОВЕРКА ДОВЕРИЯ И КЛИФФХЭНГЕР
    // =========================================================================
    Intro_6: [
      {
        location: "МОСКВА • 07:30 УТРА",
        bg: "./assets/locations/penthouse/livingroom/morning_sun.webp",
        sprite: null,
        cam: "zoom-slow",
        fxShader: "morning_sun",
        music: "morning_penthouse",
        musicFadeIn: 3.0,
        ambience: "morning",
        ambienceFadeIn: 1.5,
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Подъём ровно в 7:30 — интернатский будильник в башке не выключить. Спросонья ищу глазами казённые койки, а вокруг паркет и солнце над Сити. Маша точно ещё спит — пойду умоюсь."
      },
      {
        // *#Кадр 1: приоткрытая дверь ванной, пар и силуэт за стеклом душевой*
        location: "ВАННАЯ • 07:32",
        bg: "./assets/story/intro_6/01_shower_door_ajar.webp",
        video: "./assets/videos/loops/shower_door_ajar_5s.mp4",
        videoMode: "loop",
        sprite: null,
        cam: "zoom-slow",
        fxShader: "shower_steam",
        ambience: "shower",
        ambienceFadeIn: 1.0,
        ambienceFadeOut: 0.8,
        music: "masha_velvet_night",
        musicFadeOut: 2.0,
        musicFadeIn: 2.5,
        musicVolume: 0.72,
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Толкаю незапертую дверь — и натыкаюсь на стену горячего пара с запахом цитруса."
      },
      {
        // *#Кадр 2: нижний контровой ракурс сквозь пар в солнечных лучах*
        bg: "./assets/story/intro_6/02_shower_low_angle.webp",
        video: "./assets/videos/oneshots/shower_low_angle_5s.mp4",
        videoMode: "once",
        sprite: null,
        cam: "pan-up-reveal",
        fxShader: "shower_steam",
        fx: "heartbeat",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Забыла запереться… В двух шагах за мокрым стеклом стоит Маша — под горячими струями, с закрытыми глазами."
      },
      {
        // *#Кадр 2b: боковой профиль за запотевшим стеклом под тёплыми струями воды*
        bg: "./assets/story/intro_6/02b_shower_profile_water.webp",
        video: null,
        sprite: null,
        cam: "zoom-slow",
        fxShader: "shower_steam",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Вода стекает по ключицам и обнажённой груди, а ноги будто приросли к плитке."
      },
      {
        // *#Кадр 3: верхний ракурс под тропической лейкой*
        bg: "./assets/story/intro_6/03_shower_high_angle.webp",
        video: "./assets/videos/loops/shower_high_angle_5s.mp4",
        videoMode: "loop",
        sprite: null,
        cam: "zoom-slow",
        fxShader: "shower_steam",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "В штанах тесно, дыхание сбилось. Не уйду прямо сейчас — выключит воду и обернётся…"
      },
      {
        choices: [
          {
            text: "Задержать взгляд ещё на пару секунд",
            onPick: (s, api) => {
              api.changeStats({ risk: 1 }, ["Риск +1"]);
            },
            goto: "Intro_6_shower_look"
          },
          {
            text: "Отвести глаза и тихо шагнуть за дверь",
            onPick: (s, api) => {
              api.changeStats({ loyalty: 1 }, ["Доверие Маши выросло"]);
            },
            goto: "Intro_6_shower_leave"
          }
        ]
      }
    ],


    Intro_6_shower_look: [
      {
        // *#Кадр 4: отражение в запотевшем зеркале и звон задетого флакона*
        bg: "./assets/story/intro_6/04_shower_steamy_mirror.webp",
        video: "./assets/videos/oneshots/steamy_mirror_5s.mp4",
        videoMode: "once",
        sprite: null,
        cam: "zoom-slow",
        fxShader: "shower_steam",
        ambience: "morning",
        ambienceFadeOut: 0.6,
        music: null,
        musicFadeOut: 0.8,
        fx: "glass_clink",
        shake: true,
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "В запотевшем зеркале видно, как её ладонь ложится на стекло кабины, вода стихает… Дёргаюсь назад к выходу и локтем задеваю флакон духов на краю раковины!"
      },
      {
        role: "masha",
        speaker: "Маша (из-за стекла)",
        text: "Ой! Кто там?! {mc_dim}, это ты в ванной?!"
      },
      {
        branchByState: (s) => (s.masha.loyalty >= 2 ? "Intro_6_high_loyalty" : "Intro_6_low_loyalty")
      }
    ],


    Intro_6_shower_leave: [
      {
        location: "ЗА ДВЕРЬЮ ВАННОЙ • 07:34",
        bg: "./assets/locations/penthouse/livingroom/morning_sun.webp",
        video: null,
        sprite: null,
        fxShader: "morning_sun",
        ambience: "morning",
        ambienceFadeOut: 0.8,
        musicVolume: 0.35,
        musicVolDelay: 1.0,
        fx: "latch",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Отвожу глаза, пячусь в коридор и тяну дверь — а предательская защёлка щёлкает на всю квартиру."
      },
      {
        role: "masha",
        speaker: "Маша (из ванной)",
        text: "Эй, кто там?! {mc_dim}, ты в ванную заходил?!"
      },
      {
        role: "mc",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Прости, Маш, я уже за дверью! Защёлка была открыта, я думал, ты ещё спишь!"
      },
      {
        role: "masha",
        speaker: "Маша (из ванной)",
        text: "Хах, ладно, стой в коридоре, раз спалился, ранняя пташка! Дай полминуты полотенце накинуть!"
      },
      {
        branchByState: (s) => (s.masha.loyalty >= 2 ? "Intro_6_high_loyalty" : "Intro_6_low_loyalty")
      }
    ],


    // Ветка прохождения проверки доверия (loyalty >= 2)
    Intro_6_high_loyalty: [
      {
        location: "КОРИДОР И ГАРДЕРОБНАЯ • 07:36",
        bg: "./assets/story/intro_6/towel_high_loyalty.webp",
        video: null,
        sprite: null,
        cam: "zoom-slow",
        fxShader: "morning_sun",
        music: "morning_penthouse",
        musicFadeIn: 2.5,
        musicFadeOut: 1.5,
        musicVolume: 0.9,
        ambience: "morning",
        effect: (s, api) => {
          s.flags.morning_high_loyalty = true;
          if (s.masha.stars < 1) {
            s.masha.stars = 1;
            api.toast("Близость с Машей: ★1", "gold");
          }
        },
        role: "masha",
        speaker: "Маша",
        text: "Доброе утро, Соколов. У тебя сейчас уши такого цвета, будто ты не в ванную случайно зашёл, а банк ограбил!"
      },
      {
        role: "mc",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Извини ещё раз… Привык по звонку в полвосьмого вставать, на автомате пошёл умыться."
      },
      {
        role: "masha",
        speaker: "Маша",
        text: "Да расслабься ты, свои же люди! Раз уж всё равно не спишь, выручай свежим мужским взглядом, у меня с утра важная встреча."
      },
      {
        // *#Маша проходит к гардеробной в коротком полотенце и прикладывает два наряда*
        bg: "./assets/locations/penthouse/bedroom/morning_sun.webp",
        video: null,
        sprite: "./assets/sprites/masha/towel_flirt.webp",
        role: "masha",
        speaker: "Маша",
        text: "Ну, говори честно: в чём убедительнее смотрится, в строгом светлом жакете или в платье помягче?"
      },
      {
        role: "mc",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Честно говоря, Маш, ты даже в одном полотенце выглядишь так, что там все забудут, зачем собрались. Но светлый жакет тебе очень идёт."
      },
      {
        sprite: "./assets/sprites/masha/towel_blush.webp",
        role: "masha",
        speaker: "Маша",
        text: "Ого, да ты ещё и комплименты делать умеешь, когда осмелеешь! Засчитано, иди включай кофемашину на кухне, через пять минут выхожу завтракать!"
      },
      { goto: "Intro_6_kitchen_finale" }
    ],


    // Ветка непрохождения проверки доверия (loyalty < 2)
    Intro_6_low_loyalty: [
      {
        location: "У ДВЕРИ ВАННОЙ • 07:36",
        bg: "./assets/story/intro_6/towel_low_loyalty.webp",
        sprite: null,
        cam: "zoom-slow",
        fxShader: "morning_sun",
        music: null,
        musicFadeOut: 1.5,
        ambience: "morning",
        effect: (s) => {
          s.flags.morning_high_loyalty = false;
        },
        role: "masha",
        speaker: "Маша",
        text: "Так, {mc}! Давай сразу договоримся: ты уже давно не шестилетний мальчишка, а я в этой квартире привыкла жить одна. В следующий раз перед закрытой дверью стучат и ждут ответа, понял?"
      },
      {
        role: "mc",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Понял, Маш, виноват… Честно, случайно вышло, больше не повторится."
      },
      {
        role: "masha",
        speaker: "Маша",
        text: "Очень надеюсь. Всё, иди на кухню ставить кофе и не крутись в коридоре, пока я нормально не соберусь!"
      },
      { goto: "Intro_6_kitchen_finale" }
    ],


    // Финал на кухне и двойной клиффхэнгер (сообщение Кати + визит Ленки)
    Intro_6_kitchen_finale: [
      {
        location: "КУХНЯ-БАР • 07:48",
        bg: "./assets/locations/penthouse/kitchen/morning_sun.webp",
        sprite: null,
        video: null,
        cam: "zoom-slow",
        fxShader: "morning_sun",
        ambience: "morning",
        music: "noir_conspiracy",
        musicFadeOut: 1.5,
        musicFadeIn: 2.5,
        fx: "notify",
        incomingCard: {
          sender: "Катя (Интернат)",
          meta: "Только что • 2 фото из архива канцелярии",
          text: "{mc_dim}, проснись, это просто бомба!! Я ночью нашла в дальнем сейфе твою старую опись при поступлении! Смотри второй снимок: на квитке приёмки твоих часов стоит штамп часового ателье на Арбате, где их чинили за три дня до приёмника! И ещё: секретарша проболталась, что этой весной какой-то мужчина присылал курьера узнать точную дату твоего выпуска!!"
        },
        effect: (s, api) => {
          api.addClue("clue_katya_archive");
          api.pushMcMessage("katya", {
            dir: "in",
            time: "07:48",
            attachments: [
              "Фото 1: Первичная опись приёма №114/02 (сейф канцелярии)",
              "Фото 2: Штамп «Часовое ателье • Старый Арбат» за 3 дня до приёмника"
            ],
            text: "{mc_dim}, проснись, это просто бомба!! Я ночью нашла в дальнем сейфе твою старую опись при поступлении! На квитке приёмки твоих часов стоит штамп часового ателье на Арбате, где их чинили за три дня до приёмника! И ещё: секретарша проболталась, что этой весной какой-то мужчина присылал курьера узнать точную дату твоего выпуска!!"
          });
        },
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Кофе ещё льётся, а телефон уже вибрирует — Катя прислала снимки каких-то пожелтевших бланков…"
      },
      {
        incomingCard: null,
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Холодею. Часовое ателье на Арбате — в двух станциях отсюда. И какой-то мужик весной узнавал дату моего выпуска?! Неужели батя всё это время был жив?"
      },
      {
        // *#Трель видеодомофона, на экране появляется Ленка со стаканом рафа*
        location: "ПРИХОЖАЯ • 07:52",
        bg: "./assets/story/intro_6/lenka_intercom.webp",
        video: null,
        sprite: null,
        cam: "zoom-slow",
        fxShader: "none",
        music: null,
        musicFadeOut: 1.2,
        fx: "intercom",
        effect: (s) => {
          if (!s.flags) s.flags = {};
          s.flags.lenka_met = true;
        },
        role: "masha",
        speaker: "Маша",
        text: "Чёрт… Только не она с утра пораньше! Это Ленка, моя лучшая подруга и главная ходячая катастрофа во всей Москве!"
      },
      {
        role: "mc",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Та самая? И чем она так опасна?"
      },
      {
        role: "masha",
        speaker: "Маша",
        text: "Тем, что у неё ноль тормозов и язык без костей! {mc_dim}, умоляю: если она начнёт нести всякую чушь и подкалывать про меня — даже не слушай. Она обожает всё переврать и влезть в чужую жизнь!"
      },
      {
        fx: "lock_beep",
        role: "lenka",
        speaker: "Ленка",
        portraitMood: "lenka",
        effect: (s) => {
          s.flags.lenka_met = true;
        },
        text: "Ну что, подруга, открывай! Раф у меня один, и он мой, не облизывайся. Зато горю желанием взглянуть в глаза твоему таинственному младшему братику!"
      },
      {
        bg: "./assets/locations/penthouse/foyer_morning.webp",
        sprite: null,
        fx: [
          { name: "door_open", volume: 0.65 },
          { name: "heels", delay: 0.45, volume: 0.8 }
        ],
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Щёлкает замок, в прихожей цокают каблуки — и мы сталкиваемся взглядами. Спокойное утро отменяется."
      },
      {
        goto: "Ch2_1"
      }
    ]
};
