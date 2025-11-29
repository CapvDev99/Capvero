/**
 * Substanzwertmethode (Asset-Based)
 * Unternehmenswert = Summe aller Vermögenswerte - Schulden
 */

export interface SubstanceInput {
  fixedAssets: number; // Anlagevermögen
  currentAssets: number; // Umlaufvermögen
  intangibleAssets: number; // Immaterielle Vermögenswerte
  currentLiabilities: number; // Kurzfristige Verbindlichkeiten
  longTermLiabilities: number; // Langfristige Verbindlichkeiten
  marketValueAdjustments?: {
    fixedAssets?: number; // Marktwert vs. Buchwert (z.B. 1.2 für +20%)
    intangibleAssets?: number;
  };
}

export interface SubstanceResult {
  method: "SUBSTANCE";
  substanceValue: number;
  totalAssets: number;
  totalLiabilities: number;
  breakdown: {
    fixedAssets: number;
    currentAssets: number;
    intangibleAssets: number;
    currentLiabilities: number;
    longTermLiabilities: number;
  };
  details: {
    marketValueAdjustments: {
      fixedAssets: string;
      intangibleAssets: string;
    };
    assumptions: string[];
  };
}

export function calculateSubstanceValue(params: SubstanceInput): SubstanceResult {
  // Validierung
  if (params.fixedAssets < 0 || params.currentAssets < 0 || params.intangibleAssets < 0) {
    throw new Error("Vermögenswerte können nicht negativ sein");
  }
  if (params.currentLiabilities < 0 || params.longTermLiabilities < 0) {
    throw new Error("Verbindlichkeiten können nicht negativ sein");
  }

  // Marktwert-Anpassungen
  const fixedAssetsAdjustment = params.marketValueAdjustments?.fixedAssets || 1;
  const intangibleAssetsAdjustment = params.marketValueAdjustments?.intangibleAssets || 1;

  const adjustedFixedAssets = Math.round(params.fixedAssets * fixedAssetsAdjustment);
  const adjustedIntangibles = Math.round(params.intangibleAssets * intangibleAssetsAdjustment);

  // Gesamtvermögen und -schulden
  const totalAssets = adjustedFixedAssets + params.currentAssets + adjustedIntangibles;
  const totalLiabilities = params.currentLiabilities + params.longTermLiabilities;

  // Substanzwert
  const substanceValue = totalAssets - totalLiabilities;

  if (substanceValue < 0) {
    throw new Error(
      "Substanzwert ist negativ - Verbindlichkeiten übersteigen Vermögenswerte (Überschuldung)"
    );
  }

  return {
    method: "SUBSTANCE",
    substanceValue,
    totalAssets,
    totalLiabilities,
    breakdown: {
      fixedAssets: adjustedFixedAssets,
      currentAssets: params.currentAssets,
      intangibleAssets: adjustedIntangibles,
      currentLiabilities: params.currentLiabilities,
      longTermLiabilities: params.longTermLiabilities,
    },
    details: {
      marketValueAdjustments: {
        fixedAssets:
          fixedAssetsAdjustment === 1
            ? "Keine"
            : `${((fixedAssetsAdjustment - 1) * 100).toFixed(0)}%`,
        intangibleAssets:
          intangibleAssetsAdjustment === 1
            ? "Keine"
            : `${((intangibleAssetsAdjustment - 1) * 100).toFixed(0)}%`,
      },
      assumptions: [
        "Buchwerte als Basis verwendet",
        fixedAssetsAdjustment !== 1
          ? `Anlagevermögen auf Marktwert angepasst (${((fixedAssetsAdjustment - 1) * 100).toFixed(0)}%)`
          : "Keine Marktwertanpassung für Anlagevermögen",
        intangibleAssetsAdjustment !== 1
          ? `Immaterielle Vermögenswerte angepasst (${((intangibleAssetsAdjustment - 1) * 100).toFixed(0)}%)`
          : "Keine Anpassung für immaterielle Vermögenswerte",
      ],
    },
  };
}
