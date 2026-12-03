# ChatVRM R800ZZ Edition

[English](README.md) | [Русский](README_ru.md) | [Español](README_es.md) | [ภาษาไทย](README_th.md) | [中文](README_zh.md) | [한국어](README_ko.md) | [日本語](README_ja.md)

pixiv/ChatVRM のフォークです。ブラウザーで3Dアバターと会話できるAIチャットアプリです。

- メニューは7言語に対応しています（日本語、英語、ロシア語、スペイン語、タイ語、中国語、韓国語）。
- [ChatR800ZZ for Windows](https://github.com/r800zz/ChatR800ZZ/blob/main/README_ja.md) を使ったローカルAIチャットに対応しています。
- ChatR800ZZ と併用すると、CPU、NPU、GPUでローカルAIを実行できます。高性能GPUがないパソコンでもCPUや対応NPUを利用できます。
- OpenAI互換APIに対応しています。OpenAI APIや、互換APIを提供するローカルAI・クラウドサービスに接続できます。
- PICO・MetaのVRゴーグルでも、[R800ZZbrowser for PICO/Meta](https://vr180g.com/browser/browser.php?l=jp)を使って同じLAN上のWindows PCで動くローカルAIとチャットできます。
- アバターの鑑賞はWebXR（VR・AR）に対応しています。

## ChatVRMをオンラインで試す

[ChatVRM R800ZZ Editionを開く](https://vr180g.com/chatvrm/?l=jp)

---

## アバターと音声

手持ちのVRMファイルを読み込んでアバターを変更できます。AIの返答に含まれる表情タグに合わせて表情が変わり、ユーザーの入力に含まれるキーワードに応じてVRMAモーションを再生します。3D表示には [@pixiv/three-vrm](https://github.com/pixiv/three-vrm) を使用しています。

音声入力は、ブラウザーが [Web Speech APIのSpeechRecognition](https://developer.mozilla.org/ja/docs/Web/API/SpeechRecognition) に対応している場合に使えます。

AIの返答は読み上げできます。読み上げ言語は自動判定または手動で選択でき、設定から読み上げをオフにできます。

- 日本語は [ZEN-TTS](https://zenryokukikai.com) のマリン・キッカ、または端末の音声（設定名は「Windows TTS」）を選べます。
- タイ語はMakHamTTSで合成します。
- その他の言語は端末で利用できる音声を、ブラウザーの [SpeechSynthesis](https://developer.mozilla.org/ja/docs/Web/API/SpeechSynthesis) 経由で使用します。日本語・タイ語の音声合成でエラーが起きた場合も、端末の音声で読み上げを試みます。

## AIへの接続

起動画面または設定で「API ベース URL」を入力し、接続先が求める場合はAI名（モデルID）とAPIキーも入力します。ブラウザーは指定先の `/chat/completions` に直接リクエストを送ります。APIキーはブラウザーのローカルストレージに保存されないので、ページを開き直したら再入力してください。

### ChatR800ZZ for Windows

1. Windows PCで [ChatR800ZZ for Windows](https://github.com/r800zz/ChatR800ZZ/blob/main/README_ja.md) を起動し、GGUFモデルを読み込みます。
2. 「API Server」をオンにします。APIキーとモデルIDの照合を省く場合は「Skip API key and model ID checks」もオンにします。
3. 同じPCでChatVRMを使う場合は、API ベース URLに `http://127.0.0.1:8080/v1`（初期値）を指定します。別の端末から使う場合は、ChatR800ZZに表示される「AI LAN URL」を指定します。

PICO・Metaで、HTTPSのChatVRMページからLAN内のHTTP APIに接続する場合は、[R800ZZbrowser for PICO/Meta](https://vr180g.com/browser/browser.php?l=jp) 1.2以降のメニューで「Allow HTTP API」をオンにします。Chromium版では、設定後にブラウザーを終了して開き直します。

### OpenAI APIとその他の互換API

OpenAI APIを使う場合は、API ベース URLに `https://api.openai.com/v1` を指定し、使用するモデルIDとAPIキーを入力します。他の互換サービスでは、そのサービスが指定するURLと設定を使います。別オリジンのAPIに接続する場合は、APIサーバー側でChatVRMを配信するオリジンからのリクエストを許可してください（CORS）。[OpenAI Chat Completionsの仕様](https://developers.openai.com/api/reference/resources/chat)

## 開発環境で実行する

Node.jsとnpmを用意し、このリポジトリをクローンして開発サーバーを起動します。

```bash
git clone https://github.com/r800zz/ChatVRM-r800zz.git
cd ChatVRM-r800zz
npm ci
npm run dev
```

起動後、ブラウザーで [http://localhost:3000](http://localhost:3000) を開いてください。

## 静的サイトとして書き出す

```sh
npm run export
```

ビルド時に配信用のパスを相対パスに変換し、`out` に出力します。`out` の中身を配信先ディレクトリにまとめて置き、HTTPSサーバー経由で `index.html` を開いてください。配信先に合わせた `BASE_PATH` の指定は不要です。
