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
        ambience: "morning",
        fx: "cloth",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "warm",
        text: "Шагаем за колонны в золотую тень клёнов, и Катя вдруг сама прижимается ко мне сбоку, обхватывая за плечи. В воздухе кружатся рыжие листья, а вся утренняя тяжесть после пентхауса куда-то отступает."
      },
      {
        bg: "./assets/story/ch3/03b_walk_wide_alley.webp",
        sprite: null,
        cam: "zoom-slow",
        fxShader: "morning_sun",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "warm",
        text: "Потом она так же легко отстраняется и идёт рядом по солнечной брусчатке, время от времени задорно оглядываясь через плечо. Два свободных шага вперёд — будто за спиной и не было двенадцати лет за железным забором."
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
        text: "Скажем так: в пентхаусе на тридцать втором этаже все играют в закрытую. Маша живёт в мутной истории с чужими долгами и ключами от своей двери, а её лучшая подруга с порога устроила мне проверку на вшивость. Решил не висеть гирей на чужой шее."
      },
      {
        sprite: "./assets/sprites/katya/park_sad.webp",
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "Обидно за тебя, {mc_dim}… Столько лет ждал этой встречи, а тебя ещё и крайним выставили. Ну ничего — в понедельник заедем в общагу, прорвёмся. Уж кто-кто, а мы с тобой выживать умеем."
      },
      {
        sprite: "./assets/sprites/katya/park_serious.webp",
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "Кстати, про твоего отца — я ведь не просто так в трубку намекала. Ночью сняла все закрытые бланки из сейфа канцелярии. Доберёмся до тихой скамейки у пруда — покажу тебе такое, что у тебя дыхание перехватит."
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
        text: "Идём нога в ногу по старой каменной дорожке. Наши руки мерно качаются в такт шагам в паре сантиметров друг от друга — кажется, будто между ладонями натянут тонкий тёплый воздух."
      },
      {
        bg: "./assets/story/ch3/03d_hands_brush.webp",
        sprite: null,
        cam: "zoom-slow",
        fx: "heartbeat",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "На ровном шаге мизинцы нечаянно соприкасаются — лёгкое, почти невесомое касание обжигает сильнее, чем утренний мороз на набережной."
      },
      {
        bg: "./assets/story/ch3/03e_hands_flinch.webp",
        sprite: null,
        cam: "zoom-slow",
        fx: "cloth",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Мы оба одновременно одёргиваем ладони в стороны, будто от тихого разряда, и на секунду сбиваемся с шага."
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
        fx: "heartbeat",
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
        fx: "cloth",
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
        fx: "cloth",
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
        text: "Катя бережно перехватывает тёплую сдобу в крафтовой салфетке, с зажмуренным удовольствием откусывает первый кусочек — и белая сахарная пудра тут же остаётся сладкой точкой у самого уголка её накрашенных губ."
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
        fx: "heartbeat",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "warm",
        text: "Не говоря ни слова, делаю шаг ближе и аккуратно касаюсь подушечкой большого пальца самого края её нижней губы. Катя с булочкой в руках замирает и смотрит снизу вверх широко распахнутыми изумрудными глазами."
      },
      {
        bg: "./assets/story/ch3/04b_katya_lip_touch_macro.webp",
        sprite: null,
        cam: "zoom-slow",
        fx: "heartbeat",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "warm",
        text: "Её ресницы мелко дрожат, веснушчатые щёки вспыхивают ярче осенних клёнов, а тёплое дыхание обжигает пальцы."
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
        fx: "tap",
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
        text: "Сбитая с толку Катя оступается на неровной плитке, вскидывает руку, чтобы удержать равновесие — тёплая улитка с корицей выскальзывает из салфетки, мазком проезжается по передку её кремового свитера и шлёпается прямо вниз на голую брусчатку."
      },
      {
        bg: "./assets/story/ch3/04d_dropped_bun_side.webp",
        sprite: null,
        cam: "zoom-slow",
        fx: "cloth",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Она тут же на автомате наклоняется вперёд на прямых ногах, пытаясь поскорее подхватить свалившуюся булку с брусчатки…"
      },
      {
        bg: "./assets/story/ch3/04e_dropped_bun_low_rear.webp",
        sprite: null,
        cam: "zoom-slow",
        fx: "heartbeat",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Короткая плиссированная юбка при наклоне предательски задирается, открывая высокий край тёмных чулок и узкое бельё. Замираю, неловко отводя взгляд в сторону и откашливаясь в кулак, — на белом вязаном свитере уже проступило рыжее пятно коричной глазури."
      },
      {
        bg: "./assets/story/ch3/04f_ruined_bun_sweater_smear.webp",
        sprite: null,
        cam: "zoom-slow",
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "Ну вот, приехали… Булочка всмятку, а новый кремовый свитер — единственный приличный, что я сегодня надела — весь в липкой глазури и пудре. Бельмо на глазу, хоть домой возвращайся!"
      },
      {
        bg: "./assets/story/ch3/04g_comfort_blush_closeup.webp",
        sprite: null,
        cam: "zoom-slow",
        fx: "cloth",
        role: "mc",
        speaker: "{mc}",
        portraitMood: "warm",
        text: "Да не переживай ты так из-за мелочи, Кать. Стой смирно, дай я салфеткой аккуратно протру, пока глазурь не засохла…"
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
        fx: "cloth",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Прижимаю сложенную салфетку к пятну на кремовой вязке — и в ту же секунду через мягкий свитер чувствую ладонью, какая у неё тёплая и на удивление упругая грудь. Сердце пропускает удар, а Катя замирает, не решаясь даже выдохнуть…"
      },
      {
        bg: "./assets/story/ch3/04g3_wipe_chest_2.webp",
        sprite: null,
        cam: "zoom-slow",
        fx: "heartbeat",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Аккуратно провожу салфеткой ещё раз по мягкому изгибу — от упругости под пальцами в горле пересыхает, но липкая коричная глазурь упрямо не оттирается и только размазывается по светлому свитеру."
      },
      {
        role: "mc",
        speaker: "{mc}",
        portraitMood: "warm",
        text: "Мда… Сухой салфеткой не оттирается, только сильнее размажу. Вон за клёнами парковый павильон — сходи туда, попробуй тёплой водой с мылом застирать, пока не въелось."
      },
      {
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "П-правда, сбегаю попробую застирать, пока совсем не присохло… Только пойдём вместе до двери, а то я там одна боюсь!"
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
        fx: "door",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Катя скрывается за тяжёлой деревянной дверью, за притолокой плещет вода из крана. Проходит минута, и изнутри доносится приглушённый недовольный возглас: «Соколов! Бумажные полотенца только размазывают сахар, у тебя влажных салфеток в рюкзаке случайно нет?»"
      },
      {
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Роюсь в боковом кармане рюкзака, нахожу запечатанную пачку влажных салфеток, приоткрываю входную дверь и протягиваю руку в узкий проём к металлическому диспенсеру на стене…"
      },
      {
        // *#Дверь кабинки чуть подаётся шире ровно в ту секунду, когда Катя в кружевном чёрном бюстгальтере тянется за салфетками*
        bg: "./assets/story/ch3/04i_restroom_bra_wipes.webp",
        sprite: null,
        cam: "zoom-slow",
        fxShader: "none",
        fx: "heartbeat",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Створка чуть шире подаётся от моего толчка — и я застываю как вкопанный. Свитер аккуратно сложен на полке позади неё, клетчатая куртка висит на крючке, а Катя в одном чёрном кружевном бюстгальтере тянется к диспенсеру за салфетками!"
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
        fx: "door",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "«Прости, прости, уже ушёл!» — пулей выскакиваю обратно на солнце, схватившись за горящие уши. Сердце молотит в груди так, будто я километр пробежал на время."
      },
      {
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Пару минут внутри шуршит ткань — слышно, как она уже снова надела свитер, куртку и заодно зашла в кабинку по нужде перед обратной дорогой. Вдруг порыв осеннего ветра толкает плохо закрытую дверь, и она со скрипом приоткрывается на ширину ладони. За деревьями в конце дорожки слышатся шаги прохожих — шагаю к ручке захлопнуть створку и замираю…"
      },
      {
        // *#Стоп-моушен кадр 1: через приоткрытую дверь — Катя уже одета сверху, придерживает юбку и подхватывает кружевные трусики у резинок чулок, начиная натягивать вверх*
        bg: "./assets/story/ch3/04j_restroom_panties_1.webp",
        sprite: null,
        cam: "zoom-slow",
        fxShader: "none",
        fx: "heartbeat",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Через узкую щёлку видно, что Катя уже в свитере и клетчатой куртке. Стоя ко мне спиной перед выходом, она придерживает край тёмной плиссированной юбки и подхватывает кружевные трусики снизу, у самых резинок чулок, начиная натягивать их вверх. Секунда на решение…"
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
        fx: "cloth",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Горло перехватывает, пальцы замирают на деревянном косяке. В косом солнечном луче из верхнего окна тонкое чёрное кружево плавно скользит вверх до середины гладких бёдер."
      },
      {
        // *#Стоп-моушен кадр 3: трусики подняты почти под самый край юбки, хруст листа под ботинком*
        bg: "./assets/story/ch3/04l_restroom_panties_3.webp",
        sprite: null,
        cam: "zoom-slow",
        fx: "heartbeat",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Ещё мгновение — ткань поднимается уже почти под самый край тёмной плиссированной юбки. Я делаю невольный полшага назад, и под подошвой громко хрустит сухой кленовый лист, а петля двери тихонько скрипит!"
      },
      {
        bg: "./assets/story/ch3/04m_restroom_caught_angry.webp",
        sprite: null,
        cam: "zoom-slow",
        fx: "door",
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
        fx: "door",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Отвожу взгляд в сторону и осторожно тяну металлическую ручку на себя. Язычок замка звонко щёлкает — Катя моментально одёргивает юбку и в панике оборачивается через плечо, вспыхнув до кончиков ушей."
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
        fx: "cloth",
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
        fx: "cloth",
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "Ну вот, ни единого пятна, как будто и не падала твоя булка! Спасибо, что выручил с салфетками… и что ведёшь себя как настоящий джентльмен, {mc_dim}. Пошли к тихой скамейке у пруда?"
      },
      { goto: "Ch3_3_to_pond" }
    ],


    Ch3_3_to_pond: [
      {
        location: "КЛЕНОВАЯ АЛЛЕЯ • 12:15",
        bg: "./assets/locations/gorky_park/maple_alley.webp",
        sprite: "./assets/sprites/katya/park_serious.webp",
        fxShader: "morning_sun",
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "Шутки в сторону: там у воды почти никого нет. Достаю фотки из архива канцелярии — пора показать тебе, кто именно упёк тебя в интернат двенадцать лет назад и при чём тут твои отцовские часы."
      },
      { goto: "Ch3_4" }
    ]
};
