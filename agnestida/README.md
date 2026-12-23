# Агнестида

Стратегия о феодалах Пентии, 629 год. Играть: https://asilas88.github.io/miorhida/agnestida/

- `index.html` вся игра, `battle.js` расчёт боя (числа в `BT` вверху файла)
- `rules.js` хозяйство, цены, последствия боя и поведение соперников (числа в `RU` и `MIND`)
- `ragvars.js` все 35 рагваров: имя, дом, история. Портреты `rag.webp` и `faces/` собирает `src/faces.py` из `src/art/`
- `map/` карта: `s{сезон}.webp` обзор, `s{сезон}_{x}{y}.webp` куски, грузятся по мере показа
- `src/` как сделана карта: `world.py` (места и дороги), `runmap.py` (рендер, нужен three.js r128 и playwright), `post.py` (сборка кусков)
- проверки: `node src/sim.js 20 96` (партии соперников между собой: партий, месяцев), `node src/battle.test.js` (баланс), `python3 src/logic.py` и `src/siege.py`, `src/save.py` (сквозная игра, нужен сервер на порту 8123)
