// Глава 1 • Сцена 2: Вечерний троллейбус, флешбэк и фантазии о сестре
// Каждая сцена — отдельный независимый скрипт (по архитектуре Amnesia).

export const scene_intro_2 = {

    // =========================================================================
    // INTRO_2: ВЕЧЕРНИЙ ТРОЛЛЕЙБУС, МАКРО КАПЕЛЬ, ФЛЕШБЭК И РАЗВИЛКА ФАНТАЗИИ
    // =========================================================================
    Intro_2: [
      {
        // *#Раскадровка: салон троллейбуса, ГГ сидит ровно, прислонившись виском к холодному стеклу*
        location: "АВТОБУС • СУМЕРКИ",
        bg: "./assets/story/intro_2/trolleybus_mc_temple.webp",
        video: "./assets/videos/loops/trolleybus_temple_10s.mp4",
        videoMode: "loop",
        sprite: null,
        cam: "zoom-slow",
        fxShader: "trolleybus_glass",
        music: "moscow_dusk",
        musicFadeIn: 3.0,
        musicFadeOut: 2.0,
        ambience: "car",
        ambienceFadeIn: 1.2,
        ambienceFadeOut: 1.0,
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "А Москва выглядит интереснее, чем я ожидал. Жаль, что весь день убил на беготню со справками по инстанциям."
      },
      {
        // *#Макрошот капель на окне троллейбуса*
        bg: "./assets/locations/trolleybus/macro_raindrops.webp",
        video: "./assets/videos/loops/macro_raindrops_10s.mp4",
        videoMode: "loop",
        sprite: null,
        cam: "zoom-slow",
        fxShader: "trolleybus_glass",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Двенадцать лет… Странная штука память: лица почти стёрлись."
      },
      {
        // *#Переход в сепию воспоминания: коридор старой квартиры, Вероника и плачущая Маша*
        location: "ВОСПОМИНАНИЕ • 12 ЛЕТ НАЗАД",
        bg: "./assets/story/intro_2/flashback_sepia.webp",
        video: null,
        sprite: null,
        cam: "sepia",
        fxShader: "none",
        fx: "memory_flash",
        ambience: "memory",
        ambienceFadeIn: 1.0,
        ambienceFadeOut: 0.8,
        music: "rain_departure",
        musicFadeOut: 1.8,
        musicFadeIn: 2.5,
        musicFilter: "muffled",
        musicVolume: 0.85,
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Мы с Машей никогда не были родными по крови. Моя мама умерла, когда я едва научился ходить, а через пару лет отец сошёлся с Вероникой — гордой ухоженной женщиной с дочкой от первого брака, как говорят, с прицепом. Машка была старше меня на четыре года."
      },
      {
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "На бумаге — чужие дети под одной крышей. На деле Машка сразу взяла шефство: таскала на горку, отбивала мою шапку у дворовой шпаны и шёпотом читала сказки."
      },
      {
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "А потом в один осенний вечер отец просто не вернулся домой. Вместе с ним пропали все отложенные деньги Вероники. Соседи шептались, что батя сбежал с чужой кассой."
      },
      {
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Вероника не стала тянуть чужого пацана без копейки — и смотреть на мелкую копию того, кто сломал ей жизнь. До сих пор в ушах Машкин крик с лестницы: «Мама, не отдавай {mc_acc_short}!», пока меня уводила опека."
      },
      {
        // *#Возврат в реальность салона автобуса на стыке асфальта*
        location: "АВТОБУС • ЦЕНТР",
        bg: "./assets/story/intro_2/trolleybus_mc_temple.webp",
        video: "./assets/videos/loops/trolleybus_temple_10s.mp4",
        videoMode: "loop",
        sprite: null,
        cam: "zoom-slow",
        fxShader: "trolleybus_glass",
        fx: "whoosh",
        ambience: "car",
        ambienceFadeIn: 1.0,
        ambienceFadeOut: 0.8,
        music: "moscow_dusk",
        musicFadeOut: 1.8,
        musicFadeIn: 2.5,
        musicFilter: "none",
        musicVolume: 1.0,
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Хватит ковырять прошлое. Еду в самый центр на встречу со взрослой девушкой, а весь мой опыт с женским полом — спарринги с Катькой."
      },
      {
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Интересно, какой вообще выросла Машка после того, как жизнь так прошлась по нашей семье?"
      },
      {
        choices: [
          {
            text: "Представить скромную библиотекаршу в кардигане",
            onPick: (s) => {
              s.flags.intro2_fantasy = "librarian";
            },
            goto: "Intro_2_fantasy_a"
          },
          {
            text: "Представить замученную офисную труженицу",
            onPick: (s) => {
              s.flags.intro2_fantasy = "office";
            },
            goto: "Intro_2_fantasy_b"
          }
        ]
      }
    ],


    Intro_2_fantasy_a: [
      {
        bg: "./assets/story/intro_2/fantasy_librarian.webp",
        video: null,
        sprite: null,
        cam: "zoom-slow",
        fxShader: "none",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Сто процентов: глухая водолазка, кардиган до колен, ромашковый чай и отбой в десять. Режим «библиотекарь 80-го уровня» — зато за свои убитые кроссы сгорать не придётся."
      },
      { goto: "Intro_2_arrive" }
    ],


    Intro_2_fantasy_b: [
      {
        bg: "./assets/story/intro_2/fantasy_office.webp",
        video: null,
        sprite: null,
        cam: "zoom-slow",
        fxShader: "none",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "После того как батя оставил их без гроша, сказки не вышло. Наверняка пашет на двух работах — термокружка, синяки под глазами и вечный Excel."
      },
      { goto: "Intro_2_arrive" }
    ],


    Intro_2_arrive: [
      {
        // *#Визг тормозов, троллейбус причаливает к вечернему бульвару*
        location: "БУЛЬВАРНОЕ КОЛЬЦО • 20:20",
        bg: "./assets/story/intro_2/trolleybus_mc_temple.webp",
        video: "./assets/videos/loops/trolleybus_temple_10s.mp4",
        videoMode: "loop",
        sprite: null,
        fxShader: "trolleybus_glass",
        music: null,
        musicFadeOut: 1.5,
        fx: "brakes",
        shake: true,
        joltGlass: true,
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "А вот и моя остановочка. Только, сука, ладони потеют от волнения. Соберись, Соколов. Это просто твоя старшая сестрёнка из детства."
      },
      { goto: "Intro_3" }
    ]
};
