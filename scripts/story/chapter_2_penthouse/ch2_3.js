// Глава 2 • Сцена 3: Утренняя зарядка ГГ у панорамного окна
// Каждая сцена — отдельный независимый скрипт (по архитектуре Amnesia).

export const scene_ch2_3 = {

    // =========================================================================
    // CH2_3: УТРЕННЯЯ ЗАРЯДКА ГГ И ОХОТНИЧИЙ ИНТЕРЕС ЛЕНКИ
    // =========================================================================
    Ch2_3: [
      {
        bg: "./assets/locations/penthouse/livingroom/morning_sun.webp",
        sprite: null,
        music: "lenka_shark",
        fx: "phone_ring",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "У неё звонит телефон, и она уходит болтать на кухню. В висках стучит злость. В интернате от дурных мыслей спасало одно — упасть в упор лёжа до седьмого пота."
      },
      {
        location: "ПАНОРАМНЫЙ ЗАЛ • 08:42",
        bg: "./assets/story/ch2/05_mc_workout_wide.webp",
        sprite: null,
        cam: "zoom-slow",
        fxShader: "morning_sun",
        fx: "clothes_drop",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Скидываю футболку и валюсь на ковёр напротив башен Сити. Двадцать, тридцать, сорок — пока злость не уходит в руки."
      },
      {
        // Ракурс из дверного проёма кухни: Ленка залипла на разминку ГГ
        bg: "./assets/story/ch2/06_lenka_doorway_watching.webp",
        sprite: null,
        cam: "zoom-slow",
        role: "mct",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "На пятидесятом спиной чую взгляд. Оглядываюсь: в дверях кухни, уже без бомбера, стоит Ленка и изучает меня с таким аппетитом, будто выбирает стейк в меню."
      },
      {
        // Нижний ракурс с ковра: Ленка подходит вплотную босиком с водой и полотенцем
        bg: "./assets/story/ch2/07_lenka_approaches_low_angle.webp",
        sprite: null,
        cam: "pan-up-reveal",
        role: "lenka",
        speaker: "Ленка",
        portraitMood: "lenka",
        text: "Ничего себе у вас там казённый режим, Соколов… Я думала, ты книжный мальчик-одуванчик, а тут рельеф как с обложки. Держи воду, спортсмен, заслужил."
      },
      {
        role: "mc",
        speaker: "{mc}",
        portraitMood: "calm",
        text: "Спасибо, тётя Лена. Привычка с тринадцати лет. Когда не знаешь, что думать, лучше занять руки."
      },
      {
        // *#Ленка шагает вплотную и сама промокает полотенцем плечо и ключицу ГГ*
        bg: "./assets/story/ch2/07b_lenka_towel_wipe.webp",
        sprite: null,
        cam: "zoom-slow",
        fx: { name: "towel", volume: 0.5 },
        role: "mct",
        speaker: "{mc}",
        portraitMood: "shy",
        text: "Полотенце мне в руки не даёт — подходит вплотную и сама медленно ведёт им по плечу, ключице и груди, не отводя глаз."
      },
      {
        bg: "./assets/locations/penthouse/livingroom/morning_sun.webp",
        sprite: "./assets/sprites/lenka/whisper.webp",
        role: "lenka",
        speaker: "Ленка",
        portraitMood: "lenka",
        text: "Опасная философия… Знаешь, я сначала не поняла, чего Машка вчера полчаса щебетала про тебя в трубку, как школьница. А теперь смотрю вблизи — и очень даже понимаю."
      },
      { goto: "Ch2_4" }
    ]
};
