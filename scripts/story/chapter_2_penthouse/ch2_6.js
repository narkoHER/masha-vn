// Глава 2 • Сцена 6: Проверка доверия Маши и уход ГГ из пентхауса
// Каждая сцена — отдельный независимый скрипт (по архитектуре Amnesia).

export const scene_ch2_6 = {

    // =========================================================================
    // CH2_6: РАЗВИЛКА ДОВЕРИЯ (ГОРЬКИЙ ИСХОД В ОБЕИХ ВЕТКАХ) И УХОД ГГ
    // =========================================================================
    Ch2_6_high_trust: [
      {
        bg: "./assets/locations/penthouse/livingroom/morning_sun.webp",
        sprites: {
          left: "./assets/sprites/lenka/accusatory.webp",
          leftFlip: true,
          right: "./assets/sprites/masha/jacket_sad.webp",
          active: "right"
        },
        effect: (s) => {
          s.flags.ch2_masha_believed_mc = true;
        },
        role: "masha",
        speaker: "Маша",
        text: "Замолчи, Лена. Я знаю тебя пять лет и прекрасно вижу, когда ты врёшь в глаза после очередной своей выходки. Забирай сумку и выйди вон. Сейчас же."
      },
      {
        sprites: {
          left: "./assets/sprites/lenka/cold_smirk.webp",
          right: "./assets/sprites/masha/jacket_strict.webp",
          active: "left"
        },
        role: "lenka",
        speaker: "Ленка",
        portraitMood: "lenka",
        text: "Пф-ф, ну и пожалуйста! Разбирайтесь тут сами со своими семейными драмами, подруга. Пока, Соколов, не скучай!"
      },
      {
        fx: "door",
        musicVolume: 1.0,
        musicVolDelay: 2.0,
        bg: "./assets/story/ch2/14_masha_bitter_fallout.webp",
        sprite: null,
        cam: "zoom-slow",
        role: "masha",
        speaker: "Маша",
        text: "Я знаю, что она сама к тебе полезла, {mc_dim}. Я не слепая. Но у тебя вообще хоть капля уважения ко мне есть?! Ты в моём доме первый день — а я захожу в гостиную и застаю тебя полуголого с моей лучшей подругой на диване!"
      },
      {
        role: "masha",
        speaker: "Маша",
        text: "Я тебе дверь открыла, пустила в свою жизнь — а ты повёлся на первую же юбку через час после моего ухода. Противно, {mc}. Собирай рюкзак и уходи, я просто не хочу тебя сейчас видеть!"
      },
      { goto: "Ch2_6_exit" }
    ],


    Ch2_6_low_trust: [
      {
        bg: "./assets/locations/penthouse/livingroom/morning_sun.webp",
        sprites: {
          left: "./assets/sprites/lenka/accusatory.webp",
          leftFlip: true,
          right: "./assets/sprites/masha/jacket_strict.webp",
          active: "right"
        },
        effect: (s, api) => {
          s.flags.ch2_masha_believed_mc = false;
          api.changeStats({ loyalty: -1 }, ["Трещина в доверии: Маша уязвлена"]);
        },
        role: "masha",
        speaker: "Маша",
        text: "Хватит! Оба замолчите! Лена, уезжай домой, я не могу на вас двоих сейчас смотреть!"
      },
      {
        sprites: {
          left: "./assets/sprites/lenka/cold_smirk.webp",
          right: "./assets/sprites/masha/jacket_strict.webp",
          active: "left"
        },
        role: "lenka",
        speaker: "Ленка",
        portraitMood: "lenka",
        text: "Уезжаю, Машунь, не кипятись. Только смотри не пожалей, когда поймёшь, кого на самом деле пригрела."
      },
      {
        fx: "door",
        musicVolume: 1.0,
        musicVolDelay: 2.0,
        bg: "./assets/story/ch2/14_masha_bitter_fallout.webp",
        sprite: null,
        cam: "zoom-slow",
        role: "masha",
        speaker: "Маша",
        text: "Я оставила тебя одного на какой-то час, {mc}! Даже если Ленка вешалась тебе на шею — у тебя что, своей головы совсем нет?! Захожу к себе домой, а тут такое посреди гостиной… Собирай вещи и проваливай. Видеть тебя не хочу!"
      },
      { goto: "Ch2_6_exit" }
    ],


    Ch2_6_exit: [
      {
        bg: "./assets/story/ch2/14_masha_bitter_fallout.webp",
        sprite: null,
        role: "mct",
        speaker: "{mc}",
        portraitMood: "tense",
        text: "Внутри всё кипит от обиды. Глаза ледяные, слушать даже не пытается. Унижаться, когда тебя гонят за порог, я не стану."
      },
      {
        bg: "./assets/story/ch2/15_mc_packs_leaves.webp",
        sprite: null,
        cam: "zoom-slow",
        role: "mc",
        speaker: "{mc}",
        portraitMood: "tense",
        text: "Понял тебя, Маш. Навязываться не буду. Спасибо за ночлег."
      },
      {
        bg: "./assets/locations/penthouse/foyer_morning.webp",
        sprite: "./assets/sprites/masha/jacket_shock.webp",
        role: "masha",
        speaker: "Маша",
        text: "…Иди. Мне правда нужно побыть одной. Остынем — потом поговорим."
      },
      {
        sprite: null,
        music: null,
        musicFadeOut: 2.5,
        fx: "elevator",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "tense",
        text: "Жму кнопку лифта, не оборачиваясь. Вчера думал, что нашёл семью — а сегодня снова на улице с одним рюкзаком."
      },
      { goto: "Ch3_1" }
    ]
};
