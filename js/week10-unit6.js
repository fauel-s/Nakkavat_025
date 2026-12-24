// =====================================================================
//  สัปดาห์ที่ 10: หน่วยการเรียนรู้ที่ 6 การวิเคราะห์และออกแบบโปรแกรมทางธุรกิจ
//  กรณีศึกษาที่เลือก: 6.5 ระบบการจองห้องออนไลน์ (Online Room Booking System)
// =====================================================================

const SLIDES = [
    {
        badge: "COVER • SLIDE 01",
        title: "หน่วยการเรียนรู้ที่ 6",
        subtitle: "การวิเคราะห์และออกแบบโปรแกรมทางธุรกิจ",
        render: () => `
            <div class="text-center max-w-3xl mx-auto py-4">
                <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-champagne/15 border lux-border text-champagne-light text-xs mb-6">
                    <span>สัปดาห์ที่ 10</span>
                    <span>•</span>
                    <span>กรณีศึกษา: ระบบการจองห้องออนไลน์</span>
                </div>
                <h2 class="text-3xl sm:text-5xl font-semibold text-gold-gradient leading-tight mb-4">
                    การวิเคราะห์และออกแบบ<br>โปรแกรมทางธุรกิจ
                </h2>
                <p class="text-pearl-dim text-sm sm:text-base leading-relaxed mb-8">
                    เรียนรู้แนวคิดเชิงวัตถุ (Object-Oriented) เครื่องมือ Use Case Diagram และ Use Case Description
                    พร้อมนำมาออกแบบจริงกับ <strong class="text-pearl">ระบบการจองห้องออนไลน์ (Online Room Booking System)</strong>
                </p>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left max-w-2xl mx-auto">
                    <div class="p-3.5 rounded-xl bg-obsidian/70 border lux-border">
                        <p class="text-champagne text-xs font-medium">ผู้จัดทำ</p>
                        <p class="text-pearl text-sm mt-0.5">นาย นัควัฒน์ อรุณฤกษ์</p>
                    </div>
                    <div class="p-3.5 rounded-xl bg-obsidian/70 border lux-border">
                        <p class="text-champagne text-xs font-medium">สาขาวิชา</p>
                        <p class="text-pearl text-sm mt-0.5">เทคโนโลยีสารสนเทศ</p>
                    </div>
                    <div class="p-3.5 rounded-xl bg-obsidian/70 border lux-border">
                        <p class="text-champagne text-xs font-medium">สถานศึกษา</p>
                        <p class="text-pearl text-sm mt-0.5">วท.นครศรีธรรมราช</p>
                    </div>
                </div>
            </div>
        `
    },
    {
        badge: "CONCEPT • SLIDE 02",
        title: "หัวข้อการเรียนรู้ในหน่วยที่ 6",
        render: () => `
            <h2 class="text-2xl sm:text-3xl font-semibold text-pearl mb-6">โครงสร้างเนื้อหา <span class="text-champagne">หน่วยการเรียนรู้ที่ 6</span></h2>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="p-5 rounded-xl bg-obsidian/70 border lux-border">
                    <span class="text-champagne font-semibold text-xs">หัวข้อ 6.1</span>
                    <h3 class="text-pearl font-medium text-lg mt-1">แนวคิดเชิงวัตถุ (Object-Oriented)</h3>
                    <p class="text-pearl-dim text-sm mt-1.5 leading-relaxed">เปรียบเทียบการวิเคราะห์เชิงวัตถุกับแบบโครงสร้าง (Structured) พร้อมองค์ประกอบ Class, Object, Method, Encapsulation และ Inheritance</p>
                </div>
                <div class="p-5 rounded-xl bg-obsidian/70 border lux-border">
                    <span class="text-champagne font-semibold text-xs">หัวข้อ 6.2 – 6.4</span>
                    <h3 class="text-pearl font-medium text-lg mt-1">ตัวอย่างระบบทางธุรกิจ 3 ระบบ</h3>
                    <ul class="text-pearl-dim text-sm mt-1.5 space-y-1">
                        <li>• 6.2 ระบบร้านค้าปลีก (Seller / Producer / Customer)</li>
                        <li>• 6.3 ระบบจัดการคลินิกทันตกรรม (Admin / System)</li>
                        <li>• 6.4 ระบบห้องสมุด (Member / Librarian)</li>
                    </ul>
                </div>
                <div class="md:col-span-2 p-5 rounded-xl bg-champagne/10 border border-champagne/40">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <span class="text-champagne-light font-semibold text-xs">หัวข้อ 6.5 — ระบบที่เลือกนำมาจัดทำ</span>
                            <h3 class="text-pearl font-semibold text-xl mt-1">ระบบการจองห้องพักออนไลน์ (Booking / Reservation Online)</h3>
                        </div>
                        <span class="px-3 py-1 rounded-full text-xs bg-champagne text-obsidian font-medium">Selected Case Study</span>
                    </div>
                    <p class="text-pearl-dim text-sm mt-2">จัดทำ Use Case Diagram แบบโต้ตอบได้ และตาราง Use Case Description ครบทุกขั้นตอนทั้งฝั่งลูกค้า (Customer) และพนักงาน (Officer)</p>
                </div>
            </div>
        `
    },
    {
        badge: "6.1 OBJECT-ORIENTED • SLIDE 03",
        title: "คำศัพท์หลักของแนวคิดเชิงวัตถุ (OOP)",
        render: () => `
            <h2 class="text-2xl sm:text-3xl font-semibold text-pearl mb-2">6.1 แนวคิดเชิงวัตถุ <span class="text-champagne">(Object-Oriented)</span></h2>
            <p class="text-pearl-dim text-sm mb-5">คำศัพท์สำคัญที่ปรากฏในหน่วยการเรียนรู้ที่ 6 เพื่อใช้อธิบายและออกแบบโปรแกรมทางธุรกิจ</p>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
                ${[
                    ["Class / Class of Object", "กลุ่มหรือแม่แบบของวัตถุที่มีคุณสมบัติและพฤติกรรมคล้ายกัน"],
                    ["Abstract", "นามธรรม — มองเฉพาะสาระสำคัญที่จำเป็นต่อระบบ"],
                    ["States & Characteristic", "สถานะและคุณลักษณะ (ข้อมูลประจำวัตถุ เช่น สถานะห้องว่าง/จองแล้ว)"],
                    ["Behavior & Method", "พฤติกรรมและการทำงานที่วัตถุทำได้ เช่น จองห้อง ชำระเงิน"],
                    ["Encapsulate (Data)", "การห่อหุ้มข้อมูลไว้ภายใน เพื่อความปลอดภัยและควบคุมการเข้าถึง"],
                    ["Message", "การส่งข้อความ/คำสั่งสื่อสารระหว่างวัตถุในระบบ"],
                    ["Inheritance & Subclass", "การสืบทอดคุณสมบัติจากคลาสแม่สู่คลาสย่อย (เช่น Student/Teacher จาก Member)"],
                    ["Reusable", "นำกลับมาใช้ซ้ำได้ ลดเวลาในการพัฒนาและแก้ไขโปรแกรม"],
                    ["Structured vs OOP", "OOP จัดกลุ่มข้อมูลกับขั้นตอนไว้ด้วยกัน ต่างจากแบบโครงสร้างที่แยกส่วนกัน"]
                ].map(([term, desc]) => `
                    <div class="p-3.5 rounded-xl bg-obsidian/70 border lux-border">
                        <p class="text-champagne-light font-medium text-xs sm:text-sm">${term}</p>
                        <p class="text-pearl-dim text-xs mt-1 leading-relaxed">${desc}</p>
                    </div>
                `).join("")}
            </div>
        `
    },
    {
        badge: "UML TOOL • SLIDE 04",
        title: "Use Case Diagram คืออะไร?",
        render: () => `
            <h2 class="text-2xl sm:text-3xl font-semibold text-pearl mb-5">สัญลักษณ์หลักใน <span class="text-champagne">Use Case Diagram</span></h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div class="p-4 rounded-xl bg-obsidian/70 border lux-border flex items-start gap-3">
                    <span class="w-10 h-10 rounded-lg bg-champagne/15 text-champagne font-bold flex items-center justify-center shrink-0">A</span>
                    <div>
                        <h3 class="text-pearl font-medium">Actor (ผู้กระทำ / ผู้ใช้งาน)</h3>
                        <p class="text-pearl-dim text-xs mt-1 leading-relaxed">บุคคลหรือระบบภายนอกที่โต้ตอบกับระบบ เช่น Customer, Officer</p>
                    </div>
                </div>
                <div class="p-4 rounded-xl bg-obsidian/70 border lux-border flex items-start gap-3">
                    <span class="w-10 h-10 rounded-full border-2 border-champagne bg-champagne/10 text-champagne text-xs font-bold flex items-center justify-center shrink-0">UC</span>
                    <div>
                        <h3 class="text-pearl font-medium">Use Case (กรณีใช้งาน)</h3>
                        <p class="text-pearl-dim text-xs mt-1 leading-relaxed">วงรีแทนหน้าที่หรือฟังก์ชันที่ระบบให้บริการ เช่น จองห้องพัก ชำระเงิน</p>
                    </div>
                </div>
                <div class="p-4 rounded-xl bg-obsidian/70 border lux-border flex items-start gap-3">
                    <span class="w-10 h-10 rounded-lg border-2 border-sky-400/70 bg-sky-500/10 text-sky-300 text-[10px] font-bold flex items-center justify-center shrink-0">inc</span>
                    <div>
                        <h3 class="text-sky-300 font-medium">&lt;&lt;include&gt;&gt; (รวมอยู่ด้วยเสมอ)</h3>
                        <p class="text-pearl-dim text-xs mt-1 leading-relaxed">เส้นประชี้ไปยัง Use Case ที่จำเป็นต้องทำงานร่วมด้วยทุกครั้ง</p>
                    </div>
                </div>
                <div class="p-4 rounded-xl bg-obsidian/70 border lux-border flex items-start gap-3">
                    <span class="w-10 h-10 rounded-lg border-2 border-emerald-400/70 bg-emerald-500/10 text-emerald-300 text-[10px] font-bold flex items-center justify-center shrink-0">ext</span>
                    <div>
                        <h3 class="text-emerald-300 font-medium">&lt;&lt;extend&gt;&gt; (ส่วนขยายเพิ่มเติม)</h3>
                        <p class="text-pearl-dim text-xs mt-1 leading-relaxed">เส้นประแสดงการทำงานเสริมที่เกิดขึ้นเมื่อตรงตามเงื่อนไขที่กำหนด</p>
                    </div>
                </div>
            </div>
        `
    },
    {
        badge: "UML TOOL • SLIDE 05",
        title: "Use Case Description คืออะไร?",
        render: () => `
            <h2 class="text-2xl sm:text-3xl font-semibold text-pearl mb-3">ตาราง <span class="text-champagne">Use Case Description</span></h2>
            <p class="text-pearl-dim text-sm mb-5">ใช้อธิบายลำดับขั้นตอนการทำงานจริงระหว่างผู้ใช้งานกับระบบในแต่ละ Use Case เพื่อให้ทีมพัฒนาเข้าใจตรงกัน</p>
            <div class="rounded-xl overflow-hidden border lux-border">
                <div class="grid grid-cols-2 bg-champagne/20 text-champagne-light text-xs sm:text-sm font-medium">
                    <div class="p-3 border-r lux-border">Actor Action (การกระทำของผู้ใช้)</div>
                    <div class="p-3">System Response (การตอบสนองของระบบ)</div>
                </div>
                <div class="grid grid-cols-2 text-xs sm:text-sm bg-obsidian/70 border-t border-white/10">
                    <div class="p-3 border-r border-white/10 text-pearl">1. ผู้ใช้งานสั่งทำงานหรือกรอกข้อมูล</div>
                    <div class="p-3 text-pearl-dim">—</div>
                </div>
                <div class="grid grid-cols-2 text-xs sm:text-sm bg-obsidian/40 border-t border-white/10">
                    <div class="p-3 border-r border-white/10 text-pearl-dim">—</div>
                    <div class="p-3 text-pearl">2. ระบบแสดงหน้าจอ/ตรวจสอบความถูกต้อง</div>
                </div>
                <div class="grid grid-cols-2 text-xs sm:text-sm bg-obsidian/70 border-t border-white/10">
                    <div class="p-3 border-r border-white/10 text-pearl">3. ผู้ใช้งานกดยืนยันรายการ</div>
                    <div class="p-3 text-pearl-dim">—</div>
                </div>
                <div class="grid grid-cols-2 text-xs sm:text-sm bg-obsidian/40 border-t border-white/10">
                    <div class="p-3 border-r border-white/10 text-pearl-dim">—</div>
                    <div class="p-3 text-pearl">4. ระบบบันทึกข้อมูลและแสดงผลลัพธ์</div>
                </div>
            </div>
        `
    },
    {
        badge: "EXAMPLES • SLIDE 06",
        title: "เปรียบเทียบ 4 ระบบตัวอย่างในหน่วยที่ 6",
        render: () => `
            <h2 class="text-2xl sm:text-3xl font-semibold text-pearl mb-5">ภาพรวมระบบตัวอย่างใน <span class="text-champagne">หน่วยที่ 6</span></h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm">
                <div class="p-4 rounded-xl bg-obsidian/70 border lux-border">
                    <span class="text-xs text-champagne">6.2 ระบบร้านค้าปลีก</span>
                    <p class="text-pearl font-medium mt-1">Actor: Retail Customer, Producer, Seller</p>
                    <p class="text-pearl-dim text-xs mt-1">ครอบคลุม Retail Selling, Large Volume Buying, Inventory Monitoring, Urgent Buying, Receiving Orders</p>
                </div>
                <div class="p-4 rounded-xl bg-obsidian/70 border lux-border">
                    <span class="text-xs text-champagne">6.3 ระบบจัดการคลินิกทันตกรรม</span>
                    <p class="text-pearl font-medium mt-1">Actor: Admin, System</p>
                    <p class="text-pearl-dim text-xs mt-1">ครอบคลุม Log in, Create Profile, Symptom Record, Create Patient Card, Appointments, Receipt, Checking Charges</p>
                </div>
                <div class="p-4 rounded-xl bg-obsidian/70 border lux-border">
                    <span class="text-xs text-champagne">6.4 ระบบห้องสมุด</span>
                    <p class="text-pearl font-medium mt-1">Actor: Member (Student/Teacher), Librarian</p>
                    <p class="text-pearl-dim text-xs mt-1">ครอบคลุม Borrow Book, Checking Member, Return Book, Checking Period Borrowed, Calculation Fine</p>
                </div>
                <div class="p-4 rounded-xl bg-champagne/15 border border-champagne/50">
                    <span class="text-xs text-champagne-light font-semibold">6.5 ระบบการจองห้องพักออนไลน์ ★ เลือกใช้</span>
                    <p class="text-pearl font-medium mt-1">Actor: Customer (ลูกค้า), Officer (พนักงาน)</p>
                    <p class="text-pearl-dim text-xs mt-1">ครอบคลุม Checking, Reservation, Payment, Type of Payment, Login System, Reservation Management, Reservation Status</p>
                </div>
            </div>
        `
    },
    {
        badge: "CASE STUDY 6.5 • SLIDE 07",
        title: "ระบบที่เลือก: ระบบการจองห้องออนไลน์",
        render: () => `
            <h2 class="text-2xl sm:text-3xl font-semibold text-pearl mb-3">6.5 <span class="text-gold-gradient">ระบบการจองห้องออนไลน์</span></h2>
            <p class="text-pearl-dim text-sm mb-5">Booking Online / Reservation Online — ออกแบบเพื่ออำนวยความสะดวกให้ลูกค้าจองห้องพักได้ตลอด 24 ชั่วโมง และให้พนักงานตรวจสอบจัดการได้อย่างเป็นระบบ</p>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div class="p-5 rounded-xl bg-obsidian/70 border lux-border">
                    <p class="text-champagne text-2xl font-serif font-semibold">01</p>
                    <h3 class="text-pearl font-medium mt-2">ลดขั้นตอนงานกระดาษ</h3>
                    <p class="text-pearl-dim text-xs mt-1 leading-relaxed">ลูกค้าตรวจสอบห้องว่างและเลือกประเภท/จำนวนห้องพักได้เองผ่านหน้าเว็บ</p>
                </div>
                <div class="p-5 rounded-xl bg-obsidian/70 border lux-border">
                    <p class="text-champagne text-2xl font-serif font-semibold">02</p>
                    <h3 class="text-pearl font-medium mt-2">ชำระเงินหลายช่องทาง</h3>
                    <p class="text-pearl-dim text-xs mt-1 leading-relaxed">รองรับทั้งโอนเงินผ่านธนาคาร และบัตรเครดิต พร้อมพิมพ์หลักฐานการชำระเงิน</p>
                </div>
                <div class="p-5 rounded-xl bg-obsidian/70 border lux-border">
                    <p class="text-champagne text-2xl font-serif font-semibold">03</p>
                    <h3 class="text-pearl font-medium mt-2">ติดตามสถานะเรียลไทม์</h3>
                    <p class="text-pearl-dim text-xs mt-1 leading-relaxed">พนักงานตรวจสอบรายละเอียด เช็กสถานะการจอง และยืนยันห้องพักได้รวดเร็ว</p>
                </div>
            </div>
        `
    },
    {
        badge: "ACTORS & USE CASES • SLIDE 08",
        title: "ผู้ใช้งานและฟังก์ชันของระบบการจองห้องออนไลน์",
        render: () => `
            <h2 class="text-2xl sm:text-3xl font-semibold text-pearl mb-5">Actors และ <span class="text-champagne">Use Cases ทั้งหมด</span></h2>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div class="p-5 rounded-xl bg-obsidian/70 border lux-border">
                    <div class="flex items-center gap-3 mb-3">
                        <span class="px-3 py-1 rounded-full text-xs font-medium bg-sky-500/20 text-sky-300 border border-sky-400/30">Actor 1</span>
                        <h3 class="text-pearl font-semibold text-lg">ลูกค้า (Customer)</h3>
                    </div>
                    <ul class="space-y-2 text-sm text-pearl-dim">
                        <li>• <strong class="text-pearl">ลงทะเบียน / ระบบสมาชิก</strong> (Register / Login System)</li>
                        <li>• <strong class="text-pearl">ตรวจสอบห้องพักว่าง</strong> (Checking / Room Available)</li>
                        <li>• <strong class="text-pearl">จองห้องพัก</strong> (Reservation)</li>
                        <li>• <strong class="text-pearl">การชำระเงิน</strong> (Payment)</li>
                        <li>• <strong class="text-pearl">เลือกรูปแบบการชำระเงิน</strong> (โอนเงิน / บัตรเครดิต)</li>
                    </ul>
                </div>
                <div class="p-5 rounded-xl bg-obsidian/70 border lux-border">
                    <div class="flex items-center gap-3 mb-3">
                        <span class="px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">Actor 2</span>
                        <h3 class="text-pearl font-semibold text-lg">พนักงาน (Officer)</h3>
                    </div>
                    <ul class="space-y-2 text-sm text-pearl-dim">
                        <li>• <strong class="text-pearl">การจัดการห้องพัก</strong> (Reservation Management)</li>
                        <li>• <strong class="text-pearl">เช็กสถานะการจอง</strong> (Reservation Status)</li>
                        <li>• <strong class="text-pearl">ตรวจสอบการชำระเงิน</strong> (Payment Verification)</li>
                        <li>• <strong class="text-pearl">เข้าสู่ระบบพนักงาน</strong> (Login System)</li>
                    </ul>
                </div>
            </div>
        `
    },
    {
        badge: "RELATIONSHIPS • SLIDE 09",
        title: "ความสัมพันธ์ใน Use Case Diagram",
        render: () => `
            <h2 class="text-2xl sm:text-3xl font-semibold text-pearl mb-4">สรุปความสัมพันธ์ <span class="text-champagne">&lt;&lt;include&gt;&gt; / &lt;&lt;extend&gt;&gt;</span></h2>
            <div class="space-y-3 text-sm mb-6">
                <div class="p-3.5 rounded-xl bg-obsidian/70 border border-sky-400/30 flex flex-wrap items-center justify-between gap-2">
                    <span class="text-pearl">การชำระเงิน (Payment) <span class="text-sky-300 font-medium">&lt;&lt;include&gt;&gt;</span> ระบบสมาชิก (Login system)</span>
                    <span class="text-xs text-pearl-dim">ต้องเข้าสู่ระบบก่อนชำระเงิน</span>
                </div>
                <div class="p-3.5 rounded-xl bg-obsidian/70 border border-emerald-400/30 flex flex-wrap items-center justify-between gap-2">
                    <span class="text-pearl">ระบบสมาชิก (Login system) <span class="text-emerald-300 font-medium">&lt;&lt;extend&gt;&gt;</span> ตรวจสอบห้องพัก / การจัดการห้องพัก</span>
                    <span class="text-xs text-pearl-dim">เชื่อมขยายตามสิทธิ์ผู้ใช้</span>
                </div>
                <div class="p-3.5 rounded-xl bg-obsidian/70 border border-emerald-400/30 flex flex-wrap items-center justify-between gap-2">
                    <span class="text-pearl">การชำระเงิน (Payment) <span class="text-emerald-300 font-medium">&lt;&lt;extend&gt;&gt;</span> รูปแบบการชำระเงิน (Type of Payment)</span>
                    <span class="text-xs text-pearl-dim">เลือกวิธีชำระได้หลายแบบ</span>
                </div>
                <div class="p-3.5 rounded-xl bg-obsidian/70 border border-sky-400/30 flex flex-wrap items-center justify-between gap-2">
                    <span class="text-pearl">โอนเงินผ่านธนาคาร / บัตรเครดิต <span class="text-sky-300 font-medium">&lt;&lt;include&gt;&gt;</span> รูปแบบการชำระเงิน</span>
                    <span class="text-xs text-pearl-dim">แก้คำซ้ำจากสไลด์ 28 ให้ตรงสไลด์ 32</span>
                </div>
            </div>
            <div class="text-center no-print">
                <button type="button" data-jump-tab="diagram" class="btn-gold px-5 py-2.5 rounded-xl text-sm cursor-pointer">เปิดดู Use Case Diagram แบบเต็มโต้ตอบได้ →</button>
            </div>
        `
    },
    {
        badge: "PROCESS FLOW • SLIDE 10",
        title: "ลำดับขั้นตอนตั้งแต่ต้นจนจบ (Booking Flow)",
        render: () => `
            <h2 class="text-2xl sm:text-3xl font-semibold text-pearl mb-6">ขั้นตอนการทำงานหลัก <span class="text-champagne">6 ขั้นตอน</span></h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-sm">
                ${[
                    ["1", "ลงทะเบียน / เข้าสู่ระบบ", "Customer กรอกข้อมูล ยืนยันความถูกต้อง และเปิดบัญชีสมาชิก"],
                    ["2", "ตรวจสอบห้องพักว่าง", "Customer เลือกดูข้อมูล สถานะ และจำนวนห้องว่าง"],
                    ["3", "จองห้องพัก", "เลือกวันเข้าพัก จำนวนผู้เข้าพัก ประเภท และจำนวนห้อง"],
                    ["4", "ชำระเงิน", "เลือกโอนเงินผ่านธนาคาร หรือบัตรเครดิต พร้อมพิมพ์ใบยืนยัน"],
                    ["5", "พนักงานจัดการการจอง", "Officer ตรวจสอบรายละเอียดที่ลูกค้าจองและยืนยันข้อมูล"],
                    ["6", "เช็กสถานะการจอง", "อัปเดตสถานะห้องและรายการจองให้เป็นปัจจุบัน"]
                ].map(([no, title, desc]) => `
                    <div class="p-4 rounded-xl bg-obsidian/70 border lux-border">
                        <span class="inline-flex w-7 h-7 rounded-full bg-champagne text-obsidian font-semibold text-xs items-center justify-center mb-2">${no}</span>
                        <h3 class="text-pearl font-medium">${title}</h3>
                        <p class="text-pearl-dim text-xs mt-1 leading-relaxed">${desc}</p>
                    </div>
                `).join("")}
            </div>
            <div class="mt-5 text-center no-print">
                <button type="button" data-jump-tab="description" class="btn-ghost px-5 py-2 rounded-xl text-xs cursor-pointer">ดูตาราง Use Case Description ทั้ง 6 ตาราง →</button>
            </div>
        `
    },
    {
        badge: "IMPROVEMENT • SLIDE 11",
        title: "ข้อเสนอแนะในการปรับปรุงจากต้นฉบับ",
        render: () => `
            <h2 class="text-2xl sm:text-3xl font-semibold text-pearl mb-4">จุดที่ตรวจพบและ <span class="text-champagne">ปรับปรุงให้สมบูรณ์ขึ้น</span></h2>
            <div class="space-y-3 text-sm">
                <div class="p-4 rounded-xl bg-obsidian/70 border border-amber-400/35">
                    <h3 class="text-amber-200 font-medium">1. แก้ชื่อช่องทางชำระเงินซ้ำในแผนภาพ (สไลด์ 28)</h3>
                    <p class="text-pearl-dim text-xs mt-1 leading-relaxed">ต้นฉบับเขียน “แบบการโอนเงิน (Tranfer)” ซ้ำกันทั้งสองวงรี จึงปรับเป็น <strong>โอนเงินผ่านธนาคาร (Bank Transfer)</strong> และ <strong>บัตรเครดิต (Credit Card)</strong> ให้ตรงกับตารางในสไลด์ 32</p>
                </div>
                <div class="p-4 rounded-xl bg-obsidian/70 border lux-border">
                    <h3 class="text-champagne-light font-medium">2. เพิ่ม Use Case Description สำหรับ “เช็กสถานะการจอง”</h3>
                    <p class="text-pearl-dim text-xs mt-1 leading-relaxed">แผนภาพสไลด์ 28 มีวงรี Reservation Status ของพนักงาน แต่ไม่มีตารางอธิบายในสไลด์ 29–33 จึงเพิ่ม UC-06 ให้ครบถ้วน</p>
                </div>
                <div class="p-4 rounded-xl bg-obsidian/70 border lux-border">
                    <h3 class="text-champagne-light font-medium">3. แนวคิดพัฒนาต่อเป็นระบบจริง</h3>
                    <p class="text-pearl-dim text-xs mt-1 leading-relaxed">เพิ่มการแนบสลิปโอนเงิน, ระบบล็อกห้องพักชั่วคราวกันจองซ้อน (Double Booking) และการแจ้งเตือนยืนยันการจองทางอีเมล</p>
                </div>
            </div>
        `
    },
    {
        badge: "SUMMARY • SLIDE 12",
        title: "สรุปหน่วยการเรียนรู้ที่ 6",
        render: () => `
            <div class="text-center max-w-2xl mx-auto py-4">
                <span class="inline-flex px-3 py-1 rounded-full text-xs bg-champagne/15 text-champagne-light border lux-border mb-4">สรุปท้ายบท</span>
                <h2 class="text-3xl sm:text-4xl font-semibold text-gold-gradient mb-4">ความสำคัญของการออกแบบก่อนเขียนโค้ด</h2>
                <p class="text-pearl-dim text-sm sm:text-base leading-relaxed mb-7">
                    การใช้ <strong class="text-pearl">Use Case Diagram</strong> ช่วยให้เห็นภาพรวมขอบเขตของระบบและผู้ใช้งานชัดเจน
                    ส่วน <strong class="text-pearl">Use Case Description</strong> ช่วยอธิบายขั้นตอนการโต้ตอบอย่างละเอียด
                    ทำให้การพัฒนา <strong class="text-pearl">ระบบการจองห้องออนไลน์</strong> ลดความผิดพลาดและต่อยอดได้ง่าย
                </p>
                <div class="flex flex-wrap justify-center gap-3 no-print">
                    <button type="button" data-jump-tab="diagram" class="btn-gold px-5 py-2.5 rounded-xl text-sm cursor-pointer">ดู Use Case Diagram</button>
                    <button type="button" data-jump-tab="description" class="btn-ghost px-5 py-2.5 rounded-xl text-sm cursor-pointer">ดู Use Case Description</button>
                </div>
            </div>
        `
    }
];

// =====================================================================
//  Use Case Diagram Data (Exact from Slide 28 + fixed Credit Card label)
// =====================================================================

const DIAGRAM_NODES = {
    "actor-customer": {
        type: "Actor",
        title: "ลูกค้า (Customer)",
        desc: "ผู้ใช้งานฝั่งลูกค้า สามารถตรวจสอบห้องพักว่าง จองห้องพัก ชำระเงิน ลงทะเบียน/เข้าสู่ระบบสมาชิก และเลือกช่องทางการชำระเงินได้",
        jumpDescId: "UC-01"
    },
    "actor-officer": {
        type: "Actor",
        title: "พนักงาน (Officer)",
        desc: "ผู้ดูแลฝั่งโรงแรม/ที่พัก ตรวจสอบรายการชำระเงิน จัดการและยืนยันการจองห้องพัก รวมถึงเช็กสถานะการจองของลูกค้า",
        jumpDescId: "UC-05"
    },
    "uc-checking": {
        type: "Use Case",
        title: "ตรวจสอบห้องพัก (Checking)",
        desc: "ให้ลูกค้าตรวจสอบข้อมูล สถานะ และจำนวนห้องพักที่ยังว่างอยู่ เชื่อมขยายจากระบบสมาชิก",
        jumpDescId: "UC-02"
    },
    "uc-reservation": {
        type: "Use Case",
        title: "จองห้องพัก (Reservation)",
        desc: "ลูกค้าเลือกวันที่เข้าพัก จำนวนผู้เข้าพัก ประเภทห้อง และจำนวนห้อง ระบบแสดงรายละเอียดการจองและหลักฐานบัญชีชำระเงิน",
        jumpDescId: "UC-03"
    },
    "uc-payment": {
        type: "Use Case",
        title: "การชำระเงิน (Payment)",
        desc: "ลูกค้าชำระค่าห้องพักโดยต้องผ่านระบบสมาชิก (<<include>> Login system) และเชื่อมกับพนักงานเพื่อตรวจสอบยอด พร้อมเลือกรูปแบบการชำระเงิน (<<extend>>)",
        jumpDescId: "UC-04"
    },
    "uc-login": {
        type: "Use Case",
        title: "ระบบสมาชิก (Login / Register)",
        desc: "จัดการการลงทะเบียนและยืนยันตัวตนก่อนเข้าใช้งานการชำระเงิน การตรวจสอบห้องพัก และงานจัดการของพนักงาน",
        jumpDescId: "UC-01"
    },
    "uc-management": {
        type: "Use Case",
        title: "การจัดการห้องพัก (Reservation Management)",
        desc: "พนักงานตรวจสอบและจัดการรายละเอียดการจองห้องพักตามที่ลูกค้าส่งเข้ามา พร้อมกดยืนยันข้อมูล",
        jumpDescId: "UC-05"
    },
    "uc-paytype": {
        type: "Use Case",
        title: "รูปแบบการชำระเงิน (Type of Payment)",
        desc: "ส่วนขยายของการชำระเงิน ให้ลูกค้าเลือกช่องทางที่สะดวก ได้แก่ โอนเงินผ่านธนาคาร หรือ บัตรเครดิต",
        jumpDescId: "UC-04"
    },
    "uc-transfer": {
        type: "Use Case",
        title: "โอนเงินผ่านธนาคาร (Bank Transfer)",
        desc: "ช่องทางชำระเงินด้วยการโอนผ่านบัญชีธนาคาร (<<include>> กับรูปแบบการชำระเงิน)",
        jumpDescId: "UC-04"
    },
    "uc-credit": {
        type: "Use Case",
        title: "บัตรเครดิต (Credit Card)",
        desc: "ช่องทางชำระเงินผ่านบัตรเครดิต — แก้ไขจากคำซ้ำ 'แบบการโอนเงิน (Tranfer)' ในสไลด์ 28 ให้ตรงกับสไลด์ 32",
        jumpDescId: "UC-04"
    },
    "uc-status": {
        type: "Use Case",
        title: "เช็กสถานะการจอง (Reservation Status)",
        desc: "พนักงานตรวจสอบสถานะรายการจองห้องพัก (รอชำระ / ชำระแล้ว / ยืนยันแล้ว / ยกเลิก)",
        jumpDescId: "UC-06"
    }
};

const DIAGRAM_EDGES = [
    // Associations (solid)
    { from: "actor-customer", to: "uc-checking", kind: "assoc" },
    { from: "actor-customer", to: "uc-reservation", kind: "assoc" },
    { from: "actor-customer", to: "uc-payment", kind: "assoc" },
    { from: "actor-officer", to: "uc-payment", kind: "assoc" },
    { from: "actor-officer", to: "uc-management", kind: "assoc" },
    { from: "actor-officer", to: "uc-status", kind: "assoc" },
    // <<include>> & <<extend>> (dashed with arrows)
    { from: "uc-payment", to: "uc-login", kind: "include", label: "<<include>>" },
    { from: "uc-login", to: "uc-checking", kind: "extend", label: "<<extend>>" },
    { from: "uc-login", to: "uc-management", kind: "extend", label: "<<extend>>" },
    { from: "uc-payment", to: "uc-paytype", kind: "extend", label: "<<extend>>" },
    { from: "uc-transfer", to: "uc-paytype", kind: "include", label: "<<include>>" },
    { from: "uc-credit", to: "uc-paytype", kind: "include", label: "<<include>>" }
];

// =====================================================================
//  Use Case Descriptions (Faithful transcription of Slides 29–33 + UC-06)
// =====================================================================

const USE_CASE_DESCRIPTIONS = [
    {
        id: "UC-01",
        actor: "Customer",
        actorLabel: "Customer (ลูกค้า)",
        name: "ลงทะเบียน / ระบบสมาชิก (Register / Log in)",
        source: "อ้างอิงสไลด์ที่ 29",
        precondition: "ผู้ใช้เข้าสู่หน้าเว็บไซต์ระบบการจองห้องออนไลน์",
        postcondition: "ระบบสร้าง/ยืนยันบัญชีสมาชิกเสร็จสิ้น พร้อมเข้าใช้งานขั้นตอนถัดไป",
        relation: "<<include>> จากการชำระเงิน • <<extend>> ไปตรวจสอบ/จัดการห้อง",
        steps: [
            ["1. ผู้ใช้เข้าสู่หน้าเว็บไซต์ของโรงแรม และเลือกลงทะเบียน", ""],
            ["", "2. ระบบแสดงหน้าจอให้กรอกข้อมูล"],
            ["3. ผู้ใช้กรอกข้อมูลและเลือกตรวจสอบข้อมูล", ""],
            ["", "4. ระบบแสดงผลการกรอกข้อมูลและให้ผู้ใช้งานยืนยันข้อมูล"],
            ["5. ผู้ใช้เลือกข้อมูลถูกต้อง", ""],
            ["", "6. ระบบแสดงผลการลงทะเบียนเสร็จสิ้น"]
        ]
    },
    {
        id: "UC-02",
        actor: "Customer",
        actorLabel: "Customer (ลูกค้า)",
        name: "ตรวจสอบห้องพักว่าง (Room Available / Checking)",
        source: "อ้างอิงสไลด์ที่ 30",
        precondition: "ผู้ใช้เข้าสู่ระบบและเปิดดูรายการห้องพัก",
        postcondition: "ผู้ใช้ทราบรายละเอียดและจำนวนห้องว่างที่สามารถจองได้",
        relation: "<<extend>> จากระบบสมาชิก",
        steps: [
            ["1. ผู้ใช้เข้าสู่ระบบและเลือกข้อมูลห้องพัก", ""],
            ["", "2. ระบบแสดงข้อมูลและสถานะ"],
            ["3. ผู้ใช้เลือกตรวจสอบสถานะห้องว่าง", ""],
            ["", "4. ระบบแสดงรายการจำนวนห้องว่าง"]
        ]
    },
    {
        id: "UC-03",
        actor: "Customer",
        actorLabel: "Customer (ลูกค้า)",
        name: "จองห้องพัก (Reservation)",
        source: "อ้างอิงสไลด์ที่ 31",
        precondition: "มีห้องพักว่างตรงตามวันที่และประเภทที่ลูกค้าต้องการ",
        postcondition: "ระบบบันทึกรายการจองและแสดงหลักฐานบัญชีสำหรับชำระเงิน",
        relation: "Association กับ Customer",
        steps: [
            ["1. ผู้ใช้เลือกข้อมูลห้องพักที่ต้องการจอง", ""],
            ["   1.1 ผู้ใช้เลือกวันที่เข้าพัก และจำนวนผู้เข้าพัก", ""],
            ["   1.2 ผู้ใช้เลือกประเภทห้องพัก", ""],
            ["   1.3 ผู้ใช้เลือกจำนวนห้องพักที่ต้องการจอง", ""],
            ["", "2. ระบบแสดงข้อมูลที่ผู้ใช้เลือก"],
            ["3. ผู้ใช้เลือกจองห้องพัก", ""],
            ["", "4. ระบบแสดงข้อมูลการจอง"],
            ["", "   4.1 ระบบแสดงหลักฐานบัญชีชำระเงิน"]
        ]
    },
    {
        id: "UC-04",
        actor: "Customer",
        actorLabel: "Customer (ลูกค้า) & Officer (พนักงาน)",
        name: "การชำระเงิน (Payment)",
        source: "อ้างอิงสไลด์ที่ 32",
        precondition: "ลูกค้ามีรายการจองและเข้าสู่ระบบสมาชิกเรียบร้อยแล้ว",
        postcondition: "ระบบแสดงข้อมูลการชำระเงินพร้อมให้พิมพ์หลักฐาน",
        relation: "<<include>> ระบบสมาชิก • <<extend>> รูปแบบการชำระเงิน",
        steps: [
            ["1. ผู้ใช้เลือกหัวข้อชำระเงิน", ""],
            ["", "2. ระบบแสดงยอดเงินที่ต้องชำระ"],
            ["", "   2.1 ระบบแสดงช่องทางการชำระ โอนเงินผ่านธนาคาร หรือบัตรเครดิต"],
            ["3. ผู้ใช้เลือกช่องทางการชำระเงิน", ""],
            ["4. ผู้ใช้กดยืนยันการเลือกชำระเงิน", ""],
            ["", "5. ระบบแสดงข้อมูลการชำระเงินพร้อมพิมพ์ข้อมูล"]
        ]
    },
    {
        id: "UC-05",
        actor: "Officer",
        actorLabel: "Officer (พนักงาน)",
        name: "การจัดการห้องพัก (Reservation Management)",
        source: "อ้างอิงสไลด์ที่ 33",
        precondition: "พนักงานเข้าสู่ระบบด้วยบัญชีที่มีสิทธิ์ Officer",
        postcondition: "ข้อมูลการจองห้องพักได้รับการตรวจสอบและยืนยันเรียบร้อย",
        relation: "<<extend>> จากระบบสมาชิก",
        steps: [
            ["1. พนักงานเข้าสู่ระบบการตรวจสอบห้องพัก", ""],
            ["", "2. ระบบแสดงรายละเอียดที่ลูกค้าจอง"],
            ["3. พนักงานตรวจสอบและจัดการข้อมูลตามที่ลูกค้าจอง", ""],
            ["", "4. ระบบแสดงการยืนยันที่ลูกค้าจอง"],
            ["5. พนักงานยืนยันข้อมูล", ""]
        ]
    },
    {
        id: "UC-06",
        actor: "Officer",
        actorLabel: "Officer (พนักงาน)",
        name: "เช็กสถานะการจอง (Reservation Status)",
        source: "เรียบเรียงเพิ่มให้ครบตามแผนภาพสไลด์ที่ 28",
        precondition: "พนักงานเข้าสู่ระบบจัดการห้องพักและมีรายการจองในฐานข้อมูล",
        postcondition: "พนักงานทราบสถานะล่าสุดของรายการจอง (รอชำระ / ชำระแล้ว / ยืนยันแล้ว)",
        relation: "Association กับ Officer",
        steps: [
            ["1. พนักงานเข้าสู่เมนูเช็กสถานะการจอง", ""],
            ["", "2. ระบบแสดงรายการจองทั้งหมดพร้อมตัวกรองสถานะ"],
            ["3. พนักงานค้นหาหรือเลือกรายการจองที่ต้องการตรวจสอบ", ""],
            ["", "4. ระบบแสดงสถานะการชำระเงินและสถานะห้องพักล่าสุด"],
            ["5. พนักงานอัปเดตสถานะการจอง (หากมีการเปลี่ยนแปลง)", ""],
            ["", "6. ระบบบันทึกและแจ้งสถานะใหม่เรียบร้อย"]
        ]
    }
];

// =====================================================================
//  State
// =====================================================================

let currentSlide = 0;
let lightDiagram = false;
let selectedDiagramNode = null;
let currentDescFilter = "ALL";

// =====================================================================
//  Tab Switching
// =====================================================================

function switchW10Tab(tab) {
    document.querySelectorAll(".w10-panel").forEach(el => el.classList.add("hidden"));
    document.getElementById(`panel-${tab}`)?.classList.remove("hidden");

    document.querySelectorAll(".uc-tab-btn").forEach(btn => {
        const isActive = btn.getAttribute("data-w10-tab") === tab;
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-selected", String(isActive));
    });
}

// =====================================================================
//  Slides Renderer
// =====================================================================

function renderSlide() {
    const slide = SLIDES[currentSlide];
    document.getElementById("slide-badge").textContent = slide.badge;
    document.getElementById("slide-content").innerHTML = slide.render();
    document.getElementById("slide-counter").textContent = `${currentSlide + 1} / ${SLIDES.length}`;
    document.getElementById("slide-progress").style.width = `${((currentSlide + 1) / SLIDES.length) * 100}%`;

    document.getElementById("btn-slide-prev").disabled = currentSlide === 0;
    document.getElementById("btn-slide-next").disabled = currentSlide === SLIDES.length - 1;

    document.querySelectorAll("[data-slide-idx]").forEach(btn => {
        const idx = Number(btn.getAttribute("data-slide-idx"));
        if (idx === currentSlide) {
            btn.className = "p-2.5 rounded-xl border border-champagne bg-champagne/20 text-left transition cursor-pointer";
        } else {
            btn.className = "p-2.5 rounded-xl border lux-border bg-graphite-light/70 hover:border-champagne/50 text-left transition cursor-pointer";
        }
    });
}

function renderSlideThumbs() {
    const wrap = document.getElementById("slide-thumbs");
    wrap.innerHTML = SLIDES.map((s, idx) => `
        <button type="button" data-slide-idx="${idx}" class="p-2.5 rounded-xl border lux-border bg-graphite-light/70 text-left transition cursor-pointer">
            <span class="block text-[10px] text-champagne font-medium">สไลด์ ${idx + 1}</span>
            <span class="block text-[11px] text-pearl truncate mt-0.5">${s.title}</span>
        </button>
    `).join("");
}

// =====================================================================
//  Interactive SVG Use Case Diagram Builder
// =====================================================================

function buildUseCaseSVG(lightMode = false) {
    const bg = lightMode ? "#ffffff" : "#111114";
    const border = lightMode ? "#0f766e" : "#d4af37";
    const headerBg = lightMode ? "#0f766e" : "#d4af37";
    const headerText = lightMode ? "#ffffff" : "#14120c";
    const textMain = lightMode ? "#111827" : "#faf7f0";
    const textSub = lightMode ? "#4b5563" : "#cfc7b7";
    const ovalFill = lightMode ? "#f0f9ff" : "#1e1e26";
    const ovalStroke = lightMode ? "#2563eb" : "#d4af37";
    const ovalSpecialFill = lightMode ? "#eef2ff" : "#252030";
    const ovalSpecialStroke = lightMode ? "#7c3aed" : "#c4a6ff";
    const actorStroke = lightMode ? "#be185d" : "#f0d77b";
    const actorFill = lightMode ? "#fdf2f8" : "#221e14";
    const assocColor = lightMode ? "#334155" : "#d4af37";
    const incColor = lightMode ? "#0284c7" : "#38bdf8";
    const extColor = lightMode ? "#059669" : "#34d399";

    const stickman = (x, y, labelTop, labelSub, id) => `
        <g class="uc-node" data-node-id="${id}" transform="translate(${x}, ${y})">
            <circle cx="0" cy="-34" r="14" fill="${actorFill}" stroke="${actorStroke}" stroke-width="2.2"/>
            <line x1="0" y1="-20" x2="0" y2="14" stroke="${actorStroke}" stroke-width="2.4"/>
            <line x1="-20" y1="-6" x2="20" y2="-6" stroke="${actorStroke}" stroke-width="2.4"/>
            <line x1="0" y1="14" x2="-15" y2="40" stroke="${actorStroke}" stroke-width="2.4"/>
            <line x1="0" y1="14" x2="15" y2="40" stroke="${actorStroke}" stroke-width="2.4"/>
            <text x="0" y="60" text-anchor="middle" font-size="14" font-weight="600" fill="${textMain}">${labelTop}</text>
            <text x="0" y="77" text-anchor="middle" font-size="11.5" fill="${textSub}">${labelSub}</text>
        </g>
    `;

    const oval = (id, cx, cy, rx, ry, th, en, special = false) => `
        <g class="uc-node" data-node-id="${id}">
            <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"
                fill="${special ? ovalSpecialFill : ovalFill}"
                stroke="${special ? ovalSpecialStroke : ovalStroke}"
                stroke-width="2"/>
            <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="13.5" font-weight="600" fill="${textMain}">${th}</text>
            <text x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="11" fill="${textSub}">${en}</text>
        </g>
    `;

    const edgeLine = (x1, y1, x2, y2, from, to, color, kind, label = "", lx = 0, ly = 0) => {
        const dash = kind === "assoc" ? "" : `stroke-dasharray="6 4"`;
        const marker = kind === "include"
            ? `marker-end="url(#arrow-inc)"`
            : kind === "extend"
                ? `marker-end="url(#arrow-ext)"`
                : "";
        return `
            <g class="uc-edge" data-from="${from}" data-to="${to}">
                <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"
                    stroke="${color}" stroke-width="1.8" ${dash} ${marker} opacity="0.88"/>
                ${label ? `
                    <rect x="${lx - 38}" y="${ly - 10}" width="76" height="18" rx="6" fill="${bg}" opacity="0.92"/>
                    <text x="${lx}" y="${ly + 3}" text-anchor="middle" font-size="10.5" font-weight="600" fill="${color}">${label}</text>
                ` : ""}
            </g>
        `;
    };

    return `
<svg id="usecase-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 560" class="w-full max-w-[960px] h-auto" font-family="Prompt, 'Noto Sans Thai', sans-serif">
    <defs>
        <marker id="arrow-inc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="${incColor}"/>
        </marker>
        <marker id="arrow-ext" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="${extColor}"/>
        </marker>
    </defs>

    <!-- Canvas Background -->
    <rect x="0" y="0" width="960" height="560" rx="16" fill="${bg}"/>

    <!-- System Boundary -->
    <rect x="165" y="28" width="630" height="504" rx="14" fill="none" stroke="${border}" stroke-width="2.2"/>
    <path d="M 165 42 Q 165 28 179 28 L 781 28 Q 795 28 795 42 L 795 72 L 165 72 Z" fill="${headerBg}"/>
    <text x="480" y="55" text-anchor="middle" font-size="15.5" font-weight="600" fill="${headerText}">
        ระบบการจองห้องพักออนไลน์ (Online Room Reservation System)
    </text>

    <!-- Edges (draw under nodes) -->
    <!-- Customer associations -->
    ${edgeLine(112, 232, 305, 134, "actor-customer", "uc-checking", assocColor, "assoc")}
    ${edgeLine(112, 240, 305, 226, "actor-customer", "uc-reservation", assocColor, "assoc")}
    ${edgeLine(112, 248, 305, 314, "actor-customer", "uc-payment", assocColor, "assoc")}

    <!-- Officer associations -->
    ${edgeLine(848, 344, 495, 326, "actor-officer", "uc-payment", assocColor, "assoc")}
    ${edgeLine(848, 336, 700, 260, "actor-officer", "uc-management", assocColor, "assoc")}
    ${edgeLine(848, 354, 705, 422, "actor-officer", "uc-status", assocColor, "assoc")}

    <!-- UML include / extend -->
    ${edgeLine(490, 298, 578, 178, "uc-payment", "uc-login", incColor, "include", "«include»", 536, 234)}
    ${edgeLine(544, 146, 488, 136, "uc-login", "uc-checking", extColor, "extend", "«extend»", 516, 122)}
    ${edgeLine(636, 184, 636, 218, "uc-login", "uc-management", extColor, "extend", "«extend»", 682, 202)}
    ${edgeLine(400, 348, 400, 378, "uc-payment", "uc-paytype", extColor, "extend", "«extend»", 448, 364)}
    ${edgeLine(308, 464, 356, 434, "uc-transfer", "uc-paytype", incColor, "include", "«include»", 312, 432)}
    ${edgeLine(472, 464, 438, 434, "uc-credit", "uc-paytype", incColor, "include", "«include»", 476, 432)}

    <!-- Use Case Ovals -->
    ${oval("uc-checking", 398, 134, 92, 34, "ตรวจสอบห้องพัก", "(Checking)")}
    ${oval("uc-reservation", 398, 224, 92, 34, "จองห้องพัก", "(Reservation)")}
    ${oval("uc-payment", 398, 314, 94, 34, "การชำระเงิน", "(Payment)")}
    ${oval("uc-login", 636, 150, 92, 34, "ระบบสมาชิก", "(Login System)", true)}
    ${oval("uc-management", 636, 256, 98, 36, "การจัดการห้องพัก", "(Management)", true)}
    ${oval("uc-paytype", 398, 408, 102, 32, "รูปแบบการชำระเงิน", "(Type of Payment)")}
    ${oval("uc-transfer", 276, 484, 88, 30, "โอนเงินผ่านธนาคาร", "(Bank Transfer)")}
    ${oval("uc-credit", 500, 484, 86, 30, "บัตรเครดิต", "(Credit Card)")}
    ${oval("uc-status", 636, 422, 92, 34, "เช็กสถานะการจอง", "(Reservation Status)", true)}

    <!-- Actors -->
    ${stickman(86, 232, "ลูกค้า", "(Customer)", "actor-customer")}
    ${stickman(874, 340, "พนักงาน", "(Officer)", "actor-officer")}
</svg>`.trim();
}

function renderDiagram() {
    const host = document.getElementById("usecase-svg-host");
    const wrap = document.getElementById("diagram-canvas-wrap");
    wrap.classList.toggle("diagram-light", lightDiagram);
    host.innerHTML = buildUseCaseSVG(lightDiagram);
    applyDiagramHighlight();
}

function applyDiagramHighlight() {
    const svg = document.getElementById("usecase-svg");
    if (!svg) return;
    const nodes = svg.querySelectorAll(".uc-node");
    const edges = svg.querySelectorAll(".uc-edge");

    if (!selectedDiagramNode) {
        nodes.forEach(n => n.classList.remove("uc-dimmed"));
        edges.forEach(e => {
            e.classList.remove("uc-dimmed");
            e.querySelector("line")?.classList.remove("uc-active-edge");
        });
        return;
    }

    const connected = new Set([selectedDiagramNode]);
    edges.forEach(e => {
        const f = e.getAttribute("data-from");
        const t = e.getAttribute("data-to");
        if (f === selectedDiagramNode || t === selectedDiagramNode) {
            connected.add(f);
            connected.add(t);
            e.classList.remove("uc-dimmed");
            e.querySelector("line")?.classList.add("uc-active-edge");
        } else {
            e.classList.add("uc-dimmed");
            e.querySelector("line")?.classList.remove("uc-active-edge");
        }
    });

    nodes.forEach(n => {
        n.classList.toggle("uc-dimmed", !connected.has(n.getAttribute("data-node-id")));
    });
}

function updateDiagramDetail(nodeId) {
    const badge = document.getElementById("detail-badge");
    const title = document.getElementById("detail-title");
    const desc = document.getElementById("detail-desc");
    const jumpBtn = document.getElementById("btn-detail-jump");

    const info = DIAGRAM_NODES[nodeId];
    if (!info) {
        badge.textContent = "คำแนะนำ";
        title.textContent = "คลิกที่องค์ประกอบในแผนภาพเพื่อดูรายละเอียด";
        desc.textContent = "แผนภาพนี้อ้างอิงจากหน่วยการเรียนรู้ที่ 6 หัวข้อ 6.5 (สไลด์ที่ 28) โดยแสดงผู้ใช้งาน 2 กลุ่ม คือ ลูกค้า (Customer) และ พนักงาน (Officer)";
        jumpBtn.classList.add("hidden");
        return;
    }

    badge.textContent = info.type;
    title.textContent = info.title;
    desc.textContent = info.desc;
    jumpBtn.classList.remove("hidden");
    jumpBtn.setAttribute("data-jump-uc", info.jumpDescId);
}

function exportSVG() {
    const svg = document.getElementById("usecase-svg");
    if (!svg) return;
    const data = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([data], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "week10-usecase-room-booking.svg";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportPNG() {
    const svg = document.getElementById("usecase-svg");
    if (!svg) return;
    const data = new XMLSerializer().serializeToString(svg);
    const svgBlob = new Blob([data], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
        const scale = 2;
        const canvas = document.createElement("canvas");
        canvas.width = 960 * scale;
        canvas.height = 560 * scale;
        const ctx = canvas.getContext("2d");
        ctx.scale(scale, scale);
        ctx.drawImage(img, 0, 0, 960, 560);
        URL.revokeObjectURL(url);
        const a = document.createElement("a");
        a.download = "week10-usecase-room-booking.png";
        a.href = canvas.toDataURL("image/png");
        a.click();
    };
    img.src = url;
}

// =====================================================================
//  Use Case Description Tables Renderer
// =====================================================================

function renderDescriptions() {
    const container = document.getElementById("description-list");
    const list = USE_CASE_DESCRIPTIONS.filter(item =>
        currentDescFilter === "ALL" || item.actor === currentDescFilter
    );

    container.innerHTML = list.map(uc => {
        const isOfficer = uc.actor === "Officer";
        const actorBadge = isOfficer
            ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/30"
            : "bg-sky-500/15 text-sky-300 border-sky-400/30";
        return `
            <article id="desc-${uc.id}" class="lux-card rounded-2xl overflow-hidden border lux-border">
                <div class="p-5 sm:p-6 border-b lux-border bg-obsidian/50">
                    <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <div class="flex flex-wrap items-center gap-2">
                            <span class="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-champagne text-obsidian">${uc.id}</span>
                            <span class="px-2.5 py-0.5 rounded-full text-xs border ${actorBadge}">${uc.actorLabel}</span>
                        </div>
                        <span class="text-[11px] text-pearl-dim">${uc.source}</span>
                    </div>
                    <h3 class="text-lg sm:text-xl font-semibold text-pearl">${uc.name}</h3>
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-2.5 mt-3 text-xs">
                        <div class="p-2.5 rounded-lg bg-white/5 border border-white/10"><span class="text-champagne font-medium">Pre-condition:</span> <span class="text-pearl-dim">${uc.precondition}</span></div>
                        <div class="p-2.5 rounded-lg bg-white/5 border border-white/10"><span class="text-champagne font-medium">Post-condition:</span> <span class="text-pearl-dim">${uc.postcondition}</span></div>
                        <div class="p-2.5 rounded-lg bg-white/5 border border-white/10"><span class="text-champagne font-medium">ความสัมพันธ์:</span> <span class="text-pearl-dim">${uc.relation}</span></div>
                    </div>
                </div>

                <div class="overflow-x-auto">
                    <table class="w-full text-left border-collapse text-xs sm:text-sm min-w-[520px]">
                        <thead>
                            <tr class="bg-champagne/15 text-champagne-light border-b lux-border">
                                <th class="w-1/2 px-4 sm:px-5 py-3 font-medium border-r lux-border">Actor Action (การกระทำของผู้ใช้)</th>
                                <th class="w-1/2 px-4 sm:px-5 py-3 font-medium">System Response (การตอบสนองของระบบ)</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${uc.steps.map(([actorAction, sysRes], idx) => `
                                <tr class="${idx % 2 === 0 ? "bg-obsidian/40" : "bg-graphite-light/40"} border-t border-white/10">
                                    <td class="px-4 sm:px-5 py-3 border-r border-white/10 text-pearl whitespace-pre-line align-top">${actorAction || `<span class="text-white/20">—</span>`}</td>
                                    <td class="px-4 sm:px-5 py-3 text-pearl whitespace-pre-line align-top">${sysRes || `<span class="text-white/20">—</span>`}</td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>
            </article>
        `;
    }).join("");
}

// =====================================================================
//  Init & Event Binding
// =====================================================================

function initWeek10() {
    renderSlideThumbs();
    renderSlide();
    renderDiagram();
    renderDescriptions();

    // Primary tabs
    document.addEventListener("click", (e) => {
        const tabBtn = e.target.closest("[data-w10-tab]");
        if (tabBtn) {
            switchW10Tab(tabBtn.getAttribute("data-w10-tab"));
            return;
        }

        const jumpTab = e.target.closest("[data-jump-tab]");
        if (jumpTab) {
            switchW10Tab(jumpTab.getAttribute("data-jump-tab"));
            window.scrollTo({ top: 0, behavior: "smooth" });
            return;
        }

        const slideThumb = e.target.closest("[data-slide-idx]");
        if (slideThumb) {
            currentSlide = Number(slideThumb.getAttribute("data-slide-idx")) || 0;
            renderSlide();
            return;
        }

        const descFilter = e.target.closest("[data-desc-filter]");
        if (descFilter) {
            currentDescFilter = descFilter.getAttribute("data-desc-filter");
            document.querySelectorAll(".uc-filter-btn").forEach(b => b.classList.remove("active"));
            descFilter.classList.add("active");
            renderDescriptions();
            return;
        }

        const ucNode = e.target.closest(".uc-node");
        if (ucNode) {
            const nodeId = ucNode.getAttribute("data-node-id");
            selectedDiagramNode = selectedDiagramNode === nodeId ? null : nodeId;
            applyDiagramHighlight();
            updateDiagramDetail(selectedDiagramNode);
        }
    });

    // Slide prev/next
    document.getElementById("btn-slide-prev")?.addEventListener("click", () => {
        if (currentSlide > 0) { currentSlide--; renderSlide(); }
    });
    document.getElementById("btn-slide-next")?.addEventListener("click", () => {
        if (currentSlide < SLIDES.length - 1) { currentSlide++; renderSlide(); }
    });

    // Slide fullscreen
    document.getElementById("btn-slide-fullscreen")?.addEventListener("click", () => {
        const stage = document.getElementById("slide-stage");
        if (!document.fullscreenElement) {
            stage?.requestFullscreen?.();
        } else {
            document.exitFullscreen?.();
        }
    });

    // Keyboard slide navigation
    document.addEventListener("keydown", (e) => {
        const slidesVisible = !document.getElementById("panel-slides").classList.contains("hidden");
        if (!slidesVisible) return;
        if (e.key === "ArrowRight" && currentSlide < SLIDES.length - 1) {
            currentSlide++; renderSlide();
        } else if (e.key === "ArrowLeft" && currentSlide > 0) {
            currentSlide--; renderSlide();
        }
    });

    // Diagram actions
    document.getElementById("btn-diagram-theme")?.addEventListener("click", (e) => {
        lightDiagram = !lightDiagram;
        e.currentTarget.textContent = lightDiagram ? "โหมดเข้ม (Minimal Lux)" : "โหมดสว่าง (พิมพ์)";
        renderDiagram();
    });
    document.getElementById("btn-diagram-reset")?.addEventListener("click", () => {
        selectedDiagramNode = null;
        applyDiagramHighlight();
        updateDiagramDetail(null);
    });
    document.getElementById("btn-export-svg")?.addEventListener("click", exportSVG);
    document.getElementById("btn-export-png")?.addEventListener("click", exportPNG);

    document.getElementById("btn-detail-jump")?.addEventListener("click", (e) => {
        const ucId = e.currentTarget.getAttribute("data-jump-uc");
        currentDescFilter = "ALL";
        document.querySelectorAll(".uc-filter-btn").forEach(b => {
            b.classList.toggle("active", b.getAttribute("data-desc-filter") === "ALL");
        });
        renderDescriptions();
        switchW10Tab("description");
        setTimeout(() => {
            const target = document.getElementById(`desc-${ucId}`);
            target?.scrollIntoView({ behavior: "smooth", block: "start" });
            target?.classList.add("ring-2", "ring-champagne");
            setTimeout(() => target?.classList.remove("ring-2", "ring-champagne"), 1800);
        }, 80);
    });

    // Print / Save PDF
    document.getElementById("btn-print-page")?.addEventListener("click", () => window.print());
}

initWeek10();
