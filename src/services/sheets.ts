import { google } from 'googleapis';
import path from 'path';
import { config } from '../config';

// 1. Lokasi file kunci rahasia dari Google Cloud
const KEYFILEPATH = path.join(__dirname, '../../credentials.json');

// 2. Ruang lingkup izin (Hanya dizinkan membaca dan menulis Spreadsheet)
const SCOPES = ['https://www.googleapis.com/auth/spreadsheets'];

// 3. Menyiapkan sistem Autentikasi Google
const auth = new google.auth.GoogleAuth({
    keyFile: KEYFILEPATH,
    scopes: SCOPES,
});

// 4. Membuat koneksi langsung ke Google Sheets API versi 4
const sheets = google.sheets({ version: 'v4', auth });

/**
 * Fungsi ini bertugas merekam transaksi ke tab "Input Pemasukan" atau "Input Pengeluaran"
 * @param type 'pemasukan' atau 'pengeluaran'
 * @param rowData Array berisi: [TANGGAL, KATEGORI, KETERANGAN, NOMINAL (Rp), BULAN GAJI]
 */
export async function appendTransaction(type: 'pemasukan' | 'pengeluaran', rowData: any[]) {
    // Memastikan SPREADSHEET_ID sudah diset di .env
    if (!config.SPREADSHEET_ID) {
        throw new Error("❌ SPREADSHEET_ID belum dikonfigurasi di file .env");
    }

    // Menentukan nama Tab sesuai file Excel asli Anda
    const sheetName = type === 'pemasukan' ? 'Input Pemasukan' : 'Input Pengeluaran';
    const range = `${sheetName}!A:E`;

    try {
        // 1. Cari tahu baris terakhir yang terisi berdasarkan Kolom A (Tanggal)
        const getRows = await sheets.spreadsheets.values.get({
            spreadsheetId: config.SPREADSHEET_ID,
            range: `${sheetName}!A:A`,
        });
        
        // 2. Menentukan baris berikutnya yang kosong berdasarkan data riil, bukan format
        const numRows = getRows.data.values ? getRows.data.values.length : 0;
        const nextTargetRow = numRows + 1;
        const targetRange = `${sheetName}!A${nextTargetRow}:E${nextTargetRow}`;

        // 3. Gunakan method UPDATE (bukan append) agar tepat sasaran jatuh di bawah data terakhir
        const response = await sheets.spreadsheets.values.update({
            spreadsheetId: config.SPREADSHEET_ID,
            range: targetRange,
            // USER_ENTERED membuat angka dibaca sebagai angka, bukan teks
            valueInputOption: 'USER_ENTERED', 
            requestBody: {
                values: [rowData],
            },
        });
        
        console.log(`✅ Berhasil mencatat ${type} baru tepat di: ${response.data.updatedRange}`);
        return true;
    } catch (error: any) {
        console.error(`❌ Gagal menambahkan baris ${type} ke Google Sheets:`, error.message);
        throw error; // Beritahu bot Telegram bahwa penyimpanan gagal
    }
}
