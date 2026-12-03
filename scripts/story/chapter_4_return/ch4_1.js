// Глава 4 • Сцена 1: Возвращение в пентхаус, вечерний образ Маши и отдельная спальня
// Каждая сцена — отдельный независимый скрипт (по архитектуре Amnesia).

export const scene_ch4_1 = {

    // =========================================================================
    // ГЛАВА 4: ВОЗВРАЩЕНИЕ (Ch4_1 .. Ch4_2)
    // =========================================================================
    Ch4_1: [
      {
        location: "ГЛАВА 4 • ПЕНТХАУС, 20:15",
        bg: "./assets/story/ch4/01_masha_evening_return.webp",
        sprite: null,
        cam: "zoom-slow",
        fxShader: "none",
        ambience: "penthouse",
        fx: "door",
        effect: (s) => {
          s.currentChapter = 4;
        },
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Дверь открывается, и я замираю на пороге. Ждал Машу в домашнем халате, с усталым взглядом, — а в тёплом свете прихожей стоит ослепительная незнакомка в винно-бордовом атласном мини на тонких бретельках. Голые плечи, тугой шёлк облегает каждый изгиб, в пальцах — чёрный вечерний клатч. Она явно собралась уходить."
      },
      {
        role: "masha",
        speaker: "Маша",
        text: "Заходи уже, блудный братец, не держи лифт на этаже. Кроссовки сними — или так и будешь стоять с открытым ртом?"
      },
      {
        bg: "./assets/locations/penthouse/livingroom/night_clear.webp",
        sprite: "./assets/sprites/masha/evening_warm.webp",
        cam: "none",
        fx: "cloth",
        role: "masha",
        speaker: "Маша",
        text: "Слушай, {mc_dim}… Я правда рада, что ты остыл и вернулся, а не потащился куда-то на ночь глядя. Утром всё навалилось разом — я накричала лишнего. Давай просто закроем это утро, договорились?"
      },
      {
        role: "mc",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Договорились, Маш. Я тоже сгоряча дров наломал… Не хочу воевать с единственным родным человеком в этом городе."
      },
      {
        sprite: "./assets/sprites/masha/evening_hurry.webp",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "tense",
        text: "Стоит ей перехватить клатч и мельком глянуть на тёмный экран телефона, как перемирие даёт трещину. От Маши тянет дорогими вечерними духами, а короткий винный шёлк кричит о чём угодно, только не о тихом вечере дома."
      },
      {
        role: "mc",
        speaker: "{mc}",
        portraitMood: "tense",
        text: "Куда ты собралась на ночь глядя в таком платье? Снова к этому Артуру?"
      },
      {
        sprite: "./assets/sprites/masha/evening_hurry.webp",
        role: "masha",
        speaker: "Маша",
        text: "Ужин с инвесторами в закрытом клубе, водитель уже ждёт внизу… Завтра всё обсудим, {mc_dim}, правда не до того сейчас."
      },
      {
        choices: [
          {
            text: "Прижать вопросом: «В таком виде на переговоры не ездят, Маш. Что там на самом деле?»",
            onPick: (s, api) => {
              api.changeStats({ alpha: 1, risk: 1 }, [
                "Вектор характера: Альфа",
                "Жёсткий напор: Риск +1"
              ]);
            },
            goto: "Ch4_1_probe"
          },
          {
            text: "Сдержаться и предупредить спокойно: «Ладно. Только береги себя и не отключай телефон»",
            onPick: (s, api) => {
              api.changeStats({ vanilla: 1, loyalty: 1 }, [
                "Вектор характера: Ваниль",
                "Забота: Доверие Маши +1"
              ]);
            },
            goto: "Ch4_1_accept"
          }
        ]
      }
    ],


    Ch4_1_probe: [
      {
        bg: "./assets/locations/penthouse/livingroom/night_clear.webp",
        sprite: "./assets/sprites/masha/evening_hurry.webp",
        fx: "heartbeat",
        role: "mc",
        speaker: "{mc}",
        portraitMood: "tense",
        text: "Серьёзно, Маш — инвесторы в закрытом клубе в девять вечера? После всего, что я уже понял об этом доме, в сказки про деловые бумаги мне верится с трудом."
      },
      {
        sprite: "./assets/sprites/masha/evening_hurry.webp",
        role: "masha",
        speaker: "Маша",
        text: "Только не начинай допрос с порога, {mc}, прошу тебя! Я же сказала — завтра всё объясню, а сейчас у меня нет лишней минуты препираться. Идём, покажу тебе кое-что перед уходом."
      },
      { goto: "Ch4_1_guest_room" }
    ],


    Ch4_1_accept: [
      {
        bg: "./assets/locations/penthouse/livingroom/night_clear.webp",
        sprite: "./assets/sprites/masha/evening_warm.webp",
        role: "mc",
        speaker: "{mc}",
        portraitMood: "warm",
        text: "Не буду лезть в душу перед выходом — у тебя и без меня голова кругом. Просто держи телефон включённым, ладно? Если что-то пойдёт не так, сразу звони."
      },
      {
        sprite: "./assets/sprites/masha/evening_warm.webp",
        role: "masha",
        speaker: "Маша",
        text: "Спасибо, {mc_dim}… Честное слово, от одного твоего голоса становится чуть легче. Обещаю быть на связи. Пошли, перед отъездом покажу тебе кое-что."
      },
      { goto: "Ch4_1_guest_room" }
    ],


    Ch4_1_guest_room: [
      {
        location: "ГОСТЕВАЯ СПАЛЬНЯ • 20:25",
        bg: "./assets/story/ch4/02_masha_shows_guest_room.webp",
        sprite: null,
        cam: "zoom-slow",
        fx: "door",
        role: "masha",
        speaker: "Маша",
        text: "И между прочим, Соколов: вчера я в спешке бросила тебя на диване, как бездомного котёнка. Больше такого не будет! Вот твоя отдельная гостевая — нормальная кровать, вид на Сити, дверь напротив моей спальни. Чтобы сегодня спал как человек!"
      },
      {
        role: "mct",
        speaker: "{mc}",
        portraitMood: "warm",
        text: "Тяжёлая дверь из тёмного ореха уходит внутрь: широкая кровать с тёмным свежим бельём и тяжёлым одеялом, тёплый свет ночника и панорамное стекло с переливающимися огнями Сити."
      },
      {
        bg: "./assets/locations/penthouse/guest_bedroom/night.webp",
        sprite: "./assets/sprites/masha/evening_tease.webp",
        role: "mc",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Да ладно, хозяйка, диван был королевский… Зато тут хотя бы Ленка в восемь утра через меня не перешагнёт."
      },
      {
        sprite: "./assets/sprites/masha/evening_tease.webp",
        role: "masha",
        speaker: "Маша",
        text: "Не язви, Соколов! У тебя теперь собственная дверь с защёлкой — и, кстати, можешь уже перестать сверлить взглядом мои бретельки, пока я сама не передумала ехать."
      },
      {
        fx: "phone_buzz",
        sprite: "./assets/sprites/masha/evening_hurry.webp",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "tense",
        text: "Игривый тон мгновенно обрывается: в клатче Маши резко вибрирует телефон. Она быстро опускает взгляд на экран и заметно напрягается."
      },
      {
        sprite: "./assets/sprites/masha/evening_hurry.webp",
        role: "masha",
        speaker: "Маша",
        text: "Машина у подъезда. Ужин в холодильнике, не жди меня, буду глубокой ночью."
      },
      {
        sprite: null,
        fx: "door",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "tense",
        text: "Стук шпилек затихает в прихожей, звонко щёлкает электронный замок — и тридцать второй этаж вновь тонет в гулкой тишине ночной Москвы."
      },
      { goto: "Ch4_2" }
    ]
};
