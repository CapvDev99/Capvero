import XLSX from 'xlsx';
import fs from 'fs';

const buffer = fs.readFileSync('test_bexio.xlsx');
const workbook = XLSX.read(buffer);

console.log('Sheets:', workbook.SheetNames);

workbook.SheetNames.forEach(sheetName => {
  console.log(`\n=== Sheet: ${sheetName} ===`);
  const sheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
  
  // Show first 20 rows
  data.slice(0, 20).forEach((row, i) => {
    console.log(`Row ${i}:`, row);
  });
});
