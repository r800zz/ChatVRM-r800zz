# ChatVRM R800ZZ Edition

[English](README.md) | [Русский](README_ru.md) | [Español](README_es.md) | [ภาษาไทย](README_th.md) | [中文](README_zh.md) | [한국어](README_ko.md) | [日本語](README_ja.md)

Это форк pixiv/ChatVRM. Приложение для общения с ИИ позволяет разговаривать с 3D-аватаром в браузере.

- Меню доступно на семи языках: японском, английском, русском, испанском, тайском, китайском и корейском.
- Для общения с локальным ИИ можно подключить [ChatR800ZZ for Windows](https://github.com/r800zz/ChatR800ZZ/blob/main/README_ru.md).
- ChatR800ZZ позволяет запускать локальный ИИ на CPU, NPU или GPU. На компьютере без производительного GPU можно использовать CPU или поддерживаемый NPU.
- Можно подключаться к OpenAI API, а также к локальным серверам ИИ и облачным сервисам с OpenAI-совместимым API.
- На гарнитурах PICO и Meta через [R800ZZbrowser для PICO и Meta](https://vr180g.com/browser/browser.php?l=ru) можно общаться с локальным ИИ на ПК с Windows в той же локальной сети.
- Просматривать аватар в VR и AR можно через WebXR.

## Попробовать ChatVRM онлайн

[Открыть ChatVRM R800ZZ Edition](https://vr180g.com/chatvrm/?l=ru)

---

## Аватар и озвучивание

Загрузите свой VRM-файл, чтобы сменить аватар. Выражение его лица меняется по тегам в ответах ИИ, а ключевые слова в вашем сообщении запускают анимации VRMA. Для 3D-отрисовки используется [@pixiv/three-vrm](https://github.com/pixiv/three-vrm).

Голосовой ввод доступен, если браузер поддерживает [SpeechRecognition из Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition).

Приложение может читать ответы ИИ вслух. Язык озвучивания можно определить автоматически или выбрать вручную. Озвучивание можно отключить в настройках.

- Для японского языка можно выбрать голос Marine или Kikka из [ZEN-TTS](https://zenryokukikai.com), либо системный голос (пункт «Windows TTS»).
- Для тайского языка используется MakHamTTS.
- Для остальных языков браузер использует доступные на устройстве голоса через [SpeechSynthesis](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis). Если синтез японской или тайской речи завершится ошибкой, приложение также попробует использовать системный голос.

## Подключение к ИИ

На начальном экране или в настройках укажите **Базовый URL API**. Если сервис требует имя ИИ (идентификатор модели) и ключ API, укажите и их. Браузер отправляет запросы напрямую по пути `/chat/completions` на указанном сервере. Ключ API не сохраняется в локальном хранилище браузера, поэтому после повторного открытия страницы его нужно ввести заново.

### ChatR800ZZ for Windows

1. Запустите [ChatR800ZZ for Windows](https://github.com/r800zz/ChatR800ZZ/blob/main/README_ru.md) на ПК с Windows и загрузите модель GGUF.
2. Включите **API Server**. Чтобы пропустить проверку ключа API и идентификатора модели, включите также **Skip API key and model ID checks**.
3. На том же ПК используйте базовый URL API по умолчанию `http://127.0.0.1:8080/v1`. На другом устройстве используйте **AI LAN URL**, указанный в ChatR800ZZ.

На PICO или Meta для подключения со страницы ChatVRM по HTTPS к HTTP API в локальной сети включите **Allow HTTP API** в меню [R800ZZbrowser для PICO и Meta](https://vr180g.com/browser/browser.php?l=ru) версии 1.2 или новее. В версии на Chromium после изменения настройки закройте браузер и запустите его заново.

### OpenAI API и другие совместимые API

Для OpenAI укажите базовый URL API `https://api.openai.com/v1`, идентификатор модели и ключ API. Для других совместимых сервисов используйте URL и параметры поставщика. Если API находится на другом источнике (origin), настройте на сервере API разрешение запросов от источника, где размещён ChatVRM (CORS). [Документация OpenAI Chat Completions](https://developers.openai.com/api/reference/resources/chat)

## Запуск в среде разработки

Установите Node.js и npm, клонируйте репозиторий и запустите сервер разработки.

```bash
git clone https://github.com/r800zz/ChatVRM-r800zz.git
cd ChatVRM-r800zz
npm ci
npm run dev
```

Откройте в браузере [http://localhost:3000](http://localhost:3000).

## Экспорт статического сайта

```sh
npm run export
```

Сборка преобразует пути для размещения в относительные и сохраняет сайт в `out`. Скопируйте содержимое `out` в каталог хостинга и откройте `index.html` по HTTPS. Указывать отдельное значение `BASE_PATH` для хостинга не требуется.
