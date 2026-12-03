// Глава 1 • Сцена 2: Вечерний троллейбус, флешбэк и фантазии о сестре
// Каждая сцена — отдельный независимый скрипт (по архитектуре Amnesia).

export const scene_intro_2 = {

    // =========================================================================
    // INTRO_2: ВЕЧЕРНИЙ ТРОЛЛЕЙБУС, МАКРО КАПЕЛЬ, ФЛЕШБЭК И РАЗВИЛКА ФАНТАЗИИ
    // =========================================================================
    Intro_2: [
      {
        // *#Раскадровка: салон троллейбуса, ГГ сидит ровно, прислонившись виском к холодному стеклу*
        location: "ТРОЛЛЕЙБУС • СУМЕРКИ",
        bg: "./assets/story/intro_2/trolleybus_mc_temple.webp",
        video: "./assets/videos/loops/trolleybus_temple_10s.mp4",
        videoMode: "loop",
        sprite: null,
        cam: "zoom-slow",
        fxShader: "trolleybus_glass",
        ambience: "trolleybus",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Целый день ушёл на беготню по соцзащите и МФЦ со справками. Теперь мокрая Москва за стеклом троллейбуса меняет декорации: панельные окраины уступают место сталинским фасадам, тёплым витринам и неону в чёрном асфальте."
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
        text: "Двенадцать лет… Странная штука память: лица взрослых почти стёрлись, а обрывки того последнего года всплывают так отчётливо, будто это было вчера."
      },
      {
        // *#Переход в сепию воспоминания: коридор старой квартиры, Вероника и плачущая Маша*
        location: "ВОСПОМИНАНИЕ • 12 ЛЕТ НАЗАД",
        bg: "./assets/story/intro_2/flashback_sepia.webp",
        video: null,
        sprite: null,
        cam: "sepia",
        fxShader: "none",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Мы с Машей никогда не были родными по крови. Моя мама умерла, когда я едва научился ходить, а через пару лет отец сошёлся с Вероникой — гордой ухоженной женщиной с дочкой от первого брака. Машка была старше меня на четыре года."
      },
      {
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "На бумаге мы значились чужими детьми под одной крышей. На деле Машка с первого дня взяла надо мной шефство: таскала за руку на горку, отбивала мою шапку у дворовых хулиганов и по вечерам шёпотом читала сказки со второго яруса."
      },
      {
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "А потом в один осенний вечер отец просто не вернулся домой. Вместе с ним пропали все отложенные деньги Вероники. Одни соседи шептались, что батя сбежал с чужой кассой, другие — что просто бросил нас."
      },
      {
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Вероника не стала тянуть чужого ребёнка без копейки за душой и каждый день смотреть в глаза маленькой копии человека, который разрушил её жизнь. До сих пор помню, как Машка кричала с лестничной клетки: «Мама, не отдавай {mc_acc_short}!», пока меня уводили вниз, к чужой машине."
      },
      {
        // *#Возврат в реальность салона троллейбуса на стыке асфальта*
        location: "ТРОЛЛЕЙБУС • ЦЕНТР",
        bg: "./assets/story/intro_2/trolleybus_mc_temple.webp",
        video: "./assets/videos/loops/trolleybus_temple_10s.mp4",
        videoMode: "loop",
        sprite: null,
        cam: "zoom-slow",
        fxShader: "trolleybus_glass",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Ладно, хватит бередить старые раны. Лучше подумать о насущном: я еду в самый центр Москвы на встречу с двадцатидвухлетней девушкой, а весь мой опыт с женским полом — перепалки с Катькой и красные уши от любого случайного прикосновения."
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
        text: "Ну да, сто процентов так и есть: глухая водолазка под горло, бабушкин кардиган до колен, ромашковый чай и отбой ровно в десять вечера. Зато с такой точно не придётся сгорать со стыда за свои дешёвые кроссовки!"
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
        text: "После того как отец оставил их с матерью без гроша, сладкой жизни ей ждать было неоткуда. Наверняка крутится на двух обычных работах с термокружкой и пачкой квартальных отчётов. Своя, простая, поймёт с полуслова."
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
        fx: "brakes",
        shake: true,
        joltGlass: true,
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Тормоза визжат на весь квартал — приехали. До кофейни на Малой Бронной двести метров пешком, а руки предательски холодеют. Соберись, Соколов. Это просто твоя старшая сестрёнка из детства."
      },
      { goto: "Intro_3" }
    ]
};
