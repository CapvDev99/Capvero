/**
 * Marktwertmethode (Comparable Companies)
 * Bewertung basierend auf Multiples vergleichbarer Unternehmen
 */

export interface MarketInput {
  revenue: number;
  ebitda: number;
  industry: string;
  size: "small" | "medium" | "large"; // < 10M, 10-50M, > 50M
}

export interface MarketResult {
  method: "MARKET";
  revenueValuation: number;
  ebitdaValuation: number;
  averageValuation: number;
  sizeAdjustment: number;
  details: {
    industry: string;
    size: string;
    revenueMultiple: number;
    ebitdaMultiple: number;
    assumptions: string[];
  };
}

// Vergleichs-Multiples für verschiedene Branchen
const marketMultiples: Record<
  string,
  {
    revenueMultiple: { min: number; avg: number; max: number };
    ebitdaMultiple: { min: number; avg: number; max: number };
  }
> = {
  "IT & Software": {
    revenueMultiple: { min: 2, avg: 4, max: 8 },
    ebitdaMultiple: { min: 8, avg: 12, max: 18 },
  },
  "E-Commerce": {
    revenueMultiple: { min: 1.5, avg: 3, max: 6 },
    ebitdaMultiple: { min: 6, avg: 10, max: 15 },
  },
  "Consulting": {
    revenueMultiple: { min: 1, avg: 2, max: 4 },
    ebitdaMultiple: { min: 4, avg: 7, max: 10 },
  },
  "Manufacturing": {
    revenueMultiple: { min: 0.8, avg: 1.5, max: 3 },
    ebitdaMultiple: { min: 5, avg: 8, max: 12 },
  },
  "Healthcare": {
    revenueMultiple: { min: 2, avg: 3.5, max: 6 },
    ebitdaMultiple: { min: 7, avg: 11, max: 16 },
  },
  "Real Estate": {
    revenueMultiple: { min: 3, avg: 5, max: 8 },
    ebitdaMultiple: { min: 10, avg: 15, max: 20 },
  },
  "Retail": {
    revenueMultiple: { min: 0.5, avg: 1, max: 2 },
    ebitdaMultiple: { min: 4, avg: 6, max: 9 },
  },
  "Hospitality": {
    revenueMultiple: { min: 1, avg: 2, max: 4 },
    ebitdaMultiple: { min: 5, avg: 8, max: 11 },
  },
  "Financial Services": {
    revenueMultiple: { min: 1.5, avg: 3, max: 5 },
    ebitdaMultiple: { min: 6, avg: 9, max: 13 },
  },
  "Other": {
    revenueMultiple: { min: 1, avg: 2, max: 4 },
    ebitdaMultiple: { min: 5, avg: 8, max: 12 },
  },
};

export function calculateMarketValue(params: MarketInput): MarketResult {
  // Validierung
  if (params.revenue <= 0) {
    throw new Error("Umsatz muss positiv sein");
  }
  if (params.ebitda <= 0) {
    throw new Error("EBITDA muss positiv sein");
  }

  // Multiples für Branche ermitteln
  const multiples = marketMultiples[params.industry] || marketMultiples["Other"];

  // Size Premium/Discount
  const sizeAdjustmentMap = {
    small: 0.8, // -20% für kleine Unternehmen
    medium: 1.0,
    large: 1.2, // +20% für große Unternehmen
  };
  const sizeAdjustment = sizeAdjustmentMap[params.size];

  // Bewertungen berechnen
  const revenueValuation = Math.round(
    params.revenue * multiples.revenueMultiple.avg * sizeAdjustment
  );
  const ebitdaValuation = Math.round(
    params.ebitda * multiples.ebitdaMultiple.avg * sizeAdjustment
  );

  // Durchschnitt beider Methoden
  const averageValuation = Math.round((revenueValuation + ebitdaValuation) / 2);

  return {
    method: "MARKET",
    revenueValuation,
    ebitdaValuation,
    averageValuation,
    sizeAdjustment,
    details: {
      industry: params.industry,
      size: params.size,
      revenueMultiple: multiples.revenueMultiple.avg,
      ebitdaMultiple: multiples.ebitdaMultiple.avg,
      assumptions: [
        `Revenue Multiple: ${multiples.revenueMultiple.avg}x`,
        `EBITDA Multiple: ${multiples.ebitdaMultiple.avg}x`,
        `Größenanpassung: ${sizeAdjustment === 1 ? "Keine" : `${((sizeAdjustment - 1) * 100).toFixed(0)}%`}`,
      ],
    },
  };
}
