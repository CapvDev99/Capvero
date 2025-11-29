/**
 * Praktikermethode (Schweizer Standard)
 * Gewichteter Durchschnitt aus Ertragswert und Substanzwert
 * Formel: Unternehmenswert = (2 × Ertragswert + 1 × Substanzwert) / 3
 */

export interface PractitionersInput {
  averageProfit: number; // Durchschnitt letzte 3-5 Jahre
  capitalizationRate: number; // z.B. 0.08 für 8%
  substanceValue: number; // Aus Substanzwertmethode
  adjustments?: {
    ownerSalary?: number; // Unternehmerlohn normalisieren
    oneTimeExpenses?: number; // Einmalige Kosten
  };
}

export interface PractitionersResult {
  method: "PRACTITIONERS";
  practitionersValue: number;
  earningsValue: number;
  substanceValue: number;
  normalizedProfit: number;
  weighting: {
    earningsValue: string;
    substanceValue: string;
  };
  details: {
    capitalizationRate: string;
    adjustments: {
      ownerSalary: number;
      oneTimeExpenses: number;
    };
    assumptions: string[];
  };
}

export function calculatePractitionersValue(params: PractitionersInput): PractitionersResult {
  // Validierung
  if (params.averageProfit <= 0) {
    throw new Error("Durchschnittsgewinn muss positiv sein");
  }
  if (params.capitalizationRate <= 0 || params.capitalizationRate > 1) {
    throw new Error("Kapitalisierungszinssatz muss zwischen 0 und 1 liegen");
  }
  if (params.substanceValue < 0) {
    throw new Error("Substanzwert kann nicht negativ sein");
  }

  // 1. Normalisierter Gewinn
  const ownerSalaryAdj = params.adjustments?.ownerSalary || 0;
  const oneTimeExpensesAdj = params.adjustments?.oneTimeExpenses || 0;
  const normalizedProfit = params.averageProfit + ownerSalaryAdj - oneTimeExpensesAdj;

  if (normalizedProfit <= 0) {
    throw new Error("Normalisierter Gewinn muss positiv sein");
  }

  // 2. Ertragswert
  const earningsValue = Math.round(normalizedProfit / params.capitalizationRate);

  // 3. Praktikerwert (2:1 Gewichtung)
  const practitionersValue = Math.round((2 * earningsValue + params.substanceValue) / 3);

  return {
    method: "PRACTITIONERS",
    practitionersValue,
    earningsValue,
    substanceValue: params.substanceValue,
    normalizedProfit: Math.round(normalizedProfit),
    weighting: {
      earningsValue: "66.67%",
      substanceValue: "33.33%",
    },
    details: {
      capitalizationRate: `${(params.capitalizationRate * 100).toFixed(1)}%`,
      adjustments: {
        ownerSalary: ownerSalaryAdj,
        oneTimeExpenses: oneTimeExpensesAdj,
      },
      assumptions: [
        "Schweizer Praktikermethode angewendet",
        "Gewichtung: 2/3 Ertragswert, 1/3 Substanzwert",
        ownerSalaryAdj !== 0
          ? `Unternehmerlohn normalisiert: CHF ${ownerSalaryAdj.toLocaleString("de-CH")}`
          : "Keine Unternehmerlohn-Anpassung",
        oneTimeExpensesAdj !== 0
          ? `Einmalige Kosten berücksichtigt: CHF ${oneTimeExpensesAdj.toLocaleString("de-CH")}`
          : "Keine einmaligen Kosten berücksichtigt",
      ],
    },
  };
}
