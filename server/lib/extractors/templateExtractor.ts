import XLSX from 'xlsx';

/**
 * Template-based Excel extractor for Capvero standardized format
 * 
 * Expected structure:
 * - Sheet 1: "Bilanz Aktiven" with columns: Position | 2025 | 2024 | 2023
 * - Sheet 2: "Bilanz Passiven" with columns: Position | 2025 | 2024 | 2023
 * - Sheet 3: "Erfolgsrechnung" with columns: Position | 2025 | 2024 | 2023
 */

interface BalanceSheetData {
  year: number;
  cash: number;
  accountsReceivable: number;
  inventory: number;
  prepaidExpenses: number;
  otherCurrentAssets: number;
  financialInvestments: number;
  tangibleAssets: number;
  intangibleAssets: number;
  accountsPayable: number;
  shortTermDebt: number;
  accruedExpenses: number;
  socialSecurityPayables: number;
  otherCurrentLiabilities: number;
  longTermDebt: number;
  provisions: number;
  shareCapital: number;
  retainedEarnings: number;
  currentYearProfit: number;
}

interface IncomeStatementData {
  year: number;
  revenue: number;
  cogs: number;
  operatingExpenses: number;
  depreciation: number;
  interestExpense: number;
}

/**
 * Extracts balance sheets from template Excel (all 3 years)
 */
export function extractBalanceSheetsFromTemplate(buffer: Buffer): BalanceSheetData[] {
  const workbook = XLSX.read(buffer);
  
  // Find sheets
  const aktivenSheet = workbook.Sheets['Bilanz Aktiven'];
  const passivenSheet = workbook.Sheets['Bilanz Passiven'];
  
  if (!aktivenSheet || !passivenSheet) {
    throw new Error('Excel-Datei muss Sheets "Bilanz Aktiven" und "Bilanz Passiven" enthalten');
  }
  
  // Parse sheets to arrays
  const aktivenData = XLSX.utils.sheet_to_json(aktivenSheet, { header: 1, defval: 0 }) as any[][];
  const passivenData = XLSX.utils.sheet_to_json(passivenSheet, { header: 1, defval: 0 }) as any[][];
  
  // Extract years from header row (Row 0: ['Position', '2025', '2024', '2023'])
  const years = [2025, 2024, 2023]; // Hardcoded for now, could parse from header
  
  // Helper to find row by position name (case-insensitive, partial match)
  const findValue = (data: any[][], positionName: string, yearIndex: number): number => {
    const row = data.find(r => 
      typeof r[0] === 'string' && 
      r[0].toLowerCase().includes(positionName.toLowerCase())
    );
    return row ? (parseFloat(row[yearIndex + 1]) || 0) : 0;
  };
  
  // Extract data for each year
  const balanceSheets: BalanceSheetData[] = years.map((year, yearIndex) => {
    // AKTIVEN
    const cash = findValue(aktivenData, 'Flüssige Mittel', yearIndex);
    const accountsReceivable = findValue(aktivenData, 'Forderungen', yearIndex);
    const inventory = findValue(aktivenData, 'Vorräte', yearIndex);
    const prepaidExpenses = 0; // Not in template
    const otherCurrentAssets = 0; // Not in template
    
    const financialInvestments = 0; // Not in template
    const tangibleAssets = 
      findValue(aktivenData, 'Maschinen', yearIndex) +
      findValue(aktivenData, 'Fahrzeuge', yearIndex) +
      findValue(aktivenData, 'Mobiliar', yearIndex);
    const intangibleAssets = findValue(aktivenData, 'Immaterielle', yearIndex);
    
    // PASSIVEN
    const accountsPayable = 0; // Not explicitly in template
    const shortTermDebt = 
      findValue(passivenData, 'Kurzfristige Verbindlichkeiten', yearIndex) +
      findValue(passivenData, 'Kurzfristige Bankkredite', yearIndex);
    const accruedExpenses = 0; // Not in template
    const socialSecurityPayables = 0; // Not in template
    const otherCurrentLiabilities = 0; // Not in template
    
    const longTermDebt = findValue(passivenData, 'Langfristige Darlehen', yearIndex);
    const provisions = findValue(passivenData, 'Rückstellungen', yearIndex);
    
    const shareCapital = findValue(passivenData, 'Stammkapital', yearIndex);
    const retainedEarnings = 
      findValue(passivenData, 'Gesetzliche Reserven', yearIndex) +
      findValue(passivenData, 'Freie Reserven', yearIndex);
    const currentYearProfit = findValue(passivenData, 'Jahresgewinn', yearIndex);
    
    return {
      year,
      cash,
      accountsReceivable,
      inventory,
      prepaidExpenses,
      otherCurrentAssets,
      financialInvestments,
      tangibleAssets,
      intangibleAssets,
      accountsPayable,
      shortTermDebt,
      accruedExpenses,
      socialSecurityPayables,
      otherCurrentLiabilities,
      longTermDebt,
      provisions,
      shareCapital,
      retainedEarnings,
      currentYearProfit,
    };
  });
  
  return balanceSheets;
}

/**
 * Extracts income statements from template Excel (all 3 years)
 */
export function extractIncomeStatementsFromTemplate(buffer: Buffer): IncomeStatementData[] {
  const workbook = XLSX.read(buffer);
  
  const erSheet = workbook.Sheets['Erfolgsrechnung'];
  
  if (!erSheet) {
    throw new Error('Excel-Datei muss Sheet "Erfolgsrechnung" enthalten');
  }
  
  const erData = XLSX.utils.sheet_to_json(erSheet, { header: 1, defval: 0 }) as any[][];
  
  const years = [2025, 2024, 2023];
  
  const findValue = (data: any[][], positionName: string, yearIndex: number): number => {
    const row = data.find(r => 
      typeof r[0] === 'string' && 
      r[0].toLowerCase().includes(positionName.toLowerCase())
    );
    return row ? (parseFloat(row[yearIndex + 1]) || 0) : 0;
  };
  
  const incomeStatements: IncomeStatementData[] = years.map((year, yearIndex) => {
    // Revenue (Total Betrieblicher Ertrag)
    const revenue = findValue(erData, 'Total Betrieblicher Ertrag', yearIndex);
    
    // COGS (Total Material-/DL-Aufwand)
    const cogs = Math.abs(findValue(erData, 'Total Material', yearIndex));
    
    // Operating Expenses (Total Personalaufwand + Übriger Betriebsaufwand)
    const personalaufwand = Math.abs(findValue(erData, 'Total Personalaufwand', yearIndex));
    const betriebsaufwand = Math.abs(findValue(erData, 'Total Übriger Betriebsaufwand', yearIndex));
    const operatingExpenses = personalaufwand + betriebsaufwand;
    
    // Depreciation (Abschreibungen)
    const depreciation = Math.abs(findValue(erData, 'Abschreibungen', yearIndex));
    
    // Interest Expense (Finanzaufwand)
    const interestExpense = Math.abs(findValue(erData, 'Finanzaufwand', yearIndex));
    
    return {
      year,
      revenue,
      cogs,
      operatingExpenses,
      depreciation,
      interestExpense,
    };
  });
  
  return incomeStatements;
}
