# Агнестида

Стратегия о феодалах Пентии, 629 год. Играть: https://asilas88.github.io/miorhida/agnestida/
Замысел, решения автора и открытые вопросы: `DESIGN.md`

- `index.html` вся игра, номер версии `?v=N` один на все файлы. `sw.js` память браузера: второй запуск почти без сети и игра без интернета. `manifest.webmanifest`, `icon-*.png` значок на экране телефона
- `battle.js` расчёт боя (числа в `BT` вверху файла)
- `rules.js` хозяйство, стройка, кузницы, повозки, опыт, последствия боя и поведение соперников (числа в `RU` и `MIND`)
- `skin/`, `ui.webp`, `res.webp` вид: материалы окон рисует `src/skin.py`, знаки `src/signs.py`, картинки ресурсов `src/res.js` и `src/res.py`. Слова у знаков лежат в `title`: их показывает мышь или долгое касание
- `ragvars.js` все 35 рагваров: имя, дом, история. Портреты `rag.webp` и `faces/` собирает `src/faces.py` из `src/art/`
- `map/` карта: `s{сезон}.webp` обзор, `s{сезон}_{x}{y}.webp` куски, грузятся по мере показа
- `city/` и `b.webp` экран города: виды пяти городов по временам года и картинки сооружений, рисованные листы в `src/art/walls.jpg` (2 на 2) и `src/art/yards.jpg` (4 на 3). Собирает `src/town.py`
- `start.webp`, `mask.webp`, `icon-*.png` собирает `src/pack.py`
- `atlas.webp` схематическая карта, рисует `src/atlas.py`
- `src/` как сделана карта: `world.py` (места и дороги), `runmap.py` (рендер, `three.min.js` лежит рядом, нужен playwright; сначала `world.py`), `post.py` (сборка кусков)
- проверки: `node src/sim.js 20 96` (партии соперников между собой: партий, месяцев), `node src/battle.test.js` (баланс), `python3 src/logic.py` и `src/siege.py`, `src/save.py`, `src/screens.py`, `src/start.py` (сквозная игра, нужен сервер на порту 8123), `node src/rules.test.js` (кузница, стройка, уровни, старые партии)
