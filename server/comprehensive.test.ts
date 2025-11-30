import { describe, expect, it } from "vitest";
import { calculateComprehensive } from "./lib/valuations/comprehensive";

describe("Comprehensive Valuation", () => {
  it("should calculate all 5 methods and return weighted average", () => {
    const input = {
      companyName: "Test AG",
      industry: "IT & Software",
      companySize: "medium" as const,
      averages: {
        revenue: 5000000,
        ebitda: 1000000,
        profit: 800000,
      },
      latestFinancials: {
        assets: 3000000,
        liabilities: 1000000,
      },
    };

    const result = calculateComprehensive(input);

    expect(result.companyName).toBe("Test AG");
    expect(result.methods).toHaveLength(5);
    expect(result.weightedAverage).toBeGreaterThan(0);
    expect(result.recommendedPrice.min).toBeLessThan(result.recommendedPrice.target);
    expect(result.recommendedPrice.target).toBeLessThan(result.recommendedPrice.max);
  });

  it("should include all 5 valuation methods", () => {
    const input = {
      companyName: "Test AG",
      industry: "Handel & E-Commerce",
      companySize: "small" as const,
      averages: {
        revenue: 2000000,
        ebitda: 300000,
        profit: 250000,
      },
      latestFinancials: {
        assets: 1000000,
        liabilities: 400000,
      },
    };

    const result = calculateComprehensive(input);

    const methodNames = result.methods.map(m => m.name);
    expect(methodNames).toContain("EBITDA-Methode");
    expect(methodNames).toContain("DCF-Methode");
    expect(methodNames).toContain("Marktwertmethode");
    expect(methodNames).toContain("Substanzwertmethode");
    expect(methodNames).toContain("Praktikermethode");
  });

  it("should assign correct weights to methods", () => {
    const input = {
      companyName: "Test AG",
      industry: "Gesundheitswesen",
      companySize: "large" as const,
      averages: {
        revenue: 10000000,
        ebitda: 2000000,
        profit: 1500000,
      },
      latestFinancials: {
        assets: 8000000,
        liabilities: 3000000,
      },
    };

    const result = calculateComprehensive(input);

    const totalWeight = result.methods.reduce((sum, m) => sum + m.weight, 0);
    expect(totalWeight).toBeCloseTo(1.0, 2);
  });

  it("should generate recommendation text", () => {
    const input = {
      companyName: "Test AG",
      industry: "Immobilien",
      companySize: "medium" as const,
      averages: {
        revenue: 4000000,
        ebitda: 800000,
        profit: 600000,
      },
      latestFinancials: {
        assets: 5000000,
        liabilities: 2000000,
      },
    };

    const result = calculateComprehensive(input);

    expect(result.recommendation).toBeTruthy();
    expect(result.recommendation.length).toBeGreaterThan(100);
    expect(result.recommendation).toContain("CHF");
    expect(result.recommendation).toContain(input.companyName);
  });

  it("should generate key insights", () => {
    const input = {
      companyName: "Test AG",
      industry: "Produktion & Fertigung",
      companySize: "small" as const,
      averages: {
        revenue: 3000000,
        ebitda: 450000,
        profit: 350000,
      },
      latestFinancials: {
        assets: 2000000,
        liabilities: 800000,
      },
    };

    const result = calculateComprehensive(input);

    expect(result.keyInsights).toHaveLength(5);
    expect(result.keyInsights[0]).toContain("EBITDA-Marge");
    expect(result.keyInsights[1]).toContain("Eigenkapitalquote");
  });

  it("should handle high confidence correctly", () => {
    const input = {
      companyName: "Stable Corp",
      industry: "Finanzdienstleistungen",
      companySize: "large" as const,
      averages: {
        revenue: 20000000,
        ebitda: 4000000,
        profit: 3000000,
      },
      latestFinancials: {
        assets: 15000000,
        liabilities: 5000000,
      },
    };

    const result = calculateComprehensive(input);

    // With good financials, should have high confidence methods
    const highConfidenceMethods = result.methods.filter(m => m.confidence === "high");
    expect(highConfidenceMethods.length).toBeGreaterThan(0);
  });

  it("should calculate reasonable price range (±15%)", () => {
    const input = {
      companyName: "Test AG",
      industry: "Dienstleistungen",
      companySize: "medium" as const,
      averages: {
        revenue: 5000000,
        ebitda: 1000000,
        profit: 800000,
      },
      latestFinancials: {
        assets: 3000000,
        liabilities: 1000000,
      },
    };

    const result = calculateComprehensive(input);

    const expectedMin = result.recommendedPrice.target * 0.85;
    const expectedMax = result.recommendedPrice.target * 1.15;

    expect(result.recommendedPrice.min).toBeCloseTo(expectedMin, -2);
    expect(result.recommendedPrice.max).toBeCloseTo(expectedMax, -2);
  });
});
