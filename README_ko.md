# ChatVRM R800ZZ Edition

[English](README.md) | [Русский](README_ru.md) | [Español](README_es.md) | [ภาษาไทย](README_th.md) | [中文](README_zh.md) | [한국어](README_ko.md) | [日本語](README_ja.md)

pixiv/ChatVRM을 포크한 프로젝트입니다. 브라우저에서 3D 아바타와 대화할 수 있는 AI 채팅 앱입니다.

- 메뉴는 일본어, 영어, 러시아어, 스페인어, 태국어, 중국어, 한국어의 7개 언어를 지원합니다.
- [ChatR800ZZ for Windows](https://github.com/r800zz/ChatR800ZZ/blob/main/README_ko.md)에 연결해 로컬 AI와 채팅할 수 있습니다.
- ChatR800ZZ와 함께 사용하면 CPU, NPU 또는 GPU에서 로컬 AI를 실행할 수 있습니다. 고성능 GPU가 없는 PC에서도 CPU나 지원되는 NPU를 사용할 수 있습니다.
- OpenAI API와 OpenAI 호환 API를 제공하는 로컬 AI 서버 및 클라우드 서비스에 연결할 수 있습니다.
- PICO 및 Meta 헤드셋에서 [PICO/Meta용 R800ZZbrowser](https://vr180g.com/browser/browser.php?l=kr)를 사용하면 같은 LAN에 있는 Windows PC에서 실행 중인 로컬 AI와 채팅할 수 있습니다.
- WebXR을 통해 VR이나 AR에서 아바타를 볼 수 있습니다.

## 온라인에서 ChatVRM 사용해 보기

[ChatVRM R800ZZ Edition 열기](https://vr180g.com/chatvrm/?l=kr)

---

## 아바타와 음성

가지고 있는 VRM 파일을 불러와 아바타를 바꿀 수 있습니다. 아바타는 AI 답변에 포함된 표정 태그에 따라 표정을 바꾸고, 입력한 메시지에 해당 키워드가 있으면 VRMA 동작을 재생합니다. 3D 표시에 [@pixiv/three-vrm](https://github.com/pixiv/three-vrm)을 사용합니다.

브라우저가 [Web Speech API의 SpeechRecognition](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition)을 지원하면 음성으로 입력할 수 있습니다.

앱에서 AI 답변을 읽어 줄 수 있습니다. 읽어 주는 언어를 자동으로 감지하거나 직접 선택할 수 있으며, 설정에서 읽어 주기 기능을 끌 수도 있습니다.

- 일본어는 [ZEN-TTS](https://zenryokukikai.com)의 Marine 또는 Kikka 음성을 선택하거나, ‘Windows TTS’ 설정으로 기기의 음성을 사용할 수 있습니다.
- 태국어는 MakHamTTS로 음성을 합성합니다.
- 다른 언어는 브라우저의 [SpeechSynthesis](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis)를 통해 기기에서 사용할 수 있는 음성으로 읽습니다. 일본어나 태국어 음성 합성에 오류가 발생하면 기기의 음성으로 읽기를 시도합니다.

## AI에 연결하기

시작 화면이나 설정에서 **API 기본 URL**을 입력합니다. 연결할 서비스에서 요구하는 경우 AI 이름(모델 ID)과 API 키도 입력하세요. 브라우저는 지정한 서버의 `/chat/completions`로 직접 요청을 보냅니다. API 키는 브라우저의 로컬 스토리지에 저장되지 않으므로 페이지를 다시 열면 입력해야 합니다.

### ChatR800ZZ for Windows

1. Windows PC에서 [ChatR800ZZ for Windows](https://github.com/r800zz/ChatR800ZZ/blob/main/README_ko.md)를 실행하고 GGUF 모델을 불러옵니다.
2. **API Server**를 켭니다. API 키와 모델 ID 확인을 건너뛰려면 **Skip API key and model ID checks**도 켭니다.
3. 같은 PC에서 ChatVRM을 사용한다면 기본 API URL인 `http://127.0.0.1:8080/v1`을 사용합니다. 다른 기기에서는 ChatR800ZZ에 표시된 **AI LAN URL**을 사용하세요.

PICO나 Meta에서 HTTPS로 열린 ChatVRM 페이지가 LAN의 HTTP API에 연결되도록 하려면, [PICO/Meta용 R800ZZbrowser](https://vr180g.com/browser/browser.php?l=kr) 1.2 이상 버전의 메뉴에서 **Allow HTTP API**를 켭니다. Chromium 버전에서는 설정을 바꾼 뒤 브라우저를 종료하고 다시 실행합니다.

### OpenAI API 및 기타 호환 API

OpenAI API를 사용하려면 API 기본 URL에 `https://api.openai.com/v1`을 지정하고 모델 ID와 API 키를 입력합니다. 다른 호환 서비스는 해당 제공업체의 URL과 설정을 사용하세요. API와 ChatVRM의 출처가 다르면, ChatVRM을 호스팅하는 출처에서 요청할 수 있도록 API 서버의 CORS를 설정합니다. [OpenAI Chat Completions 문서](https://developers.openai.com/api/reference/resources/chat)

## 개발 환경에서 실행하기

Node.js와 npm을 준비한 뒤 이 저장소를 복제하고 개발 서버를 실행합니다.

```bash
git clone https://github.com/r800zz/ChatVRM-r800zz.git
cd ChatVRM-r800zz
npm ci
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 엽니다.

## 정적 사이트로 내보내기

```sh
npm run export
```

빌드 과정에서 배포용 경로를 상대 경로로 바꾸고 사이트를 `out`에 출력합니다. `out`의 모든 내용을 호스팅 디렉터리에 복사한 뒤 HTTPS로 `index.html`을 엽니다. 배포 위치에 맞춰 `BASE_PATH`를 별도로 지정할 필요는 없습니다.
