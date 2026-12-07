# คู่มือติดตั้ง NETLab บน server มหาวิทยาลัย (ติดตั้งครั้งแรก)

ระบบมี 2 ส่วน:
- **Frontend**: ไฟล์ static ใน `frontend/dist/` ที่ build จากเครื่องเรา บน server ไม่ต้องลง Node
- **Backend**: FastAPI (`main.py`) ที่ใช้ SQLite (`netlab.db`) และเรียก AI ผ่าน OpenRouter

nginx เป็นตัวรับคำขอทั้งหมด: ไฟล์หน้าเว็บส่งจาก `dist/` ส่วนทุก path ที่ขึ้นต้นด้วย `/api/` ส่งต่อไปที่ backend ซึ่งเปิดรับเฉพาะภายในเครื่อง (`127.0.0.1:8000`)

ไฟล์ในโฟลเดอร์นี้:

| ไฟล์ | ใช้ทำอะไร |
|---|---|
| `install.sh` | สคริปต์ติดตั้ง รันบน server ครั้งเดียวจบ (รันซ้ำได้ ไม่ลบ `netlab.db`/`.env`) |
| `verify-key.sh` | ตรวจว่า `OPENROUTER_API_KEY` ใน `.env` บน server ใช้ได้จริง — ไม่พิมพ์ค่าคีย์ออกมา |
| `nginx-netlab.conf` | config ของ nginx สำหรับโดเมนจริง + https |
| `nginx-netlab-ip.conf` | config ชั่วคราวสำหรับ http บน IP เปล่า — **login ใช้ไม่ได้** |
| `netlab-backend.service` | ให้ backend รันเองตอนเปิดเครื่อง และรีสตาร์ทเองถ้าล่ม |
| `env.example` | แม่แบบ `.env` |

---

## ติดตั้งแบบเร็ว (ใช้ `install.sh`)

ขั้นที่ 2–5 ด้านล่างรวมอยู่ใน `install.sh` แล้ว ทำแค่นี้:

```bash
# บนเครื่องเรา
npm --prefix frontend run build
ssh <user>@<server> 'mkdir -p /tmp/netlab'
scp main.py db.py session.py backup_db.py requirements.txt \
    deploy/install.sh deploy/env.example deploy/netlab-backend.service \
    deploy/nginx-netlab-ip.conf deploy/nginx-netlab.conf \
    <user>@<server>:/tmp/netlab/
scp -r frontend/dist <user>@<server>:/tmp/netlab/dist
```

```bash
# บน server — MODE=ip สำหรับ http บน IP, MODE=domain เมื่อมีโดเมน+ใบรับรองแล้ว
sudo MODE=ip bash /tmp/netlab/install.sh
```

สคริปต์จะสร้าง `.env` ให้โดยสุ่ม `SECRET_KEY` ใหม่ แต่ `OPENROUTER_API_KEY` ยังว่าง
ต้องเติมเอง (`sudo nano /opt/netlab/.env` แล้ว `sudo systemctl restart netlab-backend`)
AI Tutor จะใช้ไม่ได้จนกว่าจะเติมค่านี้

**เตือนเรื่อง `MODE=ip`:** โหมดนี้ใช้ทดสอบว่า server/nginx/backend/AI ทำงานได้เท่านั้น
Google Sign-In ใช้กับ IP + http ไม่ได้ (ดูขั้นที่ 0 ข้อ 1) นักศึกษาทุกคนจะเข้าได้แค่
โหมดผู้เยี่ยมชม ซึ่ง **ไม่บันทึกความคืบหน้าลงฐานข้อมูลเลย** ต้องมีโดเมน https ก่อน
ถึงจะเปิดให้ใช้จริงได้

---

## 0. สิ่งที่ต้องถามฝ่าย IT ก่อน

1. **ชื่อโดเมนและใบรับรอง HTTPS** เช่น `netlab.xxx.kmutnb.ac.th`
   - ข้อนี้จำเป็น: Google Sign-In ใช้กับ IP ตรงๆ ไม่ได้ และนอก localhost ต้องเป็น https เท่านั้น
2. **ระบบปฏิบัติการ** (คู่มือนี้เขียนสำหรับ Ubuntu/Debian) และสิทธิ์ `sudo`
3. **Python 3.10 ขึ้นไป**: โค้ดใช้ syntax ที่รุ่นต่ำกว่านี้รันไม่ได้
4. **Server ออกอินเทอร์เน็ตได้** ไปที่ `openrouter.ai` (AI Tutor) และ `www.googleapis.com` (ตรวจ token ตอน login)
   - firewall ของมหาวิทยาลัยมักบล็อก ถ้าโดนบล็อก login และ AI จะใช้ไม่ได้
5. **เปิดพอร์ต 80/443** ให้นักศึกษาเข้าถึง (เฉพาะในมหาวิทยาลัย หรือจากภายนอกด้วย)

## 1. เตรียมไฟล์บนเครื่องเรา

```bash
npm --prefix frontend run build
```

ไฟล์ที่ต้องอัปโหลด:
- `main.py`, `db.py`, `session.py`, `backup_db.py`, `requirements.txt`
- โฟลเดอร์ `frontend/dist/`

**ห้ามอัปโหลด**:
- `netlab.db`: ในเครื่องเรามีข้อมูลทดสอบ ส่วน server จะสร้างฐานข้อมูลใหม่ว่างๆ ให้เอง
- `.env` ของเครื่องเรา: ให้สร้างใหม่บน server ตามขั้นที่ 3
- `public/`, `node_modules/`, `backups/`

## 2. ติดตั้งบน server

```bash
sudo apt update && sudo apt install -y nginx python3 python3-venv
sudo useradd --system --home /opt/netlab --shell /usr/sbin/nologin netlab
sudo mkdir -p /opt/netlab/frontend /opt/netlab/backups
mkdir -p /tmp/netlab
```

อัปโหลดไฟล์จากเครื่องเรา (รันบนเครื่องเราในโฟลเดอร์โปรเจกต์ และแทน `<user>@<server>` ด้วยของจริง):

```bash
scp main.py db.py session.py backup_db.py requirements.txt <user>@<server>:/tmp/netlab/
scp -r frontend/dist <user>@<server>:/tmp/netlab/dist
```

กลับมาที่ server:

```bash
sudo cp /tmp/netlab/*.py /tmp/netlab/requirements.txt /opt/netlab/
sudo cp -r /tmp/netlab/dist /opt/netlab/frontend/dist
sudo python3 -m venv /opt/netlab/venv
sudo /opt/netlab/venv/bin/pip install -r /opt/netlab/requirements.txt
sudo chown -R netlab:netlab /opt/netlab
```

## 3. ตั้งค่า `.env`

คัดลอก `env.example` ไปไว้ที่ `/opt/netlab/.env` แล้วกรอกค่าให้ครบ:
- `OPENROUTER_API_KEY`
- `ALLOWED_ORIGINS` (ใส่โดเมนจริง)
- `SECRET_KEY`: สร้างใหม่บน server ด้วยคำสั่งด้านล่าง ห้ามใช้ค่าเดียวกับเครื่องเรา

```bash
python3 -c "import secrets; print(secrets.token_urlsafe(48))"
```

```bash
sudo chown netlab:netlab /opt/netlab/.env && sudo chmod 600 /opt/netlab/.env
```

## 4. เปิด backend

อัปโหลดไฟล์ในโฟลเดอร์ `deploy/` ไปที่ server ด้วย จากนั้นรันคำสั่งในขั้นที่ 4–5 ในโฟลเดอร์ที่เก็บไฟล์เหล่านั้น

```bash
sudo cp netlab-backend.service /etc/systemd/system/
sudo systemctl daemon-reload && sudo systemctl enable --now netlab-backend
curl -s http://127.0.0.1:8000/health
```

ต้องเห็น `"status":"ok"` และ `"model_ready":true` ถ้าไม่ขึ้นให้ดู log ด้วย `journalctl -u netlab-backend -n 50`

## 5. ตั้งค่า nginx

แก้ `netlab.example.ac.th` และ path ของใบรับรองใน `nginx-netlab.conf` ให้ตรงกับของจริง แล้วรัน:

```bash
sudo cp nginx-netlab.conf /etc/nginx/sites-available/netlab
sudo ln -s /etc/nginx/sites-available/netlab /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

## 6. เพิ่มโดเมนใน Google Cloud Console

ทำที่ Google Cloud Console > APIs & Services > Credentials > OAuth client
(`235099944918-3eak8o4...`) > **Authorized JavaScript origins**
แล้วเพิ่ม `https://<โดเมนจริง>`

ถ้าไม่ทำ ปุ่ม login จะขึ้น error `origin_mismatch` แบบเดียวกับที่เคยเจอบน localhost:5173 การเปลี่ยนแปลงอาจใช้เวลาไม่กี่นาทีถึงจะมีผล

## 7. ตรวจหลังติดตั้ง

1. เปิด `https://<โดเมน>/` แล้วหน้าแรกต้องขึ้น
2. Login ด้วยอีเมลมหาวิทยาลัย แล้วต้องพาไปหน้า "รายวิชาในหลักสูตร"
3. เข้า Lab 1 ทำ 1–2 ขั้น แล้วกด refresh ความคืบหน้าต้องยังอยู่
4. ถาม AI 1 ข้อ ต้องได้คำตอบ และไฟสถานะ AI ต้องเป็นสีเขียว
5. เปิด Dashboard ต้องเห็นเวลาฝึกของวันนี้

## 8. Backup อัตโนมัติ

สำรองทุกวันตอนตี 3 เก็บย้อนหลัง 30 วันใน `/opt/netlab/backups/` ให้รัน `sudo crontab -u netlab -e` แล้วเพิ่มบรรทัดนี้:

```
0 3 * * * cd /opt/netlab && /opt/netlab/venv/bin/python backup_db.py >> backups/backup.log 2>&1
```

ควร copy โฟลเดอร์ `backups/` ออกไปเก็บนอก server เป็นระยะด้วย

## อัปเดตเวอร์ชันในภายหลัง

**Frontend**: build ใหม่ อัปโหลดไปไว้ที่ `dist.new` ก่อน แล้วค่อยสลับ เพื่อไม่ให้นักศึกษาโหลดเจอไฟล์ที่ copy ไปแค่ครึ่งเดียว

```bash
cd /opt/netlab/frontend && sudo rm -rf dist.old && sudo mv dist dist.old && sudo mv dist.new dist
```

**Backend**: copy ไฟล์ `.py` ทับของเดิม แล้วรัน `sudo systemctl restart netlab-backend`
- ฐานข้อมูลจะปรับโครงสร้างให้เองตอน start และไม่ลบข้อมูลเดิม
- ควรรัน `backup_db.py` ก่อนอัปเดตทุกครั้ง

---

## บันทึกการติดตั้งจริง — 4 พ.ย. 2026

ติดตั้งครั้งแรกบนเซิร์ฟเวอร์ที่รายวิชาให้มา: **Ubuntu 24.04.5 LTS, `10.20.31.36`**
(Python 3.12.3, 2 cores, RAM 7.8 GB, ดิสก์ว่าง 32 GB) เข้าถึงได้จาก LAN
มหาวิทยาลัยเท่านั้น ใช้ `MODE=ip`

ผลตรวจหลังติดตั้ง:

| ตรวจ | ผล |
|---|---|
| 17 หน้า (6 หน้าหลัก + Lab 1–11) | 200 ทุกหน้า |
| `netlab-backend` | active, `model_ready:true` |
| server → openrouter.ai / googleapis.com | 200 / 200 — firewall มหาวิทยาลัยไม่บล็อก |
| เรียก OpenRouter จาก server จริง | HTTP 200, 1.4–1.5 วินาที |
| ตาราง DB | ครบ 5 ตาราง ว่าง และมีคอลัมน์ `completed_ever` |
| `/.env` `/main.py` `/db.py` `/session.py` `/netlab.db` `/backups/` `/.git/config` | 403 ทุกอัน |
| `/../.env`, `/%2e%2e/.env` | 403 / 400 |
| `/api/progress/{id}` ไม่มี token / token ปลอม | 422 / 401 |
| `/api/chat` ไม่มี token | 401 |

**สองเรื่องที่เจอตอนติดตั้งและแก้ไปแล้ว** (อยู่ในไฟล์ของโฟลเดอร์นี้แล้ว):

1. nginx ไม่ขึ้นเลยรอบแรก — `unknown directive "8}\.(js|css)$"` เพราะ nginx อ่าน
   `{8}` ใน regex ของกฎ cache เป็นวงเล็บเปิดบล็อก ต้องครอบ regex ทั้งก้อนด้วย
   `"..."` แก้แล้วทั้ง `nginx-netlab-ip.conf` และ `nginx-netlab.conf`
2. SQLite สร้าง `netlab.db` ด้วยสิทธิ์ 644 — ทุกบัญชีบนเครื่องอ่านชื่อ อีเมล และ
   ความคืบหน้าของนักศึกษาได้ nginx กันไว้แค่ทางเว็บ `install.sh` จึง `chmod 600`
   ให้ และตั้ง `backups/` เป็น 700

**ยังเปิดให้นักศึกษาใช้จริงไม่ได้** เพราะยังไม่มีโดเมน: บน `http://10.20.31.36`
Google Sign-In ใช้ไม่ได้ ทุกคนตกไปเป็นโหมดผู้เยี่ยมชม ซึ่ง `saveProgress()` ไม่ทำงาน
และ `/chat` ตอบ 401 เพราะไม่มี token — ไม่มีข้อมูลใดถึงฐานข้อมูลเลย
การติดตั้งรอบนี้จึงเป็นการพิสูจน์ว่าเครื่องของมหาวิทยาลัยรันระบบได้ ขั้นต่อไปคือ
ขอโดเมนกับใบรับรอง (ขั้นที่ 0) แล้วเปลี่ยนเป็น `MODE=domain`
