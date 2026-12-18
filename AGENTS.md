---
description: Project-level agent instructions and constraints for ZixfiApp.
---

# ZixfiApp Agent Guidelines

## Verifikasi & Command Execution

- **Tidak perlu cek lint dan build**: Jangan menjalankan perintah `lint` maupun `build` secara otomatis setelah melakukan perubahan kode, kecuali diminta secara eksplisit oleh user.

## Keamanan & Efisiensi Memory (Prioritas Utama)

- **Keamanan (Security First)**:
  - Terapkan Electron security best practices: `contextIsolation: true`, `nodeIntegration: false`, dan ekspos IPC hanya melalui `contextBridge` dengan surface API seminimal mungkin.
  - Validasi seluruh input dan path yang diterima dari Renderer di Main Process untuk mencegah path traversal atau eksekusi command yang tidak diinginkan.
  - Hindari `shell: true` pada `child_process.spawn` bila tidak diperlukan; gunakan argumen array yang tervalidasi.
  - Terapkan CSP ketat (`default-src 'self'`, `connect-src 'none'`).
- **Efisiensi Memory (Memory Efficiency)**:
  - Saat scanning folder, jangan memuat seluruh struktur file atau isi file besar ke memory; baca hanya file manifest/config yang dibutuhkan dan patuhi batas depth serta ignore list (`node_modules`, `.git`, `dist`, `venv`, dll).
  - Gunakan batas buffer (ring buffer / max lines) untuk streaming live logs agar penggunaan RAM tetap stabil meski proses berjalan lama.
  - Pastikan seluruh IPC listener, subscription, dan child process tree dibersihkan dengan benar saat unmount atau saat aplikasi ditutup agar tidak terjadi memory maupun process leak.

## Konteks Project

- **Target**: Aplikasi desktop Windows berbasis **Electron + React + TypeScript + Vite + Tailwind CSS**.
- **Tema UI/UX**: Mengadopsi gaya **Docker Desktop** (dark slate theme, left sidebar navigation, top search/filter bar, status badges, dan live logs drawer).
- **Full Offline (Zero Internet Dependency)**:
  - Dilarang menambahkan dependency atau fitur yang membutuhkan koneksi internet saat runtime.
  - Tidak boleh ada HTTP request eksternal, CDN, auto-updater online, atau telemetry.
  - Semua aset (CSS, ikon, font) harus di-bundle secara lokal, dan Electron menggunakan CSP ketat (`connect-src 'none'`).

## Fitur Inti

- **Folder Scanner**: Mendeteksi stack project secara lokal (`React`, `Vue`, `Angular`, `Backend`, dan `Mix / Fullstack`) dengan mengabaikan direktori berat (`node_modules`, `.git`, `dist`, `venv`, dll).
- **View Modes**: Mendukung tampilan `List`, `Grid`, dan `Detailed`.
- **Auto-Detect Package Manager & Runner**: Mendeteksi `pnpm` (`pnpm-lock.yaml`) atau `npm` (`package-lock.json` / fallback) dan menyediakan tombol **Run / Stop App** dengan streaming live logs serta clean process-tree kill di Windows.
- **Quick Actions**: Mendukung **Launch Antigravity** (`antigravity-ide .` di `{path}` project), Open in VS Code, Open in Terminal, dan Show in Explorer.

## Konvensi Kode

- Gunakan arrow function untuk semua React components.
- Jaga kode tetap clean, modular, dan pisahkan menjadi komponen/helper terpisah jika logika terlalu panjang.
- Jangan menulis komentar ke dalam kode.

## Rule this repo

- dont write action-plan.md
