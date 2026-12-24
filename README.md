# Nakkavat_025 | Digital Portfolio & Assignments

แฟ้มสะสมผลงานดิจิทัลและระบบจัดการใบงานออนไลน์ (Minimal Lux Theme)  
จัดทำโดย **นาย นัควัฒน์ อรุณฤกษ์** — สาขาเทคโนโลยีสารสนเทศ วิทยาลัยเทคนิคนครศรีธรรมราช

## ฟีเจอร์หลัก
- ดีไซน์ **Minimal Lux ดำ–ทอง** รองรับทั้งคอมพิวเตอร์และมือถือ (Mobile Drawer Menu)
- ฟอนต์ไทย **Prompt / Noto Sans Thai** คู่กับ **Playfair Display**
- ระบบ **Admin Login** (Email/Password, Google Sign-In, รีเซ็ตรหัสผ่าน, ตรวจสิทธิ์ `ADMIN_EMAILS`)
- ระบบอัปโหลดงานหลายรูปแบบผ่าน **Cloudinary**: รูปภาพ, PDF, เอกสาร Office, ZIP/RAR/7Z, ไฟล์โค้ด, วิดีโอ และเสียง
- รองรับพรีวิว **รูปภาพ (Lightbox), PDF, วิดีโอ, เสียง, YouTube และ Google Drive** ในหน้าเว็บ
- ค้นหา, กรองตามสัปดาห์/ประเภทไฟล์, เรียงลำดับ และสลับมุมมองการ์ด / รายการ

## โครงสร้างโปรเจกต์
- `index.html` — หน้าเว็บหลักและ Modals ทั้งหมด
- `week10-unit6.html` — ผลงานสัปดาห์ที่ 10 (หน่วยที่ 6: สไลด์สรุป, Use Case Diagram & Description ระบบการจองห้องออนไลน์)
- `css/style.css` — สไตล์ธีม Minimal Lux
- `js/config.js` — ตั้งค่า Firebase, Cloudinary, `ADMIN_EMAILS` และขีดจำกัดไฟล์
- `js/utils.js` — ตัวช่วยความปลอดภัย URL, จำแนกชนิดไฟล์, Toast และ Confirm Modal
- `js/app.js` — ระบบ Authentication, Uploader, CRUD Firestore และ UI logic
- `js/week10-unit6.js` — ข้อมูลสไลด์ แผนภาพ SVG และตาราง Use Case Description สัปดาห์ที่ 10
- `firestore.rules` — กฎความปลอดภัยสำหรับวางใน Firebase Console
- `SETUP_GUIDE.md` — คู่มือขั้นตอนการตั้งค่า Firebase และ Cloudinary

## การนำไปใช้งานบน GitHub Pages
1. เปิด **Settings → Pages → Build and deployment** ใน Repo `fauel-s/Nakkavat_025`
2. เลือก Branch **`main`** และโฟลเดอร์ **`/ (root)`** แล้วกด **Save**
3. นำโดเมน `fauel-s.github.io` ไปเพิ่มใน **Firebase Console → Authentication → Settings → Authorized domains**
4. เข้าเว็บไซต์ได้ที่: `https://fauel-s.github.io/Nakkavat_025/`
