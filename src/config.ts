import dotenv from 'dotenv';
import path from 'path';

// Memuat isi dari file .env yang ada di folder utama proyek
dotenv.config({ path: path.resolve(__dirname, '../.env') });

// Kita mengekspor (membagikan) kofigurasi ini agar bisa dipakai oleh file kode lain tanpa perlu meraba .env lagi
export const config = {
    TELEGRAM_BOT_TOKEN: process.env.TELEGRAM_BOT_TOKEN || '',
    OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY || '',
    SPREADSHEET_ID: process.env.SPREADSHEET_ID || '',
    OPENROUTER_MODEL: process.env.OPENROUTER_MODEL || 'openrouter/auto'
};

// Validasi sederhana: akan memberikan pesan kuning di terminal bot jika kita kelupaan mengisi .env
if (!config.TELEGRAM_BOT_TOKEN) {
    console.warn("⚠️ Peringatan: TELEGRAM_BOT_TOKEN belum tertulis di file .env");
}
if (!config.OPENROUTER_API_KEY) {
    console.warn("⚠️ Peringatan: OPENROUTER_API_KEY belum tertulis di file .env");
}
if (!config.SPREADSHEET_ID) {
    console.warn("⚠️ Peringatan: SPREADSHEET_ID belum tertulis di file .env");
}
