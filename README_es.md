# ChatVRM R800ZZ Edition

[English](README.md) | [Русский](README_ru.md) | [Español](README_es.md) | [ภาษาไทย](README_th.md) | [中文](README_zh.md) | [한국어](README_ko.md) | [日本語](README_ja.md)

Este proyecto es un fork de pixiv/ChatVRM. Es una aplicación de chat con IA que te permite conversar con un avatar 3D en el navegador.

- Los menús están disponibles en siete idiomas: japonés, inglés, ruso, español, tailandés, chino y coreano.
- Puedes conectarte a [ChatR800ZZ for Windows](https://github.com/r800zz/ChatR800ZZ/blob/main/README_es.md) para chatear con una IA local.
- Con ChatR800ZZ puedes ejecutar la IA local en una CPU, NPU o GPU. En un PC sin una GPU potente puedes usar la CPU o una NPU compatible.
- Puedes conectarte a la API de OpenAI, a servidores de IA locales y a servicios en la nube que ofrezcan una API compatible con OpenAI.
- En visores PICO y Meta, [R800ZZbrowser para PICO y Meta](https://vr180g.com/browser/browser.php?l=es) permite chatear con una IA local que se ejecuta en un PC con Windows de la misma red LAN.
- Puedes ver el avatar en realidad virtual o aumentada mediante WebXR.

## Prueba ChatVRM en línea

[Abrir ChatVRM R800ZZ Edition](https://vr180g.com/chatvrm/?l=es)

---

## Avatares y voz

Carga tu propio archivo VRM para cambiar el avatar. Su expresión cambia según las etiquetas de emoción de las respuestas de la IA y reproduce animaciones VRMA cuando tu mensaje contiene determinadas palabras clave. Para la visualización 3D se usa [@pixiv/three-vrm](https://github.com/pixiv/three-vrm).

La entrada por voz está disponible si tu navegador es compatible con [SpeechRecognition de la Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition).

La aplicación puede leer en voz alta las respuestas de la IA. Puedes detectar el idioma automáticamente, seleccionarlo a mano o desactivar la lectura en los ajustes.

- En japonés, puedes elegir las voces Marine o Kikka de [ZEN-TTS](https://zenryokukikai.com), o la voz del dispositivo mediante la opción «Windows TTS».
- En tailandés, la voz se sintetiza con MakHamTTS.
- Para otros idiomas se usan las voces disponibles en el dispositivo mediante [SpeechSynthesis](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis). Si falla la síntesis en japonés o tailandés, la aplicación también intenta usar la voz del dispositivo.

## Conexión a la IA

Escribe la **URL base de la API** en la pantalla de inicio o en los ajustes. Si el servicio lo requiere, introduce también el nombre de la IA (ID del modelo) y la clave de API. El navegador envía las solicitudes directamente a `/chat/completions` en el servidor indicado. La clave de API no se guarda en el almacenamiento local del navegador, por lo que tendrás que volver a introducirla al abrir la página de nuevo.

### ChatR800ZZ for Windows

1. Abre [ChatR800ZZ for Windows](https://github.com/r800zz/ChatR800ZZ/blob/main/README_es.md) en el PC con Windows y carga un modelo GGUF.
2. Activa **API Server**. Si quieres omitir la validación de la clave de API y del ID del modelo, activa también **Skip API key and model ID checks**.
3. En el mismo PC, usa la URL base predeterminada `http://127.0.0.1:8080/v1`. Desde otro dispositivo, usa la **AI LAN URL** que aparece en ChatR800ZZ.

En PICO o Meta, activa **Allow HTTP API** en el menú de [R800ZZbrowser para PICO y Meta](https://vr180g.com/browser/browser.php?l=es) 1.2 o posterior para conectarte desde la página HTTPS de ChatVRM a una API HTTP en tu LAN. En la edición Chromium, cierra y vuelve a abrir el navegador después de cambiar el ajuste.

### API de OpenAI y otras API compatibles

Para OpenAI, indica `https://api.openai.com/v1` como URL base de la API e introduce el ID del modelo y la clave de API. Para otros servicios compatibles, usa la URL y los ajustes de su proveedor. Si la API está en otro origen, configura el servidor de la API para que permita las solicitudes desde el origen en el que se aloja ChatVRM (CORS). [Referencia de OpenAI Chat Completions](https://developers.openai.com/api/reference/resources/chat)

## Ejecutar en un entorno de desarrollo

Con Node.js y npm instalados, clona este repositorio e inicia el servidor de desarrollo.

```bash
git clone https://github.com/r800zz/ChatVRM-r800zz.git
cd ChatVRM-r800zz
npm ci
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en el navegador.

## Exportar como sitio estático

```sh
npm run export
```

La compilación convierte las rutas de despliegue en rutas relativas y guarda el sitio en `out`. Copia el contenido de `out` al directorio de alojamiento y abre `index.html` a través de HTTPS. No hace falta definir un valor de `BASE_PATH` específico para el alojamiento.
