import { PDFParse } from "pdf-parse";

/**
 * Extracts text from PDF buffer using pdf-parse
 */
export async function extractTextFromPDF(buffer: Buffer): Promise<string> {
  try {
    const pdfParse = new PDFParse({ data: buffer });
    const textResult = await pdfParse.getText();
    return textResult.text;
  } catch (error) {
    console.error("[PDF Extractor] Error extracting text:", error);
    throw new Error("Failed to extract text from PDF");
  }
}

/**
 * Parses Bexio balance sheet from extracted PDF text
 * Bexio format example:
 * "1001 Kasse EUR: 3'161.50"
 * "1020 Bank CHF: 35'000.00"
 */
export function parseBexioBalanceSheet(text: string): {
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
  // Extract year from text (e.g., "31.12.2023" or "31-12-2023")
  const yearMatch = text.match(/(\d{2})[.\-](\d{2})[.\-](\d{4})/);
  const year = yearMatch ? parseInt(yearMatch[3]) : new Date().getFullYear();

  // Helper function to extract amount from Bexio format
  const extractAmount = (pattern: RegExp): number => {
    const match = text.match(pattern);
    if (!match) return 0;
    
    // Remove thousands separator (') and parse
    const amountStr = match[1].replace(/'/g, "").replace(/,/g, ".");
    return parseFloat(amountStr) || 0;
  };

  // AKTIVEN - Umlaufvermögen
  // Kasse (1000-1009)
  const cash = extractAmount(/(?:1000|1001|Kasse)[^\d]*([\d',.]+)/i);
  
  // Bank (1020-1029)
  const bank = extractAmount(/(?:1020|1021|Bank)[^\d]*([\d',.]+)/i);
  
  // Forderungen (1100-1199)
  const accountsReceivable = extractAmount(/(?:1100|Forderungen)[^\d]*([\d',.]+)/i);
  
  // Vorräte (1200-1299)
  const inventory = extractAmount(/(?:1200|Vorr[äa]te)[^\d]*([\d',.]+)/i);
  
  // Aktive Rechnungsabgrenzungen (1300-1399)
  const prepaidExpenses = extractAmount(/(?:1300|Aktive Rechnungsabgrenzungen)[^\d]*([\d',.]+)/i);
  
  // Übrige kurzfristige Aktiven
  const otherCurrentAssets = extractAmount(/(?:1400|[Üü]brige.*kurzfristige)[^\d]*([\d',.]+)/i);

  // AKTIVEN - Anlagevermögen
  // Finanzanlagen (1500-1599)
  const financialInvestments = extractAmount(/(?:1500|Finanzanlagen)[^\d]*([\d',.]+)/i);
  
  // Sachanlagen (1600-1699)
  const tangibleAssets = extractAmount(/(?:1600|Sachanlagen)[^\d]*([\d',.]+)/i);
  
  // Immaterielle Anlagen (1700-1799)
  const intangibleAssets = extractAmount(/(?:1700|Immaterielle)[^\d]*([\d',.]+)/i);

  // PASSIVEN - Kurzfristiges Fremdkapital
  // Verbindlichkeiten L+L (2000-2099)
  const accountsPayable = extractAmount(/(?:2000|Verbindlichkeiten.*L\+L)[^\d]*([\d',.]+)/i);
  
  // Kurzfristige Verbindlichkeiten (2100-2199)
  const shortTermDebt = extractAmount(/(?:2100|Kurzfristige Verbindlichkeiten)[^\d]*([\d',.]+)/i);
  
  // Passive Rechnungsabgrenzungen (2200-2299)
  const accruedExpenses = extractAmount(/(?:2200|Passive Rechnungsabgrenzungen)[^\d]*([\d',.]+)/i);
  
  // Sozialversicherungen (2300-2399)
  const socialSecurityPayables = extractAmount(/(?:2300|Sozialversicherungen)[^\d]*([\d',.]+)/i);
  
  // Übrige kurzfristige Verbindlichkeiten
  const otherCurrentLiabilities = extractAmount(/(?:2400|[Üü]brige.*kurzfristige.*Verbindlichkeiten)[^\d]*([\d',.]+)/i);

  // PASSIVEN - Langfristiges Fremdkapital
  // Langfristige Verbindlichkeiten (2500-2599)
  const longTermDebt = extractAmount(/(?:2500|Langfristige Verbindlichkeiten)[^\d]*([\d',.]+)/i);
  
  // Rückstellungen (2600-2699)
  const provisions = extractAmount(/(?:2600|R[üu]ckstellungen)[^\d]*([\d',.]+)/i);

  // PASSIVEN - Eigenkapital
  // Kapital (2800-2899)
  const shareCapital = extractAmount(/(?:2800|Kapital)[^\d]*([\d',.]+)/i);
  
  // Reserven/Gewinnvortrag (2900-2979)
  const retainedEarnings = extractAmount(/(?:2900|Reserven|Gewinnvortrag)[^\d]*([\d',.]+)/i);
  
  // Jahresgewinn/-verlust (2980-2999)
  const currentYearProfit = extractAmount(/(?:2980|Jahresgewinn|Jahresverlust)[^\d]*([\d',.]+)/i);

  return {
    year,
    cash: cash + bank, // Combine cash and bank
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
}
