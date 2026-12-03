# ChatVRM R800ZZ Edition

[English](README.md) | [Русский](README_ru.md) | [Español](README_es.md) | [ภาษาไทย](README_th.md) | [中文](README_zh.md) | [한국어](README_ko.md) | [日本語](README_ja.md)

本项目是 pixiv/ChatVRM 的分支。这是一款 AI 聊天应用，可以在浏览器里与 3D 虚拟角色对话。

- 菜单支持七种语言：日语、英语、俄语、西班牙语、泰语、中文和韩语。
- 可以连接 [ChatR800ZZ for Windows](https://github.com/r800zz/ChatR800ZZ/blob/main/README_zh.md)，与本地 AI 聊天。
- 配合 ChatR800ZZ，可在 CPU、NPU 或 GPU 上运行本地 AI。没有高性能 GPU 的电脑也可以使用 CPU 或受支持的 NPU。
- 支持 OpenAI API，也可以连接提供 OpenAI 兼容 API 的本地 AI 服务器和云服务。
- 在 PICO 和 Meta 头显上，可以使用 [适用于 PICO/Meta 的 R800ZZbrowser](https://vr180g.com/browser/browser.php?l=cn)，与同一局域网中运行于 Windows 电脑上的本地 AI 聊天。
- 可以通过 WebXR 在 VR 或 AR 中查看虚拟角色。

## 在线体验 ChatVRM

[打开 ChatVRM R800ZZ Edition](https://vr180g.com/chatvrm/?l=cn)

---

## 虚拟角色和语音

导入自己的 VRM 文件即可更换虚拟角色。角色会根据 AI 回复中的表情标签切换表情，当你输入的内容包含匹配的关键词时会播放 VRMA 动画。3D 显示使用 [@pixiv/three-vrm](https://github.com/pixiv/three-vrm)。

支持 [Web Speech API 的 SpeechRecognition](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition) 的浏览器可以使用语音输入。

应用可以朗读 AI 的回复。朗读语言可由应用自动识别，也可以手动选择。你还可以在设置中关闭朗读。

- 日语可以选择 [ZEN-TTS](https://zenryokukikai.com) 的 Marine 或 Kikka 音色，也可选择“Windows TTS”使用设备的语音。
- 泰语使用 MakHamTTS 合成语音。
- 其他语言通过浏览器的 [SpeechSynthesis](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis) 使用设备上可用的语音。日语或泰语语音合成出错时，应用也会尝试使用设备的语音。

## 连接 AI

在启动界面或设置中填写 **API 基础 URL**。如果服务需要，再输入 AI 名称（模型 ID）和 API 密钥。浏览器会直接向指定服务器的 `/chat/completions` 发送请求。API 密钥不会保存在浏览器的本地存储中，重新打开页面后需要再次输入。

### ChatR800ZZ for Windows

1. 在 Windows 电脑上启动 [ChatR800ZZ for Windows](https://github.com/r800zz/ChatR800ZZ/blob/main/README_zh.md)，然后加载一个 GGUF 模型。
2. 开启 **API Server**。如果要跳过 API 密钥和模型 ID 的校验，请同时开启 **Skip API key and model ID checks**。
3. 在同一台电脑上使用 ChatVRM 时，API 基础 URL 使用默认值 `http://127.0.0.1:8080/v1`。从其他设备访问时，请使用 ChatR800ZZ 显示的 **AI LAN URL**。

在 PICO 或 Meta 头显上，如果要从 HTTPS 的 ChatVRM 页面连接局域网内的 HTTP API，请在 [适用于 PICO/Meta 的 R800ZZbrowser](https://vr180g.com/browser/browser.php?l=cn) 1.2 或更高版本的菜单中开启 **Allow HTTP API**。使用 Chromium 版时，改完设置后请退出并重新打开浏览器。

### OpenAI API 和其他兼容 API

如果使用 OpenAI，请将 API 基础 URL 设为 `https://api.openai.com/v1`，并输入模型 ID 和 API 密钥。使用其他兼容服务时，请采用服务商指定的 URL 和设置。如果 API 与 ChatVRM 不同源，请在 API 服务器上允许来自 ChatVRM 部署源的请求（CORS）。[OpenAI Chat Completions 文档](https://developers.openai.com/api/reference/resources/chat)

## 在开发环境中运行

安装 Node.js 和 npm 后，克隆此仓库并启动开发服务器。

```bash
git clone https://github.com/r800zz/ChatVRM-r800zz.git
cd ChatVRM-r800zz
npm ci
npm run dev
```

在浏览器中打开 [http://localhost:3000](http://localhost:3000)。

## 导出为静态网站

```sh
npm run export
```

构建时会将部署路径转换为相对路径，并将网站输出到 `out`。将 `out` 整个目录中的内容复制到站点目录，通过 HTTPS 打开 `index.html`。无需为部署位置单独设置 `BASE_PATH`。
