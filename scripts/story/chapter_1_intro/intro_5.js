// Глава 1 • Сцена 5: 01:42 ночи — возвращение Маши, окно и 4 Королевы
// Каждая сцена — отдельный независимый скрипт (по архитектуре Amnesia).

export const scene_intro_5 = {

    // =========================================================================
    // INTRO_5: 01:42 НОЧИ — МНОГОРАКУРСНЫЙ ПРИХОД, НОЧНАЯ СЦЕНА У ОКНА ИЛИ 4 КОРОЛЕВЫ
    // =========================================================================
    Intro_5: [
      {
        location: "ПРЕСНЯ • 23:15",
        bg: "./assets/locations/penthouse/livingroom/rain_evening.webp",
        video: null,
        sprite: null,
        cam: "dim",
        fxShader: "moscow_city_night",
        ambience: "penthouse",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Гашу бра, кладу часы на столик и ныряю под плед. Глаза слипаются, но слух на автомате ждёт щелчка замка…"
      },
      {
        // *#01:42 ночи: замок тихо пищит, в проёме прихожей появляется Маша в сапфировом платье*
        location: "МОСКВА • 01:42",
        bg: "./assets/story/intro_5/01_doorway_wide.webp",
        video: null,
        sprite: null,
        cam: "zoom-slow",
        fxShader: "moscow_city_calm",
        fx: "lock_beep",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "01:42 на часах духовки. Замок тихо пискнул — вернулась."
      },
      {
        // *#Нижний ракурс: туфли на шпильке в опущенной руке, босые шаги по паркету*
        bg: "./assets/story/intro_5/02_low_heels_hem.webp",
        video: null,
        sprite: null,
        cam: "pan-up-reveal",
        fxShader: "moscow_city_calm",
        fx: "cloth",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Идёт босиком, туфли в руках — чтобы не разбудить. В вечернем сапфировом платье. Точно с «показа недвижимости», ага."
      },
      {
        // *#POV сквозь полуопущенные ресницы с дивана*
        bg: "./assets/story/intro_5/03_sofa_lashes_pov.webp",
        sprite: null,
        cam: "zoom-slow",
        fxShader: "moscow_city_calm",
        fx: "heartbeat",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Пахнет ночной прохладой и шампанским. Замерла в полушаге, вглядывается в меня. Секунда на выбор: притвориться спящим или подать голос."
      },
      {
        choices: [
          {
            text: "Притвориться спящим и смотреть сквозь ресницы",
            onPick: (s, api) => {
              s.flags.intro5_branch = "sleep";
              api.changeStats({ risk: 1 }, ["Риск +1"]);
            },
            goto: "Intro_5_sleep"
          },
          {
            text: "Окликнуть в полутьме: «Тяжёлый вечер, Маш?..»",
            onPick: (s, api) => {
              s.flags.intro5_branch = "awake";
              api.changeStats({ loyalty: 1 }, ["Доверие Маши выросло"]);
            },
            goto: "Intro_5_awake"
          }
        ]
      }
    ],


    Intro_5_sleep: [
      {
        bg: "./assets/story/intro_5/03_sofa_lashes_pov.webp",
        sprite: null,
        cam: "zoom-slow",
        fxShader: "moscow_city_calm",
        role: "masha",
        speaker: "Маша (шёпотом)",
        text: "Уснул всё-таки, чудо упрямое… Спи, братец. Хоть один нормальный мужчина в этом доме, которому от меня ничего не нужно."
      },
      {
        // *#Кадр 1 (04): общий план от дивана — Маша подходит к панорамному окну Москва-Сити*
        bg: "./assets/story/intro_5/04_window_silhouette.webp",
        video: null,
        sprite: null,
        cam: "zoom-slow",
        fxShader: "moscow_city_calm",
        fx: "cloth",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Поверила, что сплю. Отходит к панорамному стеклу, убирает волосы с плеча…"
      },
      {
        // *#Кадр 2 (05): макро-ракурс — бегунок потайной молнии скользит вниз вдоль спины*
        bg: "./assets/story/intro_5/05_macro_spine_zipper.webp",
        video: "./assets/videos/oneshots/intro5_spine_zipper_5s.mp4",
        videoMode: "once",
        sprite: null,
        cam: "none",
        fxShader: "moscow_city_calm",
        fx: "cloth",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "В тишине медленно расходится молния. Боюсь даже сглотнуть."
      },
      {
        // *#Кадр 3 (05b): сапфировые бретели мягко соскальзывают с плеч*
        bg: "./assets/story/intro_5/05b_dress_slips_shoulders.webp",
        video: null,
        sprite: null,
        cam: "pan-up-reveal",
        fxShader: "moscow_city_calm",
        fx: "cloth",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Она правда делает это прямо здесь… в двух шагах от меня."
      },
      {
        // *#Кадр 4 (05c): сапфировый шёлк опускается ниже бёдер, открывая спину и белое кружево*
        bg: "./assets/story/intro_5/05c_dress_slides_hips.webp",
        video: null,
        sprite: null,
        cam: "pan-up-reveal",
        fxShader: "moscow_city_calm",
        fx: "cloth",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Сапфировый шёлк скользит ниже бёдер. Дыхание замирает."
      },
      {
        // *#Кадр 5 (06): нижний ракурс — платье опадает к босым ступням*
        bg: "./assets/story/intro_5/06_low_silk_stockings.webp",
        video: null,
        sprite: null,
        cam: "pan-up-reveal",
        fxShader: "moscow_city_calm",
        fx: "heartbeat",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Платье падает на ковёр. Не смею даже моргнуть."
      },
      {
        // *#Кадр 6 (06b): низкий ракурс — Маша переступает платье и наклоняется поднять шёлк с ковра*
        bg: "./assets/story/intro_5/06b_step_out_dress.webp",
        video: null,
        sprite: null,
        cam: "zoom-slow",
        fxShader: "moscow_city_calm",
        fx: "cloth",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Наклоняется прямо напротив дивана — неспешно, в полной тишине."
      },
      {
        // *#Кадр 7 (07): отражение у тёмного панорамного стекла*
        bg: "./assets/story/intro_5/07_glass_reflection.webp",
        video: null,
        sprite: null,
        cam: "zoom-slow",
        fxShader: "moscow_city_calm",
        fx: "heartbeat",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Отвести взгляд невозможно. Под пледом становится невыносимо тесно."
      },
      {
        // *#Кадр 8 (07c): белые бретельки соскальзывают с плеч (застёжка ещё закрыта)*
        bg: "./assets/story/intro_5/07c_bra_straps_slide.webp",
        video: "./assets/videos/oneshots/intro5_bra_straps_5s.mp4",
        videoMode: "once",
        sprite: null,
        cam: "none",
        fxShader: "moscow_city_calm",
        fx: "heartbeat",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Белые бретельки соскальзывают с плеч… Неужели и его сейчас снимет?"
      },
      {
        // *#Кадр 9 (07b): макро со спины — пальцы расстёгивают крючок белого кружевного лифчика*
        bg: "./assets/story/intro_5/07b_bra_clasp_macro.webp",
        video: null,
        sprite: null,
        cam: "zoom-slow",
        fxShader: "moscow_city_calm",
        fx: "cloth",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Заводит руки за спину. Застёжка поддаётся — кровь бьёт в виски."
      },
      {
        // *#Кадр 10 (07d): голая спина напротив огней Сити, снятый лифчик свисает с пальцев*
        bg: "./assets/story/intro_5/07d_bra_off_back_view.webp",
        video: null,
        sprite: null,
        cam: "zoom-slow",
        fxShader: "moscow_city_calm",
        fx: "heartbeat",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Секунда тишины перед огнями Сити — только тонкий чёрный чокер на шее."
      },
      {
        // *#Кадр 11 (07e): контровой силуэт — бросает лифчик на платье и поправляет волосы*
        bg: "./assets/story/intro_5/07e_bra_drop_side_silh.webp",
        video: null,
        sprite: null,
        cam: "zoom-slow",
        fxShader: "moscow_city_calm",
        fx: "cloth",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Затаиваю дыхание, вдавившись в диван."
      },
      {
        // *#Кадр 12 (07f): стягивает белый чулок с поднятой ноги ниже колена*
        bg: "./assets/story/intro_5/07f_stocking_peel_chair.webp",
        video: null,
        sprite: null,
        cam: "pan-up-reveal",
        fxShader: "moscow_city_calm",
        fx: "cloth",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Медленно, не торопясь, снимает чулки… Будто в квартире никого нет."
      },
      {
        // *#Кадр 13 (07g): без чулок и лифчика, босые ноги и взгляд через голое плечо*
        bg: "./assets/story/intro_5/07g_stocking_off_bare_legs.webp",
        video: null,
        sprite: null,
        cam: "zoom-slow",
        fxShader: "moscow_city_calm",
        fx: "heartbeat",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Вдруг оборачивается через голое плечо — проверить, сплю ли. Не шевельнуться. Не выдать себя ни вздохом."
      },
      {
        // *#Кадр 14 (07h): в тёмно-синем коротком шёлковом халатике поправляет плед у дивана*
        bg: "./assets/story/intro_5/07h_tuck_blanket_robe.webp",
        video: null,
        sprite: null,
        cam: "zoom-slow",
        fxShader: "moscow_city_calm",
        fx: "cloth",
        role: "masha",
        speaker: "Маша (шёпотом)",
        text: "Спокойной ночи, {mc_dim_k}… Завтра с утра что-нибудь придумаем."
      },
      {
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Она накидывает халатик, бережно поправляет мой плед и уходит к себе. Дверь закрывается — а я ещё полчаса лежу без сна, глядя в потолок."
      },
      { goto: "Intro_5_end" }
    ],


    Intro_5_awake: [
      {
        bg: "./assets/story/intro_5/03_sofa_lashes_pov.webp",
        video: null,
        sprite: null,
        cam: "zoom-slow",
        fxShader: "moscow_city_calm",
        role: "masha",
        speaker: "Маша",
        text: "Господи, {mc}! Чуть туфли из рук не выронила… Ты чего не спишь во втором часу ночи?"
      },
      {
        role: "mc",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "На новом месте всегда сплю вполглаза, старая привычка. Да и неспокойно было, пока ты ездила одна в такую темень."
      },
      {
        bg: "./assets/locations/penthouse/livingroom/night_clear.webp",
        video: null,
        sprite: "./assets/sprites/masha/night_sapphire.webp",
        fx: "cloth",
        role: "masha",
        speaker: "Маша",
        text: "Отвыкла я, чтобы дома кто-то ждал и спрашивал, как доехала… Извини, если пахнет шампанским. Пришлось весь вечер держать улыбку перед людьми, голова гудит, и сна ни в одном глазу."
      },
      {
        sprite: "./assets/sprites/masha/night_sapphire_tease.webp",
        role: "masha",
        speaker: "Маша",
        text: "Слушай, Соколов, раз уж нам обоим не спится… Помнишь, как я в десять лет гадала тебе под одеялом с фонариком на «будущую невесту»? Двигай ноги, у меня в ящике подарочная колода лежит. Раскину тебе взрослый расклад на Четырёх Королев!"
      },
      {
        bg: "./assets/story/intro_5/awake_sofa.webp",
        sprite: null,
        cam: "zoom-slow",
        role: "mc",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Какие ещё королевы, Маш? Я ещё утром за воротами интерната стоял."
      },
      {
        bg: "./assets/story/intro_5/08_cards_table_pov.webp",
        video: null,
        sprite: null,
        cam: "zoom-slow",
        fx: "cloth",
        role: "masha",
        speaker: "Маша",
        text: "В Москве дамы появляются быстрее, чем успеешь моргнуть, братец! Садись ближе: сними колоду левой рукой к себе, открой всех четырёх Королев, а в финале сыграем с тобой на один честный ответ."
      },
      {
        startQueensCardGame: true
      }
    ],


    Intro_5_cards_win: [
      {
        bg: "./assets/story/intro_5/awake_sofa.webp",
        video: null,
        sprite: null,
        fx: "heartbeat",
        effect: (s, api) => {
          s.flags.won_queens_wager = true;
          api.addClue("clue_midnight_card_confession");
          api.changeStats({ loyalty: 1 }, ["Доверие Маши +1 (выигран карточный спор)"]);
        },
        role: "masha",
        speaker: "Маша",
        text: "Да ну тебя?! С первой попытки вытянул! Ты что, по глазам подсмотрел, куда я Бубновую Даму убрала? Ладно, карточный долг — святое, спрашивай."
      },
      {
        role: "mc",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Тогда один честный ответ, как и договаривались. Что ты так поспешно схватила и спрятала в спальне, когда мы вечером зашли в квартиру? Я же видел, как ты покраснела."
      },
      {
        role: "masha",
        speaker: "Маша",
        text: "Вот ведь глазастый вырос, {mc_dim}… Чёрт, сама же напросилась на честность. Понимаешь… я взрослая девочка уже, мужчины давно не было — вот и приходится иногда себя радовать игрушками. Всё, долг отдан, и больше мы это не обсуждаем!"
      },
      {
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Зависаю на месте. Она сидит в полушаге, красная до самых плеч, и только что выдала такое… «Мужчины давно не было». Интересно, а она вообще относится ко мне как к мужчине?"
      },
      { goto: "Intro_5_sofa_choice" }
    ],


    Intro_5_cards_miss: [
      {
        bg: "./assets/story/intro_5/awake_sofa.webp",
        video: null,
        sprite: null,
        fx: "tap",
        effect: (s, api) => {
          s.flags.won_queens_wager = false;
          api.changeStats({ risk: 1 }, ["Азарт ночи: Риск +1"]);
        },
        role: "masha",
        speaker: "Маша",
        text: "Мимо, картежник! Вот она где лежала, моя Бубновая Королева, у самого края пледа!"
      },
      {
        role: "masha",
        speaker: "Маша",
        text: "Так что мои скучные взрослые секреты пока остаются при мне… Знаешь, утром я проснулась совсем одна в пустой квартире, а ночью сижу рядом с тобой за картами, и впервые за три года не хочется включать телевизор для фона от тишины."
      },
      { goto: "Intro_5_sofa_choice" }
    ],


    Intro_5_sofa_choice: [
      {
        bg: "./assets/story/intro_5/awake_sofa.webp",
        sprite: null,
        fx: "heartbeat",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Сидит в ладони от меня — открытые плечи, веер карт на пледе, и впервые без всей этой московской брони."
      },
      {
        choices: [
          {
            text: "Накрыть её ладонь рукой и посмотреть в глаза",
            onPick: (s, api) => {
              api.changeStats({ alpha: 1 }, ["Вектор характера: Альфа"]);
            },
            goto: "Intro_5_alpha"
          },
          {
            text: "Укрыть её плечи своим тёплым пледом",
            onPick: (s, api) => {
              api.changeStats({ vanilla: 1 }, ["Вектор характера: Ваниль"]);
              api.fx("cloth");
            },
            goto: "Intro_5_vanilla"
          }
        ]
      }
    ],


    Intro_5_alpha: [
      {
        bg: "./assets/story/intro_5/awake_sofa.webp",
        sprite: null,
        role: "mc",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Послушай меня, Маш. Я не знаю всех твоих дел и читать морали не собираюсь. Но запомни твёрдо: ты в этом городе больше не одна. И если хоть один из этих ночных «клиентов» позволит себе лишнее, ты скажешь мне."
      },
      {
        role: "masha",
        speaker: "Маша",
        text: "{mc_dim}… Ничего себе у тебя взгляд стал. И голос такой низкий… Ты когда успел из моего тихого мальчика превратиться во взрослого мужчину?"
      },
      {
        role: "mc",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "За двенадцать лет многому успеваешь научиться. Иди отдыхай, я рядом."
      },
      {
        bg: "./assets/locations/penthouse/livingroom/night_clear.webp",
        video: null,
        sprite: "./assets/sprites/masha/night_sapphire_blush.webp",
        role: "masha",
        speaker: "Маша",
        text: "Да уж… Пожалуй, мне правда пора в спальню, пока шампанское окончательно не ударило в голову. Спокойной ночи, защитник."
      },
      { goto: "Intro_5_end" }
    ],


    Intro_5_vanilla: [
      {
        bg: "./assets/story/intro_5/awake_sofa.webp",
        sprite: null,
        role: "mc",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Тебе не нужно всё время казаться железной передо мной, слышишь? В детстве ты меня от всего двора закрывала, теперь моя очередь просто побыть рядом, когда ты устала. Хочешь, согрею чаю с мятой?"
      },
      {
        role: "masha",
        speaker: "Маша",
        text: "Не уходи никуда… Посиди так минутку, ладно? Господи, как же с тобой спокойно и тепло, {mc_dim_k}… Я уже и забыла, каково это, когда рядом сидят просто так, ничего не требуя взамен."
      },
      {
        bg: "./assets/locations/penthouse/livingroom/night_clear.webp",
        video: null,
        sprite: "./assets/sprites/masha/night_sapphire_blush.webp",
        role: "masha",
        speaker: "Маша",
        text: "Спасибо тебе за этот вечер, родной. Спи крепко, завтра начнём твою новую московскую жизнь."
      },
      { goto: "Intro_5_end" }
    ],


    Intro_5_end: [
      {
        location: "РАССВЕТ НАД ПРЕСНЕЙ • 05:20",
        bg: "./assets/locations/penthouse/livingroom/dawn_mist.webp",
        video: null,
        sprite: null,
        fx: "door",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Сон так и не пришёл. За окном темнота сереет — над Москвой-рекой ползёт рассвет."
      },
      { goto: "Intro_6" }
    ]
};
