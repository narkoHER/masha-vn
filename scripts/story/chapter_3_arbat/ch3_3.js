// Глава 3 • Сцена 3: Кленовая аллея, лавка с булочками, сахарная пудра и павильон в парке
// Каждая сцена — отдельный независимый скрипт (по архитектуре Amnesia).

export const scene_ch3_3 = {

    // =========================================================================
    // CH3_3: ОБЪЯТИЯ, ПРОГУЛКА ПО КЛЕНОВОЙ АЛЛЕЕ И КАСАНИЕ РУК
    // =========================================================================
    Ch3_3: [
      {
        location: "КЛЕНОВАЯ АЛЛЕЯ • 11:30",
        bg: "./assets/story/ch3/03a_side_hug.webp",
        sprite: null,
        cam: "zoom-slow",
        fxShader: "morning_sun",
        ambience: "park",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "warm",
        text: "Ныряем под золотые клёны, и Катя сама прижимается сбоку, обнимая за плечи. Вся утренняя муть после пентхауса тут же отпускает."
      },
      {
        bg: "./assets/story/ch3/03b_walk_wide_alley.webp",
        sprite: null,
        cam: "zoom-slow",
        fxShader: "morning_sun",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "warm",
        text: "Потом легко отскакивает и идёт рядом, оглядываясь через плечо. Как будто и не было двенадцати лет за забором."
      },
      {
        bg: "./assets/locations/gorky_park/maple_alley.webp",
        sprite: "./assets/sprites/katya/park_listen.webp",
        fxShader: "morning_sun",
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "Ладно, Соколов, теперь выкладывай без утайки: что у тебя с утра в Москве приключилось? Я же по голосу сразу просекла, что ты ушёл от сестры не от хорошей жизни."
      },
      {
        role: "mc",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Скажем так: у Маши с утра нарисовалась лучшая подруга — настоящая змея. Сначала напела мне гадостей про Машу, а потом сама полезла ко мне на диване ровно за секунду до того, как Маша открыла дверь. В итоге мы разругались вдрызг, и она выставила меня за порог."
      },
      {
        sprite: "./assets/sprites/katya/park_sad.webp",
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "Обидно за тебя, {mc_dim}… Столько лет ждал, а тебя ещё и крайним выставили. Ну ничего — в понедельник заедешь в свою общагу, прорвёмся. Уж мы-то с тобой выживать умеем."
      },
      {
        sprite: "./assets/sprites/katya/park_serious.webp",
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "Кстати, про твоего отца — я ведь не зря в трубку намекала. Ночью вытащила из сейфа канцелярии старую папку с твоим закрытым вкладышем — лежит в рюкзаке. Доберёмся до тихой скамейки у пруда — у тебя челюсть отвиснет."
      },
      {
        sprite: "./assets/sprites/katya/park_wave.webp",
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "Но сначала — никакой сыскной работы! У меня день рождения, и я с утра чую с этой стороны аллеи горячую корицу. Пошли быстрее!"
      },
      {
        bg: "./assets/story/ch3/03c_hands_parallel.webp",
        sprite: null,
        cam: "zoom-slow",
        fxShader: "morning_sun",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Идём плечом к плечу. Наши руки качаются в сантиметре друг от друга — как два провода под током."
      },
      {
        bg: "./assets/story/ch3/03d_hands_brush.webp",
        sprite: null,
        cam: "zoom-slow",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "На ровном шаге мизинцы случайно цепляются — прошибает сильнее кипятка."
      },
      {
        bg: "./assets/story/ch3/03e_hands_flinch.webp",
        sprite: null,
        cam: "zoom-slow",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Оба синхронно одёргиваем руки и сбиваемся с шага. Детский сад какой-то."
      },
      {
        bg: "./assets/locations/gorky_park/maple_alley.webp",
        sprite: "./assets/sprites/katya/park_blush.webp",
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "Ой! Я… просто о стык брусчатки запнулась, не смотри так!"
      },
      {
        choices: [
          {
            text: "Усмехнуться и не отводить глаз: «Не выдумывай — я сам хотел взять тебя за руку»",
            onPick: (s, api) => {
              s.flags.katya_held_hand = true;
              api.changeStats({ alpha: 1, katya: 1 }, [
                "Вектор характера: Альфа",
                "Катя смущена вниманием"
              ]);
            },
            goto: "Ch3_3_hands_alpha"
          },
          {
            text: "С улыбкой кивнуть вперёд: «Смотри, там та самая лавка с корицей — пойдём греться?»",
            onPick: (s, api) => {
              api.changeStats({ vanilla: 1, katya: 1 }, [
                "Вектор характера: Ваниль",
                "Лёгкость в общении"
              ]);
            },
            goto: "Ch3_3_hands_vanilla"
          }
        ]
      }
    ],


    Ch3_3_hands_alpha: [
      {
        bg: "./assets/locations/gorky_park/maple_alley.webp",
        sprite: "./assets/sprites/katya/park_surprised.webp",
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "С-соколов… Ты чего сегодня такой прямолинейный?! Я и так с самого утра еле дышу, чтобы перед тобой не облажаться…"
      },
      {
        sprite: "./assets/sprites/katya/park_shy.webp",
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "Ладно, хватит меня в краску вгонять, командир… Вон деревянная лавка впереди, пошли уже за моей законной имениннической булочкой!"
      },
      { goto: "Ch3_3_bakery" }
    ],


    Ch3_3_hands_vanilla: [
      {
        bg: "./assets/locations/gorky_park/maple_alley.webp",
        sprite: "./assets/sprites/katya/park_laugh.webp",
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "Фух, отлегло! Пошли скорее, а то они там сейчас все самые румяные разберут — у меня от запаха корицы уже голова кружится!"
      },
      { goto: "Ch3_3_bakery" }
    ],


    // =========================================================================
    // CH3_3_BAKERY: ДЕРЕВЯННАЯ ЛАВКА, БУЛОЧКА С КОРИЦЕЙ И ПУДРА НА ГУБАХ
    // =========================================================================
    Ch3_3_bakery: [
      {
        location: "ЛАВКА С ВЫПЕЧКОЙ • 11:45",
        bg: "./assets/locations/gorky_park/bakery_stall.webp",
        sprite: "./assets/sprites/katya/park_laugh.webp",
        fxShader: "morning_sun",
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "Смотри, какая красота! Горячие улитки с корицей прямо с противня, ещё и в сахарной пудре по уши! Чур мне самую большую с краю!"
      },
      {
        bg: "./assets/story/ch3/04a_bakery_eating_bun.webp",
        sprite: null,
        cam: "zoom-slow",
        fxShader: "morning_sun",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "warm",
        text: "Расплачиваюсь соцкартой. Катя с зажмуренным кайфом откусывает горячую улитку — и в уголке её накрашенных губ тут же зависает точка сахарной пудры."
      },
      {
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "М-м-м, божественно… Эй, ты чего сам не ешь, а так пристально на меня смотришь?"
      },
      {
        choices: [
          {
            text: "Молча шагнуть вплотную и большим пальцем стереть пудру с уголка её губ",
            onPick: (s, api) => {
              s.flags.katya_lip_touch = true;
              api.changeStats({ alpha: 1, katya: 1 }, [
                "Вектор характера: Альфа",
                "Искра между вами"
              ]);
            },
            goto: "Ch3_3_wipe_lip"
          },
          {
            text: "С улыбкой протянуть салфетку: «У тебя сахарная пудра прямо поверх боевого блеска»",
            onPick: (s, api) => {
              api.changeStats({ vanilla: 1 }, ["Вектор характера: Ваниль"]);
            },
            goto: "Ch3_3_napkin"
          }
        ]
      }
    ],


    Ch3_3_wipe_lip: [
      {
        bg: "./assets/story/ch3/04c_wipe_sugar_lip.webp",
        sprite: null,
        cam: "zoom-slow",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "warm",
        text: "Молча делаю шаг и стираю пудру большим пальцем с уголка её губы. Катя с булочкой в руках замирает."
      },
      {
        bg: "./assets/story/ch3/04b_katya_lip_touch_macro.webp",
        sprite: null,
        cam: "zoom-slow",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "warm",
        text: "Веснушчатые щёки вспыхивают моментально, а её дыхание обжигает пальцы."
      },
      {
        bg: "./assets/locations/gorky_park/bakery_stall.webp",
        sprite: "./assets/sprites/katya/park_shy.webp",
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "С-соколов… Ты если будешь так без предупреждения ко мне тянуться, я тут прямо у прилавка растаю…"
      },
      { goto: "Ch3_3_bun_drop" }
    ],


    Ch3_3_napkin: [
      {
        bg: "./assets/locations/gorky_park/bakery_stall.webp",
        sprite: "./assets/sprites/katya/park_blush.webp",
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "Ой, позорище какое! Вечно я с этими булочками как в пятом классе… Спасибо, что предупредил!"
      },
      { goto: "Ch3_3_bun_drop" }
    ],


    // =========================================================================
    // CH3_3_BUN_DROP: ПАДЕНИЕ БУЛОЧКИ, ПЯТНО НА СВИТЕРЕ И ПАВИЛЬОН «ТУАЛЕТ»
    // =========================================================================
    Ch3_3_bun_drop: [
      {
        location: "КЛЕНОВАЯ АЛЛЕЯ • 11:55",
        bg: "./assets/locations/gorky_park/maple_alley.webp",
        sprite: "./assets/sprites/katya/park_surprised.webp",
        fxShader: "morning_sun",
        shake: true,
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "Ой-ёй, каблук в щель попал! Ай, чёрт—!"
      },
      {
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Катя оступается на плитке — горячая булка вылетает из рук, проезжается мазком по кремовому свитеру и шлёпается на брусчатку."
      },
      {
        bg: "./assets/story/ch3/04d_dropped_bun_side.webp",
        sprite: null,
        cam: "zoom-slow",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "На автомате наклоняется за ней на прямых ногах…"
      },
      {
        bg: "./assets/story/ch3/04e_dropped_bun_low_rear.webp",
        sprite: null,
        cam: "zoom-slow",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Короткая юбка предательски задирается: чёрные чулки, полоска голой кожи, кружевные трусики. Взгляд прилипает намертво — а на свитере уже расплылось рыжее пятно."
      },
      {
        bg: "./assets/story/ch3/04f_ruined_bun_sweater_smear.webp",
        sprite: null,
        cam: "zoom-slow",
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "Ну вот, приехали… Булка всмятку, а мой единственный приличный свитер весь в липкой глазури и пудре. Пятно на всю грудь, хоть домой возвращайся!"
      },
      {
        bg: "./assets/story/ch3/04g_comfort_blush_closeup.webp",
        sprite: null,
        cam: "zoom-slow",
        role: "mc",
        speaker: "{mc}",
        portraitMood: "warm",
        text: "Да не переживай ты так, Кать. Стой смирно, дай протру салфеткой, пока не засохло…"
      },
      {
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "С-соколов… только осторожнее, там прямо на самом видном месте…"
      },
      {
        bg: "./assets/story/ch3/04g2_wipe_chest_1.webp",
        sprite: null,
        cam: "zoom-slow",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Прижимаю салфетку к пятну — и сквозь вязку ладонь упирается в тёплую упругую грудь. Катя каменеет."
      },
      {
        bg: "./assets/story/ch3/04g3_wipe_chest_2.webp",
        sprite: null,
        cam: "zoom-slow",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Провожу ещё раз — под пальцами горячо, дыхание сбивается, а липкая глазурь только размазывается по шерсти."
      },
      {
        role: "mc",
        speaker: "{mc}",
        portraitMood: "warm",
        text: "Мда… Сухой салфеткой только хуже. Вон за клёнами павильон — попробуй застирать тёплой водой с мылом, пока не въелось."
      },
      {
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "П-правда, сбегаю, пока совсем не присохло… Только проводи до двери, а то я там одна боюсь!"
      },
      {
        location: "ПАРКОВЫЙ ПАВИЛЬОН • 12:02",
        bg: "./assets/story/ch3/04h_restroom_door_lookback.webp",
        sprite: null,
        cam: "zoom-slow",
        fxShader: "morning_sun",
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "Слушай, тут замок в деревянной двери какой-то разболтанный… Постоишь снаружи минутку, пока я кофту замываю? Чтобы никто случайно не ввалился."
      },
      {
        role: "mc",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Конечно. Не торопись, я прямо у входа постою."
      },
      {
        bg: "./assets/locations/gorky_park/restroom_exterior.webp",
        sprite: null,
        ambience: "water_sink",
        ambienceFadeIn: 0.8,
        ambienceFadeOut: 0.8,
        musicVolume: 0.42,
        musicVolDelay: 1.2,
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "За дверью шумит вода. Через минуту сердитый крик: «Соколов! Бумага только размазывает! Влажные салфетки есть?»"
      },
      {
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Достаю пачку из рюкзака, приоткрываю дверь и тяну руку к полке у входа…"
      },
      {
        // *#Дверь кабинки чуть подаётся шире ровно в ту секунду, когда Катя в кружевном чёрном бюстгальтере тянется за салфетками*
        bg: "./assets/story/ch3/04i_restroom_bra_wipes.webp",
        video: "./assets/videos/loops/ch3_katya_restroom_bra_5s.mp4",
        videoMode: "loop",
        sprite: null,
        cam: "none",
        fxShader: "none",
        musicVolume: 0.25,
        musicVolDelay: 0.8,
        fx: "heartbeat",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Створка уходит шире — и я встаю как вкопанный. Свитер на полке, а Катя в одном чёрном кружевном лифчике тянется прямо навстречу!"
      },
      {
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "А-а!! Соколов, глаза в пол! Я кофту сняла, чтобы рукава не залить водой! Отойди за дверь немедленно!!"
      },
      {
        bg: "./assets/locations/gorky_park/restroom_exterior.webp",
        sprite: null,
        fxShader: "morning_sun",
        ambience: "park",
        ambienceFadeIn: 0.8,
        ambienceFadeOut: 0.6,
        fx: "small_door",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "«Прости, уже вышел!» — вылетаю обратно на солнце. Перед глазами до сих пор чёрное кружево на белой коже."
      },
      {
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Внутри стихает вода, слышно, как она снова натягивает свитер и возится у раковины. Тут порыв ветра толкает разболтанную дверь — створка со скрипом отходит на ладонь. С аллеи идут люди. Шагаю захлопнуть и замираю…"
      },
      {
        // *#Стоп-моушен кадр 1: через приоткрытую дверь — Катя уже одета сверху, придерживает юбку и подхватывает кружевные трусики у резинок чулок, начиная натягивать вверх*
        bg: "./assets/story/ch3/04j_restroom_panties_1.webp",
        sprite: null,
        cam: "zoom-slow",
        fxShader: "none",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "В щёлку видно: Катя уже в свитере и куртке, стоит спиной и, чуть наклонившись, поправляет сползшие кружевные трусики прямо над резинками чулок — открывая голую попку. Секунда на решение…"
      },
      {
        choices: [
          {
            text: "Замереть у щели и задержать взгляд ещё на пару секунд…",
            onPick: (s, api) => {
              s.flags.katya_restroom_peeked = true;
              api.changeStats({ risk: 2, alpha: 1 }, [
                "Вектор характера: Альфа",
                "Опасный взгляд: Риск +2"
              ]);
            },
            goto: "Ch3_3_restroom_peek"
          },
          {
            text: "Немедленно отвести глаза и потянуть дверную ручку на себя",
            onPick: (s, api) => {
              s.flags.katya_restroom_peeked = false;
              api.changeStats({ vanilla: 1, katya: 1 }, [
                "Вектор характера: Ваниль",
                "Выдержка: Катя это оценит"
              ]);
            },
            goto: "Ch3_3_restroom_tact"
          }
        ]
      }
    ],


    // =========================================================================
    // РАЗВИЛКА У ДВЕРИ: ПОДСМОТРЕЛ (СТОП-МОУШЕН) ИЛИ ЗАКРЫЛ ДВЕРЬ
    // =========================================================================
    Ch3_3_restroom_peek: [
      {
        // *#Стоп-моушен кадр 2: кружевные трусики скользят вверх до середины бёдер*
        bg: "./assets/story/ch3/04k_restroom_panties_2.webp",
        sprite: null,
        cam: "zoom-slow",
        music: "masha_velvet_night",
        musicFadeOut: 1.2,
        musicFadeIn: 1.8,
        musicVolume: 0.6,
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Пальцы впиваются в косяк. Чёрное кружево ползёт выше, туго обтягивая круглую попку."
      },
      {
        // *#Стоп-моушен кадр 3: трусики подняты почти под самый край юбки, хруст листа под ботинком*
        bg: "./assets/story/ch3/04l_restroom_panties_3.webp",
        sprite: null,
        cam: "zoom-slow",
        fx: "leaf_crunch",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Почти натянула под самый край юбки. Делаю полшага назад — и под кроссовком на весь парк хрустит сухой лист, а петля подло скрипит!"
      },
      {
        bg: "./assets/story/ch3/04m_restroom_caught_angry.webp",
        sprite: null,
        cam: "zoom-slow",
        music: null,
        musicFadeOut: 0.4,
        fx: "small_door",
        shake: true,
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "Соколов!! Ты совсем совесть потерял?! Я тебя просила посторожить, а не в щель пялиться!! Марш на улицу, бессовестный!"
      },
      {
        role: "mc",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Чёрт… Прости, Кать, ветром распахнуло, я сам захлопнуть шёл! Ушёл, честно ушёл!"
      },
      { goto: "Ch3_3_restroom_exit" }
    ],


    Ch3_3_restroom_tact: [
      {
        bg: "./assets/story/ch3/04n_restroom_caught_shy.webp",
        sprite: null,
        cam: "zoom-slow",
        fx: "latch",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Отворачиваюсь и мягко тяну ручку. Замок щёлкает — Катя в панике одёргивает юбку и оборачивается, красная как рак."
      },
      {
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "О-ой… Это сквозняком дверь распахнуло? Скажи честно, {mc}… ты ведь ничего лишнего не разглядел?"
      },
      {
        role: "mc",
        speaker: "{mc}",
        portraitMood: "warm",
        text: "Честное слово, Кать — сразу отвернулся, только замок прикрыл, чтобы люди с аллеи не увидели. Выходи спокойно."
      },
      { goto: "Ch3_3_restroom_exit" }
    ],


    Ch3_3_restroom_exit: [
      {
        branchByState: (s) => (s.flags.katya_restroom_peeked ? "Ch3_3_exit_peeked" : "Ch3_3_exit_tact")
      }
    ],


    Ch3_3_exit_peeked: [
      {
        location: "ПАРКОВЫЙ ПАВИЛЬОН • 12:08",
        bg: "./assets/story/ch3/04q_restroom_exit_smile.webp",
        sprite: null,
        cam: "zoom-slow",
        fxShader: "morning_sun",
        ambience: "park",
        ambienceFadeIn: 1.0,
        music: "katya_park_sun",
        musicFadeIn: 2.5,
        musicVolume: 0.88,
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "Ещё раз такой фокус выкинешь, Соколов, — получишь по шее прямо посреди парка. Но… спасибо за салфетки, свитер и правда почти как новенький. Ладно, пошли к пруду, пока на меня прохожие не косятся."
      },
      { goto: "Ch3_3_to_pond" }
    ],


    Ch3_3_exit_tact: [
      {
        location: "ПАРКОВЫЙ ПАВИЛЬОН • 12:08",
        bg: "./assets/story/ch3/04q_restroom_exit_smile.webp",
        sprite: null,
        cam: "zoom-slow",
        fxShader: "morning_sun",
        ambience: "park",
        ambienceFadeIn: 1.0,
        music: "katya_park_sun",
        musicFadeIn: 2.5,
        musicVolume: 0.88,
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "Ну вот, ни единого пятна, как будто и не падала эта булка! Спасибо, что выручил с салфетками… и что ведёшь себя как настоящий джентльмен, {mc_dim}. Пошли к тихой скамейке у пруда?"
      },
      { goto: "Ch3_3_to_pond" }
    ],


    Ch3_3_to_pond: [
      {
        location: "КЛЕНОВАЯ АЛЛЕЯ • 12:15",
        bg: "./assets/locations/gorky_park/maple_alley.webp",
        sprite: "./assets/sprites/katya/park_serious.webp",
        fxShader: "morning_sun",
        music: null,
        musicFadeOut: 2.5,
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "Шутки в сторону: там у воды никого. Достаю ту самую папку из канцелярии — пора показать, кто на самом деле запихнул тебя в интернат двенадцать лет назад и при чём тут отцовские часы."
      },
      { goto: "Ch3_4" }
    ]
};
