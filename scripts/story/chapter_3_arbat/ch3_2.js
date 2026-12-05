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
        ambience: "park",
        ambienceFadeIn: 1.5,
        ambienceFadeOut: 1.2,
        music: null,
        musicFadeOut: 1.5,
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Октябрьское солнце над клёнами — прямо под Катькин день рождения. Высматриваю в толпе её вечную серую толстовку…"
      },
      {
        // Сценарный Reveal преобразившейся Кати (косички + накрашенные губы + стильный осенний образ)
        bg: "./assets/story/ch3/02_katya_glowup_reveal.webp",
        video: "./assets/videos/loops/ch3_katya_park_reveal_5s.mp4",
        videoMode: "loop",
        sprite: null,
        cam: "none",
        music: "katya_park_sun",
        musicFadeIn: 2.5,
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
        text: "Зависаю на месте. Вместо взъерошенной пацанки в очках — рыжие косички, веснушки, зелёные глаза с тушью и блеск на губах. Катя, ты вообще кто и куда дела моего кореша из интерната?"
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
        text: "Сияет на солнце — наконец свободная. А рядом пестреет цветочный киоск. В восемнадцатилетие хочется подарить ей хоть что-то настоящее."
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
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Киваю на пышный букет. «Три пятьсот». Подъёмные на соцкарте, а терминал у тётки, как назло, «с утра не ловит». Ладно… хотя бы одну розу? «Четыреста пятьдесят»."
      },
      {
        bg: "./assets/story/ch3/02a_flower_stall_bouquet.webp",
        sprite: null,
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Выгребаю из карманов всё до рубля: триста семьдесят. Не хватает восьмидесяти рублей даже на один цветок. Провал века, провалиться бы под плитку."
      },
      {
        bg: "./assets/story/ch3/02a_flower_stall_bouquet.webp",
        sprite: null,
        role: "mct",
        speaker: "{mc}",
        portraitMood: "warm",
        text: "Катя всё схватывает за секунду — и без лишних слов кладёт на прилавок сотню."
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
        role: "mct",
        speaker: "{mc}",
        portraitMood: "warm",
        text: "Протягиваю ей бархатную розу в крафте — и она прижимает её к груди, вспыхнув до корней волос."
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
