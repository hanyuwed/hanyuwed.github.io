# LingUWED

Карточки, словари, аудио и упражнения по китайскому, французскому, корейскому, арабскому, итальянскому, испанскому и японскому языкам. Интерфейс и переводы доступны на русском и узбекском.

[Открыть LingUWED](https://hanyuwed.github.io/)

Для французского, корейского и японского курсов записи сгенерированы локально голосом F1 модели Supertone Supertonic 3. На сайт загружаются только MP3 и их указатели. [Модель](https://huggingface.co/supertone-oss-archive/supertonic-3/tree/aafc6e32416a594460b32413efc49d7fe4ce6d46) · [Лицензия](https://huggingface.co/supertone-oss-archive/supertonic-3/blob/aafc6e32416a594460b32413efc49d7fe4ce6d46/LICENSE)

Японский курс охватывает грамматику и основную лексику уроков 1–10 Minna no Nihongo Shokyu I, второе издание.

Проверка данных перед публикацией запускается командой `node scripts/check-data.mjs` в Node.js 22 или новее.

Для проверки сценариев в браузере установите `npm install --no-save --no-package-lock playwright@1.62.1` и `npx playwright install chromium`. Запустите `node scripts/check-browser.cjs`. Скрипт поднимает сайт на локальном адресе и использует временные профили.
