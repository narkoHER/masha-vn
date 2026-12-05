// Глава 1 • Сцена 4: Ночной проезд в Porsche и вход в песочницу пентхауса
// Каждая сцена — отдельный независимый скрипт (по архитектуре Amnesia).

export const scene_intro_4 = {

    // =========================================================================
    // INTRO_4: PORSCHE НА БРОННОЙ (ШОУКЕЙС + ПОСАДКА + LHD ПРОЕЗД) → ПЕНТХАУС 32 ЭТАЖ → ПЕСОЧНИЦА
    // =========================================================================
    Intro_4: [
      {
        // *#Раскадровка: у обочины под дождём на Малой Бронной вспыхивает фарами чёрная Porsche Panamera*
        location: "МАЛАЯ БРОННАЯ • 21:35",
        bg: "./assets/story/intro_4/porsche_ext.webp",
        video: null,
        sprite: null,
        cam: "zoom-slow",
        fxShader: "rain_exterior",
        ambience: "rain",
        ambienceFadeIn: 1.0,
        ambienceFadeOut: 0.8,
        music: "porsche_night",
        musicFadeOut: 2.0,
        musicFadeIn: 3.0,
        fx: "lock_beep",
        role: "mc",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Постой, Маш… Мы точно к той машине подошли? Это же «Порше»! Чёрная «Панамера»?!"
      },
      {
        // *#Макро-деталь 1: переднее крыло, 4-точечная матричная фара, матовый диск и жёлтый суппорт под каплями*
        bg: "./assets/story/intro_4/porsche_macro_detail_1.webp",
        sprite: null,
        cam: "zoom-slow",
        fxShader: "rain_exterior",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Вот это тачка! Я такие машины только на заставках в телефоне видел."
      },
      {
        // *#Макро-деталь 2: заднее крыло, алая LED-полоса, герб Porsche и тёплый пар из четырёх выхлопных труб*
        bg: "./assets/story/intro_4/porsche_macro_detail_2.webp",
        sprite: null,
        cam: "zoom-slow",
        fxShader: "rain_exterior",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Двигатель тихо рокочет на холостых — даже стоять рядом как-то волнительно."
      },
      {
        // *#Маша открывает правую пассажирскую дверь и зовёт Артёма в коньячный салон*
        bg: "./assets/story/intro_4/porsche_door_open_masha.webp",
        sprite: null,
        cam: "zoom-slow",
        fxShader: "rain_exterior",
        role: "masha",
        speaker: "Маша",
        text: "Садись давай, пока насквозь не промок. Чего застыл? Подогрев сиденья — кнопка справа на панели."
      },
      {
        // *#Артём устраивается на переднем правом пассажирском кресле LHD Porsche*
        bg: "./assets/story/intro_4/porsche_boarding_mc.webp",
        sprite: null,
        cam: "zoom-slow",
        fxShader: "trolleybus_glass",
        ambience: "car",
        ambienceFadeIn: 1.0,
        ambienceFadeOut: 0.8,
        ambienceVolume: 0.85,
        fx: "door_car",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Коньячная кожа обнимает спину так, что страшно дышать. Подозреваю, одно это кресло стоит как годовой бюджет нашего интерната."
      },
      {
        // *#Общий план (вид сбоку): чёрная Porsche Panamera мчится по ночному проспекту на фоне башен Москва-Сити*
        location: "НОЧНАЯ МОСКВА • 21:42",
        bg: "./assets/story/intro_4/porsche_moscow_wide_drive.webp",
        video: "./assets/videos/loops/porsche_moscow_wide_drive_5s.mp4",
        videoMode: "loop",
        sprite: null,
        cam: "none",
        fxShader: "rain_exterior",
        ambience: "car",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Ночная Москва, дождь, башни Сити впереди — чисто заставка из Need for Speed, только я сижу в ней живьём."
      },
      {
        // *#Двухплановый кадр через мокрое лобовое стекло (строго LHD: Маша за рулём слева, Артём справа)*
        location: "САДОВОЕ → ПРЕСНЯ • 21:45",
        bg: "./assets/story/intro_4/porsche_two_shot_lhd.webp",
        sprite: null,
        cam: "zoom-slow",
        fxShader: "trolleybus_glass",
        ambience: "car",
        role: "mc",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Маш, скажи честно… Риэлторам в Москве правда выдают такие тачки?"
      },
      {
        // *#Обратный угол от пассажира на Машу за рулём (восьмёрка 180°)*
        bg: "./assets/story/intro_4/porsche_ots_masha_lhd.webp",
        sprite: null,
        cam: "zoom-slow",
        fxShader: "trolleybus_glass",
        role: "masha",
        speaker: "Маша",
        text: "Служебная машина от агентства — дают ведущим брокерам под статусных клиентов. Не приезжать же на сделку в Сити на трамвае, меня там охрана у шлагбаума засмеёт."
      },
      {
        // *#Обратная точка 180° на Артёма на пассажирском кресле на фоне ночного Сити*
        bg: "./assets/story/intro_4/porsche_ots_mc_lhd.webp",
        sprite: null,
        cam: "zoom-slow",
        fxShader: "trolleybus_glass",
        role: "mc",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Плывёт она так тихо, будто под колёсами и не асфальт вовсе… Давно ты так уверенно за рулём?"
      },
      {
        // *#Интимный POV пассажира через салон на Машу: рука на руле, другая у селектора КПП, хитрый взгляд*
        bg: "./assets/story/intro_4/porsche_masha_pov_drive.webp",
        sprite: null,
        cam: "zoom-slow",
        fxShader: "trolleybus_glass",
        role: "masha",
        speaker: "Маша",
        text: "Третий год уже. Ночью под дождём за баранкой даже голова отдыхает. Пристегнись получше, Соколов, через пару минут будем у моего дома."
      },
      {
        // *#Подъём на 32 этаж небоскрёба на Пресне, панорама Москва-Сити во всю стену*
        location: "ПРЕСНЯ, 32 ЭТАЖ • 22:05",
        bg: "./assets/story/intro_4/penthouse_arrival.webp",
        video: null,
        sprite: null,
        cam: "zoom-slow",
        fxShader: "moscow_city_night",
        ambience: "penthouse",
        ambienceFadeIn: 1.5,
        ambienceFadeOut: 1.2,
        music: "penthouse_mystery",
        musicFadeOut: 2.5,
        musicFadeIn: 3.0,
        fx: "lock_beep",
        role: "mc",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Обалдеть… Маш, тут вид как из кабины самолёта! И это всё твоя квартира?"
      },
      {
        bg: "./assets/locations/penthouse/livingroom/rain_evening.webp",
        video: null,
        sprite: "./assets/sprites/masha/cafe_warm.webp",
        role: "masha",
        speaker: "Маша",
        text: "Эм… Ну не в собственности. Подруга улетела жить в Дубай, а я снимаю у неё по старой дружбе и присматриваю за порядком! Разувайся, проходи в гостиную, только дай мне две минуты прибрать вещи…"
      },
      {
        // *#Три быстрых акцента глазами ГГ: мужской парфюм, два бокала на столике, футляр в тёмном чехле*
        sprite: null,
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Цепляю взглядом детали: на столике — вино на два бокала, в воздухе висит чужой мужской парфюм. А сама Маша вдруг краснеет, рывком сгребает с тумбы какой-то продолговатый тёмный футляр и пулей уносит в спальню."
      },
      {
        // *#Звонок второго iPhone от Артура*
        fx: "phone_ring",
        musicVolume: 0.3,
        musicVolDelay: 1.0,
        sprite: "./assets/sprites/masha/cafe_nervous.webp",
        role: "masha",
        speaker: "Маша",
        text: "Да, Артур, я уже дома, через десять минут спускаюсь к машине… Помню я про ложу и про одиннадцать ноль-ноль, не отчитывай меня как школьницу. Буду вовремя."
      },
      {
        sprite: "./assets/sprites/masha/cafe_sad.webp",
        role: "masha",
        speaker: "Маша",
        text: "{mc_dim_k}, прости ради бога, глупо вышло! Тот самый капризный клиент из Сити перенёс показ пентхауса прямо на сейчас. Если сорву встречу, потеряю комиссию за полгода."
      },
      {
        role: "mc",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Да я понимаю, работа есть работа. Только на улице ливень стеной и одиннадцатый час ночи… Может, я с тобой за компанию съезжу, подожду внизу в холле?"
      },
      {
        sprite: "./assets/sprites/masha/cafe_shock.webp",
        role: "masha",
        speaker: "Маша",
        text: "Нет-нет, даже не выдумывай, туда охрана без заказанного пропуска близко не подпустит! В холодильнике свежие роллы и ягоды, чистое полотенце оставила тебе на диване. Второй телефон сел, стоит на зарядке в спальне — туда чур не заходить! Вернусь поздно, ложись спать!"
      },
      {
        // *#Чмок в щёку на бегу, щелчок входной двери*
        sprite: null,
        musicVolume: 1.0,
        musicVolDelay: 2.0,
        fx: [
          { name: "kiss_cheek", volume: 0.8 },
          { name: "door", delay: 0.9, volume: 0.8 }
        ],
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Чмок в щёку, щелчок замка — и я один на тридцать втором этаже."
      },
      {
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "«Показ квартиры в одиннадцать ночи»… Мне восемнадцать, а не восемь. Командный тон этого Артура, бегающий взгляд и чужой одеколон в гостиной — тут и Шерлоком быть не надо."
      },
      {
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Если за эту красивую жизнь Машка расплачивается чем-то мутным — пока её нет, я должен понять, во что она вляпалась."
      },
      {
        enterSandbox: true
      }
    ]
};
