/**
 * Detailed Valuation Logic with Full Balance Sheet Integration
 * 
 * This module provides enhanced valuation methods that leverage complete
 * balance sheet data for more accurate company valuations.
 */

interface DetailedBalanceSheet {
  year: number;
  // AKTIVEN - Umlaufvermögen
  cash: number;
  accountsReceivable: number;
  inventory: number;
  prepaidExpenses: number;
  otherCurrentAssets: number;
  // AKTIVEN - Anlagevermögen
  financialInvestments: number;
  tangibleAssets: number;
  intangibleAssets: number;
  // PASSIVEN - Kurzfristiges Fremdkapital
  accountsPayable: number;
  shortTermDebt: number;
  accruedExpenses: number;
  socialSecurityPayables: number;
  otherCurrentLiabilities: number;
  // PASSIVEN - Langfristiges Fremdkapital
  longTermDebt: number;
  provisions: number;
  // PASSIVEN - Eigenkapital
  shareCapital: number;
  retainedEarnings: number;
  currentYearProfit: number;
}

interface FinancialRatios {
  // Liquidität
  currentRatio: number; // Umlaufvermögen / Kurzfristige Verbindlichkeiten
  quickRatio: number; // (Umlaufvermögen - Vorräte) / Kurzfristige Verbindlichkeiten
  cashRatio: number; // Flüssige Mittel / Kurzfristige Verbindlichkeiten
  
  // Verschuldung
  debtToEquityRatio: number; // Fremdkapital / Eigenkapital
  equityRatio: number; // Eigenkapital / Gesamtkapital
  debtRatio: number; // Fremdkapital / Gesamtkapital
  
  // Vermögensstruktur
  workingCapital: number; // Umlaufvermögen - Kurzfristige Verbindlichkeiten
  totalAssets: number;
  totalLiabilities: number;
  totalEquity: number;
  
  // Qualität
  assetQuality: "excellent" | "good" | "fair" | "poor";
  liquidityQuality: "excellent" | "good" | "fair" | "poor";
  solvencyQuality: "excellent" | "good" | "fair" | "poor";
}

/**
 * Calculates financial ratios from balance sheet
 */
export function calculateFinancialRatios(balanceSheet: DetailedBalanceSheet): FinancialRatios {
  // Calculate totals
  const currentAssets = 
    balanceSheet.cash +
    balanceSheet.accountsReceivable +
    balanceSheet.inventory +
    balanceSheet.prepaidExpenses +
    balanceSheet.otherCurrentAssets;
  
  const fixedAssets =
    balanceSheet.financialInvestments +
    balanceSheet.tangibleAssets +
    balanceSheet.intangibleAssets;
  
  const totalAssets = currentAssets + fixedAssets;
  
  const currentLiabilities =
    balanceSheet.accountsPayable +
    balanceSheet.shortTermDebt +
    balanceSheet.accruedExpenses +
    balanceSheet.socialSecurityPayables +
    balanceSheet.otherCurrentLiabilities;
  
  const longTermLiabilities =
    balanceSheet.longTermDebt +
    balanceSheet.provisions;
  
  const totalLiabilities = currentLiabilities + longTermLiabilities;
  
  const totalEquity =
    balanceSheet.shareCapital +
    balanceSheet.retainedEarnings +
    balanceSheet.currentYearProfit;
  
  // Liquiditätskennzahlen
  const currentRatio = currentLiabilities > 0 ? currentAssets / currentLiabilities : 0;
  const quickRatio = currentLiabilities > 0 
    ? (currentAssets - balanceSheet.inventory) / currentLiabilities 
    : 0;
  const cashRatio = currentLiabilities > 0 ? balanceSheet.cash / currentLiabilities : 0;
  
  // Verschuldungskennzahlen
  const debtToEquityRatio = totalEquity > 0 ? totalLiabilities / totalEquity : 0;
  const equityRatio = totalAssets > 0 ? totalEquity / totalAssets : 0;
  const debtRatio = totalAssets > 0 ? totalLiabilities / totalAssets : 0;
  
  // Working Capital
  const workingCapital = currentAssets - currentLiabilities;
  
  // Qualitätsbewertungen
  const assetQuality = assessAssetQuality(balanceSheet, totalAssets);
  const liquidityQuality = assessLiquidityQuality(currentRatio, quickRatio, cashRatio);
  const solvencyQuality = assessSolvencyQuality(equityRatio, debtToEquityRatio);
  
  return {
    currentRatio,
    quickRatio,
    cashRatio,
    debtToEquityRatio,
    equityRatio,
    debtRatio,
    workingCapital,
    totalAssets,
    totalLiabilities,
    totalEquity,
    assetQuality,
    liquidityQuality,
    solvencyQuality,
  };
}

/**
 * Assesses asset quality based on composition
 */
function assessAssetQuality(bs: DetailedBalanceSheet, totalAssets: number): "excellent" | "good" | "fair" | "poor" {
  if (totalAssets === 0) return "poor";
  
  const liquidAssets = bs.cash + bs.accountsReceivable;
  const liquidRatio = liquidAssets / totalAssets;
  
  if (liquidRatio > 0.5) return "excellent";
  if (liquidRatio > 0.3) return "good";
  if (liquidRatio > 0.15) return "fair";
  return "poor";
}

/**
 * Assesses liquidity quality
 */
function assessLiquidityQuality(
  currentRatio: number,
  quickRatio: number,
  cashRatio: number
): "excellent" | "good" | "fair" | "poor" {
  // Schweizer Standards:
  // Current Ratio: > 2.0 = excellent, > 1.5 = good, > 1.0 = fair
  // Quick Ratio: > 1.0 = excellent, > 0.8 = good, > 0.5 = fair
  
  if (currentRatio > 2.0 && quickRatio > 1.0) return "excellent";
  if (currentRatio > 1.5 && quickRatio > 0.8) return "good";
  if (currentRatio > 1.0 && quickRatio > 0.5) return "fair";
  return "poor";
}

/**
 * Assesses solvency quality
 */
function assessSolvencyQuality(
  equityRatio: number,
  debtToEquityRatio: number
): "excellent" | "good" | "fair" | "poor" {
  // Schweizer Standards:
  // Eigenkapitalquote: > 50% = excellent, > 30% = good, > 20% = fair
  // Debt-to-Equity: < 1.0 = excellent, < 2.0 = good, < 3.0 = fair
  
  if (equityRatio > 0.5 && debtToEquityRatio < 1.0) return "excellent";
  if (equityRatio > 0.3 && debtToEquityRatio < 2.0) return "good";
  if (equityRatio > 0.2 && debtToEquityRatio < 3.0) return "fair";
  return "poor";
}

/**
 * Calculates detailed valuation with full balance sheet analysis
 */
export function calculateDetailedValuation(
  balanceSheets: DetailedBalanceSheet[], // 3 years
  revenue: number, // Latest year revenue
  ebitda: number, // Latest year EBITDA
  industry: string
): {
  valuation: number;
  valuationMin: number;
  valuationMax: number;
  ratios: FinancialRatios;
  adjustments: {
    liquidityAdjustment: number;
    solvencyAdjustment: number;
    assetQualityAdjustment: number;
  };
  confidence: number;
  explanation: string;
} {
  // Use latest balance sheet
  const latestBS = balanceSheets[balanceSheets.length - 1];
  
  // Calculate financial ratios
  const ratios = calculateFinancialRatios(latestBS);
  
  // Base valuation (EBITDA Multiple)
  const industryMultiple = getIndustryMultiple(industry);
  const baseValuation = ebitda * industryMultiple;
  
  // Adjustments based on financial health
  const liquidityAdjustment = calculateLiquidityAdjustment(ratios);
  const solvencyAdjustment = calculateSolvencyAdjustment(ratios);
  const assetQualityAdjustment = calculateAssetQualityAdjustment(ratios);
  
  // Total adjustment factor
  const totalAdjustment = 1 + (liquidityAdjustment + solvencyAdjustment + assetQualityAdjustment);
  
  // Adjusted valuation
  const valuation = baseValuation * totalAdjustment;
  const valuationMin = valuation * 0.85;
  const valuationMax = valuation * 1.15;
  
  // Confidence based on data quality
  const confidence = calculateConfidence(ratios, balanceSheets);
  
  // Explanation
  const explanation = generateExplanation(ratios, {
    liquidityAdjustment,
    solvencyAdjustment,
    assetQualityAdjustment,
  });
  
  return {
    valuation: Math.round(valuation),
    valuationMin: Math.round(valuationMin),
    valuationMax: Math.round(valuationMax),
    ratios,
    adjustments: {
      liquidityAdjustment,
      solvencyAdjustment,
      assetQualityAdjustment,
    },
    confidence,
    explanation,
  };
}

/**
 * Calculates liquidity adjustment factor
 */
function calculateLiquidityAdjustment(ratios: FinancialRatios): number {
  switch (ratios.liquidityQuality) {
    case "excellent": return 0.10; // +10%
    case "good": return 0.05; // +5%
    case "fair": return 0; // No adjustment
    case "poor": return -0.10; // -10%
  }
}

/**
 * Calculates solvency adjustment factor
 */
function calculateSolvencyAdjustment(ratios: FinancialRatios): number {
  switch (ratios.solvencyQuality) {
    case "excellent": return 0.10; // +10%
    case "good": return 0.05; // +5%
    case "fair": return 0; // No adjustment
    case "poor": return -0.15; // -15%
  }
}

/**
 * Calculates asset quality adjustment factor
 */
function calculateAssetQualityAdjustment(ratios: FinancialRatios): number {
  switch (ratios.assetQuality) {
    case "excellent": return 0.05; // +5%
    case "good": return 0.03; // +3%
    case "fair": return 0; // No adjustment
    case "poor": return -0.05; // -5%
  }
}

/**
 * Calculates confidence score
 */
function calculateConfidence(ratios: FinancialRatios, balanceSheets: DetailedBalanceSheet[]): number {
  let confidence = 0.7; // Base confidence
  
  // Increase confidence with good financial health
  if (ratios.liquidityQuality === "excellent" || ratios.liquidityQuality === "good") {
    confidence += 0.1;
  }
  if (ratios.solvencyQuality === "excellent" || ratios.solvencyQuality === "good") {
    confidence += 0.1;
  }
  
  // Increase confidence with 3 years of data
  if (balanceSheets.length === 3) {
    confidence += 0.1;
  }
  
  return Math.min(confidence, 1.0);
}

/**
 * Generates human-readable explanation
 */
function generateExplanation(
  ratios: FinancialRatios,
  adjustments: {
    liquidityAdjustment: number;
    solvencyAdjustment: number;
    assetQualityAdjustment: number;
  }
): string {
  const parts: string[] = [];
  
  parts.push(`Liquiditätslage: ${ratios.liquidityQuality === "excellent" ? "Hervorragend" : ratios.liquidityQuality === "good" ? "Gut" : ratios.liquidityQuality === "fair" ? "Ausreichend" : "Schwach"} (Current Ratio: ${ratios.currentRatio.toFixed(2)})`);
  
  parts.push(`Eigenkapitalquote: ${(ratios.equityRatio * 100).toFixed(1)}% (${ratios.solvencyQuality === "excellent" ? "Hervorragend" : ratios.solvencyQuality === "good" ? "Gut" : ratios.solvencyQuality === "fair" ? "Ausreichend" : "Schwach"})`);
  
  parts.push(`Working Capital: CHF ${ratios.workingCapital.toLocaleString("de-CH")}`);
  
  if (adjustments.liquidityAdjustment !== 0) {
    parts.push(`Liquiditätsanpassung: ${(adjustments.liquidityAdjustment * 100).toFixed(0)}%`);
  }
  
  if (adjustments.solvencyAdjustment !== 0) {
    parts.push(`Solvenzanpassung: ${(adjustments.solvencyAdjustment * 100).toFixed(0)}%`);
  }
  
  return parts.join(". ");
}

/**
 * Gets industry multiple
 */
function getIndustryMultiple(industry: string): number {
  const multiples: Record<string, number> = {
    "IT & Software": 8.0,
    "Handel & E-Commerce": 5.0,
    "Dienstleistungen": 6.0,
    "Produktion & Fertigung": 5.5,
    "Gesundheitswesen": 7.0,
    "Immobilien": 10.0,
    "Finanzdienstleistungen": 9.0,
  };
  
  return multiples[industry] || 6.0;
}
