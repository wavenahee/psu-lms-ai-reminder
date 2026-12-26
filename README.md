<div align="center">

# 🍡 สมุดเตือนงาน PSU LMS (PSU LMS AI Reminder)

**เว็บแอปเตือนงานและสรุปรายละเอียดการบ้านจาก PSU LMS (Moodle) อัตโนมัติด้วย Gemini AI**  
มาในธีมสมุดการ์ตูนพาสเทลแนว Chiikawa รองรับทั้ง **iPhone, iPad และคอมพิวเตอร์**

[![Live Demo](https://img.shields.io/badge/Live%20App-เปิดใช้งานเลย-ffd6e0?style=for-the-badge&logo=githubpages&logoColor=4a3728)](https://wavenahee.github.io/psu-lms-ai-reminder/)
[![Powered by Gemini](https://img.shields.io/badge/AI-Google%20Gemini-d6f0ff?style=for-the-badge&logo=googlegemini&logoColor=4a3728)](https://aistudio.google.com/)
[![Cloudflare Workers](https://img.shields.io/badge/Proxy-Cloudflare%20Worker-fff3b0?style=for-the-badge&logo=cloudflareworkers&logoColor=4a3728)](https://workers.cloudflare.com/)
[![Security Hardened](https://img.shields.io/badge/Security-CSP%20%2B%20Header%20Auth-d7f5e1?style=for-the-badge&logo=letsencrypt&logoColor=4a3728)](#ความปลอดภัย)

</div>

---

## ✨ ฟีเจอร์เด่น

- **🔄 ซิงก์ปฏิทิน PSU LMS อัตโนมัติ (ทุก 60 วินาที):** เช็กการเปลี่ยนแปลงของปฏิทิน `.ics` อัตโนมัติและเรียก Gemini เฉพาะตอนที่มีงานใหม่หรือข้อมูลเปลี่ยน ประหยัดโควต้า API
- **🤖 สรุปรายละเอียดครบ + สลับโมเดลสำรองอัตโนมัติ:** แกะ `SUMMARY`, `DESCRIPTION` และ `CATEGORIES` เป็นประเภทงาน, นับถอยหลัง, รายละเอียด 2–4 ประโยค, เช็กลิสต์ย่อย และลิงก์ไฟล์แนบ พร้อมสลับโมเดลสำรองทันทีเมื่อโมเดลหลักติดคิว (503/429)
- **📱 รองรับ iPhone & iPad เต็มรูปแบบ (PWA):** บน iPad แสดงผลแบบ 2 คอลัมน์พร้อมการ์ด **🔥 งานที่ใกล้ถึงที่สุด**, **🍅 นาฬิกาจับเวลาโฟกัส Pomodoro 25 นาที** และ **📝 โน้ตกันลืม**
- **📅 ส่งเข้าปฏิทินมือถือได้ทันที:** กดปุ่ม `+ ปฏิทิน` บนการ์ดงานเพื่อสร้างไฟล์ `.ics` พร้อมแจ้งเตือนล่วงหน้า 1 ชั่วโมง

---

## 🗺️ การทำงานของระบบ

```mermaid
flowchart LR
    A[PSU LMS Calendar .ics] -->|HTTPS เฉพาะ /calendar/| B[Cloudflare Worker ส่วนตัว]
    B -->|CORS เฉพาะเว็บแอป| C[Web App บน GitHub Pages]
    C -->|x-goog-api-key header| D[Google Gemini API]
    D -->|JSON สรุปงาน + เช็กลิสต์| C
    C --> E[เก็บในเครื่องผู้ใช้ localStorage]
```

---

## 🚀 วิธีตั้งค่าใช้งาน (ทำครั้งเดียว)

1. **ดึงลิงก์ปฏิทินจาก PSU LMS:**
   - เข้า `https://lms.psu.ac.th/calendar/export.php`
   - เลือก **All events** + **Recent and next 60 days** → กด **Get calendar URL**
2. **ตั้งตัวกลาง Cloudflare Worker ส่วนตัว (ฟรี):**
   - สร้าง Worker ใน [Cloudflare Dashboard](https://dash.cloudflare.com/) → กด **Edit code** → วางโค้ดจากไฟล์ [`cloudflare-worker.js`](./cloudflare-worker.js) → กด **Deploy**
3. **เปิดเว็บแอปและใส่ค่าใน ⚙️ ตั้งค่า:**
   - เปิด **[wavenahee.github.io/psu-lms-ai-reminder](https://wavenahee.github.io/psu-lms-ai-reminder/)**
   - ใส่ **Gemini API Key**, **ลิงก์ปฏิทิน PSU LMS** และ **ลิงก์ Cloudflare Worker** → กดบันทึก
   - *(บน iPhone/iPad แนะนำกด **แชร์ → เพิ่มไปยังหน้าจอโฮม** เพื่อใช้งานแบบเต็มจอเหมือนแอปจริง)*

---

## 🔒 ความปลอดภัย

- **เก็บข้อมูลไว้เฉพาะในเครื่องผู้ใช้:** API Key และรายการงานเก็บอยู่ใน `localStorage` ของเบราว์เซอร์ ไม่มีฐานข้อมูลส่วนกลาง
- **ไม่ส่งข้อมูลผ่านตัวกลางสาธารณะ:** บังคับใช้ Cloudflare Worker ส่วนตัวแบบ `https://` เท่านั้น
- **ป้องกันการรั่วไหลและ XSS:** ส่ง API Key ผ่าน HTTP Header (`x-goog-api-key`), มี `Content-Security-Policy`, ตรวจลิงก์ `https://` ก่อนสร้างปุ่มกด และล็อกปลายทาง Worker ให้รับเฉพาะ `https://lms.psu.ac.th/calendar/`

---

## 📂 โครงสร้างไฟล์

| ไฟล์ | หน้าที่ |
| :--- | :--- |
| [`index.html`](./index.html) | หน้าเว็บแอปหลัก (HTML + CSS + JS แบบไฟล์เดียวจบ) |
| [`manifest.webmanifest`](./manifest.webmanifest) | การตั้งค่า PWA สำหรับเพิ่มลงหน้าจอโฮม iOS/iPadOS |
| [`cloudflare-worker.js`](./cloudflare-worker.js) | โค้ดตัวกลาง Cloudflare Worker ที่เสริมความปลอดภัยแล้ว |
