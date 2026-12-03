# ChatVRM R800ZZ Edition

[English](README.md) | [Русский](README_ru.md) | [Español](README_es.md) | [ภาษาไทย](README_th.md) | [中文](README_zh.md) | [한국어](README_ko.md) | [日本語](README_ja.md)

This is a fork of pixiv/ChatVRM. It is an AI chat app that lets you talk to a 3D avatar in your browser.

- The menus support seven languages: Japanese, English, Russian, Spanish, Thai, Chinese, and Korean.
- For local AI chat, connect to [ChatR800ZZ for Windows](https://github.com/r800zz/ChatR800ZZ/blob/main/README.md).
- With ChatR800ZZ, you can run local AI on a CPU, NPU, or GPU. PCs without a high-performance GPU can use a CPU or a supported NPU.
- Connect to OpenAI or to local AI servers and cloud services that provide an OpenAI-compatible API.
- On PICO and Meta headsets, use [R800ZZbrowser for PICO/Meta](https://vr180g.com/browser/browser.php?l=en) to chat with local AI running on a Windows PC on the same LAN.
- View the avatar in VR or AR through WebXR.

## Try ChatVRM Online

[Open ChatVRM R800ZZ Edition](https://vr180g.com/chatvrm/?l=en)
---

## Avatars and speech

Load your own VRM file to change the avatar. The avatar changes its expression based on tags in the AI's replies and plays VRMA animations when your input contains matching keywords. The app uses [@pixiv/three-vrm](https://github.com/pixiv/three-vrm) for 3D rendering.

Voice input is available in browsers that support [SpeechRecognition in the Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition).

The app can read AI replies aloud. You can let it detect the language automatically, choose a language, or turn off speech in settings.

- For Japanese, choose Marine or Kikka from [ZEN-TTS](https://zenryokukikai.com), or use the device's voice by selecting “Windows TTS”.
- Thai speech uses MakHamTTS.
- Other languages use voices available on the device through the browser's [SpeechSynthesis](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis) API. If Japanese or Thai speech synthesis fails, the app also tries the device's voice.

## Connect to an AI server

Enter the **API base URL** on the startup screen or in settings. Enter the AI name (model ID) and API key if your provider requires them. The browser sends requests directly to `/chat/completions` at the specified endpoint. The browser's local storage does not retain the API key, so enter it again when you reopen the page.

### ChatR800ZZ for Windows

1. Start [ChatR800ZZ for Windows](https://github.com/r800zz/ChatR800ZZ/blob/main/README.md) on your Windows PC and load a GGUF model.
2. Turn on **API Server**. To skip validation of the API key and model ID, also turn on **Skip API key and model ID checks**.
3. On the same PC, use the default API base URL `http://127.0.0.1:8080/v1`. On another device, use the **AI LAN URL** shown in ChatR800ZZ.

On PICO or Meta, turn on **Allow HTTP API** in the menu of [R800ZZbrowser for PICO/Meta](https://vr180g.com/browser/browser.php?l=en) 1.2 or later to connect from the HTTPS ChatVRM page to an HTTP API on your LAN. If you use the Chromium edition, exit and reopen the browser after changing the setting.

### OpenAI and other compatible APIs

For OpenAI, set the API base URL to `https://api.openai.com/v1` and enter your model ID and API key. For other compatible services, use the URL and settings supplied by the provider. If the API is on a different origin, configure the API server to allow requests from the origin hosting ChatVRM (CORS). [OpenAI Chat Completions reference](https://developers.openai.com/api/reference/resources/chat)

## Run in a development environment

With Node.js and npm installed, clone this repository and start the development server.

```bash
git clone https://github.com/r800zz/ChatVRM-r800zz.git
cd ChatVRM-r800zz
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Export a static site

```sh
npm run export
```

The build converts deployment paths to relative paths and writes the site to `out`. Copy the contents of `out` into your hosting directory and open `index.html` over HTTPS. No deployment-specific `BASE_PATH` setting is needed.
