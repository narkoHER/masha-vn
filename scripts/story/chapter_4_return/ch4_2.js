// Глава 4 • Сцена 2: Полуночная бессонница, размышления и ночная фантазия (финал Части 1)
// Каждая сцена — отдельный независимый скрипт (по архитектуре Amnesia).

export const scene_ch4_2 = {

    // =========================================================================
    // CH4_2: БЕССОННИЦА, ТАЙНА ОТЦА И ТРИ ДЕВУШКИ В МЫСЛЯХ
    // =========================================================================
    Ch4_2: [
      {
        location: "ГОСТЕВАЯ СПАЛЬНЯ • 01:15",
        bg: "./assets/story/ch4/03_mc_insomnia_bed.webp",
        video: "./assets/videos/loops/ch4_insomnia_bed_5s.mp4",
        videoMode: "loop",
        sprite: null,
        cam: "none",
        fxShader: "moscow_city_calm",
        ambience: "penthouse",
        music: "insomnia_pulse",
        musicFadeIn: 3.0,
        role: "mct",
        speaker: "{mc}",
        portraitMood: "tense",
        text: "Второй час ночи, сна нет. Сорок восемь часов назад я вышел из интерната — а жизнь уже разогналась так, будто кто-то включил режим «хардкор»."
      },
      {
        role: "mct",
        speaker: "{mc}",
        portraitMood: "tense",
        text: "Вчера — рейсовый автобус. Сегодня — тридцать второй этаж, тайник в часах, фамилия Коршунова и Маша, снова сбежавшая в ночь в винном шёлке."
      },
      {
        role: "mct",
        speaker: "{mc}",
        portraitMood: "tense",
        text: "Самое бесячее — разгадка в метре от меня, внутри стального корпуса, а без ключа мастера туда не влезть. До десяти утра я связан по рукам. Хорошо хоть Катя сейчас пробивает Коршунова."
      },
      {
        bg: "./assets/story/ch4/04_mc_insomnia_arousal.webp",
        sprite: null,
        cam: "zoom-slow",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Сна ни в одном глазу. Голова перегрета, кровь тяжело стучит внизу живота — под тёмным одеялом уже не скрыть, насколько я на взводе. Шумно выдыхаю в потолок."
      },
      {
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "За двое суток в моей жизни разом появились три девушки, от которых сносит крышу. Живая Катя в чёрном кружеве. Запретная Маша в сапфире и душевом пару. И бесстыжая Ленка с утреннего дивана."
      },
      {
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Откидываюсь на подушку, закрываю глаза — ладонь сама скользит под одеяло. Иначе это напряжение не отпустит до утра. Чей образ сейчас перевесит?"
      },
      {
        choices: [
          {
            text: "Закрыть глаза и представить Катю — рыжие косички, веснушки и чёрное кружево",
            onPick: (s, api) => {
              s.flags.ch4_fantasy_girl = "katya";
              api.changeStats({ katya: 1 }, ["Тёплая привязанность к Кате"]);
            },
            goto: "Ch4_2_fantasy_katya"
          },
          {
            text: "Закрыть глаза и представить Машу — золотые локоны, кремовый шёлк и запретную близость",
            onPick: (s, api) => {
              s.flags.ch4_fantasy_girl = "masha";
              api.changeStats({ loyalty: 1 }, ["Запретное притяжение к Маше"]);
            },
            goto: "Ch4_2_fantasy_masha"
          },
          {
            text: "Закрыть глаза и представить Ленку — алое кружево, дерзкую ухмылку и утренний накал",
            onPick: (s, api) => {
              s.flags.ch4_fantasy_girl = "lenka";
              api.changeStats({ alpha: 1 }, ["Тёмный соблазн Ленки"]);
            },
            goto: "Ch4_2_fantasy_lenka"
          }
        ]
      }
    ],


    // =========================================================================
    // ВЕТКА 1: ФАНТАЗИЯ О КАТЕ (ИСПОЛЬЗУЮТСЯ КАДРЫ CH1_DREAM_RESERVE)
    // =========================================================================
    Ch4_2_fantasy_katya: [
      {
        bg: "./assets/story/ch1_dream_reserve/katya_bed_01_kneel.webp",
        sprite: null,
        cam: "zoom-slow",
        fxShader: "none",
        music: "katya_dream",
        musicFadeOut: 1.8,
        musicFadeIn: 2.5,
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Закрываю глаза — и на простынях передо мной Катя. Рыжие косички, веснушки, то самое чёрное кружево — и такой жаркий, доверчивый взгляд, что перехватывает дух."
      },
      {
        bg: "./assets/story/ch1_dream_reserve/katya_bed_02_prone_lookback.webp",
        sprite: null,
        cam: "zoom-slow",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Она опускается на подушки и оглядывается через плечо, приоткрыв губы. Мягкий изгиб груди, кружево и подвязки — сводит с ума почище любого запрета."
      },
      {
        bg: "./assets/story/ch1_dream_reserve/katya_bed_03_back_open.webp",
        sprite: null,
        cam: "zoom-slow",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Переворачивается на спину, распахнув кружево. Жаркий, беззащитно-откровенный взгляд выбивает воздух из лёгких — разряд накрывает разом, и я судорожно комкаю одеяло."
      },
      { goto: "Ch4_2_finale" }
    ],


    // =========================================================================
    // ВЕТКА 2: ФАНТАЗИЯ О МАШЕ (КРЕМОВЫЙ ШЁЛК)
    // =========================================================================
    Ch4_2_fantasy_masha: [
      {
        bg: "./assets/story/ch4/fantasy_masha_01.webp",
        sprite: null,
        cam: "zoom-slow",
        fxShader: "none",
        music: "masha_velvet_night",
        musicFadeOut: 1.8,
        musicFadeIn: 2.5,
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Комната тонет в золотистом полусвете — и передо мной Маша. Никакой брони и недомолвок: халатик сползает с плеч, открывая кремовый корсет."
      },
      {
        bg: "./assets/story/ch4/fantasy_masha_02.webp",
        sprite: null,
        cam: "zoom-slow",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Здесь нет никаких границ. Откидывается на шёлк, белые чулки с подвязками, а тонкие пальцы уже распускают шнуровку на груди."
      },
      {
        bg: "./assets/story/ch4/fantasy_masha_03.webp",
        sprite: null,
        cam: "zoom-slow",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Вся запретная тяга бьёт коротким замыканием: распахнутое кружево, прогиб на подушках, тихий выдох. Волна жара накрывает разом, скручивая пальцы в одеяле."
      },
      { goto: "Ch4_2_finale" }
    ],


    // =========================================================================
    // ВЕТКА 3: ФАНТАЗИЯ О ЛЕНКЕ (АЛОЕ КРУЖЕВО)
    // =========================================================================
    Ch4_2_fantasy_lenka: [
      {
        bg: "./assets/story/ch4/fantasy_lenka_01.webp",
        sprite: null,
        cam: "zoom-slow",
        fxShader: "none",
        music: "lenka_seduction",
        musicFadeOut: 1.8,
        musicFadeIn: 2.5,
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Чёрный бархат и алый свет — по шёлку ко мне крадётся Ленка в вызывающем алом кружеве. Продолжаем ровно с той секунды, где утром щёлкнул замок."
      },
      {
        bg: "./assets/story/ch4/fantasy_lenka_02.webp",
        sprite: null,
        cam: "zoom-slow",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Здесь нас никто не прервёт. Наглая усмешка, алая бретелька ползёт с плеча, острые ногти на застёжке пояса — игра без правил."
      },
      {
        bg: "./assets/story/ch4/fantasy_lenka_03.webp",
        sprite: null,
        cam: "zoom-slow",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Дерзкая, горячая, вообще без тормозов — откидывается на чёрные подушки и прикусывает губу тем самым хищным взглядом. Пружина внутри срывается горячим выплеском."
      },
      { goto: "Ch4_2_finale" }
    ],


    // =========================================================================
    // ФИНАЛ ЧАСТИ 1 (ПЕРЕХОД В ЧАСТЬ 2)
    // =========================================================================
    Ch4_2_finale: [
      {
        location: "ГОСТЕВАЯ СПАЛЬНЯ • 01:35",
        bg: "./assets/locations/penthouse/guest_bedroom/night.webp",
        sprite: null,
        cam: "zoom-slow",
        fxShader: "moscow_city_calm",
        music: "title_main",
        musicFadeOut: 2.5,
        musicFadeIn: 3.5,
        fx: "blanket",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Дыхание выравнивается, свинцовое напряжение наконец отпускает. Натягиваю одеяло до плеч — за стеклом мерцает спящая Москва."
      },
      {
        role: "mct",
        speaker: "{mc}",
        portraitMood: "tense",
        text: "Завтра начнётся главное: пробивка Кати по Коршунову, в десять — арбатский часовщик, а Маше больше не уйти от разговора. Проваливаюсь в сон до рассвета."
      },
      {
        finishSeasonAct1: true
      }
    ]
};
