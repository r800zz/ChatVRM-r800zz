# ChatVRM R800ZZ Edition

[English](README.md) | [Русский](README_ru.md) | [Español](README_es.md) | [ภาษาไทย](README_th.md) | [中文](README_zh.md) | [한국어](README_ko.md) | [日本語](README_ja.md)

โปรเจกต์นี้เป็นฟอร์กของ pixiv/ChatVRM เป็นแอปแชท AI ที่ให้คุณคุยกับอวตาร 3 มิติในเบราว์เซอร์ได้

- เมนูรองรับ 7 ภาษา ได้แก่ ญี่ปุ่น อังกฤษ รัสเซีย สเปน ไทย จีน และเกาหลี
- รองรับการแชทกับ AI ในเครื่องผ่าน [ChatR800ZZ for Windows](https://github.com/r800zz/ChatR800ZZ/blob/main/README_th.md)
- เมื่อใช้ร่วมกับ ChatR800ZZ คุณสามารถรัน AI ในเครื่องบน CPU, NPU หรือ GPU ได้ พีซีที่ไม่มี GPU ประสิทธิภาพสูงก็ใช้ CPU หรือ NPU ที่รองรับได้
- เชื่อมต่อ API ของ OpenAI หรือเซิร์ฟเวอร์ AI ในเครื่องและบริการคลาวด์ที่มี API ที่เข้ากันได้กับ OpenAI
- บนแว่น PICO หรือ Meta ใช้ [R800ZZbrowser สำหรับ PICO/Meta](https://vr180g.com/browser/browser.php?l=th) เพื่อแชทกับ AI ที่รันบนพีซี Windows ในเครือข่าย LAN เดียวกันได้
- ดูอวตารในโหมด VR หรือ AR ผ่าน WebXR ได้

## ลองใช้ ChatVRM ออนไลน์

[เปิด ChatVRM R800ZZ Edition](https://vr180g.com/chatvrm/?l=th)

---

## อวตารและเสียง

โหลดไฟล์ VRM ของคุณเพื่อเปลี่ยนอวตาร อวตารจะเปลี่ยนสีหน้าตามแท็กอารมณ์ในคำตอบของ AI และเล่นแอนิเมชัน VRMA เมื่อข้อความที่คุณป้อนมีคำสำคัญที่ตรงกัน แอปใช้ [@pixiv/three-vrm](https://github.com/pixiv/three-vrm) ในการแสดงผล 3 มิติ

ป้อนข้อความด้วยเสียงได้เมื่อเบราว์เซอร์รองรับ [SpeechRecognition ของ Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition)

แอปสามารถอ่านคำตอบของ AI ออกเสียงได้ คุณสามารถให้แอปตรวจหาภาษาโดยอัตโนมัติ เลือกภาษาเอง หรือปิดการอ่านออกเสียงในการตั้งค่า

- สำหรับภาษาญี่ปุ่น เลือกเสียง Marine หรือ Kikka จาก [ZEN-TTS](https://zenryokukikai.com) หรือใช้เสียงของอุปกรณ์โดยเลือก “Windows TTS”
- สำหรับภาษาไทย แอปใช้ MakHamTTS ในการสังเคราะห์เสียง
- ภาษาอื่นจะใช้เสียงที่มีบนอุปกรณ์ผ่าน [SpeechSynthesis](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis) ของเบราว์เซอร์ หากสังเคราะห์เสียงภาษาญี่ปุ่นหรือไทยไม่สำเร็จ แอปจะลองใช้เสียงของอุปกรณ์แทน

## การเชื่อมต่อกับ AI

ระบุ **URL พื้นฐานของ API** ในหน้าจอเริ่มต้นหรือในการตั้งค่า แล้วกรอกชื่อ AI (ID โมเดล) และคีย์ API หากบริการที่เชื่อมต่อต้องการ เบราว์เซอร์จะส่งคำขอไปยัง `/chat/completions` บนเซิร์ฟเวอร์ที่ระบุโดยตรง เบราว์เซอร์จะไม่บันทึกคีย์ API ไว้ในพื้นที่จัดเก็บภายในเครื่อง จึงต้องกรอกใหม่เมื่อเปิดหน้าอีกครั้ง

### ChatR800ZZ for Windows

1. เปิด [ChatR800ZZ for Windows](https://github.com/r800zz/ChatR800ZZ/blob/main/README_th.md) บนพีซี Windows แล้วโหลดโมเดล GGUF
2. เปิด **API Server** หากต้องการข้ามการตรวจสอบคีย์ API และ ID โมเดล ให้เปิด **Skip API key and model ID checks** ด้วย
3. หากใช้ ChatVRM บนพีซีเครื่องเดียวกัน ให้ใช้ URL พื้นฐานเริ่มต้น `http://127.0.0.1:8080/v1` หากใช้อุปกรณ์อื่น ให้ใช้ **AI LAN URL** ที่แสดงใน ChatR800ZZ

บน PICO หรือ Meta หากต้องการเชื่อมต่อจากหน้า ChatVRM ที่ใช้ HTTPS ไปยัง HTTP API ใน LAN ให้เปิด **Allow HTTP API** ในเมนูของ [R800ZZbrowser สำหรับ PICO/Meta](https://vr180g.com/browser/browser.php?l=th) เวอร์ชัน 1.2 ขึ้นไป หากใช้รุ่น Chromium ให้ปิดเบราว์เซอร์แล้วเปิดใหม่หลังเปลี่ยนการตั้งค่า

### API ของ OpenAI และ API อื่นที่เข้ากันได้

หากใช้ OpenAI ให้ระบุ `https://api.openai.com/v1` เป็น URL พื้นฐานของ API แล้วกรอก ID โมเดลและคีย์ API สำหรับบริการอื่น ให้ใช้ URL และการตั้งค่าที่ผู้ให้บริการระบุ หาก API อยู่คนละต้นทาง (origin) ให้ตั้งค่าเซิร์ฟเวอร์ API ให้ยอมรับคำขอจากต้นทางที่โฮสต์ ChatVRM (CORS) [เอกสาร OpenAI Chat Completions](https://developers.openai.com/api/reference/resources/chat)

## การรันในสภาพแวดล้อมสำหรับพัฒนา

ติดตั้ง Node.js และ npm จากนั้นโคลนรีโพซิทอรีนี้แล้วเริ่มเซิร์ฟเวอร์สำหรับพัฒนา

```bash
git clone https://github.com/r800zz/ChatVRM-r800zz.git
cd ChatVRM-r800zz
npm ci
npm run dev
```

เปิด [http://localhost:3000](http://localhost:3000) ในเบราว์เซอร์

## การส่งออกเป็นเว็บไซต์แบบสแตติก

```sh
npm run export
```

การบิลด์จะแปลงพาธสำหรับเผยแพร่เป็นพาธสัมพัทธ์และสร้างไฟล์ใน `out` คัดลอกเนื้อหาทั้งหมดใน `out` ไปยังโฟลเดอร์ที่ใช้โฮสต์ แล้วเปิด `index.html` ผ่าน HTTPS ไม่ต้องตั้งค่า `BASE_PATH` ให้ตรงกับตำแหน่งที่โฮสต์
