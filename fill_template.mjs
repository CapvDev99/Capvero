import ExcelJS from 'exceljs';

const workbook = new ExcelJS.Workbook();
await workbook.xlsx.readFile('Capvero_Vorlage.xlsx');

// Fill Bilanz Aktiven
const aktivenSheet = workbook.getWorksheet('Bilanz Aktiven');
aktivenSheet.getCell('B3').value = 50000;
aktivenSheet.getCell('C3').value = 45000;
aktivenSheet.getCell('D3').value = 40000;

aktivenSheet.getCell('B4').value = 150000;
aktivenSheet.getCell('C4').value = 140000;
aktivenSheet.getCell('D4').value = 130000;

aktivenSheet.getCell('B5').value = 80000;
aktivenSheet.getCell('C5').value = 75000;
aktivenSheet.getCell('D5').value = 70000;

aktivenSheet.getCell('B9').value = 200000;
aktivenSheet.getCell('C9').value = 220000;
aktivenSheet.getCell('D9').value = 240000;

aktivenSheet.getCell('B10').value = 50000;
aktivenSheet.getCell('C10').value = 60000;
aktivenSheet.getCell('D10').value = 70000;

aktivenSheet.getCell('B11').value = 30000;
aktivenSheet.getCell('C11').value = 35000;
aktivenSheet.getCell('D11').value = 40000;

// Fill Bilanz Passiven
const passivenSheet = workbook.getWorksheet('Bilanz Passiven');
passivenSheet.getCell('B3').value = 100000;
passivenSheet.getCell('C3').value = 95000;
passivenSheet.getCell('D3').value = 90000;

passivenSheet.getCell('B4').value = 50000;
passivenSheet.getCell('C4').value = 55000;
passivenSheet.getCell('D4').value = 60000;

passivenSheet.getCell('B7').value = 150000;
passivenSheet.getCell('C7').value = 170000;
passivenSheet.getCell('D7').value = 190000;

passivenSheet.getCell('B10').value = 100000;
passivenSheet.getCell('C10').value = 100000;
passivenSheet.getCell('D10').value = 100000;

passivenSheet.getCell('B11').value = 50000;
passivenSheet.getCell('C11').value = 45000;
passivenSheet.getCell('D11').value = 40000;

passivenSheet.getCell('B12').value = 100000;
passivenSheet.getCell('C12').value = 90000;
passivenSheet.getCell('D12').value = 80000;

passivenSheet.getCell('B13').value = 60000;
passivenSheet.getCell('C13').value = 55000;
passivenSheet.getCell('D13').value = 50000;

// Fill Erfolgsrechnung
const erfolgsSheet = workbook.getWorksheet('Erfolgsrechnung');
erfolgsSheet.getCell('B3').value = 800000;
erfolgsSheet.getCell('C3').value = 750000;
erfolgsSheet.getCell('D3').value = 700000;

erfolgsSheet.getCell('B4').value = 300000;
erfolgsSheet.getCell('C4').value = 280000;
erfolgsSheet.getCell('D4').value = 260000;

erfolgsSheet.getCell('B5').value = 250000;
erfolgsSheet.getCell('C5').value = 240000;
erfolgsSheet.getCell('D5').value = 230000;

erfolgsSheet.getCell('B6').value = 100000;
erfolgsSheet.getCell('C6').value = 95000;
erfolgsSheet.getCell('D6').value = 90000;

erfolgsSheet.getCell('B11').value = 50000;
erfolgsSheet.getCell('C11').value = 55000;
erfolgsSheet.getCell('D11').value = 60000;

erfolgsSheet.getCell('B12').value = 10000;
erfolgsSheet.getCell('C12').value = 12000;
erfolgsSheet.getCell('D12').value = 14000;

await workbook.xlsx.writeFile('Capvero_Vorlage_TEST.xlsx');
console.log('✅ Test-Excel erstellt: Capvero_Vorlage_TEST.xlsx');
