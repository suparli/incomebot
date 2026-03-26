import { Telegraf } from 'telegraf';
import { message } from 'telegraf/filters';
import { config } from './config';
import { parseTransaction } from './services/ai';
import { appendTransaction } from './services/sheets';

if (!config.TELEGRAM_BOT_TOKEN) {
    console.error("FATAL: TELEGRAM_BOT_TOKEN kosong di file .env!");
    process.exit(1);
}
const bot = new Telegraf(config.TELEGRAM_BOT_TOKEN);

bot.start((ctx) => {
    ctx.reply(
        `Halo ${ctx.from.first_name}! 👋\n\n` +
        `Saya bot pintar pencatat Tipe Pengeluaran/Pemasukan Anda.\n` +
        `Cukup ketik kalimat biasa, misalnya:\n\n` +
        `📝 *"Kemarin beli makan siang nasi padang 25 ribu"*\n` +
        `📝 *"Tgl 15 Agustus Gaji bulanan masuk 5 juta"*\n\n` +
        `Saya akan otomatis menaruhnya ke Excel Anda dengan tanggal yang disesuaikan!`,
        { parse_mode: 'Markdown' }
    );
});

bot.on(message('text'), async (ctx) => {
    const userMessage = ctx.message.text;
    const msg = await ctx.reply("⏳ *Sedang dipikirkan oleh AI...*", { parse_mode: 'Markdown' });

    try {
        // Tentukan waktu riil/hari ini untuk dijadikan acuan bagi pemikiran AI
        const today = new Date();
        const currentDateStr = `${today.getDate().toString().padStart(2, '0')}/${(today.getMonth() + 1).toString().padStart(2, '0')}/${today.getFullYear()}`;

        // A. Kirim ke AI dengan parameter tambahan waktu server
        const data = await parseTransaction(userMessage, currentDateStr);

        // B. Tentukan tanggal pencatatan akhir. Jika AI mendeteksi kemaren/Lusa, ia akan melemparkannya. Jika tidak, pakai currentDateStr
        const tglCetak = data.tanggal || currentDateStr;

        // C. Tentukan Nama Bulan (Diambil dari acuan asli bulan ini, atau jika Anda ingin advance ini bisa disamakan dengan bulan di \`tglCetak\`)
        const namaBulan = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
        const bulanGaji = namaBulan[today.getMonth()];

        // Rapikan pengamanan data (karena AI mini sering salah mengetik huruf besar/kecil di key JSON)
        const tipeStr = String(data.tipe || data.Tipe || data.type || 'pengeluaran').toLowerCase();
        const nominalNum = Number(data.nominal || data.Nominal || 0);
        const kategoriStr = String(data.kategori || data.Kategori || 'Lainnya');
        const keteranganStr = String(data.keterangan || data.Keterangan || '-');

        // D. Merangkai struktur blok array ke SpreadSheets: [TANGGAL, KATEGORI, KETERANGAN, NOMINAL, BULAN GAJI]
        const rowData = [
            tglCetak,
            kategoriStr,
            keteranganStr,
            nominalNum,
            bulanGaji
        ];

        // E. Menyuntik ke Google Sheets API
        await appendTransaction(tipeStr as 'pemasukan' | 'pengeluaran', rowData);

        // F. Konfirmasi beres
        const icon = tipeStr === 'pengeluaran' ? '💸' : '💰';
        await ctx.telegram.editMessageText(ctx.chat.id, msg.message_id, undefined,
            `✅ **Berhasil Disimpan!** ${icon}\n\n` +
            `Tgl Cttn: *${tglCetak}*\n` +
            `Tipe: *${tipeStr.toUpperCase()}*\n` +
            `Nominal: *Rp ${nominalNum.toLocaleString('id-ID')}*\n` +
            `Kategori: *${kategoriStr}*\n` +
            `Keterangan: *${keteranganStr}*`,
            { parse_mode: 'Markdown' }
        );

    } catch (error: any) {
        console.error(error);
        await ctx.telegram.editMessageText(ctx.chat.id, msg.message_id, undefined,
            `❌ **Gagal Memproses Pesan**\nAlasan: ${error.message}`
        );
    }
});

bot.launch().then(() => {
    console.log('▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬');
    console.log('🤖 BOT TELEGRAM BERHASIL HIDUP!');
    console.log('Silakan ketik sesuatu ke bot Anda!');
    console.log('▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬');
});

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
