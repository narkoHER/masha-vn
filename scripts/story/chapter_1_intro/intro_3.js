// Глава 1 • Сцена 3: Малая Бронная, проверка про Сочи и кофейня
// Каждая сцена — отдельный независимый скрипт (по архитектуре Amnesia).

export const scene_intro_3 = {

    // =========================================================================
    // INTRO_3: МАЛАЯ БРОННАЯ, ВОПРОС-ЛОВУШКА ПРО СОЧИ И РАЗГОВОР В КОФЕЙНЕ
    // =========================================================================
    Intro_3: [
      {
        // *#Раскадровка: Малая Бронная, у витрины под маркизом стоит ослепительная Маша, проезд камеры снизу вверх*
        location: "МАЛАЯ БРОННАЯ • 20:30",
        bg: "./assets/story/intro_3/masha_reveal.webp",
        video: null,
        sprite: null,
        cam: "pan-up-reveal",
        fxShader: "rain_exterior",
        ambience: "rain",
        ambienceFadeIn: 1.0,
        ambienceFadeOut: 0.8,
        music: "masha_cafe_warm",
        musicFadeIn: 3.5,
        fx: "heartbeat",
        effect: (s) => {
          if (!s.flags) s.flags = {};
          s.flags.masha_met = true;
          s.flags.cafeTopics = {};
        },
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Резко замираю посреди тротуара так, что прохожий сзади врезается в меня."
      },
      {
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Это кто вообще? Девушка из фильмов для взрослых? Прохожие нескромно оборачиваются на неё, а я стою в мокрых кроссах и думаю, что перепутал кофейню. Моя Машка просто не может быть такой красавицей…"
      },
      {
        // *#Маша убирает телефон и цепко вглядывается в лицо ГГ*
        bg: "./assets/locations/malaya_bronnaya/street_rain.webp",
        sprite: "./assets/sprites/masha/coat_shock.webp",
        fxShader: "rain_exterior",
        role: "masha",
        speaker: "Маша",
        text: "Погоди-ка… Серый взгляд исподлобья, шрам на брови и вечная привычка прятать подбородок в воротник, когда нервничаешь. {mc}?"
      },
      {
        role: "mc",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "М-маша?.. Это правда ты?!"
      },
      {
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Все мои фантазии улетели в мусорку. Передо мной — столичная дива с обложки, а я стою напротив в мокрых кроссах с полинявшим рюкзаком. Земля, откройся."
      },
      {
        bg: "./assets/locations/malaya_bronnaya/street_rain.webp",
        sprite: "./assets/sprites/masha/coat_guarded.webp",
        fxShader: "rain_exterior",
        role: "masha",
        speaker: "Маша",
        text: "Не спеши радоваться, молодой человек. Сходство сходством, а Москва быстро отучает верить на слово. Последний контрольный вопрос, и тогда решим, пить нам кофе или звать полицию."
      },
      {
        musicVolume: 0.25,
        musicVolDelay: 1.5,
        role: "masha",
        speaker: "Маша",
        text: "Напомни-ка мне, в какой пансионат под Сочи нас с тобой возил твой папа в то последнее лето перед школой? В «Волну» или в «Лазурный»?"
      },
      {
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Стоп, ловушка. Всплывает тот душный август: горячий гудрон за гаражами, один пломбир на двоих и мел на Машкиных ладонях… Никакого моря там в помине не было."
      },
      {
        choices: [
          {
            text: "Ни в какой: море ты рисовала мелом за гаражами",
            onPick: (s, api) => {
              s.flags.kinship_proven = true;
              api.changeStats({ loyalty: 1 }, ["Доверие Маши выросло"]);
            },
            goto: "Intro_3_trap_pass"
          },
          {
            text: "Кажется, в «Лазурный»… я был совсем мелкий",
            onPick: (s, api) => {
              s.flags.kinship_proven = false;
              api.toast("Маша заметила заминку в ответе", "neutral");
            },
            goto: "Intro_3_trap_slip"
          }
        ]
      }
    ],


    Intro_3_trap_pass: [
      {
        bg: "./assets/locations/malaya_bronnaya/street_rain.webp",
        sprite: "./assets/sprites/masha/coat_warm.webp",
        musicVolume: 0.85,
        musicVolDelay: 1.5,
        role: "mc",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Хорошая попытка подловить, Маш. Денег на юг у родителей тогда не хватило. Мы всё лето проторчали во дворе, ели один пломбир на двоих, и ты ещё заехала мне качелями вот сюда, в бровь, когда показывала, как прыгать «солнышком»."
      },
      {
        sprite: "./assets/sprites/masha/coat_smirk.webp",
        role: "masha",
        speaker: "Маша",
        text: "Ах ты паршивец глазастый… Шрам до сих пор остался!"
      },
      { goto: "Intro_3_hug" }
    ],


    Intro_3_trap_slip: [
      {
        bg: "./assets/locations/malaya_bronnaya/street_rain.webp",
        sprite: "./assets/sprites/masha/coat_guarded.webp",
        role: "masha",
        speaker: "Маша",
        text: "Мимо. Мы вообще ни разу в жизни не были на море. Плохо подготовился?"
      },
      {
        role: "mc",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Прости, я просто растерялся рядом с тобой… Смотри: это же папины часы, с которыми он забирал нас из парка, и шрам от тех зелёных качелей во дворе, когда ты нечаянно задела меня и полчаса дула на лоб!"
      },
      {
        sprite: "./assets/sprites/masha/coat_warm.webp",
        musicVolume: 0.85,
        musicVolDelay: 1.5,
        role: "masha",
        speaker: "Маша",
        text: "Часы дяди Вити… И та самая отметина у брови. Фух, напугал до чёртиков, я уж решила, совсем чужой человек пришёл."
      },
      { goto: "Intro_3_hug" }
    ],


    Intro_3_hug: [
      {
        // *#Маша порывисто обнимает Артёма за шею*
        bg: "./assets/story/intro_3/hug_embrace.webp",
        video: "./assets/videos/oneshots/hug_embrace_5s.mp4",
        videoMode: "once",
        sprite: null,
        cam: "zoom-slow",
        fxShader: "rain_exterior",
        musicVolume: 1.0,
        musicVolDelay: 1.5,
        role: "masha",
        speaker: "Маша",
        text: "Живой… Мелкий, какой же ты высоченный вымахал! Я же тебе теперь макушкой едва до подбородка достаю!"
      },
      {
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Мозг ловит синий экран. В памяти — девчонка со сбитыми коленками, а сейчас ко мне прижимается взрослая красавица — мягкая грудь давит даже через куртку, и я слова вымолвить не могу."
      },
      {
        role: "masha",
        speaker: "Маша",
        text: "Да обними ты нормально, чего застыл как солдатик! Или уши замёрзли? Пошли скорее внутрь, у тебя куртка насквозь сырая."
      },
      {
        // *#Переход за угловой столик внутри кофейни*
        location: "КОФЕЙНЯ НА БРОННОЙ • 20:45",
        bg: "./assets/locations/malaya_bronnaya/cafe_booth.webp",
        video: null,
        sprite: "./assets/sprites/masha/cafe_warm.webp",
        cam: "zoom-slow",
        fxShader: "none",
        ambience: "cafe",
        ambienceFadeIn: 1.2,
        ambienceFadeOut: 1.2,
        effect: (s) => {
          if (!s.flags) s.flags = {};
          s.flags.masha_met = true;
          s.flags.cafeTopics = {};
        },
        role: "masha",
        speaker: "Маша",
        text: "Сижу, смотрю на тебя и поверить не могу. Глаза один в один отцовские, серьёзные такие, глубокие. Рассказывай, как ты вообще нашёл мой номер через столько лет?"
      },
      {
        bg: "./assets/locations/malaya_bronnaya/cafe_booth_no_masha_cup.webp",
        sprite: "./assets/sprites/masha/cafe_sip_coffee.webp",
        fx: "cup",
        role: "mc",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Тётя Валя со второго этажа нашего старого дома. Написал ей весной, а она ответила, что пару лет назад столкнулась с тобой у аптеки и записала телефон. Я до последнего боялся звонить… Думал, ты вообще не захочешь вспоминать нашу семью."
      },
      {
        bg: "./assets/locations/malaya_bronnaya/cafe_booth.webp",
        sprite: "./assets/sprites/masha/cafe_laugh.webp",
        role: "masha",
        speaker: "Маша",
        text: "Дурак ты, {mc_dim}. Большой, а всё такой же глупый. Я и есть твоя семья!"
      },
      { goto: "Intro_3_cafe_hub" }
    ],


    Intro_3_cafe_hub: [
      {
        bg: "./assets/locations/malaya_bronnaya/cafe_booth.webp",
        sprite: "./assets/sprites/masha/cafe_warm.webp",
        fxShader: "none",
        musicVolume: 1.0,
        musicVolDelay: 1.5,
        dynamicChoices: (state) => {
          const asked = state.flags?.cafeTopics || {};
          const allTopics = [
            {
              key: "veronika",
              choice: {
                text: "Спросить про маму Маши: «Как вы жили после того дня?»",
                onPick: (s) => {
                  s.flags.cafeTopics = { ...(s.flags.cafeTopics || {}), veronika: true };
                },
                goto: "Intro_3_topic_veronika"
              }
            },
            {
              key: "father",
              choice: {
                text: "Показать часы отца: «Ты ничего не знаешь, куда он исчез?»",
                onPick: (s, api) => {
                  s.flags.cafeTopics = { ...(s.flags.cafeTopics || {}), father: true };
                  api.addClue("clue_father_week");
                },
                goto: "Intro_3_topic_father"
              }
            },
            {
              key: "job",
              choice: {
                text: "Спросить о её жизни: «А ты чем сейчас занимаешься в Москве?»",
                onPick: (s, api) => {
                  s.flags.cafeTopics = { ...(s.flags.cafeTopics || {}), job: true };
                  api.addClue("clue_realtor_cover");
                },
                goto: "Intro_3_topic_job"
              }
            }
          ];

          const choices = allTopics
            .filter((item) => !asked[item.key])
            .map((item) => item.choice);

          if (asked.veronika && asked.father && asked.job) {
            choices.push({
              text: "Допить кофе: «Спасибо, что пришла. Мне пора до закрытия метро…»",
              goto: "Intro_3_depart"
            });
          }

          if (choices.length === 0) {
            choices.push(...allTopics.map((item) => item.choice));
          }

          return choices;
        }
      }
    ],


    Intro_3_topic_veronika: [
      {
        bg: "./assets/locations/malaya_bronnaya/cafe_booth.webp",
        sprite: "./assets/sprites/masha/cafe_thoughtful.webp",
        musicVolume: 0.65,
        musicVolDelay: 1.5,
        role: "mc",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Маш… Я ведь тогда в шесть лет толком ничего не понял. Помню только, как твоя мама привезла меня в приёмник и больше ни разу не приехала. Вы потом уехали из Москвы?"
      },
      {
        sprite: "./assets/sprites/masha/cafe_sad.webp",
        role: "masha",
        speaker: "Маша",
        text: "На полгода уезжали к бабушке в Тверь. Мама продала ту квартиру почти за бесценок, чтобы раздать долги по счетам. Я первое время каждый вечер ревела в подушку и просила забрать тебя обратно… Но мама отрезала как ножом: «Чужая кровь, чужая беда. У меня нет сил тянуть двоих»."
      },
      {
        sprite: "./assets/sprites/masha/cafe_thoughtful.webp",
        role: "masha",
        speaker: "Маша",
        text: "А когда мне исполнилось восемнадцать и я сама пошла в опеку искать тебя, меня даже на порог архива не пустили. По документам родители так и не успели оформить усыновление: разные фамилии, ноль родства на бумаге. Для чиновников я была просто посторонней с улицы."
      },
      {
        bg: "./assets/locations/malaya_bronnaya/cafe_booth_no_masha_cup.webp",
        sprite: "./assets/sprites/masha/cafe_sip_coffee.webp",
        role: "mc",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "А твоя мама сейчас где? Вы общаетесь?"
      },
      {
        bg: "./assets/locations/malaya_bronnaya/cafe_booth.webp",
        sprite: "./assets/sprites/masha/cafe_tease.webp",
        role: "masha",
        speaker: "Маша",
        text: "Вероника Павловна у нас теперь дама из высшего света. Четыре года назад удачно вышла замуж за владельца сети клиник, живёт за городом на Новой Риге. Звонит раз в месяц отчитать меня за образ жизни. В общем, держим вежливый нейтралитет."
      },
      {
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Вероника спокойно вычеркнула нас обоих и устроилась на Новой Риге. И странно кольнуло: ни по бумагам, ни по крови мы с Машей правда чужие. Только одно детство на двоих."
      },
      { goto: "Intro_3_cafe_hub" }
    ],


    Intro_3_topic_father: [
      {
        // *#ГГ снимает с руки потёртые часы отца и кладёт на столик между чашками*
        bg: "./assets/story/intro_3/father_watch_table.webp",
        sprite: null,
        musicVolume: 0.4,
        musicVolDelay: 1.5,
        role: "mc",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Вот, смотри. Его часы — всё, что от него осталось. В интернате воспитатели за спиной шептались, что батя бросил меня и сбежал с вашими деньгами. Но он же пылинки с нас обоих сдувал… Неужели он правда оказался таким подлецом?"
      },
      {
        bg: "./assets/locations/malaya_bronnaya/cafe_booth.webp",
        sprite: "./assets/sprites/masha/cafe_sad.webp",
        role: "masha",
        speaker: "Маша",
        text: "Я не знаю всей правды, {mc_dim}. Честно. В ту последнюю неделю дядя Витя ходил сам не свой: почти не спал, выходил звонить на лестницу и проверял замки по три раза за ночь. А потом мама открыла шкатулку с отложенными деньгами, а там пусто и его документов нет."
      },
      {
        sprite: "./assets/sprites/masha/cafe_thoughtful.webp",
        role: "masha",
        speaker: "Маша",
        text: "Может, вляпался во что-то по работе, может, прижали серьёзные люди… Но с того вечера от него не пришло ни строчки. Будто человек шагнул в туман и пропал."
      },
      {
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Хреново на душе. Из-за бати они остались ни с чем. Раз уж вышел за ворота — переверну Москву, но узнаю, что с ним случилось в ту осень."
      },
      { goto: "Intro_3_cafe_hub" }
    ],


    Intro_3_topic_job: [
      {
        // *#В сумочке вибрирует второй телефон; Маша касается чокера*
        bg: "./assets/locations/malaya_bronnaya/cafe_booth.webp",
        sprite: "./assets/sprites/masha/cafe_nervous.webp",
        musicVolume: 0.3,
        musicVolDelay: 1.2,
        fx: "phone_buzz",
        role: "masha",
        speaker: "Маша",
        text: "А? Я-то?.. Ой, да обычная московская беготня! Работаю брокером по элитной недвижимости. Пентхаусы, клубные дома, видовые этажи в Москва-Сити…"
      },
      {
        // *#Крупный план столика: Маша кладёт второй iPhone экраном вниз*
        bg: "./assets/story/intro_3/secret_call.webp",
        video: null,
        cam: "zoom-slow",
        sprite: null,
        role: "masha",
        speaker: "Маша",
        text: "Сама себе хозяйка, процент со сделок хороший — вот и приоделась. Просто клиенты у меня сплошь занятые мужчины: днём совещания, так что показы вечно ставят на поздний вечер. Приходится держать марку!"
      },
      {
        bg: "./assets/locations/malaya_bronnaya/cafe_booth_no_masha_cup.webp",
        video: null,
        sprite: "./assets/sprites/masha/cafe_sip_coffee.webp",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Я вырос там, где врать учатся раньше, чем читать. Бегающий взгляд, второй айфон экраном вниз и «вечерние показы занятым мужчинам» — тут сирена орёт на весь район."
      },
      {
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Но лезть с допросом сейчас я не вправе. Двенадцать лет не виделись."
      },
      { goto: "Intro_3_cafe_hub" }
    ],


    Intro_3_depart: [
      {
        // *#Маша накрывает ладонью запястье ГГ, не давая встать*
        bg: "./assets/locations/malaya_bronnaya/cafe_booth.webp",
        sprite: "./assets/sprites/masha/cafe_tease.webp",
        musicVolume: 1.0,
        musicVolDelay: 1.5,
        role: "masha",
        speaker: "Маша",
        text: "Стоять на месте, Соколов. Какое ещё метро в десятом часу под проливным дождём? Куда ты сейчас поедешь, говори прямо в глаза."
      },
      {
        role: "mc",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Ну… У меня направление в общагу в Текстильщиках, только заселение с понедельника. Ничего страшного, переночую пару ночей в хостеле у вокзала, подъёмных хватит."
      },
      {
        sprite: "./assets/sprites/masha/cafe_shock.webp",
        role: "masha",
        speaker: "Маша",
        text: "Ты с ума сошёл?! В привокзальном клоповнике в день своего совершеннолетия при живой старшей сестре в Москве?! Даже слушать не стану. Берёшь рюкзак и едешь ко мне."
      },
      {
        role: "mc",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Маш, ну неудобно же! Мы столько лет не виделись, у тебя своя взрослая жизнь, а тут я свалился как снег на голову…"
      },
      {
        sprite: "./assets/sprites/masha/cafe_laugh.webp",
        role: "masha",
        speaker: "Маша",
        text: "Цыц, я на четыре года старше, со мной спорить бесполезно! У меня в гостиной диван размером со взлётную полосу, места полно. Только…"
      },
      {
        // *#Маша осекается, прикусив губу*
        sprite: "./assets/sprites/masha/cafe_nervous.webp",
        role: "masha",
        speaker: "Маша",
        text: "Только чур без лишних вопросов и по комнатам без спроса не ходить, договорились? Я с утра убегала в спешке и не ждала гостей… Пошли к машине, я тут за углом припарковалась!"
      },
      { goto: "Intro_4" }
    ]
};
