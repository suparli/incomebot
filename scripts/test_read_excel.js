const xlsx = require('xlsx');
const path = require('path');
const filePath = path.join(__dirname, '../Income 2026 Bot.xlsx');

try {
    const workbook = xlsx.readFile(filePath);
    console.log("=== DAFTAR SEMUA SHEET ===");
    console.log(workbook.SheetNames);
    
    for (const sheetName of workbook.SheetNames) {
        console.log(`\n=== SEKILAS SHEET: ${sheetName} ===`);
        const sheet = workbook.Sheets[sheetName];
        const data = xlsx.utils.sheet_to_json(sheet, { header: 1 });
        if (data.length > 0) {
            console.log("Baris 1:", JSON.stringify(data[0]));
            if(data.length > 1) {
                console.log("Baris 2:", JSON.stringify(data[1]));
            }
        } else {
            console.log("Sheet Kosong");
        }
    }
} catch (e) {
    console.error("Error:", e.message);
}
