import { generateDetailedReport } from './server/lib/pdf/detailedReport.js';

const testData = {
  valuationId: 240001,
  companyName: "Test Chart Fix AG",
  valuation: 4000000,
  valuationMin: 3400000,
  valuationMax: 4600000,
  ratios: {
    currentRatio: 5.00,
    quickRatio: 4.00,
    cashRatio: 2.50,
    debtToEquityRatio: 0.00,
    equityRatio: 0.643,
    debtRatio: 0.357,
    workingCapital: 800000,
    currentAssets: 1000000,
    fixedAssets: 400000,
    totalAssets: 1400000,
    totalLiabilities: 500000,
    totalEquity: 900000,
    assetQuality: "excellent",
    liquidityQuality: "excellent",
    solvencyQuality: "excellent"
  },
  adjustments: {
    liquidityAdjustment: 0.10,
    solvencyAdjustment: 0.10,
    assetQualityAdjustment: 0.05
  },
  confidence: 0.90,
  explanation: "Test explanation",
  recommendation: "Test recommendation",
  createdAt: new Date()
};

try {
  const result = await generateDetailedReport(testData, 1);
  console.log('Success:', result);
} catch (error) {
  console.error('Error:', error.message);
  console.error('Stack:', error.stack);
}
