import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import {
    getFirestore,
    collection,
    addDoc,
    getDocs,
    query,
    orderBy,
    serverTimestamp,
    deleteDoc,
    doc,
    updateDoc
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import {
    getAuth,
    signInWithEmailAndPassword,
    signInWithPopup,
    GoogleAuthProvider,
    sendPasswordResetEmail,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

import {
    FIREBASE_CONFIG,
    ADMIN_EMAILS,
    CLOUDINARY_CONFIG,
    UPLOAD_LIMITS,
    DEFAULT_WEEKS
} from "./config.js";

import {
    escapeHTML,
    isSafeHttpUrl,
    normalizeSafeUrl,
    renderDescriptionWithLinks,
    parseExternalLink,
    getFileCategory,
    getFileExtension,
    isSupportedFile,
    getAcceptAttribute,
    getCategoryMeta,
    formatBytes,
    getWeekNumber,
    formatThaiDate,
    getCloudinaryEndpoint,
    getDownloadUrl,
    showToast,
    showConfirm
} from "./utils.js";

// =====================================================================
//  Initialize Firebase
// =====================================================================

const app = initializeApp(FIREBASE_CONFIG);
const db = getFirestore(app);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

// =====================================================================
//  Application State
// =====================================================================

const state = {
    isAdmin: false,
    currentUser: null,
    editingDocId: null,
    allAssignments: [],
    retainedAttachments: [], // normalized attachment objects already saved in Firestore
    queuedFiles: [],         // { id, file, category, previewUrl }
    viewMode: "grid",        // "grid" | "list"
    authReady: false,
    isLoading: false,
    lightboxItems: [],
    lightboxIndex: 0,
    isFormExpanded: true
};

// =====================================================================
//  Auth Error Messages (Thai)
// =====================================================================

function mapAuthError(error) {
    const code = error?.code || "";
    const map = {
        "auth/invalid-credential": "อีเมลหรือรหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง",
        "auth/wrong-password": "รหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง",
        "auth/user-not-found": "ไม่พบบัญชีผู้ใช้ที่ใช้อีเมลนี้",
        "auth/invalid-email": "รูปแบบอีเมลไม่ถูกต้อง",
        "auth/too-many-requests": "ลองเข้าสู่ระบบผิดหลายครั้งเกินไป กรุณารอสักครู่แล้วลองใหม่",
        "auth/network-request-failed": "ไม่สามารถเชื่อมต่ออินเทอร์เน็ตได้ กรุณาตรวจสอบการเชื่อมต่อ",
        "auth/user-disabled": "บัญชีนี้ถูกระงับการใช้งาน",
        "auth/popup-closed-by-user": "คุณได้ปิดหน้าต่างเข้าสู่ระบบ Google ก่อนดำเนินการเสร็จ",
        "auth/popup-blocked": "เบราว์เซอร์บล็อกหน้าต่างป๊อปอัป กรุณาอนุญาตป๊อปอัปแล้วลองใหม่",
        "auth/unauthorized-domain": "โดเมนนี้ยังไม่ได้เพิ่มใน Authorized domains ของ Firebase Console",
        "auth/operation-not-allowed": "ยังไม่ได้เปิดใช้งานวิธีเข้าสู่ระบบนี้ใน Firebase Console"
    };
    return map[code] || `เกิดข้อผิดพลาด: ${error?.message || "ไม่สามารถเข้าสู่ระบบได้"}`;
}

function isAuthorizedAdmin(user) {
    if (!user) return false;
    const allowlist = ADMIN_EMAILS.map(e => String(e).trim().toLowerCase()).filter(Boolean);
    const email = String(user.email || "").trim().toLowerCase();
    const providerIds = (user.providerData || []).map(p => p.providerId);

    if (allowlist.length > 0) {
        return Boolean(email && allowlist.includes(email));
    }

    // ความปลอดภัย: หากยังไม่ได้กำหนด ADMIN_EMAILS ให้บล็อก Google Sign-In เพื่อกันคนอื่นล็อกอินมั่ว
    if (providerIds.includes("google.com") && !providerIds.includes("password")) {
        return false;
    }

    // ยอมรับบัญชี Email/Password เดิมชั่วคราว จนกว่าเจ้าของจะตั้งค่า ADMIN_EMAILS
    return true;
}

// =====================================================================
//  Normalize Legacy & New Assignment Documents
// =====================================================================

function normalizeAttachments(data) {
    const result = [];
    const seenUrls = new Set();

    // 1. รูปแบบใหม่: attachments array
    if (Array.isArray(data?.attachments)) {
        data.attachments.forEach(item => {
            if (!item || !isSafeHttpUrl(item.url)) return;
            if (seenUrls.has(item.url)) return;
            seenUrls.add(item.url);
            const category = item.category || getFileCategory(item);
            result.push({
                url: item.url,
                name: item.name || "ไฟล์แนบ",
                category,
                mimeType: item.mimeType || "",
                format: item.format || getFileExtension(item.name || item.url),
                bytes: Number(item.bytes) || 0,
                resourceType: item.resourceType || (category === "image" ? "image" : category === "video" || category === "audio" ? "video" : "raw"),
                publicId: item.publicId || ""
            });
        });
    }

    // 2. รูปแบบเก่า: imageUrls array หรือ imageUrl string (backward-compatible)
    const legacyUrls = [];
    if (Array.isArray(data?.imageUrls)) legacyUrls.push(...data.imageUrls);
    if (typeof data?.imageUrl === "string" && data.imageUrl.trim()) legacyUrls.push(data.imageUrl.trim());

    legacyUrls.forEach((url, idx) => {
        if (!isSafeHttpUrl(url) || seenUrls.has(url)) return;
        seenUrls.add(url);
        const category = getFileCategory({ url });
        result.push({
            url,
            name: category === "image" ? `รูปภาพ ${idx + 1}` : `ไฟล์แนบ ${idx + 1}`,
            category,
            mimeType: "",
            format: getFileExtension(url),
            bytes: 0,
            resourceType: category === "image" ? "image" : "raw",
            publicId: ""
        });
    });

    return result;
}

// =====================================================================
//  Tab Navigation & Mobile Menu
// =====================================================================

function setMobileMenuOpen(open) {
    const menu = document.getElementById("mobile-menu");
    const btn = document.getElementById("btn-mobile-menu");
    const iconOpen = document.getElementById("icon-menu-open");
    const iconClose = document.getElementById("icon-menu-close");
    if (!menu) return;

    if (open) {
        menu.style.maxHeight = `${menu.scrollHeight + 16}px`;
        menu.style.opacity = "1";
        btn?.setAttribute("aria-expanded", "true");
        iconOpen?.classList.add("hidden");
        iconClose?.classList.remove("hidden");
    } else {
        menu.style.maxHeight = "0px";
        menu.style.opacity = "0";
        btn?.setAttribute("aria-expanded", "false");
        iconOpen?.classList.remove("hidden");
        iconClose?.classList.add("hidden");
    }
}

function switchTab(tabId, { scrollTop = true } = {}) {
    document.querySelectorAll(".tab-content").forEach(el => el.classList.remove("active"));
    const target = document.getElementById(`tab-${tabId}`);
    if (target) target.classList.add("active");

    document.querySelectorAll(".nav-link").forEach(el => el.classList.remove("active"));
    document.getElementById(`nav-${tabId}`)?.classList.add("active");

    document.querySelectorAll(".mobile-nav-link").forEach(el => {
        el.classList.remove("text-champagne", "bg-champagne/10");
        el.classList.add("text-pearl-dim");
    });
    const mNav = document.getElementById(`mobile-nav-${tabId}`);
    if (mNav) {
        mNav.classList.add("text-champagne", "bg-champagne/10");
        mNav.classList.remove("text-pearl-dim");
    }

    setMobileMenuOpen(false);
    if (scrollTop) window.scrollTo({ top: 0, behavior: "smooth" });
}

// =====================================================================
//  Login & Password Reset Modal Logic
// =====================================================================

function openLoginModal() {
    showLoginView("login");
    const modal = document.getElementById("login-modal");
    modal.classList.remove("hidden");
    modal.classList.add("flex");
    setTimeout(() => document.getElementById("login-email")?.focus(), 80);
}

function closeLoginModal() {
    const modal = document.getElementById("login-modal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
}

function showLoginView(view) {
    const loginView = document.getElementById("login-view");
    const resetView = document.getElementById("reset-view");
    const errEl = document.getElementById("login-error");
    const msgEl = document.getElementById("reset-message");
    errEl.classList.add("hidden");
    msgEl.classList.add("hidden");

    if (view === "reset") {
        loginView.classList.add("hidden");
        resetView.classList.remove("hidden");
        const currentEmail = document.getElementById("login-email").value.trim();
        if (currentEmail) document.getElementById("reset-email").value = currentEmail;
        document.getElementById("reset-email")?.focus();
    } else {
        resetView.classList.add("hidden");
        loginView.classList.remove("hidden");
    }
}

function updateAuthUI(user) {
    const loginBtn = document.getElementById("btn-login-open");
    const userBar = document.getElementById("admin-user-bar");
    const emailLabel = document.getElementById("admin-email-label");
    const mobileInfo = document.getElementById("mobile-admin-info");
    const mobileEmail = document.getElementById("mobile-admin-email");
    const avatarImg = document.getElementById("admin-avatar");
    const initialBadge = document.getElementById("admin-initial");
    const toggleFormBtn = document.getElementById("btn-toggle-form");
    const adminForm = document.getElementById("admin-form");
    const warningBanner = document.getElementById("admin-config-warning");

    if (user && state.isAdmin) {
        const displayName = user.displayName || user.email || "Admin";
        const shortEmail = user.email || displayName;

        loginBtn.classList.add("hidden");
        userBar.classList.remove("hidden");
        userBar.classList.add("flex");
        emailLabel.textContent = shortEmail;
        mobileInfo.classList.remove("hidden");
        mobileEmail.textContent = shortEmail;
        toggleFormBtn.classList.remove("hidden");

        if (user.photoURL && isSafeHttpUrl(user.photoURL)) {
            avatarImg.src = user.photoURL;
            avatarImg.classList.remove("hidden");
            initialBadge.classList.add("hidden");
        } else {
            avatarImg.classList.add("hidden");
            initialBadge.classList.remove("hidden");
            initialBadge.textContent = (shortEmail[0] || "A").toUpperCase();
        }

        if (ADMIN_EMAILS.length === 0) {
            warningBanner.classList.remove("hidden");
        } else {
            warningBanner.classList.add("hidden");
        }

        if (state.isFormExpanded) {
            adminForm.classList.remove("hidden");
        }
    } else {
        loginBtn.classList.remove("hidden");
        userBar.classList.add("hidden");
        userBar.classList.remove("flex");
        mobileInfo.classList.add("hidden");
        toggleFormBtn.classList.add("hidden");
        adminForm.classList.add("hidden");
        warningBanner.classList.add("hidden");
        cancelEdit({ collapse: false });
    }
}

// =====================================================================
//  Multi-format File Uploader (Queue + Preview + Cloudinary)
// =====================================================================

function renderQueuedFilePreviews() {
    const wrap = document.getElementById("file-preview-list");
    const countEl = document.getElementById("file-selection-count");
    const clearBtn = document.getElementById("btn-clear-queued-files");

    wrap.innerHTML = "";
    const total = state.retainedAttachments.length + state.queuedFiles.length;

    if (total === 0) {
        countEl.textContent = "ยังไม่ได้เลือกไฟล์แนบ";
        clearBtn.classList.add("hidden");
        return;
    }

    countEl.textContent = `ทั้งหมด ${total} ไฟล์ (ไฟล์เดิม ${state.retainedAttachments.length} • รออัปโหลด ${state.queuedFiles.length})`;
    clearBtn.classList.toggle("hidden", state.queuedFiles.length === 0);

    // Existing saved attachments
    state.retainedAttachments.forEach((att, index) => {
        const meta = getCategoryMeta(att.category);
        const card = document.createElement("div");
        card.className = "flex items-center gap-3 p-2.5 rounded-xl bg-obsidian/80 border lux-border relative group";

        const thumb = document.createElement("div");
        thumb.className = "w-14 h-14 rounded-lg overflow-hidden shrink-0 flex items-center justify-center border border-white/10 bg-graphite";
        if (att.category === "image") {
            const img = document.createElement("img");
            img.src = att.url;
            img.alt = att.name;
            img.className = "w-full h-full object-cover";
            thumb.appendChild(img);
        } else {
            thumb.innerHTML = `<span class="text-[10px] font-semibold px-1.5 py-0.5 rounded border ${meta.color}">${escapeHTML(meta.short)}</span>`;
        }

        const info = document.createElement("div");
        info.className = "min-w-0 flex-1 pr-6";
        info.innerHTML = `
            <p class="text-xs text-pearl truncate" title="${escapeHTML(att.name)}">${escapeHTML(att.name)}</p>
            <p class="text-[11px] text-pearl-dim mt-0.5">ไฟล์เดิม${att.bytes ? " • " + formatBytes(att.bytes) : ""}</p>
        `;

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "absolute top-2 right-2 w-6 h-6 rounded-full bg-red-600/80 hover:bg-red-500 text-white text-sm leading-none flex items-center justify-center cursor-pointer transition";
        removeBtn.title = "นำไฟล์นี้ออก";
        removeBtn.textContent = "×";
        removeBtn.addEventListener("click", () => {
            state.retainedAttachments.splice(index, 1);
            renderQueuedFilePreviews();
        });

        card.append(thumb, info, removeBtn);
        wrap.appendChild(card);
    });

    // Newly queued files
    state.queuedFiles.forEach((item, index) => {
        const meta = getCategoryMeta(item.category);
        const card = document.createElement("div");
        card.className = "flex items-center gap-3 p-2.5 rounded-xl bg-champagne/5 border border-champagne/30 relative";

        const thumb = document.createElement("div");
        thumb.className = "w-14 h-14 rounded-lg overflow-hidden shrink-0 flex items-center justify-center border border-champagne/25 bg-graphite";
        if (item.category === "image" && item.previewUrl) {
            const img = document.createElement("img");
            img.src = item.previewUrl;
            img.alt = item.file.name;
            img.className = "w-full h-full object-cover";
            thumb.appendChild(img);
        } else {
            thumb.innerHTML = `<span class="text-[10px] font-semibold px-1.5 py-0.5 rounded border ${meta.color}">${escapeHTML(meta.short)}</span>`;
        }

        const info = document.createElement("div");
        info.className = "min-w-0 flex-1 pr-6";
        info.innerHTML = `
            <p class="text-xs text-pearl truncate" title="${escapeHTML(item.file.name)}">${escapeHTML(item.file.name)}</p>
            <p class="text-[11px] text-champagne-light mt-0.5">รออัปโหลด • ${formatBytes(item.file.size)}</p>
        `;

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "absolute top-2 right-2 w-6 h-6 rounded-full bg-red-600/80 hover:bg-red-500 text-white text-sm leading-none flex items-center justify-center cursor-pointer transition";
        removeBtn.title = "นำไฟล์นี้ออก";
        removeBtn.textContent = "×";
        removeBtn.addEventListener("click", () => {
            if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
            state.queuedFiles.splice(index, 1);
            renderQueuedFilePreviews();
        });

        card.append(thumb, info, removeBtn);
        wrap.appendChild(card);
    });
}

function clearQueuedFiles() {
    state.queuedFiles.forEach(item => {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
    });
    state.queuedFiles = [];
    const input = document.getElementById("input-files");
    if (input) input.value = "";
    renderQueuedFilePreviews();
}

function resetFilePicker() {
    clearQueuedFiles();
    state.retainedAttachments = [];
    document.getElementById("upload-progress-wrap")?.classList.add("hidden");
    const bar = document.getElementById("upload-progress-bar");
    if (bar) bar.style.width = "0%";
    renderQueuedFilePreviews();
}

function addFilesToQueue(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;

    const validItems = [];
    for (const file of files) {
        if (!isSupportedFile(file)) {
            showToast(`ไม่รองรับไฟล์ "${file.name}"`, "warning");
            continue;
        }
        const category = getFileCategory(file);
        const maxSize = category === "image"
            ? UPLOAD_LIMITS.maxImageSize
            : (category === "video" || category === "audio")
                ? UPLOAD_LIMITS.maxMediaSize
                : UPLOAD_LIMITS.maxDocumentSize;

        if (file.size > maxSize) {
            showToast(`ไฟล์ "${file.name}" เกินขนาดสูงสุด (${formatBytes(maxSize)})`, "warning");
            continue;
        }

        const previewUrl = category === "image" ? URL.createObjectURL(file) : "";
        validItems.push({ file, category, previewUrl });
    }

    const available = UPLOAD_LIMITS.maxFilesPerAssignment - state.retainedAttachments.length - state.queuedFiles.length;
    if (available <= 0) {
        validItems.forEach(i => i.previewUrl && URL.revokeObjectURL(i.previewUrl));
        showToast(`เพิ่มได้สูงสุด ${UPLOAD_LIMITS.maxFilesPerAssignment} ไฟล์ต่อใบงาน`, "warning");
        return;
    }

    if (validItems.length > available) {
        showToast(`เพิ่มได้อีก ${available} ไฟล์ (จำกัด ${UPLOAD_LIMITS.maxFilesPerAssignment} ไฟล์ต่อใบงาน)`, "warning");
        validItems.slice(available).forEach(i => i.previewUrl && URL.revokeObjectURL(i.previewUrl));
    }

    state.queuedFiles.push(...validItems.slice(0, available));
    renderQueuedFilePreviews();
}

function setUploadProgress(percent, label) {
    const wrap = document.getElementById("upload-progress-wrap");
    const labelEl = document.getElementById("upload-progress-label");
    const percentEl = document.getElementById("upload-progress-percent");
    const bar = document.getElementById("upload-progress-bar");
    wrap?.classList.remove("hidden");
    if (labelEl) labelEl.textContent = label || "กำลังอัปโหลด...";
    if (percentEl) percentEl.textContent = `${Math.round(percent)}%`;
    if (bar) bar.style.width = `${Math.max(0, Math.min(100, percent))}%`;
}

function uploadFileToCloudinary(item, onProgress) {
    return new Promise((resolve, reject) => {
        const { cloudName, uploadPreset, folder } = CLOUDINARY_CONFIG;
        const { endpoint, resourceType } = getCloudinaryEndpoint(cloudName, item.file);

        const xhr = new XMLHttpRequest();
        xhr.open("POST", endpoint);

        xhr.upload.addEventListener("progress", event => {
            if (event.lengthComputable && onProgress) {
                onProgress(event.loaded, event.total);
            }
        });

        xhr.onload = () => {
            let result = {};
            try { result = JSON.parse(xhr.responseText); } catch { /* ignore */ }

            if (xhr.status >= 200 && xhr.status < 300 && result.secure_url) {
                const ext = result.format || getFileExtension(item.file.name);
                resolve({
                    url: result.secure_url,
                    name: item.file.name,
                    category: item.category,
                    mimeType: item.file.type || "",
                    format: ext,
                    bytes: Number(result.bytes) || item.file.size,
                    resourceType: result.resource_type || resourceType,
                    publicId: result.public_id || ""
                });
            } else {
                const msg = result.error?.message || `อัปโหลดไม่สำเร็จ (HTTP ${xhr.status})`;
                reject(new Error(`${item.file.name}: ${msg}`));
            }
        };

        xhr.onerror = () => reject(new Error(`เชื่อมต่อ Cloudinary ไม่สำเร็จ (${item.file.name})`));
        xhr.onabort = () => reject(new Error(`การอัปโหลดถูกยกเลิก (${item.file.name})`));

        const formData = new FormData();
        formData.append("file", item.file);
        formData.append("upload_preset", uploadPreset);
        if (folder) formData.append("folder", folder);

        xhr.send(formData);
    });
}

// =====================================================================
//  Form Mode (Add / Edit / Collapse)
// =====================================================================

function setFormExpanded(expanded) {
    state.isFormExpanded = expanded;
    const form = document.getElementById("admin-form");
    const toggleBtn = document.getElementById("btn-toggle-form");
    if (!state.isAdmin) return;

    if (expanded) {
        form.classList.remove("hidden");
        toggleBtn.innerHTML = `<span>ซ่อนฟอร์มเพิ่มงาน</span>`;
    } else {
        form.classList.add("hidden");
        toggleBtn.innerHTML = `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg><span>เพิ่มใบงานใหม่</span>`;
    }
}

function startEdit(docId) {
    const data = state.allAssignments.find(a => a.id === docId);
    if (!data) return;

    switchTab("assignments", { scrollTop: false });
    setFormExpanded(true);

    document.getElementById("input-title").value = data.title || "";
    document.getElementById("input-category").value = data.category || "";
    document.getElementById("input-desc").value = data.desc || "";
    document.getElementById("input-link").value = data.linkUrl || "";

    const weekSelect = document.getElementById("input-week");
    const weekCustom = document.getElementById("input-week-custom");
    if (DEFAULT_WEEKS.includes(data.week)) {
        weekSelect.value = data.week;
        weekCustom.classList.add("hidden");
        weekCustom.value = "";
    } else {
        weekSelect.value = "CUSTOM";
        weekCustom.classList.remove("hidden");
        weekCustom.value = data.week || "";
    }

    updateLinkHint();
    resetFilePicker();
    state.retainedAttachments = normalizeAttachments(data);
    renderQueuedFilePreviews();

    document.getElementById("form-title").textContent = "✎ แก้ไขใบงาน";
    document.getElementById("form-mode-badge").textContent = "Edit Mode";
    document.getElementById("btn-submit-job").textContent = "บันทึกการแก้ไข";
    document.getElementById("btn-cancel-edit").classList.remove("hidden");

    state.editingDocId = docId;
    document.getElementById("admin-form").scrollIntoView({ behavior: "smooth", block: "start" });
}

function cancelEdit({ collapse = false } = {}) {
    document.getElementById("form-assignment")?.reset();
    document.getElementById("input-week-custom")?.classList.add("hidden");
    resetFilePicker();
    document.getElementById("form-title").textContent = "+ เพิ่มใบงานใหม่";
    document.getElementById("form-mode-badge").textContent = "Admin Mode";
    document.getElementById("btn-submit-job").textContent = "โพสต์ใบงาน";
    document.getElementById("btn-cancel-edit").classList.add("hidden");
    updateLinkHint();
    state.editingDocId = null;
    if (collapse) setFormExpanded(false);
}

function updateLinkHint() {
    const input = document.getElementById("input-link");
    const hint = document.getElementById("link-preview-hint");
    if (!input || !hint) return;
    const val = input.value.trim();
    if (!val) {
        hint.textContent = "รองรับการฝังพรีวิวอัตโนมัติสำหรับลิงก์ YouTube และไฟล์ Google Drive";
        hint.className = "text-pearl-dim text-xs mt-1.5";
        return;
    }
    const parsed = parseExternalLink(val);
    if (!parsed) {
        hint.textContent = "กรุณาใส่ URL ที่ขึ้นต้นด้วย https:// หรือ http://";
        hint.className = "text-amber-300 text-xs mt-1.5";
        return;
    }
    if (parsed.embedUrl) {
        hint.textContent = `ตรวจพบ: ${parsed.label} — จะแสดงปุ่มเปิดพรีวิวในหน้าเว็บให้อัตโนมัติ`;
        hint.className = "text-emerald-300 text-xs mt-1.5";
    } else {
        hint.textContent = `ตรวจพบลิงก์: ${parsed.label}`;
        hint.className = "text-champagne-light text-xs mt-1.5";
    }
}

// =====================================================================
//  Firestore CRUD
// =====================================================================

async function loadAssignments() {
    if (state.isLoading) return;
    state.isLoading = true;

    const container = document.getElementById("assignments-container");
    const countBadge = document.getElementById("assignments-result-count");
    if (container && state.allAssignments.length === 0) {
        container.innerHTML = `
            <div class="lux-card rounded-2xl overflow-hidden"><div class="h-52 skeleton"></div><div class="p-6 space-y-3"><div class="h-4 w-20 rounded skeleton"></div><div class="h-5 w-3/4 rounded skeleton"></div><div class="h-4 w-full rounded skeleton"></div></div></div>
            <div class="lux-card rounded-2xl overflow-hidden"><div class="h-52 skeleton"></div><div class="p-6 space-y-3"><div class="h-4 w-20 rounded skeleton"></div><div class="h-5 w-2/3 rounded skeleton"></div><div class="h-4 w-full rounded skeleton"></div></div></div>
        `;
    }

    try {
        const q = query(collection(db, "assignments"), orderBy("createdAt", "desc"));
        const snap = await getDocs(q);
        state.allAssignments = snap.docs.map(d => {
            const raw = d.data();
            return {
                id: d.id,
                ...raw,
                _attachments: normalizeAttachments(raw)
            };
        });

        populateWeekFilter();
        updateHomeStatsAndLatest();
        renderAssignments();
    } catch (error) {
        console.error("Error loading assignments:", error);
        if (countBadge) countBadge.textContent = "โหลดไม่สำเร็จ";
        if (container) {
            container.innerHTML = `
                <div class="col-span-full py-12 px-6 text-center lux-card rounded-2xl border-red-400/30">
                    <p class="text-red-300 font-medium mb-2">ไม่สามารถโหลดข้อมูลใบงานได้</p>
                    <p class="text-pearl-dim text-xs mb-4">${escapeHTML(error.message || "กรุณาตรวจสอบการเชื่อมต่อหรือ Firestore Rules")}</p>
                    <button type="button" id="btn-retry-load" class="btn-ghost px-4 py-2 rounded-lg text-xs cursor-pointer">ลองโหลดใหม่</button>
                </div>
            `;
            document.getElementById("btn-retry-load")?.addEventListener("click", loadAssignments);
        }
    } finally {
        state.isLoading = false;
    }
}

async function handleDeleteAssignment(docId) {
    const data = state.allAssignments.find(a => a.id === docId);
    const ok = await showConfirm({
        title: "ยืนยันการลบใบงาน",
        message: `ต้องการลบใบงาน "${data?.title || "รายการนี้"}" ใช่หรือไม่? การลบข้อมูลในฐานข้อมูลไม่สามารถกู้คืนได้`,
        confirmText: "ลบใบงาน",
        cancelText: "ยกเลิก",
        danger: true
    });
    if (!ok) return;

    try {
        await deleteDoc(doc(db, "assignments", docId));
        if (state.editingDocId === docId) cancelEdit();
        showToast("ลบใบงานเรียบร้อยแล้ว", "success");
        await loadAssignments();
    } catch (error) {
        console.error("Delete error:", error);
        showToast(`ลบใบงานไม่สำเร็จ: ${error.message || "กรุณาตรวจสอบสิทธิ์ Firestore Rules"}`, "error");
    }
}

// =====================================================================
//  Populate Week Filter + Home Stats + Featured Cards
// =====================================================================

function populateWeekFilter() {
    const select = document.getElementById("filter-week");
    if (!select) return;
    const prevValue = select.value || "ALL";
    const weekSet = new Set(DEFAULT_WEEKS);
    state.allAssignments.forEach(a => {
        if (a.week) weekSet.add(a.week);
    });

    const sortedWeeks = Array.from(weekSet).sort((a, b) => {
        const diff = getWeekNumber(a) - getWeekNumber(b);
        return diff !== 0 ? diff : a.localeCompare(b, "th");
    });

    select.innerHTML = `<option value="ALL">ทุกสัปดาห์ (All Weeks)</option>` +
        sortedWeeks.map(w => `<option value="${escapeHTML(w)}">${escapeHTML(w)}</option>`).join("");

    select.value = sortedWeeks.includes(prevValue) ? prevValue : "ALL";
}

function updateHomeStatsAndLatest() {
    const total = state.allAssignments.length;
    const weeks = new Set(state.allAssignments.map(a => a.week).filter(Boolean)).size;
    const files = state.allAssignments.reduce((sum, a) => sum + (a._attachments?.length || 0), 0);

    document.getElementById("stat-total").textContent = String(total);
    document.getElementById("stat-weeks").textContent = String(weeks);
    document.getElementById("stat-files").textContent = String(files);

    const section = document.getElementById("home-latest-section");
    const grid = document.getElementById("home-latest-grid");
    if (!section || !grid) return;

    const latest = state.allAssignments.slice(0, 3);
    if (!latest.length) {
        section.classList.add("hidden");
        return;
    }

    section.classList.remove("hidden");
    grid.innerHTML = latest.map(item => {
        const firstImg = item._attachments.find(att => att.category === "image");
        const attCount = item._attachments.length;
        return `
            <button type="button" data-open-assignment-week="${escapeHTML(item.week || "ALL")}" class="lux-card lux-card-interactive rounded-2xl overflow-hidden text-left flex flex-col cursor-pointer">
                <div class="h-36 media-frame w-full border-b lux-border flex items-center justify-center">
                    ${firstImg
                        ? `<img src="${escapeHTML(firstImg.url)}" alt="" aria-hidden="true" class="media-frame-backdrop">
                           <img src="${escapeHTML(firstImg.url)}" alt="${escapeHTML(item.title)}" loading="lazy" class="relative z-10 w-full h-full object-contain">`
                        : `<div class="text-champagne/40 flex flex-col items-center gap-1.5">
                               <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
                               <span class="text-[11px]">${attCount ? attCount + " ไฟล์แนบ" : "ใบงาน"}</span>
                           </div>`}
                </div>
                <div class="p-4 flex-1 flex flex-col">
                    <div class="flex items-center justify-between gap-2 mb-2">
                        <span class="text-[10px] px-2 py-0.5 rounded-full bg-champagne/15 text-champagne-light border lux-border">${escapeHTML(item.week || "ไม่ระบุ")}</span>
                        <span class="text-[11px] text-pearl-dim">${formatThaiDate(item.createdAt)}</span>
                    </div>
                    <h3 class="text-sm font-medium text-pearl line-clamp-2">${escapeHTML(item.title || "ไม่มีชื่อใบงาน")}</h3>
                </div>
            </button>
        `;
    }).join("");
}

// =====================================================================
//  Filter, Sort & Render Assignments
// =====================================================================

function getFilteredAssignments() {
    const keyword = (document.getElementById("search-assignments")?.value || "").trim().toLowerCase();
    const filterWeek = document.getElementById("filter-week")?.value || "ALL";
    const filterType = document.getElementById("filter-type")?.value || "ALL";
    const sortOrder = document.getElementById("sort-order")?.value || "newest";

    const list = state.allAssignments.filter(item => {
        if (filterWeek !== "ALL" && item.week !== filterWeek) return false;

        if (filterType !== "ALL") {
            const atts = item._attachments || [];
            if (filterType === "image" && !atts.some(a => a.category === "image")) return false;
            if (filterType === "document" && !atts.some(a => ["pdf", "document", "spreadsheet", "presentation", "archive", "code", "other"].includes(a.category))) return false;
            if (filterType === "media" && !atts.some(a => a.category === "video" || a.category === "audio")) return false;
            if (filterType === "link" && !isSafeHttpUrl(item.linkUrl)) return false;
        }

        if (keyword) {
            const hay = [
                item.title,
                item.desc,
                item.week,
                item.category,
                ...(item._attachments || []).map(a => a.name)
            ].join(" ").toLowerCase();
            if (!hay.includes(keyword)) return false;
        }

        return true;
    });

    list.sort((a, b) => {
        const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
        const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
        switch (sortOrder) {
            case "oldest": return timeA - timeB;
            case "week_asc": {
                const diff = getWeekNumber(a.week) - getWeekNumber(b.week);
                return diff !== 0 ? diff : timeB - timeA;
            }
            case "week_desc": {
                const diff = getWeekNumber(b.week) - getWeekNumber(a.week);
                return diff !== 0 ? diff : timeB - timeA;
            }
            case "title": return String(a.title || "").localeCompare(String(b.title || ""), "th");
            case "newest":
            default: return timeB - timeA;
        }
    });

    return list;
}

function buildCardMediaHTML(item, images) {
    if (images.length === 0) return "";

    if (images.length === 1) {
        return `
            <div class="assignment-media media-frame w-full h-56 border-b lux-border cursor-pointer group" data-lightbox-id="${escapeHTML(item.id)}" data-lightbox-index="0">
                <img src="${escapeHTML(images[0].url)}" alt="" aria-hidden="true" class="media-frame-backdrop">
                <img src="${escapeHTML(images[0].url)}" alt="${escapeHTML(item.title)}" loading="lazy" class="relative z-10 w-full h-full object-contain group-hover:scale-[1.03] transition duration-300">
                <div class="absolute inset-0 z-20 bg-black/0 group-hover:bg-black/20 transition flex items-end justify-end p-2.5 pointer-events-none">
                    <span class="opacity-0 group-hover:opacity-100 transition text-[11px] bg-black/70 text-pearl px-2.5 py-1 rounded-full">คลิกเพื่อขยาย</span>
                </div>
            </div>
        `;
    }

    return `
        <div class="assignment-media relative w-full h-56 border-b lux-border bg-obsidian group">
            <div class="flex overflow-x-auto snap-x snap-mandatory hide-scroll h-full w-full">
                ${images.map((img, idx) => `
                    <div class="media-frame w-full h-full flex-shrink-0 snap-center cursor-pointer" data-lightbox-id="${escapeHTML(item.id)}" data-lightbox-index="${idx}">
                        <img src="${escapeHTML(img.url)}" alt="" aria-hidden="true" class="media-frame-backdrop">
                        <img src="${escapeHTML(img.url)}" alt="${escapeHTML(img.name)}" loading="lazy" class="relative z-10 w-full h-full object-contain">
                    </div>
                `).join("")}
            </div>
            <div class="absolute bottom-2.5 right-2.5 z-20 bg-black/70 border border-white/15 text-pearl text-[10px] px-2.5 py-1 rounded-full backdrop-blur-sm pointer-events-none">
                ${images.length} รูป • เลื่อนดู / คลิกขยาย
            </div>
        </div>
    `;
}

function buildFilesListHTML(item, nonImages) {
    if (!nonImages.length) return "";
    return `
        <div class="mt-4 pt-3 border-t border-white/10 space-y-2">
            <p class="text-[11px] uppercase tracking-wider text-pearl-dim">ไฟล์แนบ (${nonImages.length})</p>
            <div class="space-y-2">
                ${nonImages.map((att, idx) => {
                    const meta = getCategoryMeta(att.category);
                    const canPreview = ["pdf", "video", "audio"].includes(att.category);
                    const dlUrl = getDownloadUrl(att.url, att.name);
                    return `
                        <div class="flex items-center gap-2.5 p-2.5 rounded-xl bg-obsidian/70 border lux-border hover:border-champagne/40 transition">
                            <span class="shrink-0 text-[10px] font-semibold px-2 py-1 rounded-lg border ${meta.color}">${escapeHTML(meta.short)}</span>
                            <div class="min-w-0 flex-1">
                                <p class="text-xs text-pearl truncate" title="${escapeHTML(att.name)}">${escapeHTML(att.name)}</p>
                                <p class="text-[10px] text-pearl-dim">${escapeHTML(meta.label)}${att.bytes ? " • " + formatBytes(att.bytes) : ""}</p>
                            </div>
                            <div class="flex items-center gap-1.5 shrink-0">
                                ${canPreview
                                    ? `<button type="button" data-preview-doc="${escapeHTML(item.id)}" data-preview-file-index="${idx}" class="px-2.5 py-1 rounded-lg text-[11px] bg-champagne/15 hover:bg-champagne hover:text-obsidian text-champagne-light border lux-border transition cursor-pointer">ดู</button>`
                                    : ""}
                                <a href="${escapeHTML(dlUrl)}" target="_blank" rel="noopener noreferrer" download class="px-2.5 py-1 rounded-lg text-[11px] bg-white/5 hover:bg-white/15 text-pearl border border-white/15 transition">โหลด</a>
                            </div>
                        </div>
                    `;
                }).join("")}
            </div>
        </div>
    `;
}

function renderAssignments() {
    const container = document.getElementById("assignments-container");
    const countBadge = document.getElementById("assignments-result-count");
    if (!container) return;

    const filtered = getFilteredAssignments();
    if (countBadge) {
        countBadge.textContent = filtered.length === state.allAssignments.length
            ? `ทั้งหมด ${filtered.length} รายการ`
            : `แสดง ${filtered.length} จาก ${state.allAssignments.length} รายการ`;
    }

    container.className = state.viewMode === "list"
        ? "assignments-list"
        : "grid grid-cols-1 md:grid-cols-2 gap-6";

    if (filtered.length === 0) {
        container.innerHTML = `
            <div class="col-span-full py-14 px-6 text-center lux-card rounded-2xl">
                <svg class="w-12 h-12 mx-auto mb-3 text-champagne/40" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"/></svg>
                <p class="text-pearl font-medium mb-1">ไม่พบใบงานที่ตรงกับเงื่อนไข</p>
                <p class="text-pearl-dim text-xs">ลองเปลี่ยนคำค้นหาหรือเลือกตัวกรองเป็น "ทุกสัปดาห์ / ทุกประเภทงาน"</p>
            </div>
        `;
        return;
    }

    container.innerHTML = filtered.map(item => {
        const attachments = item._attachments || [];
        const images = attachments.filter(a => a.category === "image");
        const nonImages = attachments.filter(a => a.category !== "image");
        const linkInfo = item.linkUrl ? parseExternalLink(item.linkUrl) : null;

        const adminActions = state.isAdmin ? `
            <div class="absolute top-3 right-3 z-30 flex gap-1.5">
                <button type="button" data-edit-id="${escapeHTML(item.id)}" class="bg-blue-600/90 hover:bg-blue-500 text-white px-2.5 py-1 rounded-lg shadow text-xs inline-flex items-center gap-1 cursor-pointer transition">
                    <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/></svg>
                    <span>แก้ไข</span>
                </button>
                <button type="button" data-delete-id="${escapeHTML(item.id)}" class="bg-red-600/90 hover:bg-red-500 text-white px-2.5 py-1 rounded-lg shadow text-xs inline-flex items-center gap-1 cursor-pointer transition">
                    <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                    <span>ลบ</span>
                </button>
            </div>
        ` : "";

        const linkSection = linkInfo ? `
            <div class="mt-4 flex flex-wrap gap-2">
                ${linkInfo.embedUrl
                    ? `<button type="button" data-preview-embed-id="${escapeHTML(item.id)}" class="btn-gold px-4 py-2 rounded-lg text-xs inline-flex items-center gap-1.5 cursor-pointer">
                           <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                           <span>พรีวิว${escapeHTML(linkInfo.label)}</span>
                       </button>`
                    : ""}
                <a href="${escapeHTML(linkInfo.url)}" target="_blank" rel="noopener noreferrer" class="${linkInfo.embedUrl ? "btn-ghost" : "btn-gold"} px-4 py-2 rounded-lg text-xs inline-flex items-center gap-1.5">
                    <span>${escapeHTML(linkInfo.label)}</span>
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 3h7v7m-1-6L10 14M19 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h6"/></svg>
                </a>
            </div>
        ` : "";

        return `
            <article class="assignment-card relative lux-card lux-card-interactive rounded-2xl overflow-hidden flex flex-col">
                ${adminActions}
                ${buildCardMediaHTML(item, images)}
                <div class="p-5 sm:p-6 flex-grow flex flex-col">
                    <div class="flex flex-wrap items-center justify-between gap-2 mb-3 ${state.isAdmin && images.length === 0 ? "pr-28" : ""}">
                        <div class="flex flex-wrap items-center gap-1.5">
                            <span class="bg-champagne/15 text-champagne-light border lux-border text-[11px] font-medium px-2.5 py-0.5 rounded-full">${escapeHTML(item.week || "ไม่ระบุ")}</span>
                            ${item.category ? `<span class="bg-white/5 text-pearl-dim border border-white/10 text-[11px] px-2.5 py-0.5 rounded-full">${escapeHTML(item.category)}</span>` : ""}
                        </div>
                        <span class="text-[11px] text-pearl-dim">${formatThaiDate(item.createdAt)}</span>
                    </div>

                    <h3 class="text-pearl font-medium text-lg leading-snug mb-2">${escapeHTML(item.title || "ไม่มีชื่อใบงาน")}</h3>
                    ${item.desc ? `<p class="text-pearl-dim text-sm leading-relaxed whitespace-pre-line flex-grow">${renderDescriptionWithLinks(item.desc)}</p>` : `<div class="flex-grow"></div>`}

                    ${buildFilesListHTML(item, nonImages)}
                    ${linkSection}
                </div>
            </article>
        `;
    }).join("");
}

// =====================================================================
//  Image Lightbox Modal
// =====================================================================

function openLightbox(docId, index) {
    const item = state.allAssignments.find(a => a.id === docId);
    if (!item) return;
    const images = (item._attachments || []).filter(a => a.category === "image");
    if (!images.length) return;

    state.lightboxItems = images;
    state.lightboxIndex = Math.max(0, Math.min(index, images.length - 1));
    updateLightbox();

    const modal = document.getElementById("lightbox-modal");
    modal.classList.remove("hidden");
    modal.classList.add("flex");
}

function updateLightbox() {
    const current = state.lightboxItems[state.lightboxIndex];
    if (!current) return;

    document.getElementById("lightbox-img").src = current.url;
    document.getElementById("lightbox-caption").textContent = current.name || "";
    document.getElementById("lightbox-download").href = getDownloadUrl(current.url, current.name);

    const counter = document.getElementById("lightbox-counter");
    const prevBtn = document.getElementById("lightbox-prev");
    const nextBtn = document.getElementById("lightbox-next");
    if (state.lightboxItems.length <= 1) {
        counter.textContent = "1 / 1";
        prevBtn.classList.add("hidden");
        nextBtn.classList.add("hidden");
    } else {
        counter.textContent = `${state.lightboxIndex + 1} / ${state.lightboxItems.length}`;
        prevBtn.classList.remove("hidden");
        nextBtn.classList.remove("hidden");
    }
}

function closeLightbox() {
    const modal = document.getElementById("lightbox-modal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
    document.getElementById("lightbox-img").src = "";
    state.lightboxItems = [];
}

// =====================================================================
//  Universal Preview Modal (PDF, Video, Audio, YouTube, Google Drive)
// =====================================================================

function openPreviewModal({ title, externalUrl, downloadUrl = "", contentHTML }) {
    document.getElementById("preview-title").textContent = title || "พรีวิวไฟล์";
    document.getElementById("preview-open-external").href = isSafeHttpUrl(externalUrl) ? externalUrl : "#";

    const dlBtn = document.getElementById("preview-download");
    if (downloadUrl && isSafeHttpUrl(downloadUrl)) {
        dlBtn.href = downloadUrl;
        dlBtn.classList.remove("hidden");
    } else {
        dlBtn.classList.add("hidden");
    }

    document.getElementById("preview-body").innerHTML = contentHTML;
    const modal = document.getElementById("preview-modal");
    modal.classList.remove("hidden");
    modal.classList.add("flex");
}

function closePreviewModal() {
    const modal = document.getElementById("preview-modal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
    document.getElementById("preview-body").innerHTML = "";
}

function openAttachmentPreview(docId, nonImageIndex) {
    const item = state.allAssignments.find(a => a.id === docId);
    if (!item) return;
    const nonImages = (item._attachments || []).filter(a => a.category !== "image");
    const att = nonImages[nonImageIndex];
    if (!att) return;

    const dlUrl = getDownloadUrl(att.url, att.name);

    if (att.category === "video") {
        openPreviewModal({
            title: att.name,
            externalUrl: att.url,
            downloadUrl: dlUrl,
            contentHTML: `<video src="${escapeHTML(att.url)}" controls autoplay class="max-w-full max-h-[75vh] rounded-lg bg-black"></video>`
        });
    } else if (att.category === "audio") {
        openPreviewModal({
            title: att.name,
            externalUrl: att.url,
            downloadUrl: dlUrl,
            contentHTML: `
                <div class="w-full max-w-md p-8 rounded-2xl lux-card text-center space-y-5">
                    <div class="w-16 h-16 mx-auto rounded-full bg-champagne/15 border lux-border flex items-center justify-center">
                        <svg class="w-8 h-8 text-champagne" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2z"/></svg>
                    </div>
                    <p class="text-pearl font-medium text-sm break-all">${escapeHTML(att.name)}</p>
                    <audio src="${escapeHTML(att.url)}" controls class="w-full"></audio>
                </div>
            `
        });
    } else if (att.category === "pdf") {
        openPreviewModal({
            title: att.name,
            externalUrl: att.url,
            downloadUrl: dlUrl,
            contentHTML: `
                <div class="w-full h-[76vh] flex flex-col gap-2">
                    <iframe src="${escapeHTML(att.url)}" class="w-full flex-grow rounded-lg bg-white" title="${escapeHTML(att.name)}"></iframe>
                    <p class="text-center text-[11px] text-pearl-dim">หากพรีวิว PDF ไม่แสดง กรุณากด "เปิดแท็บใหม่" หรือตรวจให้แน่ใจว่าเปิด Allow delivery of PDF and ZIP files ใน Cloudinary Settings → Security</p>
                </div>
            `
        });
    }
}

function openExternalEmbedPreview(docId) {
    const item = state.allAssignments.find(a => a.id === docId);
    if (!item?.linkUrl) return;
    const info = parseExternalLink(item.linkUrl);
    if (!info?.embedUrl) return;

    openPreviewModal({
        title: `${item.title} — ${info.label}`,
        externalUrl: info.url,
        contentHTML: `
            <div class="w-full aspect-video max-h-[75vh] rounded-lg overflow-hidden bg-black">
                <iframe src="${escapeHTML(info.embedUrl)}" class="w-full h-full border-0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
            </div>
        `
    });
}

// =====================================================================
//  Event Wiring
// =====================================================================

function initApp() {
    // Configure file input accept attribute dynamically from config
    const fileInput = document.getElementById("input-files");
    if (fileInput) {
        fileInput.setAttribute("accept", getAcceptAttribute());
        fileInput.addEventListener("change", e => addFilesToQueue(e.target.files));
    }

    // Profile photo fallback (no inline onerror handler needed)
    const photo = document.getElementById("profile-photo");
    photo?.addEventListener("error", () => {
        photo.classList.add("hidden");
        document.getElementById("photo-placeholder")?.classList.remove("hidden");
    });

    // Global click delegation for tabs & dynamic cards
    document.addEventListener("click", (e) => {
        const tabBtn = e.target.closest("[data-tab-trigger]");
        if (tabBtn) {
            switchTab(tabBtn.getAttribute("data-tab-trigger"));
            return;
        }

        const homeAssign = e.target.closest("[data-open-assignment-week]");
        if (homeAssign) {
            const week = homeAssign.getAttribute("data-open-assignment-week");
            const filterWeek = document.getElementById("filter-week");
            if (filterWeek && week) filterWeek.value = week;
            switchTab("assignments");
            renderAssignments();
            return;
        }

        const lbTrigger = e.target.closest("[data-lightbox-id]");
        if (lbTrigger) {
            openLightbox(
                lbTrigger.getAttribute("data-lightbox-id"),
                Number(lbTrigger.getAttribute("data-lightbox-index")) || 0
            );
            return;
        }

        const previewFileBtn = e.target.closest("[data-preview-doc]");
        if (previewFileBtn) {
            openAttachmentPreview(
                previewFileBtn.getAttribute("data-preview-doc"),
                Number(previewFileBtn.getAttribute("data-preview-file-index")) || 0
            );
            return;
        }

        const embedBtn = e.target.closest("[data-preview-embed-id]");
        if (embedBtn) {
            openExternalEmbedPreview(embedBtn.getAttribute("data-preview-embed-id"));
            return;
        }

        const editBtn = e.target.closest("[data-edit-id]");
        if (editBtn) {
            startEdit(editBtn.getAttribute("data-edit-id"));
            return;
        }

        const deleteBtn = e.target.closest("[data-delete-id]");
        if (deleteBtn) {
            handleDeleteAssignment(deleteBtn.getAttribute("data-delete-id"));
        }
    });

    // Mobile menu button
    document.getElementById("btn-mobile-menu")?.addEventListener("click", () => {
        const btn = document.getElementById("btn-mobile-menu");
        const isOpen = btn.getAttribute("aria-expanded") === "true";
        setMobileMenuOpen(!isOpen);
    });

    // Copy email button
    document.getElementById("btn-copy-email")?.addEventListener("click", async (e) => {
        const email = e.currentTarget.getAttribute("data-email");
        try {
            await navigator.clipboard.writeText(email);
            showToast(`คัดลอกอีเมล ${email} แล้ว`, "success");
        } catch {
            showToast("ไม่สามารถคัดลอกอัตโนมัติได้ กรุณาคัดลอกเอง", "warning");
        }
    });

    // Auth buttons & modal
    document.getElementById("btn-login-open")?.addEventListener("click", openLoginModal);
    document.getElementById("btn-login-close")?.addEventListener("click", closeLoginModal);
    document.getElementById("login-modal")?.addEventListener("click", e => {
        if (e.target.id === "login-modal") closeLoginModal();
    });
    document.getElementById("btn-logout")?.addEventListener("click", async () => {
        await signOut(auth);
        showToast("ออกจากระบบเรียบร้อยแล้ว", "info");
    });
    document.getElementById("btn-quick-add")?.addEventListener("click", () => {
        switchTab("assignments", { scrollTop: false });
        setFormExpanded(true);
        document.getElementById("admin-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    // Toggle Password Visibility
    document.getElementById("btn-toggle-pwd")?.addEventListener("click", () => {
        const pwd = document.getElementById("login-pwd");
        const showIcon = document.getElementById("icon-eye-show");
        const hideIcon = document.getElementById("icon-eye-hide");
        const isHidden = pwd.type === "password";
        pwd.type = isHidden ? "text" : "password";
        showIcon.classList.toggle("hidden", isHidden);
        hideIcon.classList.toggle("hidden", !isHidden);
    });

    // Switch login / reset views
    document.getElementById("btn-show-reset")?.addEventListener("click", () => showLoginView("reset"));
    document.getElementById("btn-back-login")?.addEventListener("click", () => showLoginView("login"));

    // Email/Password Login Submit
    document.getElementById("form-login")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const email = document.getElementById("login-email").value.trim();
        const pwd = document.getElementById("login-pwd").value;
        const errEl = document.getElementById("login-error");
        const btn = document.getElementById("btn-login-submit");

        errEl.classList.add("hidden");
        btn.disabled = true;
        btn.textContent = "กำลังเข้าสู่ระบบ...";

        try {
            const cred = await signInWithEmailAndPassword(auth, email, pwd);
            if (!isAuthorizedAdmin(cred.user)) {
                await signOut(auth);
                errEl.textContent = "บัญชีนี้ไม่มีสิทธิ์ผู้ดูแลระบบ (กรุณาตรวจสอบ ADMIN_EMAILS ใน js/config.js)";
                errEl.classList.remove("hidden");
                return;
            }
            document.getElementById("form-login").reset();
            closeLoginModal();
            showToast("เข้าสู่ระบบแอดมินสำเร็จ", "success");
        } catch (error) {
            errEl.textContent = mapAuthError(error);
            errEl.classList.remove("hidden");
        } finally {
            btn.disabled = false;
            btn.textContent = "เข้าสู่ระบบ";
        }
    });

    // Google Sign-In
    document.getElementById("btn-google-login")?.addEventListener("click", async () => {
        const errEl = document.getElementById("login-error");
        errEl.classList.add("hidden");

        if (ADMIN_EMAILS.length === 0) {
            errEl.textContent = "ก่อนใช้ Google Sign-In กรุณาใส่อีเมล Gmail ของคุณใน ADMIN_EMAILS ที่ไฟล์ js/config.js เพื่อป้องกันบุคคลอื่นเข้าใช้งาน";
            errEl.classList.remove("hidden");
            return;
        }

        try {
            const cred = await signInWithPopup(auth, googleProvider);
            if (!isAuthorizedAdmin(cred.user)) {
                await signOut(auth);
                errEl.textContent = `บัญชี ${cred.user.email || ""} ไม่ได้รับอนุญาตให้เป็นผู้ดูแลระบบ`;
                errEl.classList.remove("hidden");
                return;
            }
            closeLoginModal();
            showToast(`ยินดีต้อนรับ ${cred.user.displayName || cred.user.email}`, "success");
        } catch (error) {
            errEl.textContent = mapAuthError(error);
            errEl.classList.remove("hidden");
        }
    });

    // Password Reset Submit
    document.getElementById("form-reset-password")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const email = document.getElementById("reset-email").value.trim();
        const msgEl = document.getElementById("reset-message");
        const btn = document.getElementById("btn-reset-submit");

        msgEl.classList.add("hidden");
        btn.disabled = true;
        btn.textContent = "กำลังส่งลิงก์...";

        try {
            await sendPasswordResetEmail(auth, email);
            msgEl.textContent = "ส่งลิงก์รีเซ็ตรหัสผ่านไปยังอีเมลของคุณแล้ว กรุณาตรวจสอบกล่องจดหมาย (รวมถึงโฟลเดอร์ Spam)";
            msgEl.className = "text-emerald-200 text-xs bg-emerald-950/60 border border-emerald-400/30 rounded-lg px-3 py-2 leading-relaxed";
        } catch (error) {
            msgEl.textContent = mapAuthError(error);
            msgEl.className = "text-red-300 text-xs bg-red-950/60 border border-red-400/30 rounded-lg px-3 py-2 leading-relaxed";
        } finally {
            btn.disabled = false;
            btn.textContent = "ส่งลิงก์รีเซ็ตรหัสผ่าน";
        }
    });

    // Admin form controls
    document.getElementById("btn-toggle-form")?.addEventListener("click", () => {
        const hidden = document.getElementById("admin-form").classList.contains("hidden");
        setFormExpanded(hidden);
    });
    document.getElementById("btn-collapse-form")?.addEventListener("click", () => setFormExpanded(false));
    document.getElementById("btn-cancel-edit")?.addEventListener("click", () => cancelEdit());
    document.getElementById("btn-clear-queued-files")?.addEventListener("click", clearQueuedFiles);

    // Custom week toggle
    document.getElementById("input-week")?.addEventListener("change", (e) => {
        const custom = document.getElementById("input-week-custom");
        if (e.target.value === "CUSTOM") {
            custom.classList.remove("hidden");
            custom.focus();
        } else {
            custom.classList.add("hidden");
            custom.value = "";
        }
    });

    // Live link hint
    document.getElementById("input-link")?.addEventListener("input", updateLinkHint);

    // Dropzone drag & drop
    const dropzone = document.getElementById("file-dropzone");
    if (dropzone) {
        ["dragenter", "dragover"].forEach(type => {
            dropzone.addEventListener(type, e => {
                e.preventDefault();
                dropzone.classList.add("drag-active");
            });
        });
        ["dragleave", "drop"].forEach(type => {
            dropzone.addEventListener(type, e => {
                e.preventDefault();
                dropzone.classList.remove("drag-active");
            });
        });
        dropzone.addEventListener("drop", e => addFilesToQueue(e.dataTransfer?.files));
    }

    // Submit Assignment Form
    document.getElementById("form-assignment")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!state.isAdmin) {
            showToast("กรุณาเข้าสู่ระบบแอดมินก่อนบันทึกใบงาน", "error");
            return;
        }

        const btn = document.getElementById("btn-submit-job");
        const title = document.getElementById("input-title").value.trim();
        const weekSelectVal = document.getElementById("input-week").value;
        const week = weekSelectVal === "CUSTOM"
            ? (document.getElementById("input-week-custom").value.trim() || "ทั่วไป")
            : weekSelectVal;
        const category = document.getElementById("input-category").value.trim();
        const desc = document.getElementById("input-desc").value;
        const rawLink = document.getElementById("input-link").value.trim();

        let safeLink = "";
        if (rawLink) {
            safeLink = normalizeSafeUrl(rawLink);
            if (!safeLink) {
                showToast("กรุณาตรวจสอบลิงก์ให้ขึ้นต้นด้วย https:// หรือ http://", "warning");
                return;
            }
        }

        if (state.queuedFiles.length && (!CLOUDINARY_CONFIG.cloudName || !CLOUDINARY_CONFIG.uploadPreset)) {
            showToast("กรุณาตั้งค่า CLOUDINARY_CONFIG ในไฟล์ js/config.js ก่อนอัปโหลด", "error");
            return;
        }

        const wasEditing = Boolean(state.editingDocId);
        btn.disabled = true;
        btn.textContent = state.queuedFiles.length ? "กำลังอัปโหลดไฟล์..." : "กำลังบันทึก...";

        try {
            let uploadedAttachments = [];
            if (state.queuedFiles.length > 0) {
                const items = [...state.queuedFiles];
                const totalBytes = items.reduce((sum, i) => sum + i.file.size, 0) || 1;
                let uploadedBytesBefore = 0;

                // อัปโหลดทีละไฟล์เพื่อความเสถียรและแสดงความคืบหน้าแม่นยำ
                for (let i = 0; i < items.length; i++) {
                    const currentItem = items[i];
                    const uploaded = await uploadFileToCloudinary(currentItem, (loaded) => {
                        const pct = ((uploadedBytesBefore + loaded) / totalBytes) * 100;
                        setUploadProgress(pct, `กำลังอัปโหลด ${i + 1}/${items.length}: ${currentItem.file.name}`);
                    });
                    uploadedBytesBefore += currentItem.file.size;
                    setUploadProgress((uploadedBytesBefore / totalBytes) * 100, `อัปโหลดสำเร็จ ${i + 1}/${items.length} ไฟล์`);
                    uploadedAttachments.push(uploaded);
                }
            }

            const finalAttachments = [...state.retainedAttachments, ...uploadedAttachments];
            const payload = {
                title,
                week,
                category,
                desc,
                linkUrl: safeLink,
                attachments: finalAttachments,
                // คง imageUrls ไว้เพื่อ backward compatibility กับข้อมูล/ระบบเดิม
                imageUrls: finalAttachments.filter(a => a.category === "image").map(a => a.url),
                updatedAt: serverTimestamp()
            };

            if (wasEditing) {
                await updateDoc(doc(db, "assignments", state.editingDocId), payload);
                showToast("อัปเดตใบงานเรียบร้อยแล้ว", "success");
                cancelEdit();
            } else {
                payload.createdAt = serverTimestamp();
                await addDoc(collection(db, "assignments"), payload);
                showToast("โพสต์ใบงานใหม่เรียบร้อยแล้ว", "success");
                document.getElementById("form-assignment").reset();
                document.getElementById("input-week-custom").classList.add("hidden");
                resetFilePicker();
                updateLinkHint();
            }

            await loadAssignments();
        } catch (error) {
            console.error("Save error:", error);
            showToast(`บันทึกไม่สำเร็จ: ${error.message || "กรุณาลองใหม่อีกครั้ง"}`, "error", 5500);
        } finally {
            btn.disabled = false;
            btn.textContent = state.editingDocId ? "บันทึกการแก้ไข" : "โพสต์ใบงาน";
        }
    });

    // Toolbar search / filter / sort / view mode
    document.getElementById("search-assignments")?.addEventListener("input", renderAssignments);
    document.getElementById("filter-week")?.addEventListener("change", renderAssignments);
    document.getElementById("filter-type")?.addEventListener("change", renderAssignments);
    document.getElementById("sort-order")?.addEventListener("change", renderAssignments);

    document.getElementById("btn-view-grid")?.addEventListener("click", () => {
        state.viewMode = "grid";
        document.getElementById("btn-view-grid").className = "p-2 bg-champagne/20 text-champagne cursor-pointer";
        document.getElementById("btn-view-list").className = "p-2 text-pearl-dim hover:text-pearl cursor-pointer";
        renderAssignments();
    });
    document.getElementById("btn-view-list")?.addEventListener("click", () => {
        state.viewMode = "list";
        document.getElementById("btn-view-list").className = "p-2 bg-champagne/20 text-champagne cursor-pointer";
        document.getElementById("btn-view-grid").className = "p-2 text-pearl-dim hover:text-pearl cursor-pointer";
        renderAssignments();
    });

    // Lightbox controls
    document.getElementById("lightbox-close")?.addEventListener("click", closeLightbox);
    document.getElementById("lightbox-modal")?.addEventListener("click", e => {
        if (e.target.id === "lightbox-modal") closeLightbox();
    });
    document.getElementById("lightbox-prev")?.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!state.lightboxItems.length) return;
        state.lightboxIndex = (state.lightboxIndex - 1 + state.lightboxItems.length) % state.lightboxItems.length;
        updateLightbox();
    });
    document.getElementById("lightbox-next")?.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!state.lightboxItems.length) return;
        state.lightboxIndex = (state.lightboxIndex + 1) % state.lightboxItems.length;
        updateLightbox();
    });

    // Preview modal controls
    document.getElementById("preview-close")?.addEventListener("click", closePreviewModal);
    document.getElementById("preview-modal")?.addEventListener("click", e => {
        if (e.target.id === "preview-modal") closePreviewModal();
    });

    // Global keyboard shortcuts
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            if (!document.getElementById("preview-modal").classList.contains("hidden")) {
                closePreviewModal();
            } else if (!document.getElementById("lightbox-modal").classList.contains("hidden")) {
                closeLightbox();
            } else if (!document.getElementById("login-modal").classList.contains("hidden")) {
                closeLoginModal();
            }
            return;
        }

        if (!document.getElementById("lightbox-modal").classList.contains("hidden")) {
            if (e.key === "ArrowLeft") document.getElementById("lightbox-prev")?.click();
            if (e.key === "ArrowRight") document.getElementById("lightbox-next")?.click();
        }
    });

    // Auth state listener (โหลดข้อมูลแค่รอบเดียวตอนเริ่มต้น + re-render เมื่อสถานะ Admin เปลี่ยน)
    onAuthStateChanged(auth, async (user) => {
        if (user && !isAuthorizedAdmin(user)) {
            await signOut(auth);
            state.currentUser = null;
            state.isAdmin = false;
            showToast("บัญชีนี้ไม่มีสิทธิ์ผู้ดูแลระบบ", "error");
        } else {
            state.currentUser = user;
            state.isAdmin = Boolean(user);
        }

        updateAuthUI(state.currentUser);

        if (!state.authReady) {
            state.authReady = true;
            loadAssignments();
        } else {
            renderAssignments();
        }
    });
}

initApp();
