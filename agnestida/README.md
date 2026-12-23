# Агнестида

Стратегия о феодалах Пентии, 629 год. Играть: https://asilas88.github.io/miorhida/agnestida/

- `index.html` вся игра, `battle.js` расчёт боя (числа в `BT` вверху файла)
- `map/` карта: `s{сезон}.webp` обзор, `s{сезон}_{x}{y}.webp` куски, грузятся по мере показа
- `src/` как сделана карта: `world.py` (места и дороги), `runmap.py` (рендер, нужен three.js r128 и playwright), `post.py` (сборка кусков)
- проверки: `node src/battle.test.js` (баланс), `python3 src/logic.py` (сквозная игра, нужен сервер на порту 8123)
