# Карта анимаций и отката (v5.1)

В этом документе зафиксированы все 8 точечных видео-анимаций, добавленных в v5.1, а также инструкции для быстрого отката как отдельных роликов, так и сценарной вычитки.

---

## 1. Разметка всех новых анимаций (v5.1)

| № | Глава / Блок | Скрипт | Стартовый кадр (`bg`) | Видео-файл (`video`) | Режим | Модель | Размер | Как откатить на статику |
|---|---|---|---|---|---|---|---|---|
| 1 | Ч1 `Intro_4` | `scripts/story/chapter_1_intro/intro_4.js` | `assets/story/intro_4/porsche_moscow_wide_drive.webp` | `assets/videos/loops/porsche_moscow_wide_drive_5s.mp4` | `loop` | `video-magi2:1080p` | 1.36 MB | Убрать строки `video:` и `videoMode:` (бэкап прежней версии — `production/archive_replaced/old_porsche_moscow_wide_drive*`) |
| 2 | Ч1 `Intro_5_sleep` | `scripts/story/chapter_1_intro/intro_5.js` | `assets/story/intro_5/05_macro_spine_zipper.webp` | `assets/videos/oneshots/intro5_spine_zipper_5s.mp4` | `once` | `video-magi2:1080p` | 0.64 MB | Заменить `video: "./assets/..."` на `video: null` и `cam: "zoom-slow"` |
| 3 | Ч1 `Intro_5_sleep` | `scripts/story/chapter_1_intro/intro_5.js` | `assets/story/intro_5/07c_bra_straps_slide.webp` | `assets/videos/oneshots/intro5_bra_straps_5s.mp4` | `once` | `video-wan3:720p` (trim 2.77s, перенесено перед `07b`) | 0.70 MB | Заменить `video: "./assets/..."` на `video: null` и `cam: "pan-up-reveal"` (бэкап прежней версии — `production/archive_replaced/old_intro5_bra_straps_5s.mp4`) |
| 4 | Ч2 `Ch2_4_ride_climax` | `scripts/story/chapter_2_penthouse/ch2_4.js` | `assets/story/ch2/10f_ride_drop_rear_grind.webp` | `assets/videos/loops/ch2_lenka_ride_5s.mp4` | `loop` | `video-magi2:1080p` | 0.69 MB | Удалить строки `video:` и `videoMode:`, вернуть `cam: "zoom-slow"` |
| 5 | Ч2 `Ch2_4_ass_grab` | `scripts/story/chapter_2_penthouse/ch2_4.js` | `assets/story/ch2/10f2_lenka_ass_grab_closeup.webp` | `assets/videos/oneshots/ch2_lenka_ass_grab_5s.mp4` | `once` | `video-wan3:720p` | 0.92 MB | Удалить строки `video:` и `videoMode:`, вернуть `cam: "zoom-slow"` |
| 6 | Ч3 `Ch3_2` | `scripts/story/chapter_3_arbat/ch3_2.js` | `assets/story/ch3/02_katya_glowup_reveal.webp` | `assets/videos/loops/ch3_katya_park_reveal_5s.mp4` | `loop` | `video-magi2:1080p` | 0.89 MB | Удалить строки `video:` и `videoMode:`, вернуть `cam: "pan-up-reveal"` |
| 7 | Ч3 `Ch3_3_restroom_bra` | `scripts/story/chapter_3_arbat/ch3_3.js` | `assets/story/ch3/04i_restroom_bra_wipes.webp` | `assets/videos/loops/ch3_katya_restroom_bra_5s.mp4` | `loop` | `video-magi2:1080p` | 0.53 MB | Удалить строки `video:` и `videoMode:`, вернуть `cam: "zoom-slow"` |
| 8 | Ч4 `Ch4_2` | `scripts/story/chapter_4_return/ch4_2.js` | `assets/story/ch4/03_mc_insomnia_bed.webp` | `assets/videos/loops/ch4_insomnia_bed_5s.mp4` | `loop` | `video-magi2:1080p` | 0.51 MB | Удалить строки `video:` и `videoMode:`, вернуть `cam: "zoom-slow"` |
| 9 | Ч2 `Ch2_4_lap_bulge_route` | `scripts/story/chapter_2_penthouse/ch2_4.js` | `assets/story/ch2/08h_lenka_groin_bulge_nail.webp` | `assets/videos/loops/ch2_lenka_groin_stroke_5s.mp4` | `loop` | `video-wan3:720p` | 1.19 MB | Удалить строки `video:` и `videoMode:`, вернуть `cam: "zoom-slow"` (бэкап прежней статики — `production/archive_replaced/old_08h_lenka_groin_bulge_nail.webp`) |

*(Ранее в игре уже были подключены и сохраняются: `bus_11_arrive_6s.mp4` в `intro_1.js`, `trolleybus_temple_10s.mp4` и `macro_raindrops_10s.mp4` в `intro_2.js`, `hug_embrace_5s.mp4` в `intro_3.js`, а также 4 душевые анимации `shower_door_ajar_5s.mp4`, `shower_low_angle_5s.mp4`, `shower_high_angle_5s.mp4`, `steamy_mirror_5s.mp4` в `intro_6.js`.)*

---

## 2. Откат вычитки сценария к версии до правки сценаристов

Перед запуском пары `claude-writer` → `gemini-reviewer` сохранены две независимые копии исходного текста (`v4.0`):

1. **Git-тег:** `backup-pre-script-edit-v4.0` (коммит `541dbca`). Быстрый откат всех 19 файлов:
   ```bash
   git checkout backup-pre-script-edit-v4.0 -- scripts/story/
   ```
2. **Локальная папка на диске (не попадает в GitHub):**
   `masha-vn-mvp/production/backups/scripts_pre_writer_v4.0/`
