# คู่มือการตั้งค่าเพิ่มเติม (Nakkavat_025 Portfolio)

เว็บไซต์ของคุณถูกอัปเกรดและแยกโครงสร้างไฟล์เรียบร้อยแล้ว:
- `index.html` — โครงสร้างหน้าเว็บหลัก
- `css/style.css` — ธีม Minimal Lux ดำ-ทอง, Responsive, Animations
- `js/config.js` — ศูนย์รวมการตั้งค่า (Firebase, Cloudinary, อีเมลแอดมิน, ขนาดไฟล์)
- `js/utils.js` — ตัวช่วยความปลอดภัย, ตรวจชนิดไฟล์, YouTube/Drive embed, Toast, Confirm Modal
- `js/app.js` — ระบบ Login, อัปโหลดหลายรูปแบบ, CRUD Firestore, ค้นหา/กรอง/เรียงลำดับ, พรีวิวไฟล์
- `firestore.rules` — กฎความปลอดภัย Firestore (ก๊อปไปวางใน Firebase Console)

---

## ขั้นตอนที่ต้องไปกดเปิด/ตั้งค่าเพิ่ม (ใช้เวลา ~5 นาที)

### 1. กำหนดอีเมลแอดมินในโค้ด (ตั้งค่าให้แล้ว)
ในไฟล์ `js/config.js` ตั้งค่า `ADMIN_EMAILS` เป็นอีเมลของคุณเรียบร้อยแล้ว:
```js
export const ADMIN_EMAILS = [
    "nakkawatarumruek@gmail.com"
];
```

### 2. ตั้งค่า Firebase Console (https://console.firebase.google.com)
เลือกโปรเจกต์ **nakkavat025**:
1. **เปิด Google Sign-In**
   - ไปที่ **Authentication → Sign-in method → Add new provider → Google**
   - กด Enable, เลือก Support email ของคุณ แล้วกด Save
2. **เพิ่ม Authorized domains** (สำคัญเวลาอัปเว็บขึ้นออนไลน์)
   - ไปที่ **Authentication → Settings → Authorized domains**
   - เพิ่มโดเมนของคุณ (เช่น `yourname.netlify.app` หรือ `yourname.github.io`) ส่วน `localhost` มีอยู่แล้ว
3. **วาง Firestore Security Rules**
   - ไปที่ **Firestore Database → Rules**
   - ก๊อปเนื้อหาทั้งหมดจากไฟล์ `firestore.rules` (ใส่อีเมล `nakkawatarumruek@gmail.com` ให้แล้ว) ไปวางแล้วกด **Publish**
   - *หมายเหตุ:* ถ้าใช้ Email/Password แล้วบัญชีนั้นยังไม่ได้ Verify email ให้ยืนยันอีเมลก่อน หรือเปลี่ยนเงื่อนไข `request.auth.token.email_verified == true` ออกชั่วคราว
4. **ตั้งค่า Email Template (ลืมรหัสผ่าน)**
   - ไปที่ **Authentication → Templates → Password reset** เพื่อปรับข้อความภาษาไทยได้ตามต้องการ

### 3. ตั้งค่า Cloudinary Console (https://console.cloudinary.com)
1. **เปิดให้เปิดดู/ดาวน์โหลดไฟล์ PDF และ ZIP** *(สำคัญมาก ไม่งั้นเปิด PDF ไม่ได้)*
   - ไปที่ **Settings (รูปเฟือง) → Security**
   - ติ๊กเปิด **Allow delivery of PDF and ZIP files** แล้วกด Save
2. **เช็ค Upload Preset (`nakkavat_upload`)**
   - ไปที่ **Settings → Upload → Upload presets**
   - แก้ไข `nakkavat_upload` ให้ **Signing Mode** เป็น **Unsigned**
   - หากมีช่อง Allowed formats ให้เว้นว่าง (รองรับทุกนามสกุล) หรือระบุนามสกุลที่ต้องการใช้

### 4. การทดสอบในเครื่อง
เนื่องจากโค้ดใช้ ES Modules (`<script type="module">`) แนะนำให้เปิดผ่าน Local Server เช่น:
- Extension **Live Server** ใน VS Code
- หรือรันคำสั่ง `python -m http.server 8000` ในโฟลเดอร์ `d:\nakkavatSite` แล้วเปิด `http://localhost:8000`
*(การดับเบิลคลิกเปิดไฟล์ `index.html` แบบ `file://` อาจถูกเบราว์เซอร์บล็อก ES Modules และ Google Sign-In)*

### 5. ข้อแนะนำเพิ่มเติม
- อีเมลหน้า Profile ใน `index.html` อัปเดตเป็น `nakkawatarumruek@gmail.com` เรียบร้อยแล้ว
- หากต้องการเปลี่ยนรูปโปรไฟล์ แค่แทนที่ไฟล์ `profile.jpg` ด้วยรูปใหม่ชื่อเดียวกันได้เลย
- หากต้องการลบไฟล์จริงออกจาก Cloudinary อัตโนมัติตอนกดลบใบงาน ในอนาคตสามารถต่อ Cloudflare Worker / Firebase Cloud Functions เพื่อเก็บ `API Secret` ได้ (ห้ามใส่ `API Secret` ในโค้ดหน้าเว็บ)
