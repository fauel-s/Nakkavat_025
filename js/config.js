// =====================================================================
//  การตั้งค่าหลักของเว็บไซต์ (แก้ไขได้ที่ไฟล์นี้ไฟล์เดียว)
// =====================================================================

export const FIREBASE_CONFIG = {
    apiKey: "AIzaSyAeKsHAy46jaCB1s8MNY9MAvg81JZCc_y0",
    authDomain: "nakkavat025.firebaseapp.com",
    projectId: "nakkavat025",
    storageBucket: "nakkavat025.firebasestorage.app",
    messagingSenderId: "410717527740",
    appId: "1:410717527740:web:5bf44affd36ed515e73ab9"
};

// =====================================================================
//  รายชื่ออีเมลแอดมินที่ได้รับสิทธิ์จัดการใบงาน (พิมพ์ตัวเล็กทั้งหมด)
//  ตัวอย่าง: ["nakkawatarumruek@gmail.com"]
//  * สำคัญ: ต้องใส่ Gmail ที่ใช้กด "Sign in with Google" ด้วย
//  * และต้องตั้งค่า Firestore Security Rules ในไฟล์ firestore.rules ควบคู่กัน
// =====================================================================
export const ADMIN_EMAILS = [
    "nakkawatarumruek@gmail.com"
];

// =====================================================================
//  การตั้งค่า Cloudinary (ใช้ Upload Preset แบบ Unsigned)
//  หมายเหตุ: ใน Cloudinary Console -> Settings -> Security
//  ให้เปิด "Allow delivery of PDF and ZIP files" เพื่อให้อ่าน/โหลด PDF และ ZIP ได้
// =====================================================================
export const CLOUDINARY_CONFIG = {
    cloudName: "n6ugqytm",
    uploadPreset: "nakkavat_upload",
    folder: "nakkavat_assignments"
};

// =====================================================================
//  ข้อจำกัดการอัปโหลดไฟล์
// =====================================================================
export const UPLOAD_LIMITS = {
    maxFilesPerAssignment: 20,
    maxImageSize: 10 * 1024 * 1024,      // 10 MB ต่อรูป
    maxDocumentSize: 10 * 1024 * 1024,   // 10 MB ต่อไฟล์เอกสาร/บีบอัด (ข้อจำกัด Cloudinary Free)
    maxMediaSize: 50 * 1024 * 1024       // 50 MB ต่อไฟล์วิดีโอ/เสียง
};

export const ACCEPTED_EXTENSIONS = {
    image: ["jpg", "jpeg", "png", "webp", "gif"],
    pdf: ["pdf"],
    document: ["doc", "docx", "txt", "rtf", "odt", "md"],
    spreadsheet: ["xls", "xlsx", "csv", "ods"],
    presentation: ["ppt", "pptx", "odp"],
    archive: ["zip", "rar", "7z"],
    code: ["html", "css", "js", "ts", "json", "py", "php", "sql", "java", "c", "cpp"],
    video: ["mp4", "webm", "mov"],
    audio: ["mp3", "wav", "m4a", "ogg"]
};

export const DEFAULT_WEEKS = Array.from({ length: 15 }, (_, i) => `Week ${i + 1}`);
