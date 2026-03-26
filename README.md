# Income Bot Telegram 🤖💰

Income Bot Telegram adalah bot Telegram berbasis Node.js dan TypeScript yang dirancang untuk mencatat transaksi keuangan (pemasukan/pengeluaran) menggunakan bahasa alami (natural language). Bot ini memanfaatkan kecerdasan buatan dari **OpenRouter** (mendukung berbagai model AI) untuk mengekstrak detail transaksi dari chat Anda dan secara otomatis mencatatnya ke dalam **Google Spreadsheet**.

## ✨ Fitur Utama
- 🧠 **Natural Language Processing**: Memahami pesan input transaksi sehari-hari seperti ngobrol biasa berkat integrasi AI.
- 📊 **Google Sheets Integration**: Otomatis menyimpan pencatatan transaksi langsung ke Google Spreadsheet tanpa perlu membuka Excel/Sheets.
- 🐳 **Docker & Server Ready**: Dilengkapi dengan konfigurasi Docker *multi-stage build* yang sudah sangat dioptimasi (menghapus cache dan dependensi dev) untuk dijalankan di server.
- 🚀 **TypeScript**: Kode yang terstruktur, aman, dan mudah untuk dikembangkan lebih lanjut.

## 📋 Prasyarat (Prerequisites)
Sebelum menjalankan bot ini, pastikan Anda telah menyiapkan hal-hal berikut:
1. **Node.js** (v20 atau versi terbaru) & npm.
2. **Token Bot Telegram**: Dapatkan dengan membuat bot baru di [@BotFather](https://t.me/BotFather) via Telegram.
3. **OpenRouter API Key**: Digunakan untuk terjemahan bahasa alami ke format data menggunakan model AI pilihan Anda.
4. **Google Cloud Service Account (`credentials.json`)**: Kredensial untuk memberikan bot akses mengedit ke Google Sheets API Anda.
5. **Docker & Docker Compose** (Opsional, jika ingin melakukan deployment via container atau Home Server/CasaOS).

## 🔑 Cara Mendapatkan API Keys & Credentials

### 1. Token Bot Telegram
1. Buka aplikasi Telegram dan cari **@BotFather**.
2. Ketik `/newbot` dan ikuti instruksi untuk memberikan nama dan username bot.
3. Setelah selesai, @BotFather akan memberikan **HTTP API Token** (contoh: `123456:ABC-DEF1234ghIkl-zyx57W...`).
4. Salin token tersebut ke `.env` pada variabel `TELEGRAM_BOT_TOKEN`.

### 2. OpenRouter API Key (Platform AI)
Bot ini menggunakan OpenRouter untuk mengakses model AI dengan harga sangat murah (atau gratis tergantung model).
1. Kunjungi [openrouter.ai](https://openrouter.ai/) dan buat akun.
2. Masuk ke halaman **Keys** (atau langsung ke [openrouter.ai/keys](https://openrouter.ai/keys)).
3. Klik **Create Key**, beri nama (misal: "IncomeBot"), lalu salin API Key yang berawalan `sk-or-v1-...`.
4. Masukkan ke `.env` pada variabel `OPENROUTER_API_KEY`.
5. Tentukan model yang ingin dipakai di variabel `OPENROUTER_MODEL` pada file `.env` (misalnya `arcee-ai/trinity-mini:free` atau `openai/gpt-4o-mini`).

### 3. Google Cloud Service Account (`credentials.json`)
Kredensial ini dibutuhkan agar bot diizinkan menulis data langsung ke spreadsheet Google Anda secara otomatis.
1. Buka **[Google Cloud Console](https://console.cloud.google.com/)** dan login dengan akun Google.
2. Buat **Project** baru atau pilih project yang sudah ada.
3. Di kolom pencarian atas, cari **Google Sheets API** dan klik **Enable** (Aktifkan).
4. Pergi ke menu navigasi kiri: **APIs & Services** > **Credentials**.
5. Klik tombol kuning/biru **+ Create Credentials** > pilih **Service Account**.
6. Isi nama Service Account (misal: "bot-keuangan-sheets") dan klik Done / ikuti sampai selesai.
7. Di daftar *Service Accounts* bagian bawah, klik *email* dari akun yang baru saja dibuat tersebut (berakhiran `@...iam.gserviceaccount.com`).
8. Masuk ke tab **Keys**, klik **Add Key** > **Create new key** > pilih format **JSON** > klik Create.
9. File JSON pelengkap tersebut akan terunduh. **Ubah namanya menjadi `credentials.json`** dan letakkan tepat di dalam folder root/utama proyek ini.

### 4. Menghubungkan Spreadsheet ke Bot
1. Buat file spreadsheet baru di Google Drive Anda (atau gunakan yang sudah ada).
2. Terdapat URL file tersebut di *address bar* browser Anda. Salin teks acak yang berada di antara `/d/` dan `/edit`. Itulah **ID Spreadsheet** Anda.
   *(Contoh: Pada `https://docs.google.com/spreadsheets/d/13rI0Jf1px9ZR5.../edit`, salin bagian `13rI0Jf1px9ZR5...`)*.
3. Masukkan ID tersebut ke file `.env` pada variabel `SPREADSHEET_ID`.
4. **SANGAT PENTING**: Buka kembali file Spreadsheet di browser Anda. Klik tombol hijau **Share (Bagikan)** di sudut kanan atas. Masukkan/undang **email Service Account** Anda *(yang berakhiran `@...iam.gserviceaccount.com` dari langkah ke-7 sebelumnya)* dan berikan izin sebagai **Editor**.

---

## ⚙️ Konfigurasi Lingkungan (Environment Variables)
Anda wajib membuat file `.env` di direktori utama proyek. Anda bisa menyalin dari `.env.example`.
Struktur variabel yang umumnya dibutuhkan:
```env
TELEGRAM_BOT_TOKEN=token_bot_telegram_anda
OPENROUTER_API_KEY=sk-or-v1-xxxxxx...
OPENROUTER_MODEL="arcee-ai/trinity-mini:free"
SPREADSHEET_ID=id_spreadsheet_google_anda_disini
```

> **PENTING**: Jangan lupa untuk meletakkan file **`credentials.json`** Anda di root folder proyek ini (satu level dengan file `package.json` dan `.env`).

---

## 💻 Panduan Menjalankan (Local / Laptop)

1. **Buka Terminal & Instal Dependensi**
   ```bash
   npm install
   ```
2. **Jalankan Mode Development (Pengembangan)**
   Perintah ini menggunakan `ts-node` untuk menjalankan TypeScript secara langsung:
   ```bash
   npm run dev
   ```
3. **Jalankan Mode Production (Lokal tanpa Docker)**
   ```bash
   npm run build
   npm start
   ```

---

## 🐳 Panduan Deployment dengan Docker (Server / VPS / CasaOS)

Proyek ini menggunakan **Multi-stage Docker Build** agar sangat efisien. Image akhir tidak lagi memuat file mentah TypeScript maupun file *devDependencies* (seperti `ts-node`), melainkan murni JavaScript hasil kompilasi.

### Menggunakan Docker Compose (Standard Linux/Windows)
1. Buka folder proyek ini di terminal.
2. Jalankan perintah berikut:
   ```bash
   docker compose up -d --build
   ```
   *Bot akan otomatis di-build dan berjalan di latar belakang. Jika laptop di-restart, Docker akan menyalakan bot ini kembali.*

### Instalasi Khusus: CasaOS (Home Server / Raspberry Pi)
Jika Anda menggunakan sistem operasi CasaOS (arsitektur ARM64):

**Opsi A: Build via SSH di CasaOS (Sangat Direkomendasikan)**
Karena CasaOS merupakan sistem Linux, membuild secara native akan menghasilkan kestabilan arsitektur 100%.
1. Pindahkan folder proyek ini seluruhnya ke `/DATA/AppData/IncomeBotTelegram` di CasaOS.
2. Masuk ke CasaOS via SSH Terminal.
3. Arahkan ke folder tersebut dan jalankan:
   ```bash
   cd /DATA/AppData/IncomeBotTelegram
   docker compose up -d --build
   ```

**Opsi B: Custom Install via Web UI CasaOS (Dari Image Eksternal)**
Jika mesin CasaOS lambat membuild TypeScript, build image-nya di PC Anda:
1. Paksa Windows untuk membuild versi ARM64:
   ```bash
   docker buildx build --platform linux/arm64 -t incomebottelegram-bot-keuangan:latest --load .
   docker save -o incomebot.tar incomebottelegram-bot-keuangan:latest
   ```
2. Pindahkan `incomebot.tar` ke CasaOS (Misal di direktori `/DATA/AppData/IncomeBot`).
3. Buka **SSH CasaOS**. *Sangat Penting:* Untuk membuat file `.env` dan `credentials.json`, **pastikan selalu menggunakan SSH** (jangan buat langsung dari UI yang dapat memicu error direktori). Gunakan SSH (`nano`, `vi`, atau SFTP) untuk memindahkan/membuat file tersebut di `/DATA/AppData/IncomeBot/`.
4. Masih di SSH CasaOS, muat image tersebut:
   ```bash
   docker load -i /DATA/AppData/IncomeBot/incomebot.tar
   ```
5. Buka **Web UI CasaOS** -> **App Store** -> **Custom Install** (ikon `+`).
6. Konfigurasi:
   - **Docker Image**: `incomebottelegram-bot-keuangan:latest`
   - **Title**: Income Bot Telegram
   - Di bagian **Volumes**, pastikan Anda hanya me-mount *file* nya secara langsung, **BUKAN** foldernya *(agar `/app/package.json` tidak tertimpa)*:
     - `Host: /DATA/AppData/IncomeBot/.env` ➡️ `Container: /app/.env`
     - `Host: /DATA/AppData/IncomeBot/credentials.json` ➡️ `Container: /app/credentials.json`
7. Klik **Install**.

---

## 📦 Informasi Ukuran Docker Image

Harap diingat bahwa ukuran image Docker di atas 400 MB wajar untuk aplikasi NodeJS yang menggunakan library `googleapis` (karena Library resmi Google API memuat ratusan servis Google dalam satu paket besar yang memakan memori ~200 MB). Namun tenang saja, aplikasi ini sudah dioptimalkan untuk memangkas *cache npm* dan ukuran file development Anda.
