import { describe, it, expect } from "vitest";
import { calculateDetailedValuation } from "./lib/valuations/detailed/detailedValuation";

describe("Detailed Valuation with Recommendations", () => {
  it("should calculate valuation and generate recommendation with realistic data", () => {
    const balanceSheets = [
      {
        year: 2023,
        cash: 40000,
        accountsReceivable: 130000,
        inventory: 70000,
        prepaidExpenses: 0,
        otherCurrentAssets: 0,
        financialInvestments: 0,
        tangibleAssets: 350000, // Maschinen + Fahrzeuge + Mobiliar
        intangibleAssets: 0,
        accountsPayable: 90000,
        shortTermDebt: 60000,
        accruedExpenses: 0,
        socialSecurityPayables: 0,
        otherCurrentLiabilities: 0,
        longTermDebt: 190000,
        provisions: 0,
        shareCapital: 100000,
        retainedEarnings: 120000, // Reserven
        currentYearProfit: 50000,
      },
      {
        year: 2024,
        cash: 45000,
        accountsReceivable: 140000,
        inventory: 75000,
        prepaidExpenses: 0,
        otherCurrentAssets: 0,
        financialInvestments: 0,
        tangibleAssets: 315000,
        intangibleAssets: 0,
        accountsPayable: 95000,
        shortTermDebt: 55000,
        accruedExpenses: 0,
        socialSecurityPayables: 0,
        otherCurrentLiabilities: 0,
        longTermDebt: 170000,
        provisions: 0,
        shareCapital: 100000,
        retainedEarnings: 135000,
        currentYearProfit: 55000,
      },
      {
        year: 2025,
        cash: 50000,
        accountsReceivable: 150000,
        inventory: 80000,
        prepaidExpenses: 0,
        otherCurrentAssets: 0,
        financialInvestments: 0,
        tangibleAssets: 280000,
        intangibleAssets: 0,
        accountsPayable: 100000,
        shortTermDebt: 50000,
        accruedExpenses: 0,
        socialSecurityPayables: 0,
        otherCurrentLiabilities: 0,
        longTermDebt: 150000,
        provisions: 0,
        shareCapital: 100000,
        retainedEarnings: 150000,
        currentYearProfit: 60000,
      },
    ];

    const revenue = 800000;
    const ebitda = 150000; // Revenue - Material - Personal - Betrieb
    const industry = "Dienstleistungen";

    const result = calculateDetailedValuation(
      balanceSheets,
      revenue,
      ebitda,
      industry
    );

    // Check valuation is calculated
    expect(result.valuation).toBeGreaterThan(0);
    expect(result.valuationMin).toBeLessThan(result.valuation);
    expect(result.valuationMax).toBeGreaterThan(result.valuation);

    // Check ratios are calculated
    expect(result.ratios).toBeDefined();
    expect(result.ratios.currentRatio).toBeGreaterThan(0);
    expect(result.ratios.equityRatio).toBeGreaterThan(0);

    // Check adjustments are calculated
    expect(result.adjustments).toBeDefined();

    // Check confidence is calculated
    expect(result.confidence).toBeGreaterThan(0);
    expect(result.confidence).toBeLessThanOrEqual(1);

    // Check explanation exists
    expect(result.explanation).toBeDefined();
    expect(result.explanation.length).toBeGreaterThan(0);

    // ✅ NEW: Check recommendation exists
    expect(result.recommendation).toBeDefined();
    expect(result.recommendation.length).toBeGreaterThan(0);
    expect(result.recommendation).toContain("CHF");
    expect(result.recommendation).toContain("empfehlen");

    console.log("\n📊 Detailed Valuation Test Results:");
    console.log(`Valuation: CHF ${result.valuation.toLocaleString("de-CH")}`);
    console.log(`Range: CHF ${result.valuationMin.toLocaleString("de-CH")} - CHF ${result.valuationMax.toLocaleString("de-CH")}`);
    console.log(`Confidence: ${(result.confidence * 100).toFixed(0)}%`);
    console.log(`Current Ratio: ${result.ratios.currentRatio.toFixed(2)}`);
    console.log(`Equity Ratio: ${(result.ratios.equityRatio * 100).toFixed(1)}%`);
    console.log(`\n💡 Recommendation:`);
    console.log(result.recommendation);
  });

  it("should handle edge case: negative valuation", () => {
    const balanceSheets = [
      {
        year: 2025,
        cash: 0,
        accountsReceivable: 0,
        inventory: 0,
        prepaidExpenses: 0,
        otherCurrentAssets: 0,
        financialInvestments: 0,
        tangibleAssets: 0,
        intangibleAssets: 0,
        accountsPayable: 0,
        shortTermDebt: 0,
        accruedExpenses: 0,
        socialSecurityPayables: 0,
        otherCurrentLiabilities: 0,
        longTermDebt: 0,
        provisions: 0,
        shareCapital: 0,
        retainedEarnings: 0,
        currentYearProfit: 0,
      },
    ];

    const revenue = 0;
    const ebitda = -50000; // Negative EBITDA
    const industry = "Dienstleistungen";

    const result = calculateDetailedValuation(
      balanceSheets,
      revenue,
      ebitda,
      industry
    );

    // Should still return recommendation (fallback)
    expect(result.recommendation).toBeDefined();
    expect(result.recommendation).toContain("unzureichender");
  });
});
