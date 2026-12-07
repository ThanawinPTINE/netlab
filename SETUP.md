# NETLab — ตั้งเครื่องให้รันได้

โคลน repo มาแล้วทำตามนี้ ส่วนสถานะงานและสิ่งที่ค้างอยู่ดูที่ `HANDOFF.md`

อะไรเสร็จแล้ว อะไรยังค้าง ดูที่ `HANDOFF.md`

## ของที่ไม่ได้อยู่ใน repo และเหตุผล

| ไม่มี | ทำไม | ทำยังไง |
|---|---|---|
| `.env` | มี OpenRouter API key + SECRET_KEY | สร้างเองตามข้อ 3 |
| `netlab.db` | มีชื่อ/อีเมล/คะแนนของคนที่เทสจริง (PDPA) | backend สร้างใหม่ให้เองตอนรันครั้งแรก |
| `backups/` | สแนปช็อตของ DB ข้างบน | ไม่ต้องใช้ |
| `node_modules/`, `frontend/dist/` | สร้างใหม่ได้ ~90 MB | `npm install` / `npm run build` |

## 1. Python backend

```bash
pip install -r requirements.txt
```

## 2. frontend

```bash
npm --prefix frontend install
```

## 3. `.env` — วางไว้ที่ราก repo (ระดับเดียวกับ `main.py`) ห้ามไว้ใน `public/`

ดูชื่อคีย์ทั้งหมดได้ที่ `deploy/env.example` แล้วเติมค่า

- `OPENROUTER_API_KEY` — **สมัครคีย์ของตัวเอง** ที่ openrouter.ai
  (อย่าใช้คีย์ร่วมกัน เพราะโควตาและบิลจะปนกัน และถ้าหลุดต้อง rotate ทั้งคู่)
- `GOOGLE_CLIENT_ID` — ใช้ตัวเดียวกันได้ ไม่ใช่ความลับ มันถูกส่งไปที่
  เบราว์เซอร์ทุกคนอยู่แล้ว ก๊อปจาก `frontend/src/pages/login/Login.tsx`
- `SECRET_KEY` — สุ่มของตัวเอง: `python -c "import secrets;print(secrets.token_hex(32))"`
- `MODEL_DEFAULT` / `MODEL_FAST` / `MODEL_FALLBACK`, `ALLOWED_ORIGINS`,
  `ALLOWED_EMAIL_DOMAIN` — ลอกจาก `deploy/env.example`

## 4. รัน

```bash
python -m uvicorn main:app --host 0.0.0.0 --port 8000
npm --prefix frontend run dev
```

เปิด http://localhost:5173 — Google ล็อกอินใช้ได้บน localhost
(บน IP ดิบใช้ไม่ได้ Google ไม่ยอมรับ ดู `DEPLOY.md` §0)

## ก่อนแก้หรือเพิ่ม Lab อ่านสามไฟล์นี้ก่อน

- `CLAUDE.md` — กฎทั้งหมดของโปรเจกต์ ยาวแต่เป็นที่ที่กับดักทุกอันถูกจดไว้
- `PRODUCT.md`, `DESIGN.md` — กลุ่มผู้ใช้ และระบบดีไซน์

สามข้อที่พลาดกันบ่อยสุด

1. **Lab ของ Laboratory II ต้องใส่ `courseId="netlab2"`** ในหน้า component
   ลืมแล้วมันจะไปเขียนทับ progress ของ Laboratory I ที่ lab เบอร์เดียวกัน
   ของนักศึกษาคนเดียวกัน แบบเงียบ ๆ (`progress` คีย์ด้วย
   `student_id, course_id, lab_id, difficulty`)
2. **แก้ `frontend/src/lib/ciscoPatterns.ts` แล้วต้องรัน**
   `npm --prefix frontend run check:patterns` — ตอนนี้ผ่าน 771 เช็ค
   ถ้า pattern ปฏิเสธคำย่อที่ IOS จริงรับ นักศึกษาจะถูกนับว่าตอบผิด
   ทั้งที่พิมพ์ถูก
3. **เพิ่มหน้าใหม่ต้องไปเพิ่ม entry ใน `frontend/vite.config.ts` ด้วย**
   (`rollupOptions.input`) ไม่ใช่ SPA — แต่ละหน้าเป็น HTML ของตัวเอง
