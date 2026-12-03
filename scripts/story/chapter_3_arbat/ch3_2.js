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
        text: "Распогодилось как по заказу: сквозь облака пробивается тёплое октябрьское солнце и зажигает жёлтые клёны у высоких колонн входа. Ещё вчера она провожала меня на остановке под дождём, а сегодня сама выпустилась на свободу — у Катьки восемнадцатилетие. Высматриваю в толпе знакомую мешковатую серую толстовку…"
      },
      {
        // Сценарный Reveal преобразившейся Кати (косички + накрашенные губы + стильный осенний образ)
        bg: "./assets/story/ch3/02_katya_glowup_reveal.webp",
        sprite: null,
        cam: "pan-up-reveal",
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
        text: "Моргаю раз, другой — и реально теряю дар речи. Передо мной вместо взъерошенного пацанёнка в очках стоит чертовски симпатичная девушка: густые медно-рыжие волосы заплетены в две аккуратные косички у плеч, живые зелёные глаза и веснушки открыты, ресницы тронуты тушью, а губы мягко блестят ягодным блеском."
      },
      {
        bg: "./assets/locations/gorky_park/park_gates.webp",
        sprite: "./assets/sprites/katya/park_blush.webp",
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "Ну скажи хоть слово, а то я сейчас обратно в метро сбегу! Девчонки с утра в честь восемнадцатилетия полчаса меня перед зеркалом крутили, блеск для губ силком вручили…"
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
        text: "Т-так прямо в лоб и без предупреждения?! У меня сейчас щёки ярче кленовых листьев сгорят! Всё по-честному, Соколов: в восемь утра получила справку о выпуске, закинула сумку в общагу колледжа и решила, что отмечать совершеннолетие в четырёх стенах точно не буду!"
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
        text: "Она стоит под осенним солнцем, сияющая и наконец-то свободная, а в двух шагах от колонн входа пестреет небольшой цветочный киоск с охапками жёлтых и рыжих хризантем. В кармане ветровки пересчитываю последние помятые купюры из подъёмных — в Москве цены кусаются, но в её восемнадцатилетие хочется подарить хоть что-то настоящее."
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
        text: "Подвожу Катю к цветочному киоску и уверенно киваю на пышный осенний букет. Продавщица добродушно называет цену — три с половиной тысячи. Я замираю с открытым бумажником, сглатываю и, стараясь не выдать смущения, прошу хотя бы одну алую розу. «Четыреста пятьдесят». Перебираю каждую помятую купюру и горсть мелочи — не хватает восьмидесяти рублей даже на один цветок. Уши полыхают так, хоть сквозь плитку провались."
      },
      {
        bg: "./assets/story/ch3/02a_flower_stall_bouquet.webp",
        sprite: null,
        role: "mct",
        speaker: "{mc}",
        portraitMood: "warm",
        text: "Но Катя сразу перехватывает мой растерянный взгляд: без тени неловкости тепло улыбается и легко опускает на прилавок сторублёвую купюру."
      },
      {
        bg: "./assets/story/ch3/02a_flower_stall_bouquet.webp",
        sprite: null,
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "Не расстраивайся, миллионер! Считай, это наш общий вклад в моё совершеннолетие — зато выбрал ты сам."
      },
      {
        bg: "./assets/story/ch3/02b_single_rose_give.webp",
        sprite: null,
        cam: "zoom-slow",
        fx: "heartbeat",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "warm",
        text: "Продавщица бережно заворачивает единственную бархатную розу в простую крафтовую бумагу. Протягиваю цветок Кате — и она прижимает его обеими ладонями к груди, вспыхивая ярким румянцем."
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
