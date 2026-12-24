import { ACCEPTED_EXTENSIONS } from "./config.js";

// =====================================================================
//  Security & Text Helpers
// =====================================================================

export function escapeHTML(value) {
    if (value === null || value === undefined) return "";
    const div = document.createElement("div");
    div.textContent = String(value);
    return div.innerHTML;
}

export function isSafeHttpUrl(url) {
    if (!url || typeof url !== "string") return false;
    try {
        const parsed = new URL(url.trim());
        return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
        return false;
    }
}

export function normalizeSafeUrl(url) {
    const raw = String(url || "").trim();
    if (!raw) return "";
    try {
        const parsed = new URL(raw);
        if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return "";
        return parsed.href;
    } catch {
        return "";
    }
}

export function renderDescriptionWithLinks(value) {
    const text = String(value || "");
    const urlPattern = /https?:\/\/[^\s<>"']+/gi;
    let result = "";
    let lastIndex = 0;

    for (const match of text.matchAll(urlPattern)) {
        const rawUrl = match[0];
        const trailing = rawUrl.match(/[),.!?;:]+$/)?.[0] || "";
        const cleanUrl = trailing ? rawUrl.slice(0, -trailing.length) : rawUrl;
        const safeHref = normalizeSafeUrl(cleanUrl);

        result += escapeHTML(text.slice(lastIndex, match.index));
        if (safeHref) {
            result += `<a href="${escapeHTML(safeHref)}" target="_blank" rel="noopener noreferrer" class="text-champagne underline decoration-champagne/40 underline-offset-4 hover:text-pearl hover:decoration-champagne break-all transition">${escapeHTML(cleanUrl)}</a>${escapeHTML(trailing)}`;
        } else {
            result += escapeHTML(rawUrl);
        }
        lastIndex = match.index + rawUrl.length;
    }

    result += escapeHTML(text.slice(lastIndex));
    return result;
}

// =====================================================================
//  External Link Embed Detection (YouTube / Google Drive / Canva / GitHub)
// =====================================================================

export function parseExternalLink(url) {
    const safeUrl = normalizeSafeUrl(url);
    if (!safeUrl) return null;

    let parsed;
    try {
        parsed = new URL(safeUrl);
    } catch {
        return null;
    }

    const host = parsed.hostname.toLowerCase().replace(/^www\./, "");

    // YouTube
    if (host === "youtube.com" || host === "m.youtube.com" || host === "youtu.be") {
        let videoId = "";
        if (host === "youtu.be") {
            videoId = parsed.pathname.split("/").filter(Boolean)[0] || "";
        } else if (parsed.pathname.startsWith("/shorts/")) {
            videoId = parsed.pathname.split("/shorts/")[1]?.split("/")[0] || "";
        } else if (parsed.pathname.startsWith("/embed/")) {
            videoId = parsed.pathname.split("/embed/")[1]?.split("/")[0] || "";
        } else {
            videoId = parsed.searchParams.get("v") || "";
        }
        if (/^[a-zA-Z0-9_-]{6,15}$/.test(videoId)) {
            return {
                provider: "youtube",
                label: "วิดีโอ YouTube",
                url: safeUrl,
                embedUrl: `https://www.youtube.com/embed/${videoId}`,
                badgeClass: "bg-red-500/15 text-red-300 border-red-400/30"
            };
        }
    }

    // Google Drive file preview
    if (host === "drive.google.com") {
        const fileMatch = parsed.pathname.match(/\/file\/d\/([^/]+)/);
        const idParam = parsed.searchParams.get("id");
        const driveId = fileMatch?.[1] || idParam || "";
        if (driveId && /^[a-zA-Z0-9_-]{10,}$/.test(driveId)) {
            return {
                provider: "gdrive",
                label: "ไฟล์ Google Drive",
                url: safeUrl,
                embedUrl: `https://drive.google.com/file/d/${driveId}/preview`,
                badgeClass: "bg-emerald-500/15 text-emerald-300 border-emerald-400/30"
            };
        }
        return {
            provider: "gdrive",
            label: "Google Drive",
            url: safeUrl,
            embedUrl: "",
            badgeClass: "bg-emerald-500/15 text-emerald-300 border-emerald-400/30"
        };
    }

    if (host.endsWith("canva.com")) {
        return {
            provider: "canva",
            label: "งาน Canva",
            url: safeUrl,
            embedUrl: "",
            badgeClass: "bg-cyan-500/15 text-cyan-300 border-cyan-400/30"
        };
    }

    if (host === "github.com") {
        return {
            provider: "github",
            label: "GitHub Repository",
            url: safeUrl,
            embedUrl: "",
            badgeClass: "bg-zinc-500/20 text-zinc-200 border-zinc-400/30"
        };
    }

    return {
        provider: "web",
        label: "เปิดลิงก์ใบงาน",
        url: safeUrl,
        embedUrl: "",
        badgeClass: "bg-champagne/15 text-champagne border-champagne/30"
    };
}

// =====================================================================
//  File Type & Formatting Helpers
// =====================================================================

const ALL_EXT_MAP = (() => {
    const map = {};
    Object.entries(ACCEPTED_EXTENSIONS).forEach(([category, exts]) => {
        exts.forEach(ext => {
            map[ext] = category;
        });
    });
    return map;
})();

export function getFileExtension(nameOrUrl) {
    if (!nameOrUrl) return "";
    const clean = String(nameOrUrl).split("?")[0].split("#")[0];
    const parts = clean.split(".");
    if (parts.length < 2) return "";
    return parts.pop().toLowerCase();
}

export function getFileCategory(fileOrAttachment) {
    const mime = String(fileOrAttachment?.mimeType || fileOrAttachment?.type || "").toLowerCase();
    const ext = String(
        fileOrAttachment?.format ||
        getFileExtension(fileOrAttachment?.name) ||
        getFileExtension(fileOrAttachment?.url) ||
        ""
    ).toLowerCase();

    if (ALL_EXT_MAP[ext]) return ALL_EXT_MAP[ext];
    if (mime.startsWith("image/")) return "image";
    if (mime === "application/pdf") return "pdf";
    if (mime.startsWith("video/")) return "video";
    if (mime.startsWith("audio/")) return "audio";
    if (mime.includes("word") || mime.includes("document") || mime.startsWith("text/")) return "document";
    if (mime.includes("sheet") || mime.includes("excel") || mime === "text/csv") return "spreadsheet";
    if (mime.includes("presentation") || mime.includes("powerpoint")) return "presentation";
    if (mime.includes("zip") || mime.includes("rar") || mime.includes("7z") || mime.includes("compressed")) return "archive";
    return "other";
}

export function isSupportedFile(file) {
    const ext = getFileExtension(file.name);
    if (ALL_EXT_MAP[ext]) return true;
    const mime = String(file.type || "").toLowerCase();
    return mime.startsWith("image/") || mime.startsWith("video/") || mime.startsWith("audio/") || mime === "application/pdf";
}

export function getAcceptAttribute() {
    const exts = Object.values(ACCEPTED_EXTENSIONS).flat().map(ext => `.${ext}`);
    return [...new Set([...exts, "image/*", "video/*", "audio/*", "application/pdf"])].join(",");
}

export function getCategoryMeta(category) {
    const meta = {
        image:        { label: "รูปภาพ",   short: "IMG",  color: "text-amber-300 bg-amber-500/15 border-amber-400/30" },
        pdf:          { label: "PDF",      short: "PDF",  color: "text-red-300 bg-red-500/15 border-red-400/30" },
        document:     { label: "เอกสาร",   short: "DOC",  color: "text-blue-300 bg-blue-500/15 border-blue-400/30" },
        spreadsheet:  { label: "สเปรดชีต", short: "XLS",  color: "text-emerald-300 bg-emerald-500/15 border-emerald-400/30" },
        presentation: { label: "สไลด์",    short: "PPT",  color: "text-orange-300 bg-orange-500/15 border-orange-400/30" },
        archive:      { label: "ไฟล์บีบอัด", short: "ZIP", color: "text-purple-300 bg-purple-500/15 border-purple-400/30" },
        code:         { label: "โค้ด",     short: "CODE", color: "text-cyan-300 bg-cyan-500/15 border-cyan-400/30" },
        video:        { label: "วิดีโอ",   short: "VID",  color: "text-pink-300 bg-pink-500/15 border-pink-400/30" },
        audio:        { label: "เสียง",    short: "AUD",  color: "text-violet-300 bg-violet-500/15 border-violet-400/30" },
        other:        { label: "ไฟล์แนบ",  short: "FILE", color: "text-pearl-dim bg-white/10 border-white/20" }
    };
    return meta[category] || meta.other;
}

export function formatBytes(bytes) {
    const num = Number(bytes);
    if (!Number.isFinite(num) || num <= 0) return "";
    if (num < 1024) return `${num} B`;
    if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`;
    return `${(num / (1024 * 1024)).toFixed(2)} MB`;
}

export function getWeekNumber(weekLabel) {
    const match = String(weekLabel || "").match(/(\d+)/);
    return match ? Number(match[1]) : 9999;
}

export function formatThaiDate(value) {
    if (!value) return "เพิ่งเพิ่ม";
    const date = typeof value.toDate === "function" ? value.toDate() : new Date(value);
    if (Number.isNaN(date.getTime())) return "ไม่ระบุวันที่";
    return date.toLocaleDateString("th-TH", {
        year: "numeric",
        month: "short",
        day: "numeric"
    });
}

// =====================================================================
//  Cloudinary Upload Helper (smart endpoint: /image, /video, /raw)
// =====================================================================

export function getCloudinaryEndpoint(cloudName, file) {
    const category = getFileCategory(file);
    let resourceType = "raw";
    if (category === "image") {
        resourceType = "image";
    } else if (category === "video" || category === "audio") {
        resourceType = "video";
    } else if (category === "pdf") {
        // ใช้ /image/upload สำหรับ PDF เพื่อให้ Cloudinary รองรับพรีวิวได้ดี
        // (ต้องเปิด "Allow delivery of PDF and ZIP files" ใน Settings > Security)
        resourceType = "image";
    } else {
        resourceType = "raw";
    }
    return {
        resourceType,
        endpoint: `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/${resourceType}/upload`
    };
}

export function getDownloadUrl(url, fileName = "") {
    if (!isSafeHttpUrl(url)) return "#";
    // เพิ่ม fl_attachment สำหรับ Cloudinary URL ที่เป็น /image/upload/ หรือ /video/upload/
    if (url.includes("res.cloudinary.com/") && !url.includes("/raw/upload/") && !url.includes("/fl_attachment")) {
        const replaced = url.replace("/upload/", "/upload/fl_attachment/");
        return replaced;
    }
    return url;
}

// =====================================================================
//  Toast Notifications
// =====================================================================

export function showToast(message, type = "info", duration = 3800) {
    const container = document.getElementById("toast-container");
    if (!container) return;

    const styles = {
        success: "border-emerald-400/40 bg-emerald-950/90 text-emerald-100",
        error: "border-red-400/40 bg-red-950/90 text-red-100",
        warning: "border-amber-400/40 bg-amber-950/90 text-amber-100",
        info: "border-champagne/40 bg-graphite-elevated/95 text-pearl"
    };

    const icons = {
        success: `<svg class="w-5 h-5 text-emerald-300 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>`,
        error: `<svg class="w-5 h-5 text-red-300 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`,
        warning: `<svg class="w-5 h-5 text-amber-300 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01M5.07 19h13.86c1.54 0 2.5-1.67 1.73-3L13.73 4c-.77-1.33-2.69-1.33-3.46 0L3.34 16c-.77 1.33.19 3 1.73 3z"/></svg>`,
        info: `<svg class="w-5 h-5 text-champagne shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`
    };

    const toast = document.createElement("div");
    toast.className = `toast-item pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-xl border backdrop-blur-md shadow-2xl text-sm max-w-sm ${styles[type] || styles.info}`;
    toast.innerHTML = `
        ${icons[type] || icons.info}
        <span class="leading-relaxed flex-1">${escapeHTML(message)}</span>
        <button type="button" class="text-white/50 hover:text-white transition leading-none text-lg -mt-0.5" aria-label="ปิด">&times;</button>
    `;

    const dismiss = () => {
        toast.classList.add("toast-leave");
        setTimeout(() => toast.remove(), 220);
    };

    toast.querySelector("button").addEventListener("click", dismiss);
    container.appendChild(toast);

    if (duration > 0) {
        setTimeout(dismiss, duration);
    }
}

// =====================================================================
//  Custom Confirm Dialog
// =====================================================================

export function showConfirm({
    title = "ยืนยันการทำรายการ",
    message = "คุณแน่ใจหรือไม่?",
    confirmText = "ยืนยัน",
    cancelText = "ยกเลิก",
    danger = true
} = {}) {
    return new Promise((resolve) => {
        const modal = document.getElementById("confirm-modal");
        const titleEl = document.getElementById("confirm-title");
        const messageEl = document.getElementById("confirm-message");
        const okBtn = document.getElementById("confirm-ok-btn");
        const cancelBtn = document.getElementById("confirm-cancel-btn");

        if (!modal || !okBtn || !cancelBtn) {
            resolve(window.confirm(message));
            return;
        }

        titleEl.textContent = title;
        messageEl.textContent = message;
        okBtn.textContent = confirmText;
        cancelBtn.textContent = cancelText;
        okBtn.className = danger
            ? "px-5 py-2.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-medium text-sm transition cursor-pointer"
            : "px-5 py-2.5 rounded-lg bg-champagne hover:bg-champagne-hover text-obsidian font-medium text-sm transition cursor-pointer";

        const cleanup = (result) => {
            modal.classList.add("hidden");
            modal.classList.remove("flex");
            okBtn.removeEventListener("click", onOk);
            cancelBtn.removeEventListener("click", onCancel);
            modal.removeEventListener("click", onBackdrop);
            document.removeEventListener("keydown", onEsc);
            resolve(result);
        };

        const onOk = () => cleanup(true);
        const onCancel = () => cleanup(false);
        const onBackdrop = (e) => { if (e.target === modal) cleanup(false); };
        const onEsc = (e) => { if (e.key === "Escape") cleanup(false); };

        okBtn.addEventListener("click", onOk);
        cancelBtn.addEventListener("click", onCancel);
        modal.addEventListener("click", onBackdrop);
        document.addEventListener("keydown", onEsc);

        modal.classList.remove("hidden");
        modal.classList.add("flex");
        cancelBtn.focus();
    });
}
