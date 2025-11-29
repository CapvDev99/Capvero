/**
 * EBITDA-Methode (Multiple-basiert)
 * Unternehmenswert = EBITDA × Branchen-Multiple
 */

export interface EBITDAInput {
  ebitda: number;
  industry: string;
  adjustments?: number; // Einmalige Kosten/Erträge
}

export interface EBITDAResult {
  method: "EBITDA";
  valuationMin: number;
  valuationAvg: number;
  valuationMax: number;
  multiple: number;
  adjustedEBITDA: number;
  details: {
    industry: string;
    multipleRange: string;
    assumptions: string[];
  };
}

// Branchen-Multiples für die Schweiz
const industryMultiples: Record<string, { min: number; avg: number; max: number }> = {
  "IT & Software": { min: 8, avg: 12, max: 18 },
  "E-Commerce": { min: 6, avg: 10, max: 15 },
  "Consulting": { min: 4, avg: 7, max: 10 },
  "Manufacturing": { min: 5, avg: 8, max: 12 },
  "Healthcare": { min: 7, avg: 11, max: 16 },
  "Real Estate": { min: 10, avg: 15, max: 20 },
  "Retail": { min: 4, avg: 6, max: 9 },
  "Hospitality": { min: 5, avg: 8, max: 11 },
  "Financial Services": { min: 6, avg: 9, max: 13 },
  "Other": { min: 5, avg: 8, max: 12 },
};

export function calculateEBITDA(params: EBITDAInput): EBITDAResult {
  // Validierung
  if (params.ebitda <= 0) {
    throw new Error("EBITDA muss positiv sein");
  }

  // Multiple für Branche ermitteln
  const multiple = industryMultiples[params.industry] || industryMultiples["Other"];

  // Angepasstes EBITDA berechnen
  const adjustedEBITDA = params.ebitda + (params.adjustments || 0);

  if (adjustedEBITDA <= 0) {
    throw new Error("Angepasstes EBITDA muss positiv sein");
  }

  // Bewertung berechnen
  const valuationMin = Math.round(adjustedEBITDA * multiple.min);
  const valuationAvg = Math.round(adjustedEBITDA * multiple.avg);
  const valuationMax = Math.round(adjustedEBITDA * multiple.max);

  return {
    method: "EBITDA",
    valuationMin,
    valuationAvg,
    valuationMax,
    multiple: multiple.avg,
    adjustedEBITDA,
    details: {
      industry: params.industry,
      multipleRange: `${multiple.min}-${multiple.max}x`,
      assumptions: [
        "Branchentypischer Multiple verwendet",
        params.adjustments
          ? `Anpassungen von CHF ${params.adjustments.toLocaleString("de-CH")} berücksichtigt`
          : "Keine außergewöhnlichen Ereignisse berücksichtigt",
      ],
    },
  };
}

export function getAvailableIndustries(): string[] {
  return Object.keys(industryMultiples);
}
