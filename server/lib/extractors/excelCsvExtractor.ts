import * as XLSX from "xlsx";
import Papa from "papaparse";

interface BalanceSheetRow {
  account?: string;
  accountNumber?: string;
  description?: string;
  amount?: number | string;
  [key: string]: any;
}

/**
 * Extracts balance sheet data from Excel buffer
 */
export function extractFromExcel(buffer: Buffer): BalanceSheetRow[] {
  try {
    const workbook = XLSX.read(buffer, { type: "buffer" });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    
    // Convert to JSON
    const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    
    // Parse rows
    return parseBalanceSheetRows(data as any[][]);
  } catch (error) {
    console.error("[Excel Extractor] Error extracting data:", error);
    throw new Error("Failed to extract data from Excel");
  }
}

/**
 * Extracts balance sheet data from CSV string
 */
export function extractFromCSV(csvString: string): BalanceSheetRow[] {
  try {
    const result = Papa.parse(csvString, {
      header: false,
      skipEmptyLines: true,
    });
    
    return parseBalanceSheetRows(result.data as any[][]);
  } catch (error) {
    console.error("[CSV Extractor] Error extracting data:", error);
    throw new Error("Failed to extract data from CSV");
  }
}

/**
 * Parses raw rows into structured balance sheet data
 */
function parseBalanceSheetRows(rows: any[][]): BalanceSheetRow[] {
  const balanceSheet: BalanceSheetRow[] = [];
  
  for (const row of rows) {
    if (!row || row.length < 2) continue;
    
    // Try to extract account number and amount
    const accountMatch = String(row[0]).match(/(\d{4})/);
    const accountNumber = accountMatch ? accountMatch[1] : null;
    
    if (!accountNumber) continue;
    
    // Extract amount (last column, usually)
    let amount: number | null = null;
    for (let i = row.length - 1; i >= 0; i--) {
      const val = String(row[i]).replace(/'/g, "").replace(/,/g, ".");
      const num = parseFloat(val);
      if (!isNaN(num)) {
        amount = num;
        break;
      }
    }
    
    if (amount === null) continue;
    
    balanceSheet.push({
      accountNumber,
      description: String(row[1] || ""),
      amount,
    });
  }
  
  return balanceSheet;
}

/**
 * Maps Bexio account numbers to Capvero fields
 */
export function mapBexioAccountsToCapvero(rows: BalanceSheetRow[]): {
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
} {
  const mapping: Record<string, number> = {};
  
  // Build mapping from account numbers
  for (const row of rows) {
    if (!row.accountNumber || typeof row.amount !== "number") continue;
    
    const accountNum = parseInt(row.accountNumber);
    const amount = row.amount;
    
    // AKTIVEN - Umlaufvermögen
    if (accountNum >= 1000 && accountNum <= 1029) {
      mapping.cash = (mapping.cash || 0) + amount; // Kasse + Bank
    } else if (accountNum >= 1100 && accountNum <= 1199) {
      mapping.accountsReceivable = (mapping.accountsReceivable || 0) + amount;
    } else if (accountNum >= 1200 && accountNum <= 1299) {
      mapping.inventory = (mapping.inventory || 0) + amount;
    } else if (accountNum >= 1300 && accountNum <= 1399) {
      mapping.prepaidExpenses = (mapping.prepaidExpenses || 0) + amount;
    } else if (accountNum >= 1400 && accountNum <= 1499) {
      mapping.otherCurrentAssets = (mapping.otherCurrentAssets || 0) + amount;
    }
    // AKTIVEN - Anlagevermögen
    else if (accountNum >= 1500 && accountNum <= 1599) {
      mapping.financialInvestments = (mapping.financialInvestments || 0) + amount;
    } else if (accountNum >= 1600 && accountNum <= 1699) {
      mapping.tangibleAssets = (mapping.tangibleAssets || 0) + amount;
    } else if (accountNum >= 1700 && accountNum <= 1799) {
      mapping.intangibleAssets = (mapping.intangibleAssets || 0) + amount;
    }
    // PASSIVEN - Kurzfristiges Fremdkapital
    else if (accountNum >= 2000 && accountNum <= 2099) {
      mapping.accountsPayable = (mapping.accountsPayable || 0) + amount;
    } else if (accountNum >= 2100 && accountNum <= 2199) {
      mapping.shortTermDebt = (mapping.shortTermDebt || 0) + amount;
    } else if (accountNum >= 2200 && accountNum <= 2299) {
      mapping.accruedExpenses = (mapping.accruedExpenses || 0) + amount;
    } else if (accountNum >= 2300 && accountNum <= 2399) {
      mapping.socialSecurityPayables = (mapping.socialSecurityPayables || 0) + amount;
    } else if (accountNum >= 2400 && accountNum <= 2499) {
      mapping.otherCurrentLiabilities = (mapping.otherCurrentLiabilities || 0) + amount;
    }
    // PASSIVEN - Langfristiges Fremdkapital
    else if (accountNum >= 2500 && accountNum <= 2599) {
      mapping.longTermDebt = (mapping.longTermDebt || 0) + amount;
    } else if (accountNum >= 2600 && accountNum <= 2699) {
      mapping.provisions = (mapping.provisions || 0) + amount;
    }
    // PASSIVEN - Eigenkapital
    else if (accountNum >= 2800 && accountNum <= 2899) {
      mapping.shareCapital = (mapping.shareCapital || 0) + amount;
    } else if (accountNum >= 2900 && accountNum <= 2979) {
      mapping.retainedEarnings = (mapping.retainedEarnings || 0) + amount;
    } else if (accountNum >= 2980 && accountNum <= 2999) {
      mapping.currentYearProfit = (mapping.currentYearProfit || 0) + amount;
    }
  }
  
  return {
    year: new Date().getFullYear(),
    cash: mapping.cash || 0,
    accountsReceivable: mapping.accountsReceivable || 0,
    inventory: mapping.inventory || 0,
    prepaidExpenses: mapping.prepaidExpenses || 0,
    otherCurrentAssets: mapping.otherCurrentAssets || 0,
    financialInvestments: mapping.financialInvestments || 0,
    tangibleAssets: mapping.tangibleAssets || 0,
    intangibleAssets: mapping.intangibleAssets || 0,
    accountsPayable: mapping.accountsPayable || 0,
    shortTermDebt: mapping.shortTermDebt || 0,
    accruedExpenses: mapping.accruedExpenses || 0,
    socialSecurityPayables: mapping.socialSecurityPayables || 0,
    otherCurrentLiabilities: mapping.otherCurrentLiabilities || 0,
    longTermDebt: mapping.longTermDebt || 0,
    provisions: mapping.provisions || 0,
    shareCapital: mapping.shareCapital || 0,
    retainedEarnings: mapping.retainedEarnings || 0,
    currentYearProfit: mapping.currentYearProfit || 0,
  };
}
