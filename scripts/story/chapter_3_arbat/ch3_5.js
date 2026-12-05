// Глава 3 • Сцена 5: Поцелуй у метро, сумерки и возвращение в пентхаус
// Каждая сцена — отдельный независимый скрипт (по архитектуре Amnesia).

export const scene_ch3_5 = {

    // =========================================================================
    // CH3_5: ПРОЩАНИЕ С КАТЕЙ У МЕТРО И СООБЩЕНИЕ ОТ МАШИ
    // =========================================================================
    Ch3_5: [
      {
        location: "МЕТРО ПАРК КУЛЬТУРЫ • 17:45",
        bg: "./assets/story/ch3/07_katya_farewell_kiss_cheek.webp",
        sprite: null,
        cam: "zoom-slow",
        ambience: "city",
        ambienceFadeIn: 1.2,
        ambienceFadeOut: 1.0,
        music: "katya_park_sun",
        musicFadeOut: 2.0,
        musicFadeIn: 2.5,
        musicVolume: 0.82,
        role: "katya",
        speaker: "Катя",
        portraitMood: "katya_glow",
        text: "Ого, мы у этого пруда аж до вечера просидели! Мне пора бежать в общагу — комендант заселяет строго до шести, я утром только сумку на вахте бросила. Адрес мастерской на Арбате ты сфоткал — успеешь ещё туда до закрытия, только осторожнее. А я с ноута пробью этого Коршунова!"
      },
      {
        fx: "kiss_cheek",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "warm",
        text: "Не даёт мне договорить: встаёт на носки, хватает за воротник и мягко целует в щёку. Чуть дольше, чем по-дружески."
      },
      {
        role: "mc",
        speaker: "{mc}",
        portraitMood: "warm",
        text: "Спасибо тебе за сегодня, Кать. Без тебя я бы сейчас шёл вслепую."
      },
      {
        bg: "./assets/locations/moscow_autumn/metro_exit.webp",
        sprite: "./assets/sprites/katya/park_shy.webp",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "tense",
        text: "Рыжие косички исчезают в дверях метро. До Арбата пара станций — если поспешу, застану часовщика ещё сегодня."
      },
      {
        location: "СТАРЫЙ АРБАТ • 19:15",
        bg: "./assets/locations/arbat/alley_twilight.webp",
        sprite: null,
        cam: "zoom-slow",
        fxShader: "none",
        music: "noir_conspiracy",
        musicFadeOut: 2.0,
        musicFadeIn: 3.0,
        ambience: "city",
        ambienceVolume: 0.85,
        role: "mct",
        speaker: "{mc}",
        portraitMood: "tense",
        text: "Арбатские переулки — квест без карты: нумерация сбилась ещё при царе. Кружу по дворам до темноты, пока под фонарём не мелькает вывеска «ЧАСОВОЕ АТЕЛЬЕ»."
      },
      {
        location: "СТАРЫЙ АРБАТ • 19:16",
        fx: "door_locked",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "tense",
        text: "Дёргаю тяжёлую дверь — заперто. На табличке: «до 19:00». Опоздал на пятнадцать минут! Ломать корпус дома не стану — угроблю тайник, который батя прятал двенадцать лет. Вернусь завтра ровно к десяти."
      },
      {
        location: "СТАРЫЙ АРБАТ • 19:18",
        bg: "./assets/story/ch3/08_arbat_watchmaker_cliffhanger.webp",
        cam: "zoom-slow",
        musicVolume: 0.5,
        musicVolDelay: 1.2,
        fx: "notify",
        incomingCard: {
          sender: "Маша",
          meta: "Сообщение • 19:18",
          showAttachments: false,
          text: "Ну и где ты пропадаешь, блудный мальчик? Уже темнеет. Ладно, признаю — утром я переборщила и наговорила лишнего. Тебе же ночевать в Москве негде. Не дури, возвращайся в пентхаус, поговорим нормально."
        },
        effect: (s, api) => {
          api.pushMcMessage("masha", {
            dir: "in",
            time: "19:18",
            text: "Ну и где ты пропадаешь, блудный мальчик? Уже темнеет. Ладно, признаю — утром я переборщила и наговорила лишнего. Тебе же ночевать в Москве негде. Не дури, возвращайся в пентхаус, поговорим нормально."
          });
        },
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Ателье закрыто, налички ноль, общага с понедельника — и ночевать негде. В эту секунду в руке оживает телефон: сообщение от Маши."
      },
      {
        incomingCard: null,
        role: "mct",
        speaker: "{mc}",
        portraitMood: "tense",
        text: "Обида ещё саднит, но спать на осенней лавке — глупый понт. Да и от Пресни до Арбата утром рукой подать. Сворачиваю к «Смоленской» — обратно к Маше."
      },
      {
        goto: "Ch4_1"
      }
    ]
};
