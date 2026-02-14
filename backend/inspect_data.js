const XLSX = require('xlsx');
const path = require('path');

const filePath = path.join(__dirname, '..', 'data.xlsx'); // Assuming sibling to backend
console.log("Reading file:", filePath);

try {
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const headers = XLSX.utils.sheet_to_json(sheet, { header: 1 })[0];

    console.log("Headers:", headers);
} catch (e) {
    console.error("Error reading xlsx:", e.message);
}
