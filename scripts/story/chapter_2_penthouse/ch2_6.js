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
        text: "Замолчи, Лена. Я знаю тебя пять лет и прекрасно вижу, когда ты закусываешь щёку, чтобы не рассмеяться после очередной провокации. Забирай свою сумку и выйди вон. Сейчас же."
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
        text: "Пф-ф, ну и пожалуйста! Нянчись дальше со своими скелетами в шкафу, подруга. Пока, Соколов, не скучай!"
      },
      {
        fx: "door",
        bg: "./assets/story/ch2/14_masha_bitter_fallout.webp",
        sprite: null,
        cam: "zoom-slow",
        role: "masha",
        speaker: "Маша",
        text: "Я знаю, что она сама на тебя полезла, {mc_dim}. Но ты хоть понимаешь, на каком волоске я тут хожу?! А если бы сейчас вместо меня своим ключом дверь открыл водитель Артура и увидел эту сцену на диване?!"
      },
      {
        role: "masha",
        speaker: "Маша",
        text: "У меня голова идёт кругом от страха за тебя и от этого дурдома… Кажется, я совершила огромную ошибку, что привезла тебя в эту квартиру."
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
        bg: "./assets/story/ch2/14_masha_bitter_fallout.webp",
        sprite: null,
        cam: "zoom-slow",
        role: "masha",
        speaker: "Маша",
        text: "Я оставила тебя дома ровно на сорок минут, {mc}! Даже если Ленка вешалась тебе на шею — у тебя что, своей головы на плечах совсем нет?! В эту квартиру в любой час могут войти чужие серьёзные люди, а вы устраиваете шоу посреди гостиной!"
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
        text: "Внутри всё каменеет. В ушах звенят и ядовитые слова Ленки — «я бы постыдилась жить в ЭТОМ доме», — и дрожащий срыв самой Маши про чужие ключи от её дверей. Оставаться здесь на правах бедного родственника в чужой золотой клетке я не буду ни минуты."
      },
      {
        bg: "./assets/story/ch2/15_mc_packs_leaves.webp",
        sprite: null,
        cam: "zoom-slow",
        fx: "cloth",
        role: "mc",
        speaker: "{mc}",
        portraitMood: "tense",
        text: "Ты права, Маш. Мне действительно лучше уйти. Спасибо за ночлег, за свои проблемы я привык отвечать сам."
      },
      {
        bg: "./assets/locations/penthouse/foyer_morning.webp",
        sprite: "./assets/sprites/masha/jacket_shock.webp",
        role: "masha",
        speaker: "Маша",
        text: "Постой, {mc}, куда ты пойдёшь с рюкзаком посреди выходного?! Накинь хотя бы куртку нормально, давай спокойно поговорим через час…"
      },
      {
        sprite: null,
        fx: "door",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "tense",
        text: "Не оборачиваясь, выхожу на лестничную площадку тридцать второго этажа и нажимаю кнопку вызова лифта. Лучше холодный московский асфальт, чем воздух, в котором все друг другу лгут."
      },
      { goto: "Ch3_1" }
    ]
};
