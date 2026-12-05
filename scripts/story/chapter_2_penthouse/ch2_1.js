// Глава 2 • Сцена 1: Утренний визит Ленки, кофе на кухне и отъезд Маши
// Каждая сцена — отдельный независимый скрипт (по архитектуре Amnesia).

export const scene_ch2_1 = {

    // =========================================================================
    // ГЛАВА 2: ЧУЖОЙ ДОМ (Ch2_1 .. Ch2_6)
    // =========================================================================
    Ch2_1: [
      {
        location: "ГЛАВА 2 • ПЕНТХАУС, 07:55",
        bg: "./assets/story/ch2/01_lenka_entrance.webp",
        video: null,
        sprite: null,
        cam: "zoom-slow",
        fxShader: "morning_sun",
        music: "morning_penthouse",
        musicFadeIn: 2.5,
        ambience: "morning",
        ambienceFadeIn: 1.0,
        effect: (s) => {
          s.currentChapter = 2;
          s.flags.lenka_met = true;
        },
        role: "lenka",
        speaker: "Ленка",
        portraitMood: "lenka",
        text: "Та-даам! Внезапная проверка для самых скрытных девочек Пресни… Стоп. Так он реально настоящий?!"
      },
      {
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Жгучая брюнетка в оливковом бомбере и с таким наглым взглядом, будто знает про меня всё наперёд. Сканирует с ног до головы — чистый рентген в аэропорту."
      },
      {
        bg: "./assets/story/ch2/02_kitchen_trio_coffee.webp",
        sprite: null,
        cam: "zoom-slow",
        role: "lenka",
        speaker: "Ленка",
        portraitMood: "lenka",
        text: "Машка, ты мне вчера по телефону лепетала про «маленького братика из интерната»! Какой же он маленький? Плечи развёрнуты, взгляд волчий, ещё и эта хулиганская засечка на брови… Привет, Соколов. Я Лена."
      },
      {
        bg: "./assets/locations/penthouse/kitchen/morning_sun.webp",
        sprites: {
          left: "./assets/sprites/lenka/intrigued.webp",
          right: "./assets/sprites/masha/jacket_nervous.webp",
          active: "right"
        },
        role: "masha",
        speaker: "Маша",
        text: "Лена, выдохни и поставь стакан на стол. {mc_dim}, знакомься — это тётя Лена, моя давняя подруга. Относись к старшим с уважением! Ты вообще зачем примчалась в восемь утра без звонка?"
      },
      {
        sprites: {
          left: "./assets/sprites/lenka/smirk.webp",
          right: "./assets/sprites/masha/jacket_nervous.webp",
          active: "left"
        },
        role: "lenka",
        speaker: "Ленка",
        portraitMood: "lenka",
        text: "Ой, да пошла ты, какая я «тётя»?! Я тебя на полгода старше, завистница! Примчалась проверить, жива ли моя лучшая подруга после вчерашнего вечера, и взглянуть на твоего таинственного братика. Ну что, {mc}, признавайся: сестра тебя тут уже построила по стойке смирно?"
      },
      {
        sprites: {
          left: "./assets/sprites/lenka/smirk.webp",
          right: "./assets/sprites/masha/jacket_nervous.webp",
          active: "both"
        },
        choices: [
          {
            text: "Выдержать её взгляд в упор: «Меня сложно построить, тётя Лена. Даже не пытайся»",
            onPick: (s, api) => {
              s.flags.lenka_intrigued = true;
              api.changeStats({ alpha: 1 }, ["Вектор характера: Альфа"]);
            },
            goto: "Ch2_1_alpha"
          },
          {
            text: "Спокойно кивнуть и прикрыть Машу: «Маша отлично встретила, тётя Лена, у нас всё в порядке»",
            onPick: (s, api) => {
              api.changeStats({ vanilla: 1, loyalty: 1 }, [
                "Вектор характера: Ваниль",
                "Доверие Маши выросло"
              ]);
            },
            goto: "Ch2_1_vanilla"
          }
        ]
      }
    ],


    Ch2_1_alpha: [
      {
        bg: "./assets/locations/penthouse/kitchen/morning_sun.webp",
        sprites: {
          left: "./assets/sprites/lenka/intrigued.webp",
          right: "./assets/sprites/masha/jacket_nervous.webp",
          active: "left"
        },
        role: "lenka",
        speaker: "Ленка",
        portraitMood: "lenka",
        text: "Опа, зубастый! Ещё и «тётя Лена» подхватил с таким каменным лицом! Слышишь, Маш? Определённо не похож на твоих скучных ухажёров из Сити."
      },
      { goto: "Ch2_1_call" }
    ],


    Ch2_1_vanilla: [
      {
        bg: "./assets/locations/penthouse/kitchen/morning_sun.webp",
        sprites: {
          left: "./assets/sprites/lenka/tease.webp",
          right: "./assets/sprites/masha/jacket_warm.webp",
          active: "left"
        },
        role: "lenka",
        speaker: "Ленка",
        portraitMood: "lenka",
        text: "«Тётя Лена» — ты посмотри, какой воспитанный мальчик, прямо красная книга Москвы! Смотри не испорть парня, Марусь."
      },
      { goto: "Ch2_1_call" }
    ],


    Ch2_1_call: [
      {
        bg: "./assets/locations/penthouse/kitchen/morning_sun.webp",
        musicVolume: 0.45,
        musicVolDelay: 1.2,
        fx: "phone_buzz",
        sprites: {
          left: "./assets/sprites/lenka/smirk.webp",
          right: "./assets/sprites/masha/jacket_nervous.webp",
          active: "right"
        },
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "На мраморной стойке резко вибрирует второй телефон Маши. Улыбка слетает с её лица за долю секунды."
      },
      {
        bg: "./assets/story/ch2/03_masha_urgent_departure.webp",
        sprite: null,
        cam: "zoom-slow",
        role: "masha",
        speaker: "Маша",
        text: "Вот же проклятье… Показ и подписание перенесли на восемь тридцать в соседней башне. Если не спущусь прямо сейчас, сделка сорвётся."
      },
      {
        role: "mc",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Опять тот самый «клиент»? Маш, ты же толком не спала после ночи."
      },
      {
        bg: "./assets/locations/penthouse/kitchen/morning_sun.webp",
        sprites: {
          left: "./assets/sprites/lenka/smirk.webp",
          right: "./assets/sprites/masha/jacket_warm.webp",
          active: "right"
        },
        role: "masha",
        speaker: "Маша",
        text: "Там буквально на сорок минут, поставлю две подписи и пулей назад! {mc_dim}, позавтракай нормально и никуда не уходи. А ты, Ленка…"
      },
      {
        bg: "./assets/locations/penthouse/kitchen/morning_sun.webp",
        sprites: {
          left: "./assets/sprites/lenka/smirk.webp",
          right: "./assets/sprites/masha/jacket_strict.webp",
          active: "left"
        },
        role: "lenka",
        speaker: "Ленка",
        portraitMood: "lenka",
        text: "Да сижу я тише травы, допиваю свой раф! Беги давай, деловая колбаса, присмотрю за твоим сокровищем в лучшем виде."
      },
      {
        sprites: {
          left: "./assets/sprites/lenka/smirk.webp",
          right: "./assets/sprites/masha/jacket_strict.webp",
          active: "right"
        },
        role: "masha",
        speaker: "Маша",
        text: "Я серьёзно, Лена! Без твоих фирменных шуточек. Через сорок минут буду дома!"
      },
      {
        bg: "./assets/locations/penthouse/foyer_morning.webp",
        music: null,
        musicFadeOut: 2.0,
        fx: "door",
        sprite: null,
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Замок щёлкает — и мы с «тётей Леной» остаёмся на тридцать втором этаже вдвоём."
      },
      { goto: "Ch2_2" }
    ]
};
