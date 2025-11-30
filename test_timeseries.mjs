import { getDetailedBalancesByValuationId, getIncomeStatementsByValuationId } from "./server/db.ts";

const valuationId = 270001;

const balances = await getDetailedBalancesByValuationId(valuationId);
const incomeStatements = await getIncomeStatementsByValuationId(valuationId);

console.log("Balances:", JSON.stringify(balances, null, 2));
console.log("Income Statements:", JSON.stringify(incomeStatements, null, 2));

// Combine data
const timeSeriesData = balances.map((balance) => {
  const income = incomeStatements.find((i) => i.year === balance.year);
  const totalEquity = balance.shareCapital + balance.retainedEarnings + balance.currentYearProfit;
  const equityRatio = balance.totalAssets > 0 ? (totalEquity / balance.totalAssets) * 100 : 0;
  
  return {
    year: balance.year,
    revenue: income?.revenue || 0,
    ebitda: income?.ebitda || 0,
    equityRatio: Math.round(equityRatio * 10) / 10,
    totalAssets: balance.totalAssets,
  };
});

console.log("Time Series Data:", JSON.stringify(timeSeriesData, null, 2));
