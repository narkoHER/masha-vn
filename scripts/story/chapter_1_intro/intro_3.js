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
        ambience: "cafe",
        fx: "heartbeat",
        effect: (s) => {
          if (!s.flags) s.flags = {};
          s.flags.cafeTopics = {};
        },
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Замираю посреди тротуара так резко, что прохожий сзади задевает плечо зонтом. Дышать разом становится нечем."
      },
      {
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Это кто вообще? Девушка с обложки дорогого журнала? Прохожие оборачиваются на неё под дождём, а я стою в промокших кроссовках и думаю, что перепутал кофейню. Моя Машка должна ждать где-нибудь скромно за углом…"
      },
      {
        // *#Маша убирает телефон и цепко вглядывается в лицо ГГ*
        bg: "./assets/locations/malaya_bronnaya/street_rain.webp",
        sprite: "./assets/sprites/masha/coat_shock.webp",
        fxShader: "rain_exterior",
        role: "masha",
        speaker: "Маша",
        text: "Погоди-ка… Серый взгляд исподлобья и вечная привычка прятать подбородок в воротник, когда нервничаешь. {mc}?"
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
        text: "Все мои жалкие фантазии про «бабушкин кардиган» рассыпаются в пыль. Передо мной стоит настолько красивая взрослая женщина, что хочется провалиться сквозь мокрую брусчатку вместе со своим полинявшим рюкзаком."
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
        role: "masha",
        speaker: "Маша",
        text: "Напомни-ка мне, в какой пансионат под Сочи нас с тобой возил твой папа в то последнее лето перед школой? В «Волну» или в «Лазурный»?"
      },
      {
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Стоп. Она смотрит в упор и ждёт, где я проколюсь. В памяти всплывает тот душный август: горячий гудрон за гаражами, один пломбир на двоих и белый мел у Машки на ладонях…"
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
        fx: "cloth",
        role: "masha",
        speaker: "Маша",
        text: "Живой… Мелкий, какой же ты высоченный вымахал! Я же тебе теперь макушкой едва до подбородка достаю!"
      },
      {
        fx: "heartbeat",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "От её тёплого пальто накрывает ароматом цветов и горького миндаля, руки сами зависают в воздухе у её тонкой талии. В памяти осталась десятилетняя девчонка со сбитыми коленками, а сейчас ко мне прижимается взрослая красавица, от которой я двух слов связать не могу."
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
        effect: (s) => {
          if (!s.flags) s.flags = {};
          s.flags.cafeTopics = {};
        },
        role: "masha",
        speaker: "Маша",
        text: "Сижу, смотрю на тебя и поверить не могу. Глаза один в один отцовские, серьёзные такие, глубокие. Рассказывай, как ты вообще нашёл мой номер через столько лет?"
      },
      {
        bg: "./assets/locations/malaya_bronnaya/cafe_booth_no_masha_cup.webp",
        sprite: "./assets/sprites/masha/cafe_sip_coffee.webp",
        role: "mc",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Тётя Валя со второго этажа нашего старого дома помогла. Написал ей письмо весной, а она ответила, что случайно встретила тебя пару лет назад у аптеки и записала телефон. Я до последнего боялся звонить… Думал, ты вообще не захочешь вспоминать нашу семью."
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
        text: "А когда мне исполнилось восемнадцать и я сама пошла в опеку искать тебя, меня даже на порог архива не пустили. По документам родители так и не успели оформить усыновление: разные фамилии, ноль родства на бумаге. Для чиновников я была просто посторонней девчонкой с улицы."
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
        text: "Вероника спокойно вычеркнула нас обоих из памяти и устроила свою судьбу. И странно кольнуло от другой детали: ни по документам, ни по крови между мной и Машей правда нет ничего общего. Только старое детство на двоих."
      },
      { goto: "Intro_3_cafe_hub" }
    ],


    Intro_3_topic_father: [
      {
        // *#ГГ снимает с руки потёртые часы отца и кладёт на столик между чашками*
        bg: "./assets/story/intro_3/father_watch_table.webp",
        sprite: null,
        fx: "tap",
        role: "mc",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Все эти годы в интернате мне не давала покоя одна мысль, Маш. Воспитатели за спиной шептались, что батя просто бросил меня и сбежал с вашими деньгами. Но он же пылинки с нас обоих сдувал… Неужели он правда оказался таким подлецом?"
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
        text: "На душе становится совсем муторно. Из-за моего отца они остались без копейки посреди Москвы. Раз уж я вышел за ворота интерната, я переверну этот город, но выясню, жив он или мёртв и что случилось в ту осень."
      },
      { goto: "Intro_3_cafe_hub" }
    ],


    Intro_3_topic_job: [
      {
        // *#В сумочке вибрирует второй телефон; Маша касается чокера*
        bg: "./assets/locations/malaya_bronnaya/cafe_booth.webp",
        sprite: "./assets/sprites/masha/cafe_nervous.webp",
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
        text: "Сама себе хозяйка, процент со сделок хороший, вот и приоделась немного. Просто клиенты у меня сплошь занятые мужчины. Днём у них совещания, поэтому показы вечно ставят на поздний вечер или в закрытых ресторанах. Приходится держать марку!"
      },
      {
        bg: "./assets/locations/malaya_bronnaya/cafe_booth_no_masha_cup.webp",
        video: null,
        sprite: "./assets/sprites/masha/cafe_sip_coffee.webp",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Я вырос там, где врать учились раньше, чем читать по слогам. И когда при обычном вопросе о работе человек начинает частить, прячет экран второго телефона и оправдывается за вечерние встречи с «занятыми мужчинами», внутри зажигается очень нехороший красный сигнал."
      },
      {
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Только давить на неё сейчас я не имею права. Мы не виделись двенадцать лет."
      },
      { goto: "Intro_3_cafe_hub" }
    ],


    Intro_3_depart: [
      {
        // *#Маша накрывает ладонью запястье ГГ, не давая встать*
        bg: "./assets/locations/malaya_bronnaya/cafe_booth.webp",
        sprite: "./assets/sprites/masha/cafe_tease.webp",
        fx: "cloth",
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
