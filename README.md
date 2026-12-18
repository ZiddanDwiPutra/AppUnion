# AppUnion

Aplikasi desktop Windows berbasis **Electron + React + TypeScript + Vite + Tailwind CSS** untuk memindai, mengelola, dan menjalankan project lokal secara **full offline** (tanpa koneksi internet, tanpa telemetry, dan dengan CSP ketat `connect-src 'none'`).

## Fitur Utama

### 1. Folder Scanner & Deteksi Stack Otomatis
- Memindai folder project lokal dengan batas kedalaman (*max scan depth*) yang dapat dikonfigurasi dan mengabaikan direktori berat seperti `node_modules`, `.git`, `dist`, `venv`, dll.
- Mendeteksi kategori project secara otomatis: `frontend`, `backend`, `mix` (fullstack/monorepo), atau `unknown`.
- Mendeteksi berbagai teknologi/stack:
  - **Frontend**: React, Vue, Angular, Next.js, Nuxt, Svelte
  - **Backend / Bahasa**: Node.js, Express, NestJS, Python, PHP, Go, Java, .NET, Rust
  - **Tambahan**: TypeScript, Tailwind CSS, Docker, serta struktur monorepo beserta sub-project di dalamnya.

### 2. Tampilan & Navigasi ala Docker Desktop
- **3 Mode Tampilan**: `List`, `Grid`, dan `Detailed` untuk melihat ringkasan maupun detail sub-project, script, dan dependensi.
- **Pencarian & Filter**: Top bar untuk mencari project dan memfilter berdasarkan stack atau kategori, ditambah halaman **Stacks Overview**.
- **Favorit (Star) & Thumbnail Kustom**: Menandai project penting dengan tombol bintang dan mengatur thumbnail gambar kustom untuk tiap project.
- **Penyimpanan Lokal**: Daftar project dan pengaturan aplikasi tersimpan secara lokal.

### 3. Auto-Detect Package Manager & Process Runner
- Mendeteksi package manager secara otomatis (`pnpm` berdasarkan `pnpm-lock.yaml` atau `npm` sebagai fallback).
- Menjalankan dan menghentikan script project (**Run / Stop App**) langsung dari UI dengan pembersihan process tree yang aman di Windows.
- **Live Logs Drawer**: Menampilkan streaming output `stdout`, `stderr`, dan pesan sistem secara real-time dengan batas buffer agar penggunaan memori tetap stabil.

### 4. Quick Actions
Setiap project memiliki aksi cepat untuk membuka workspace secara langsung:
- **Launch Antigravity**: Menjalankan `antigravity-ide .` di direktori project.
- **Open in VS Code**: Menjalankan `code .` di direktori project.
- **Open in Terminal**: Membuka `cmd.exe` langsung pada direktori project.
- **Show in Explorer**: Membuka folder project di Windows Explorer.

### 5. Pengaturan (Settings)
- Mengatur **Max Scan Depth** dan daftar **Ignored Directories**.
- Memilih **View Mode** default (`list`, `grid`, `detailed`) dan ukuran font (**Font Size**).
- Opsi **Run on Startup** dan tombol keluar aplikasi (**Quit App**).

### 6. Keamanan & Efisiensi Memori
- Menerapkan Electron security best practices: `contextIsolation: true`, `nodeIntegration: false`, dan IPC terbatas melalui `contextBridge`.
- Validasi path di Main Process untuk mencegah path traversal.
- Berjalan sepenuhnya offline dengan Content Security Policy (CSP) ketat.

## Script Pengembangan

```bash
npm run dev            # Menjalankan aplikasi dalam mode development
npm run build          # Build TypeScript, Vite, dan Electron Builder (NSIS & Portable)
npm run build:portable # Build versi portable Windows
npm run lint           # Menjalankan ESLint
```
