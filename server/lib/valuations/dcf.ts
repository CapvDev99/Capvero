/**
 * DCF-Methode (Discounted Cash Flow)
 * Unternehmenswert = Summe der diskontierten zukünftigen Cash Flows
 */

export interface DCFInput {
  freeCashFlow: number;
  growthRate: number; // z.B. 0.05 für 5%
  discountRate: number; // z.B. 0.10 für 10% WACC
  years: number; // typisch 5
  terminalGrowthRate: number; // z.B. 0.02 für 2%
}

export interface YearlyProjection {
  year: number;
  cashFlow: number;
  discountedCashFlow: number;
}

export interface DCFResult {
  method: "DCF";
  enterpriseValue: number;
  projectedCashFlows: YearlyProjection[];
  terminalValue: number;
  discountedTerminalValue: number;
  sumDiscountedCF: number;
  details: {
    assumptions: {
      growthRate: string;
      discountRate: string;
      terminalGrowthRate: string;
      years: number;
    };
  };
}

export function calculateDCF(params: DCFInput): DCFResult {
  // Validierung
  if (params.freeCashFlow <= 0) {
    throw new Error("Free Cash Flow muss positiv sein");
  }
  if (params.growthRate < 0 || params.growthRate > 1) {
    throw new Error("Wachstumsrate muss zwischen 0 und 1 liegen");
  }
  if (params.discountRate <= 0 || params.discountRate > 1) {
    throw new Error("Diskontierungssatz muss zwischen 0 und 1 liegen");
  }
  if (params.discountRate <= params.terminalGrowthRate) {
    throw new Error("Diskontierungssatz muss größer als Terminal Growth Rate sein");
  }

  const projectedCashFlows: YearlyProjection[] = [];
  let currentCF = params.freeCashFlow;

  // 1. Projiziere Cash Flows
  for (let year = 1; year <= params.years; year++) {
    currentCF = currentCF * (1 + params.growthRate);
    const discountedCF = currentCF / Math.pow(1 + params.discountRate, year);
    projectedCashFlows.push({
      year,
      cashFlow: Math.round(currentCF),
      discountedCashFlow: Math.round(discountedCF),
    });
  }

  // 2. Terminal Value
  const terminalCF = currentCF * (1 + params.terminalGrowthRate);
  const terminalValue = Math.round(
    terminalCF / (params.discountRate - params.terminalGrowthRate)
  );
  const discountedTerminalValue = Math.round(
    terminalValue / Math.pow(1 + params.discountRate, params.years)
  );

  // 3. Enterprise Value
  const sumDiscountedCF = projectedCashFlows.reduce(
    (sum, cf) => sum + cf.discountedCashFlow,
    0
  );
  const enterpriseValue = Math.round(sumDiscountedCF + discountedTerminalValue);

  return {
    method: "DCF",
    enterpriseValue,
    projectedCashFlows,
    terminalValue,
    discountedTerminalValue,
    sumDiscountedCF: Math.round(sumDiscountedCF),
    details: {
      assumptions: {
        growthRate: `${(params.growthRate * 100).toFixed(1)}%`,
        discountRate: `${(params.discountRate * 100).toFixed(1)}%`,
        terminalGrowthRate: `${(params.terminalGrowthRate * 100).toFixed(1)}%`,
        years: params.years,
      },
    },
  };
}
