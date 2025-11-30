import XLSX from 'xlsx';

// Create workbook
const wb = XLSX.utils.book_new();

// Sheet 1: Bilanz Aktiven
const aktivenData = [
  ['Position', '2025', '2024', '2023'],
  ['Flüssige Mittel', 0, 0, 0],
  ['Forderungen aus LL', 0, 0, 0],
  ['Vorräte', 0, 0, 0],
  ['Total Umlaufvermögen', '=SUM(B2:B4)', '=SUM(C2:C4)', '=SUM(D2:D4)'],
  ['Maschinen / Geräte', 0, 0, 0],
  ['Fahrzeuge', 0, 0, 0],
  ['Mobiliar/EDV', 0, 0, 0],
  ['Immaterielle Anlagen', 0, 0, 0],
  ['Total Anlagevermögen', '=SUM(B6:B9)', '=SUM(C6:C9)', '=SUM(D6:D9)'],
  ['Total Aktiven', '=B5+B10', '=C5+C10', '=D5+D10'],
];
const wsAktiven = XLSX.utils.aoa_to_sheet(aktivenData);
XLSX.utils.book_append_sheet(wb, wsAktiven, 'Bilanz Aktiven');

// Sheet 2: Bilanz Passiven
const passivenData = [
  ['Position', '2025', '2024', '2023'],
  ['Kurzfristige Verbindlichkeiten', 0, 0, 0],
  ['Kurzfristige Bankkredite', 0, 0, 0],
  ['Langfristige Darlehen', 0, 0, 0],
  ['Rückstellungen', 0, 0, 0],
  ['Total Fremdkapital', '=SUM(B2:B5)', '=SUM(C2:C5)', '=SUM(D2:D5)'],
  ['Aktien-/Stammkapital', 0, 0, 0],
  ['Gesetzliche Reserven', 0, 0, 0],
  ['Freie Reserven', 0, 0, 0],
  ['Jahresgewinn', 0, 0, 0],
  ['Total Eigenkapital', '=SUM(B7:B10)', '=SUM(C7:C10)', '=SUM(D7:D10)'],
  ['Total Passiven', '=B6+B11', '=C6+C11', '=D6+D11'],
];
const wsPassiven = XLSX.utils.aoa_to_sheet(passivenData);
XLSX.utils.book_append_sheet(wb, wsPassiven, 'Bilanz Passiven');

// Sheet 3: Erfolgsrechnung
const erData = [
  ['Position', '2025', '2024', '2023'],
  ['Handelserlös', 0, 0, 0],
  ['Dienstleistungserlös', 0, 0, 0],
  ['Erlösminderungen', 0, 0, 0],
  ['Rückvergütungen', 0, 0, 0],
  ['Wertberichtigung Ford.', 0, 0, 0],
  ['Total Betrieblicher Ertrag', '=SUM(B2:B6)', '=SUM(C2:C6)', '=SUM(D2:D6)'],
  ['Handelswarenaufwand', 0, 0, 0],
  ['Aufwand bez. DL', 0, 0, 0],
  ['Übriger DL-Aufwand', 0, 0, 0],
  ['Total Material-/DL-Aufwand', '=SUM(B8:B10)', '=SUM(C8:C10)', '=SUM(D8:D10)'],
  ['Bruttoergebnis I', '=B7+B11', '=C7+C11', '=D7+D11'],
  ['Lohnaufwand', 0, 0, 0],
  ['Sozialversicherungen', 0, 0, 0],
  ['Übriger Personalaufwand', 0, 0, 0],
  ['Total Personalaufwand', '=SUM(B13:B15)', '=SUM(C13:C15)', '=SUM(D13:D15)'],
  ['Raumaufwand', 0, 0, 0],
  ['Fahrzeug/Transport', 0, 0, 0],
  ['Versicherung/Gebühren', 0, 0, 0],
  ['Energie/Entsorgung', 0, 0, 0],
  ['Verwaltungsaufwand', 0, 0, 0],
  ['Werbeaufwand', 0, 0, 0],
  ['Sonstiger Betriebsaufwand', 0, 0, 0],
  ['Total Übriger Betriebsaufwand', '=SUM(B17:B23)', '=SUM(C17:C23)', '=SUM(D17:D23)'],
  ['Abschreibungen', 0, 0, 0],
  ['Betriebsergebnis vor Zinsen/Steuern', '=B12+B16+B24+B25', '=C12+C16+C24+C25', '=D12+D16+D24+D25'],
  ['Finanzaufwand', 0, 0, 0],
  ['Finanzertrag', 0, 0, 0],
  ['Total Finanzerfolg', '=B27+B28', '=C27+C28', '=D27+D28'],
  ['A.o. Aufwendungen', 0, 0, 0],
  ['Direkte Steuern', 0, 0, 0],
  ['Total A.o.', '=B30+B31', '=C30+C31', '=D30+D31'],
  ['Jahresgewinn/-verlust', '=B26+B29+B32', '=C26+C29+C32', '=D26+D29+D32'],
];
const wsER = XLSX.utils.aoa_to_sheet(erData);
XLSX.utils.book_append_sheet(wb, wsER, 'Erfolgsrechnung');

// Write file
XLSX.writeFile(wb, 'Capvero_Vorlage.xlsx');
console.log('✅ Vorlage erstellt: Capvero_Vorlage.xlsx');
