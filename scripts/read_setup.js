const xlsx = require('xlsx');
const path = require('path');
const filePath = path.join(__dirname, '../Income 2026 Bot.xlsx');

const workbook = xlsx.readFile(filePath);
const sheet = workbook.Sheets['Setup'];
const data = xlsx.utils.sheet_to_json(sheet, { header: 1 });

console.log("FULL SETUP DATA:");
console.log(JSON.stringify(data, null, 2));
