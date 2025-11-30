/**
 * 3-Jahres-Prognosemodell basierend auf historischen Daten
 * 
 * Berechnet Projektionen für:
 * - Umsatz (Revenue)
 * - EBITDA
 * - Cashflow
 * - Bilanzsumme
 * - Eigenkapitalquote
 */

interface HistoricalData {
  year: number;
  revenue: number;
  ebitda: number;
  totalAssets: number;
  totalEquity: number;
  totalLiabilities: number;
}

interface ForecastResult {
  year: number;
  revenue: number;
  ebitda: number;
  cashflow: number;
  totalAssets: number;
  equityRatio: number;
  growthRate: number;
}

interface ForecastSummary {
  historicalData: HistoricalData[];
  forecast: ForecastResult[];
  insights: {
    averageGrowthRate: number;
    revenueCAGR: number; // Compound Annual Growth Rate
    ebitdaMarginTrend: string; // "improving" | "stable" | "declining"
    financialHealth: string; // "strong" | "moderate" | "weak"
  };
}

/**
 * Berechnet die durchschnittliche Wachstumsrate (CAGR)
 */
function calculateCAGR(startValue: number, endValue: number, years: number): number {
  if (startValue <= 0 || endValue <= 0 || years <= 0) return 0;
  return (Math.pow(endValue / startValue, 1 / years) - 1) * 100;
}

/**
 * Berechnet lineare Regression für Trend-Analyse
 */
function linearRegression(data: number[]): { slope: number; intercept: number } {
  const n = data.length;
  const x = Array.from({ length: n }, (_, i) => i);
  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = data.reduce((a, b) => a + b, 0);
  const sumXY = x.reduce((acc, xi, i) => acc + xi * data[i], 0);
  const sumX2 = x.reduce((acc, xi) => acc + xi * xi, 0);

  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;

  return { slope, intercept };
}

/**
 * Generiert 3-Jahres-Prognose basierend auf historischen Daten
 */
export function generateForecast(historicalData: HistoricalData[]): ForecastSummary {
  // Sortiere nach Jahr
  const sortedData = [...historicalData].sort((a, b) => a.year - b.year);
  
  // Berechne Wachstumsraten
  const revenueGrowthRates: number[] = [];
  const ebitdaMargins: number[] = [];
  
  for (let i = 1; i < sortedData.length; i++) {
    const prevYear = sortedData[i - 1];
    const currYear = sortedData[i];
    
    if (prevYear.revenue > 0) {
      const growthRate = ((currYear.revenue - prevYear.revenue) / prevYear.revenue) * 100;
      revenueGrowthRates.push(growthRate);
    }
    
    if (currYear.revenue > 0) {
      const margin = (currYear.ebitda / currYear.revenue) * 100;
      ebitdaMargins.push(margin);
    }
  }
  
  // Durchschnittliche Wachstumsrate
  const avgGrowthRate = revenueGrowthRates.length > 0
    ? revenueGrowthRates.reduce((a, b) => a + b, 0) / revenueGrowthRates.length
    : 5; // Default 5% wenn keine historischen Daten
  
  // CAGR berechnen
  const revenueCAGR = sortedData.length >= 2
    ? calculateCAGR(sortedData[0].revenue, sortedData[sortedData.length - 1].revenue, sortedData.length - 1)
    : avgGrowthRate;
  
  // EBITDA-Margin Trend
  const ebitdaTrend = linearRegression(ebitdaMargins);
  const ebitdaMarginTrend = ebitdaTrend.slope > 0.5 ? "improving" : ebitdaTrend.slope < -0.5 ? "declining" : "stable";
  
  // Finanzielle Gesundheit
  const latestData = sortedData[sortedData.length - 1];
  const equityRatio = (latestData.totalEquity / latestData.totalAssets) * 100;
  const financialHealth = equityRatio > 40 ? "strong" : equityRatio > 20 ? "moderate" : "weak";
  
  // Generiere 3-Jahres-Prognose
  const forecast: ForecastResult[] = [];
  const lastYear = sortedData[sortedData.length - 1];
  const currentYear = lastYear.year;
  
  // Verwende konservative Wachstumsrate (80% der historischen Rate)
  const conservativeGrowthRate = avgGrowthRate * 0.8;
  
  for (let i = 1; i <= 3; i++) {
    const forecastYear = currentYear + i;
    const previousYearData = i === 1 ? lastYear : forecast[i - 2];
    
    // Revenue Projektion
    const projectedRevenue = previousYearData.revenue * (1 + conservativeGrowthRate / 100);
    
    // EBITDA Projektion (basierend auf durchschnittlicher Margin)
    const avgEbitdaMargin = ebitdaMargins.length > 0
      ? ebitdaMargins.reduce((a, b) => a + b, 0) / ebitdaMargins.length
      : 15; // Default 15%
    const projectedEbitda = projectedRevenue * (avgEbitdaMargin / 100);
    
    // Cashflow Projektion (vereinfacht: EBITDA * 0.7)
    const projectedCashflow = projectedEbitda * 0.7;
    
    // Total Assets Projektion
    const assetGrowthRate = conservativeGrowthRate * 0.6; // Assets wachsen langsamer
    const projectedAssets = previousYearData.totalAssets * (1 + assetGrowthRate / 100);
    
    // Equity Ratio bleibt stabil oder verbessert sich leicht
    const projectedEquityRatio = Math.min(equityRatio + i * 0.5, 70);
    
    forecast.push({
      year: forecastYear,
      revenue: Math.round(projectedRevenue),
      ebitda: Math.round(projectedEbitda),
      cashflow: Math.round(projectedCashflow),
      totalAssets: Math.round(projectedAssets),
      equityRatio: Number(projectedEquityRatio.toFixed(1)),
      growthRate: Number(conservativeGrowthRate.toFixed(1)),
    });
  }
  
  return {
    historicalData: sortedData,
    forecast,
    insights: {
      averageGrowthRate: Number(avgGrowthRate.toFixed(1)),
      revenueCAGR: Number(revenueCAGR.toFixed(1)),
      ebitdaMarginTrend,
      financialHealth,
    },
  };
}
