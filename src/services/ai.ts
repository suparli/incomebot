import { OpenAI } from 'openai';
import { config } from '../config';

const openai = new OpenAI({
    baseURL: 'https://openrouter.ai/api/v1',
    apiKey: config.OPENROUTER_API_KEY,
    defaultHeaders: {
        'HTTP-Referer': 'https://github.com/IncomeBotTelegram',
        'X-Title': 'IncomeBotTelegram',
    }
});

/**
 * Memproses teks natural dari Telegram dan mengubahnya jadi JSON
 */
export async function parseTransaction(text: string, currentDateStr: string) {
    if (!config.OPENROUTER_API_KEY) {
        throw new Error("❌ OPENROUTER_API_KEY belum dikonfigurasi di file .env");
    }

    const systemPrompt = `
Anda adalah asisten pencatat keuangan handal. Tanggal acuan hari ini adalah: ${currentDateStr}
Ekstrak informasi dari pesan pengguna ke format JSON persis seperti di bawah ini.

PENTING: Hanya kembalikan JSON mentah.

Bentuk JSON:
{
  "tanggal": "DD/MM/YYYY" (Tentukan berdasarkan konteks. Jika user bilang 'kemarin', kurangi 1 hari dari waktu acuan. Jika user menyebut tanggal riil, gunakan itu. Jika tidak disebut sama sekali, pastikan selalu isi pakai ${currentDateStr}!),
  "tipe": "pengeluaran" atau "pemasukan",
  "nominal": angka utuh (misal: 15000),
  "kategori": "string" (HARUS MENGGUNAKAN SALAH SATU DARI KATEGORI DI BAWAH INI),
  "keterangan": "string" (Keterangan riil ringkas)
}

*** DAFTAR KATEGORI PENGELUARAN YANG DIIZINKAN (PILIH SALAH SATU) ***
- "Bahan Pokok & Dapur" (Contoh: Beras, Lauk, Gas, Galon)
- "Listrik & Internet" (Contoh: Token, WiFi, Paket Data)
- "Perlengkapan Rumah" (Contoh: Sabun, Ember, Sapu dll)
- "Bakti Orang Tua" (Contoh: Kiriman ke Ortu)
- "Bensin/Parkir/Flazz" (Contoh: Harian Kendaraan)
- "Cicilan/KPR" (Contoh: Utang Wajib)
- "Dede/Keperluan Anak" (Contoh: Susu, Popok, Sekolah)
- "Fashion" (Contoh: Baju Keluarga)
- "Hobi" (Contoh: Hobi Aja)
- "Infaq/Sodaqoh/Zakat" (Contoh: Amal)
- "Jajan" (Contoh: Kopi, Makan Luar)
- "Jalan-jalan" (Contoh: Hiburan Keluarga)
- "Kesehatan" (Contoh: Obat, Dokter)
- "Langganan Digital" (Contoh: Netflix, Spotify, langganan internet)
- "Maintenance Perabot/Rumah" (Contoh: Service Perabot Rumah)
- "Nafkah Istri (Cantik)" (Contoh: Skincare, Salon, Baju Istri)
- "Service Kendaraan & Pajak" (Contoh: Ganti Oli, STNK)
- "Sosial & Kondangan" (Contoh: Amplop Nikahan, Kado)

*** DAFTAR KATEGORI PEMASUKAN YANG DIIZINKAN ***
- "Gaji HLTEK"
- "Gaji MNI"
- "Nyupir"

Contoh Pesan: "kemarin sore beli beras dan token listrik 150 ribu"
Contoh Jawaban: (Diasumsikan acuan hari ini adalah 26/03/2026)
{"tanggal": "25/03/2026", "tipe": "pengeluaran", "nominal": 150000, "kategori": "Bahan Pokok & Dapur", "keterangan": "Beras dan Token Listrik"}

Contoh Pesan: "gaji hltek masuk 4.5 juta"
Contoh Jawaban: 
{"tanggal": "${currentDateStr}", "tipe": "pemasukan", "nominal": 4500000, "kategori": "Gaji HLTEK", "keterangan": "Gaji Bulan Ini"}
`;

    try {
        const completion = await openai.chat.completions.create({
            model: config.OPENROUTER_MODEL,
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: text }
            ],
            temperature: 0.1,
        });

        const rawResponse = completion.choices[0].message?.content || '{}';

        let cleanJson = rawResponse;
        if (cleanJson.startsWith('```json')) {
            cleanJson = cleanJson.replace(/```json/gi, '').replace(/```/g, '').trim();
        }

        const parsedData = JSON.parse(cleanJson);
        return parsedData;
    } catch (e: any) {
        console.error("❌ Gagal menghubungi OpenRouter AI atau parse JSON:", e.message);
        throw new Error("Maaf, otak AI sedang tidak bisa memproses format. Coba kurangi singkatan atau coba lagi.");
    }
}
