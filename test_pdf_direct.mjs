import PDFDocument from 'pdfkit';
import fs from 'fs';

const doc = new PDFDocument({ size: 'A4', margin: 50 });
const chunks = [];

doc.on('data', (chunk) => chunks.push(chunk));
doc.on('end', () => {
  const pdfBuffer = Buffer.concat(chunks);
  fs.writeFileSync('test_output.pdf', pdfBuffer);
  console.log('✅ PDF erfolgreich erstellt: test_output.pdf');
  console.log(`Größe: ${pdfBuffer.length} bytes`);
});

doc.fontSize(24).fillColor('#3b82f6').text('Test PDF', 50, 50);
doc.fontSize(12).fillColor('#000000').text('Dies ist ein Test-PDF.', 50, 100);
doc.end();
