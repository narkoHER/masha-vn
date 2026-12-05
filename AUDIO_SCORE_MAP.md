# AUDIO SCORE MAP — «Последний контакт» (`masha-vn-mvp`)

Единая музыкально-шумовая партитура проекта версии `5.9`, спроектированная по архитектуре и режиссёрским приёмам **Amnesia 2.0 REMASTER** (`/Users/admin/Dropbox/!AMNESIA 2.0 REMASTER/`) в эстетике **Moscow Neo-Noir / Organic Piano + Antracto + Recondite**.

---

## 1. Аудио-архитектура по канонам Amnesia

Реализовано в [`src/audio.js`](./src/audio.js), [`src/app.js`](./src/app.js) и [`tools/build_audio_assets.py`](./tools/build_audio_assets.py):

1. **Три независимые шины микшера (`music`, `ambience`, `fx`) + `masterBus`**:
   - Кнопки мгновенного Mute (`#titleSoundBtn`, `#gameSoundBtn`) и кнопка/три слайдера громкости (`Музыка` `80%`, `Атмосфера` `75%`, `Звуки` `85%`) в меню паузы.
   - Корректное мобильное и WebView-управление Mute/Unmute (включая iOS Safari и Telegram WebView): `el.muted`, мгновенная остановка активных дек и `AudioBufferSourceNode` (`activeFxNodes`), тихий 1-сэмпловый kick для разблокировки `AudioContext`, защита от перехвата `click` обработчиком `bindSoundUnlock()` и защита от гонки `.play()` при тройном вызове.
2. **Dual-Deck кроссфейды с защитой `if_changed`**:
   - Канал `music` использует две деки (`musicDecks[0..1]`), стандартный кроссфейд `fadeIn = 3.0s`, `fadeOut = 2.0s`, `stopMusic(3.0)`.
   - Канал `ambience` использует две деки (`ambienceDecks[0..1]`), стандартный кроссфейд `fadeIn = 1.0s`, `fadeOut = 1.0s`.
   - Повторный вызов уже звучащего `trackId` / `presetId` не перезапускает трек с начала (`if_changed`), а плавно переводит только громкость и фильтр.
3. **Шок-каты (`musicFadeOut: 0`)**:
   - Мгновенный обрыв музыки на критических перебивах (`Ch2_5_caught[0]` с `fx: "lock_beep"` и `shake: true`).
4. **Двойной динамический дакинг (`musicDuckGain` × `choiceDuckGain`)**:
   - Диалоговый дакинг (`musicVolume` + `musicVolDelay`) на телефонных звонках и напряжённых репликах.
   - Автоматический дакинг на выборах (`choiceDuckGain` `0.65` при появлении панели выбора).
5. **Lowpass-фильтр (`BiquadFilterNode`, `Q: 0.7`)**:
   - Во флешбэках (`Intro_2`) активен режим `musicFilter: "muffled"` (`520 Hz`).
   - Интерьерные пресеты `ambience` (`cafe: 480 Hz`, `water_sink: 650 Hz`, `penthouse: 380 Hz`, `morning: 1800 Hz`) приглушают уличные/водные лупы внутри помещений.
6. **Точечные и отложенные FX-цепочки**:
   - Используются только буквальные, ситуационно точные сэмплы (без лишнего шороха ткани, фальшивых хлопков и дублей сердцебиения).
7. **Предохранитель `isIndoorSceneContext` и перемотка в Dev Mode**:
   - При входе в помещение уличные `rain` / `trolleybus` / `car` автоматически переводятся в `cafe` или `penthouse` (с исключением автомобильных сцен `porsche_`, `trolleybus`, `bus_stop`, `САДОВОЕ`).

---

## 2. Маппинг ассетов (53 нормализованных `.mp3` + 7 UI-тонов)

Все файлы сведены через `ffmpeg` (`44.1 kHz`, `96 kbps libmp3lame`), музыка нормализована к `-16 LUFS`, атмосфера к `-20 LUFS` (с edge-фейдами `0.15s`), эффекты к `-15 LUFS`.

### 2.1 Музыка (`assets/audio/music/`, 16 треков)

| ID в игре | Исходник в Dropbox (`music From 0.109`) | Назначение и характер |
| --- | --- | --- |
| `title_main` | `elena_9_shower.mp3` | Титульный экран, финал Части 1 и Эпилог; главное неонуарное пианино |
| `rain_departure` | `intro_1_as_you_were.mp3` | Осенний пролог у интерната, прощание с Катей, звонок Маше, флешбэк (в lowpass) |
| `moscow_dusk` | `intro_2_bensound_betterdays.mp3` | Автобус в центр Москвы (`Intro_2`) и одинокая набережная (`Ch3_1`) |
| `masha_cafe_warm` | `alex_10_cafee.mp3` | Встреча на Малой Бронной, кофейня (`Intro_3`), примирение в Главе 4 (`Ch4_1`) |
| `porsche_night` | `elena_7_start.mp3` | Ночная посадка и поездка в чёрном Porsche Panamera (`Intro_4`) |
| `penthouse_mystery` | `kate_14_diary.mp3` | Вход в пентхаус на Пресне и ночное исследование комнат (песочница) |
| `masha_velvet_night` | `elena_sb_2_fashion.mp3` | 01:42 ночи у окна (`Intro_5_sleep`), утренний душ (`Intro_6`), эпизод в парке (`Ch3_3_restroom_peek`), фантазия о Маше (`Ch4_2`) |
| `masha_cards_lounge` | `kate_10_love.mp3` | Ночной разговор на диване и расклад Четырёх Королев (`Intro_5_awake`) |
| `morning_penthouse` | `elena_freeroam_working_out_0.mp3` | Утро 07:30 (`Intro_6`), высокая лояльность, приезд Ленки (`Ch2_1`) |
| `lenka_shark` | `elena_freeroam_tv_0.mp3` | Разговор с Ленкой про «этот дом» (`Ch2_2`) и разминка у панорамного окна (`Ch2_3`) |
| `lenka_seduction` | `elena_7_dom.mp3` | Эскалация и кульминация с Ленкой на диване (`Ch2_4`), фантазия о Ленке (`Ch4_2`) |
| `drama_heartbreak` | `eva_5.mp3` | Срыв, обвинение Ленки, разрыв доверия и уход с рюкзаком (`Ch2_5`–`Ch2_6`) |
| `katya_park_sun` | `kate_10_park.mp3` | Преображение Кати и прогулка по Парку Горького (`Ch3_2`–`Ch3_3`, прощание у метро `Ch3_5`) |
| `noir_conspiracy` | `intro_6_nightmare.mp3` | Улика от Кати из архива (`Intro_6`), расследование досье и Коршунов (`Ch3_4`), ночной Арбат (`Ch3_5`) |
| `insomnia_pulse` | `elena_8_dom.mp3` | Полуночная бессонница 01:15 (`Ch4_2`) |
| `katya_dream` | `kate_14_fantasy.mp3` | Ночная фантазия о Кате (`Ch4_2_fantasy_katya`) |

### 2.2 Атмосфера (`assets/audio/ambience/`, 7 файлов -> 11 пресетов)

| Пресет ID | Файл | Lowpass | Базовая громкость | Где используется |
| --- | --- | --- | --- | --- |
| `rain` | `rain.mp3` (`amb_rain.mp3`) | — | `0.42` | Пролог под дождём (`Intro_1`), Малая Бронная снаружи (`Intro_3`, `Intro_4`) |
| `cafe` | `rain.mp3` (`amb_rain.mp3`) | `480 Hz` | `0.16` | Кофейня на Бронной (`Intro_3`), приглушённый дождь за стеклом |
| `car` | `car.mp3` (`amb_car_interior.mp3`) | — | `0.36` | Автобус (`Intro_2`), салон Porsche Panamera (`Intro_4`) |
| `trolleybus` | `car.mp3` (`amb_car_interior.mp3`) | — | `0.36` | Legacy-алиас на салон транспорта |
| `memory` | `memory.mp3` (`amb_memory.mp3`) | — | `0.42` | Сепия-флешбэк 12 лет назад (`Intro_2`) |
| `shower` | `shower.mp3` (`amb_shower.mp3`) | — | `0.38` | Утренний душ Маши за стеклом (`Intro_6`) |
| `water_sink` | `water_sink.mp3` (`amb_water_sink.mp3`) | `650 Hz` | `0.28` | Парковый павильон, звук воды у раковины (`Ch3_3_bun_drop`) |
| `park` | `park.mp3` (`amb_birds.mp3`) | — | `0.32` | Парк Горького, кленовая аллея и пруд (`Ch3_2`–`Ch3_4`) |
| `city` | `city.mp3` (`amb_map_city.mp3`) | — | `0.32` | Набережная (`Ch3_1`), метро и Старый Арбат (`Ch3_5`) |
| `penthouse` | `city.mp3` (`amb_map_city.mp3`) | `380 Hz` | `0.14` | Ночной и вечерний пентхаус 32 этаж (`Intro_4`–`Intro_5`, песочница, `Ch4_1`–`Ch4_2`) |
| `morning` | `park.mp3` (`amb_birds.mp3`) | `1800 Hz` | `0.14` | Утро на Пресне (`Intro_6`, `Ch2_1`–`Ch2_6`) |

### 2.3 Студийные звуковые эффекты (`assets/audio/fx/`, 30 файлов + 7 UI-тонов)

| Категория | FX ID в игре -> исходник Dropbox (`fx From 0.109`) |
| --- | --- |
| **Двери, замки, транспорт** | `door` (`fx_door_appart_close.mp3`), `door_open` (`fx_door_appart_open.mp3`), `door_car` (`fx_door_car.mp3`), `door_locked` (`fx_door_locked.mp3`), `latch` (`fx_latch.mp3`), `small_door` (`fx_small_door.mp3`), `elevator` (`fx_elevator_open.mp3`), `brakes` (`fx_car_stop_slow.mp3`) |
| **Связь и уведомления** | `phone_ring` (`fx_iphone.mp3`), `phone_dial` (`fx_phone_dialing.mp3`), `phone_end` (`fx_phone_end.mp3`), `phone_buzz` (`fx_phone_cell.mp3`), `notify` (`fx_message_insta.mp3`) |
| **Предметы и ткань** | `glass_clink` (`fx_glass3.mp3`), `cup` (`fx_cup.mp3`), `page` (`fx_diary_pageturn.mp3`), `towel` (`fx_towel1.mp3`), `blanket` (`fx_blanket.mp3`), `clothes_drop` (`fx_clothes_drop.wav`), `zip` (`fx_zip.mp3`), `heels` (`fx_heels_slow_3.mp3`), `cloth` / `undress` *(запасные в манифесте)* |
| **Физика, удары, переходы** | `heartbeat` (`fx_heart2.mp3`), `kiss_cheek` (`fx_kiss_cheek.mp3`), `slap` (`fx_slap.mp3`), `hit_soft` (`fx_hit_soft.mp3`), `leaf_crunch` (`fx_branch_crunch.mp3`), `memory_flash` (`fx_bah.mp3`), `whoosh` (`fx_woosh.mp3`) |
| **Процедурные UI-тоны** | `tap`, `choice`, `key_beep`, `lock_beep`, `intercom`, `error`, `achiev` (`UI_TONE_NAMES`, WebAudio) |

---

## 3. Покадровая карта саундтрека и точечных FX по главам

| Сцена / экран | Ключевые музыкальные и шумовые переходы |
| --- | --- |
| **Title / Epilogue** | `title_main` (`fadeIn: 2.5s`, в эпилоге `vol: 0.85`), `ambience` отключён |
| **Глава 1 • `Intro_1`** | `rain_departure` + `rain` (`vol: 1.0`, `0.78` у козырька); дверь проходной -> `door`; тычок Кати по плечу -> `hit_soft`; звонок Маше -> дакинг до `0.28`; «Если ты от Вадима...» -> пауза `music: null` (`1.5s`) + `heartbeat`; «Монпансье» -> возврат `rain_departure` (`0.85`); сброс трубки -> `phone_end` |
| **Глава 1 • `Intro_2`** | `moscow_dusk` + `car`; сепия-флешбэк -> `memory_flash` + `memory` + `rain_departure` с `musicFilter: "muffled"` (`520 Hz`); возврат в салон -> `whoosh` + `car` + `moscow_dusk` (`filter: "none"`); остановка -> `brakes` + `music: null` (`fadeOut: 1.5s`) |
| **Глава 1 • `Intro_3`** | На улице под маркизом -> `rain` + `masha_cafe_warm` (`fadeIn: 3.5s`) + `heartbeat`; вопрос про Сочи -> дакинг `0.25`; проход/объятия -> `0.85 -> 1.0`; кофейня -> `cafe`, глоток кофе -> `cup`; три темы за столиком -> динамический дакинг (`0.65`, `0.40`, `0.30` + `phone_buzz`); отъезд -> `1.0` |
| **Глава 1 • `Intro_4` + Sandbox** | Porsche под дождём -> `lock_beep`, `rain`, `porsche_night`; посадка в салон -> `door_car` + `car`; подъём на Пресню -> `penthouse_mystery` + `penthouse` + `lock_beep`; звонок Артура -> `phone_ring` + `0.30`; уход Маши -> `[kiss_cheek 0.8, door 0.8]` + возврат `1.0`. В песочнице звучит `penthouse_mystery` + `penthouse`; бокалы вина -> `glass_clink`, открытка у калл -> `page`, кружево -> `heartbeat` |
| **Глава 1 • `Intro_5`** | Отбой 23:15 -> `music: null` (`2.5s`) + `blanket`, только `penthouse`; `01:42` -> `lock_beep`; ветка сна у окна -> `masha_velvet_night` (`0.85`), молния платья -> `zip`, платье на ковёр -> `clothes_drop`, взгляд через плечо -> дакинг `0.30` + `heartbeat`, поправляет плед -> `0.80` + `blanket`; ветка карт -> `masha_cards_lounge`; рассвет -> `music: null` (`3.0s`) |
| **Глава 1 • `Intro_6`** | 07:30 -> `morning_penthouse` + `morning`; у открытого душа -> `shower` + `masha_velvet_night` (`0.72`) + `heartbeat`; звон флакона -> `glass_clink` + `music: null` (`0.8s`); щелчок защёлки -> `latch` + `0.35`; письмо Кати -> `notify` + `noir_conspiracy`; домофон Ленки -> `intercom` + `music: null` (`1.2s`); вход с каблуками -> `[door_open 0.65, heels 0.8]` |
| **Глава 2 • `Ch2_1`–`Ch2_6`** | `Ch2_1`: `morning_penthouse` + `morning`, звонок -> `phone_buzz` + `0.45`, уход Маши -> `door` + `music: null`. `Ch2_2`–`Ch2_3`: `lenka_shark` + `morning` (`0.65`), телефон Ленки -> `phone_ring`, снял футболку -> `clothes_drop`, полотенце -> `towel` (`0.5`). `Ch2_4`: `lenka_seduction`, шлепки по рукам -> `slap`, `08h` -> `0.82`, финал езды `10f` -> `1.0` + `heartbeat`. `Ch2_5_caught[0]`: жёсткий шок-кат `musicFadeOut: 0` + `lock_beep` + `shake: true`, шок Маши -> `heartbeat`, монолог Ленки -> `drama_heartbreak` (`0.78`). `Ch2_6`: хлопок двери Ленки -> `1.0` + `door`, кнопка лифта -> `elevator` + `music: null` (`2.5s`) |
| **Глава 3 • `Ch3_1`–`Ch3_5`** | `Ch3_1`: `moscow_dusk` + `city`, звонок Кати -> `phone_ring` + `0.32`. `Ch3_2`: вход в парк -> `park`, раскрытие Кати -> `katya_park_sun` + `heartbeat`. `Ch3_3`: `park`, вода у павильона -> `water_sink` + `0.42 -> 0.25`, лифчик за дверью -> `heartbeat`, выход из кабинки -> `small_door` + `park`, подглядывание -> `masha_velvet_night` (`0.60`), хруст листа -> `leaf_crunch`, распахнутая дверь павильона -> `small_door` + `shake`, такт -> `latch`, выход -> `katya_park_sun` (`0.88`), к пруду -> `music: null` (`2.5s`). `Ch3_4`: `noir_conspiracy` + `park` (`0.60`), досье -> `page` + `heartbeat`. `Ch3_5`: прощание -> `katya_park_sun` (`0.82`) + `kiss_cheek`; Арбат -> `noir_conspiracy` + `city`, запертая дверь -> `door_locked`, СМС Маши -> `notify` + `0.50` |
| **Глава 4 • `Ch4_1`–`Ch4_2`** | `Ch4_1`: возвращение -> `masha_cafe_warm` + `penthouse` + `door_open`, допрос -> `0.45`, гостевая -> `0.90`, виброзвонок -> `phone_buzz` + `0.30`, уход Маши -> `[heels 0.7, door 0.8]` + `music: null` (`2.5s`). `Ch4_2`: бессонница -> `insomnia_pulse`; три фантазии -> `katya_dream` / `masha_velvet_night` / `lenka_seduction`; финал части 1 -> `title_main` (`fadeIn: 3.5s`) + `blanket` |
