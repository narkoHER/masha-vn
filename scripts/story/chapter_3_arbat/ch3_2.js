// Глава 3 • Сцена 2: Парк Горького — побег и преображение Кати
// Каждая сцена — отдельный независимый скрипт (по архитектуре Amnesia).

export const scene_ch3_2 = {

    // =========================================================================
    // CH3_2: ПОБЕГ И ПРЕОБРАЖЕНИЕ КАТИ У ПАРКА ГОРЬКОГО
    // =========================================================================
    Ch3_2: [
      {
        location: "ПАРК ГОРЬКОГО • 11:10",
        bg: "./assets/locations/gorky_park/park_gates.webp",
        sprite: null,
        cam: "zoom-slow",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Распогодилось как по заказу: сквозь облака пробивается тёплое октябрьское солнце и зажигает жёлтые клёны у колонн входа. Ещё вчера Катька провожала меня под дождём, а сегодня у неё восемнадцатилетие и свобода. Высматриваю в толпе знакомую мешковатую серую толстовку…"
      },
      {
        // Сценарный Reveal преобразившейся Кати (косички + накрашенные губы + стильный осенний образ)
        bg: "./assets/story/ch3/02_katya_glowup_reveal.webp",
        video: "./assets/videos/loops/ch3_katya_park_reveal_5s.mp4",
        videoMode: "loop",
        sprite: null,
        cam: "none",
        fx: "heartbeat",
        effect: (s) => {
          s.flags.katya_makeover_stage = 1;
        },
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "Эй, Соколов! Я прямо перед тобой стою, ты чего сквозь меня в сторону метро пялишься?"
      },
      {
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Моргаю раз, другой — и теряю дар речи. Вместо взъерошенного пацанёнка в очках передо мной чертовски симпатичная девушка: медно-рыжие косички у плеч, веснушки и живые зелёные глаза больше не прячутся за стёклами, ресницы тронуты тушью, а губы блестят ягодным блеском."
      },
      {
        bg: "./assets/locations/gorky_park/park_gates.webp",
        sprite: "./assets/sprites/katya/park_blush.webp",
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "Ну скажи хоть слово, а то я обратно в метро сбегу! Девчонки с утра в честь днюхи полчаса меня перед зеркалом крутили, блеск силком вручили…"
      },
      {
        choices: [
          {
            text: "Не отрывая взгляда от её губ и косичек: «Катька… Ты невероятно красивая, я серьёзно ослеп»",
            onPick: (s, api) => {
              s.flags.katya_glow_bold = true;
              api.changeStats({ alpha: 1 }, ["Вектор характера: Альфа"]);
            },
            goto: "Ch3_2_alpha"
          },
          {
            text: "Тепло улыбнуться и легонько коснуться её косички: «Тебе безумно идёт. Как ты вообще выбралась?»",
            onPick: (s, api) => {
              s.flags.katya_glow_warm = true;
              api.changeStats({ vanilla: 1 }, ["Вектор характера: Ваниль"]);
            },
            goto: "Ch3_2_vanilla"
          }
        ]
      }
    ],


    Ch3_2_alpha: [
      {
        bg: "./assets/locations/gorky_park/park_gates.webp",
        sprite: "./assets/sprites/katya/park_blush.webp",
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "Т-так прямо в лоб?! У меня щёки сейчас ярче клёнов сгорят! Всё по-честному, Соколов: в восемь утра получила справку о выпуске, закинула сумку в общагу колледжа и решила, что совершеннолетие в четырёх стенах отмечать не буду!"
      },
      { goto: "Ch3_2_birthday" }
    ],


    Ch3_2_vanilla: [
      {
        bg: "./assets/locations/gorky_park/park_gates.webp",
        sprite: "./assets/sprites/katya/park_laugh.webp",
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "Фух, значит, не зря мучилась с этими косичками! Всё официально: с утра закрыла обходной, получила справку о выпуске, кинула вещи в общагу — и прямиком сюда. Ну не в пустой же комнате восемнадцатилетие встречать!"
      },
      { goto: "Ch3_2_birthday" }
    ],


    Ch3_2_birthday: [
      {
        bg: "./assets/locations/gorky_park/park_gates.webp",
        sprite: "./assets/sprites/katya/park_wave.webp",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "warm",
        text: "Она стоит под осенним солнцем — сияющая и наконец свободная. А в двух шагах от колонн пестреет цветочный киоск с охапками рыжих хризантем. В её восемнадцатилетие хочется подарить хоть что-то настоящее."
      },
      {
        choices: [
          {
            text: "Подвести её к цветочному киоску и выбрать букет осенних цветов: «С восемнадцатилетием, Катька»",
            onPick: (s, api) => {
              s.flags.katya_birthday_flowers = true;
              api.changeStats({ vanilla: 1, katya: 1 }, [
                "Вектор характера: Ваниль",
                "Подарок Кате на 18-летие"
              ]);
            },
            goto: "Ch3_2_flowers"
          },
          {
            text: "Уверенно перехватить её за ладонь: «Сегодня твой день рождения — идём гулять, ни в чём себе не отказывай!»",
            onPick: (s, api) => {
              s.flags.katya_birthday_date = true;
              api.changeStats({ alpha: 1, katya: 1 }, [
                "Вектор характера: Альфа",
                "День рождения Кати вдвоём"
              ]);
            },
            goto: "Ch3_2_bold_date"
          }
        ]
      }
    ],


    Ch3_2_flowers: [
      {
        bg: "./assets/story/ch3/02a_flower_stall_bouquet.webp",
        sprite: null,
        cam: "zoom-slow",
        fx: "cloth",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Уверенно киваю продавщице на пышный осенний букет. «Три пятьсот». Подъёмные у меня на соцкарте, а терминал у неё, как назло, «с утра не ловит». Ладно. Хотя бы одну алую розу? «Четыреста пятьдесят»."
      },
      {
        bg: "./assets/story/ch3/02a_flower_stall_bouquet.webp",
        sprite: null,
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Заглядываю в бумажник, пересчитываю до рубля: две мятые сотни, полтинник, горсть мелочи. Триста семьдесят. Не хватает восьмидесяти рублей — даже на один цветок. Уши полыхают так, что хоть сквозь плитку провались."
      },
      {
        bg: "./assets/story/ch3/02a_flower_stall_bouquet.webp",
        sprite: null,
        role: "mct",
        speaker: "{mc}",
        portraitMood: "warm",
        text: "Катя всё понимает с одного взгляда. Без тени неловкости улыбается и легко кладёт на прилавок сотню."
      },
      {
        bg: "./assets/story/ch3/02a_flower_stall_bouquet.webp",
        sprite: null,
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "Выше нос, миллионер! Считай, это наш общий вклад в моё совершеннолетие — зато выбирал ты."
      },
      {
        bg: "./assets/story/ch3/02b_single_rose_give.webp",
        sprite: null,
        cam: "zoom-slow",
        fx: "heartbeat",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "warm",
        text: "Продавщица заворачивает единственную бархатную розу в крафт. Протягиваю цветок Кате — и она прижимает его обеими ладонями к груди, вспыхнув до корней волос."
      },
      {
        bg: "./assets/story/ch3/02b_single_rose_give.webp",
        sprite: null,
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "Соколов… Мне вообще никто в жизни ещё цветов не дарил. Ни букетов, ни даже одной розочки. Честно — она сейчас дороже любых миллионов!"
      },
      {
        bg: "./assets/story/ch3/02b_single_rose_give.webp",
        sprite: null,
        role: "mc",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "С восемнадцатилетием, Кать. Прости, что так неловко вышло…"
      },
      {
        bg: "./assets/story/ch3/02c_katya_leads_to_buns.webp",
        sprite: null,
        cam: "zoom-slow",
        fx: "cloth",
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "Да брось ты, не кисни! За первый цветок в моей жизни я тебя сама сейчас веду до булочек с корицей — там пахнет так, что у меня уже голова кружится! Пошли, именинница командует!"
      },
      { goto: "Ch3_3" }
    ],


    Ch3_2_bold_date: [
      {
        bg: "./assets/locations/gorky_park/park_gates.webp",
        sprite: "./assets/sprites/katya/park_shy.webp",
        fx: "heartbeat",
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "Э-эй, Соколов, так крепко за руку-то не хватай — у меня сердце и так колотится с самого метро! Ты с каких это пор стал таким галантным кавалером?"
      },
      {
        role: "mc",
        speaker: "{mc}",
        portraitMood: "warm",
        text: "С тех самых, как ты сегодня стала совершеннолетней и вытащила меня из хандры. С днём рождения, Кать. Пошли праздновать."
      },
      {
        sprite: "./assets/sprites/katya/park_wave.webp",
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "Тогда веди, командир! Чур первый пункт программы — горячий пунш и свежие булочки на кленовой аллее, я с утра от волнения ничего не ела."
      },
      { goto: "Ch3_3" }
    ]
};
