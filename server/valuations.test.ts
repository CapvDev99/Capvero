import { describe, expect, it } from "vitest";
import { calculateEBITDA } from "./lib/valuations/ebitda";
import { calculateDCF } from "./lib/valuations/dcf";
import { calculateMarketValue } from "./lib/valuations/market";
import { calculateSubstanceValue } from "./lib/valuations/substance";
import { calculatePractitionersValue } from "./lib/valuations/practitioners";

describe("Valuation Methods", () => {
  describe("EBITDA Method", () => {
    it("should calculate EBITDA valuation correctly", () => {
      const result = calculateEBITDA({
        ebitda: 500000,
        industry: "IT & Software",
        adjustments: 0,
      });

      expect(result.method).toBe("EBITDA");
      expect(result.adjustedEBITDA).toBe(500000);
      expect(result.valuationAvg).toBeGreaterThan(0);
      expect(result.valuationMin).toBeLessThan(result.valuationAvg);
      expect(result.valuationMax).toBeGreaterThan(result.valuationAvg);
    });

    it("should apply adjustments correctly", () => {
      const result = calculateEBITDA({
        ebitda: 500000,
        industry: "IT & Software",
        adjustments: 50000,
      });

      expect(result.adjustedEBITDA).toBe(550000);
    });

    it("should throw error for negative EBITDA", () => {
      expect(() => {
        calculateEBITDA({
          ebitda: -100000,
          industry: "IT & Software",
        });
      }).toThrow();
    });
  });

  describe("DCF Method", () => {
    it("should calculate DCF valuation correctly", () => {
      const result = calculateDCF({
        freeCashFlow: 500000,
        growthRate: 0.05,
        discountRate: 0.10,
        years: 5,
        terminalGrowthRate: 0.02,
      });

      expect(result.method).toBe("DCF");
      expect(result.enterpriseValue).toBeGreaterThan(0);
      expect(result.projectedCashFlows).toHaveLength(5);
      expect(result.terminalValue).toBeGreaterThan(0);
      expect(result.discountedTerminalValue).toBeGreaterThan(0);
    });

    it("should project cash flows correctly", () => {
      const result = calculateDCF({
        freeCashFlow: 100000,
        growthRate: 0.05,
        discountRate: 0.10,
        years: 3,
        terminalGrowthRate: 0.02,
      });

      expect(result.projectedCashFlows[0]?.year).toBe(1);
      expect(result.projectedCashFlows[0]?.cashFlow).toBeGreaterThan(100000);
      expect(result.projectedCashFlows[2]?.year).toBe(3);
    });

    it("should throw error if discount rate <= terminal growth rate", () => {
      expect(() => {
        calculateDCF({
          freeCashFlow: 500000,
          growthRate: 0.05,
          discountRate: 0.02,
          years: 5,
          terminalGrowthRate: 0.03,
        });
      }).toThrow();
    });
  });

  describe("Market Method", () => {
    it("should calculate market valuation correctly", () => {
      const result = calculateMarketValue({
        revenue: 2000000,
        ebitda: 500000,
        industry: "IT & Software",
        size: "medium",
      });

      expect(result.method).toBe("MARKET");
      expect(result.revenueValuation).toBeGreaterThan(0);
      expect(result.ebitdaValuation).toBeGreaterThan(0);
      expect(result.averageValuation).toBeGreaterThan(0);
      expect(result.sizeAdjustment).toBe(1.0);
    });

    it("should apply size adjustment correctly", () => {
      const small = calculateMarketValue({
        revenue: 1000000,
        ebitda: 200000,
        industry: "IT & Software",
        size: "small",
      });

      const large = calculateMarketValue({
        revenue: 1000000,
        ebitda: 200000,
        industry: "IT & Software",
        size: "large",
      });

      expect(small.sizeAdjustment).toBe(0.8);
      expect(large.sizeAdjustment).toBe(1.2);
      expect(small.averageValuation).toBeLessThan(large.averageValuation);
    });
  });

  describe("Substance Method", () => {
    it("should calculate substance value correctly", () => {
      const result = calculateSubstanceValue({
        fixedAssets: 1000000,
        currentAssets: 500000,
        intangibleAssets: 200000,
        currentLiabilities: 300000,
        longTermLiabilities: 400000,
      });

      expect(result.method).toBe("SUBSTANCE");
      expect(result.totalAssets).toBe(1700000);
      expect(result.totalLiabilities).toBe(700000);
      expect(result.substanceValue).toBe(1000000);
    });

    it("should apply market value adjustments", () => {
      const result = calculateSubstanceValue({
        fixedAssets: 1000000,
        currentAssets: 500000,
        intangibleAssets: 200000,
        currentLiabilities: 300000,
        longTermLiabilities: 400000,
        marketValueAdjustments: {
          fixedAssets: 1.2,
          intangibleAssets: 0.8,
        },
      });

      expect(result.breakdown.fixedAssets).toBe(1200000);
      expect(result.breakdown.intangibleAssets).toBe(160000);
    });

    it("should throw error for negative substance value", () => {
      expect(() => {
        calculateSubstanceValue({
          fixedAssets: 100000,
          currentAssets: 50000,
          intangibleAssets: 20000,
          currentLiabilities: 300000,
          longTermLiabilities: 400000,
        });
      }).toThrow("Überschuldung");
    });
  });

  describe("Practitioners Method", () => {
    it("should calculate practitioners value correctly", () => {
      const result = calculatePractitionersValue({
        averageProfit: 300000,
        capitalizationRate: 0.08,
        substanceValue: 2000000,
      });

      expect(result.method).toBe("PRACTITIONERS");
      expect(result.earningsValue).toBeGreaterThan(0);
      expect(result.practitionersValue).toBeGreaterThan(0);
      expect(result.weighting.earningsValue).toBe("66.67%");
      expect(result.weighting.substanceValue).toBe("33.33%");
    });

    it("should apply adjustments correctly", () => {
      const result = calculatePractitionersValue({
        averageProfit: 300000,
        capitalizationRate: 0.08,
        substanceValue: 2000000,
        adjustments: {
          ownerSalary: 50000,
          oneTimeExpenses: 20000,
        },
      });

      expect(result.normalizedProfit).toBe(330000);
      expect(result.details.adjustments.ownerSalary).toBe(50000);
      expect(result.details.adjustments.oneTimeExpenses).toBe(20000);
    });

    it("should throw error for negative normalized profit", () => {
      expect(() => {
        calculatePractitionersValue({
          averageProfit: 100000,
          capitalizationRate: 0.08,
          substanceValue: 2000000,
          adjustments: {
            oneTimeExpenses: 150000,
          },
        });
      }).toThrow("Normalisierter Gewinn muss positiv sein");
    });
  });
});
