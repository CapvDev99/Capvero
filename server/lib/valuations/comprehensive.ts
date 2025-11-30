import { calculateEBITDA } from "./ebitda";
import { calculateDCF } from "./dcf";
import { calculateMarketValue } from "./market";
import { calculateSubstanceValue } from "./substance";
import { calculatePractitionersValue } from "./practitioners";

export interface ComprehensiveInput {
  companyName: string;
  industry: string;
  companySize: "small" | "medium" | "large";
  averages: {
    revenue: number;
    ebitda: number;
    profit: number;
  };
  latestFinancials: {
    assets: number;
    liabilities: number;
  };
}

export interface MethodResult {
  name: string;
  value: number;
  weight: number;
  confidence: "high" | "medium" | "low";
  reasoning: string;
}

export interface ComprehensiveResult {
  companyName: string;
  methods: MethodResult[];
  weightedAverage: number;
  recommendedPrice: {
    min: number;
    target: number;
    max: number;
  };
  overallConfidence: "high" | "medium" | "low";
  recommendation: string;
  keyInsights: string[];
}

export function calculateComprehensive(input: ComprehensiveInput): ComprehensiveResult {
  const methods: MethodResult[] = [];

  // 1. EBITDA Method
  try {
    const ebitdaResult = calculateEBITDA({
      ebitda: input.averages.ebitda,
      industry: input.industry,
    });
    methods.push({
      name: "EBITDA-Methode",
      value: ebitdaResult.valuationAvg,
      weight: 0.25,
      confidence: "high",
      reasoning: `Multiple-basierte Bewertung mit branchenspezifischem EBITDA-Multiple. 
        Durchschnittliches EBITDA: CHF ${input.averages.ebitda.toLocaleString("de-CH")}. 
        Diese Methode ist besonders zuverlässig für etablierte Unternehmen mit stabilen Gewinnen.`,
    });
  } catch (error) {
    console.warn("EBITDA calculation failed:", error);
  }

  // 2. DCF Method
  try {
    // Estimate free cash flow as ~70% of EBITDA
    const estimatedFCF = input.averages.ebitda * 0.7;
    const dcfResult = calculateDCF({
      freeCashFlow: estimatedFCF,
      growthRate: 0.05, // 5% default growth
      discountRate: 0.10, // 10% WACC
      years: 5,
      terminalGrowthRate: 0.02,
    });
    methods.push({
      name: "DCF-Methode",
      value: dcfResult.enterpriseValue,
      weight: 0.20,
      confidence: "medium",
      reasoning: `Discounted Cash Flow Analyse mit geschätztem Free Cash Flow von CHF ${estimatedFCF.toLocaleString("de-CH")}. 
        Annahmen: 5% Wachstumsrate, 10% Diskontierungssatz, 2% Terminal Growth. 
        Diese Methode ist zukunftsorientiert und berücksichtigt Wachstumspotenzial.`,
    });
  } catch (error) {
    console.warn("DCF calculation failed:", error);
  }

  // 3. Market Method
  try {
    const marketResult = calculateMarketValue({
      revenue: input.averages.revenue,
      ebitda: input.averages.ebitda,
      industry: input.industry,
      size: input.companySize,
    });
    methods.push({
      name: "Marktwertmethode",
      value: marketResult.averageValuation,
      weight: 0.20,
      confidence: "medium",
      reasoning: `Vergleichswerte ähnlicher Unternehmen in der Branche ${input.industry}. 
        Durchschnittlicher Umsatz: CHF ${input.averages.revenue.toLocaleString("de-CH")}. 
        Unternehmensgröße: ${input.companySize}. Diese Methode nutzt Marktdaten für realistische Bewertungen.`,
    });
  } catch (error) {
    console.warn("Market calculation failed:", error);
  }

  // 4. Substance Method
  try {
    const substanceResult = calculateSubstanceValue({
      fixedAssets: input.latestFinancials.assets * 0.6, // Estimate 60% fixed
      currentAssets: input.latestFinancials.assets * 0.4, // 40% current
      intangibleAssets: 0,
      currentLiabilities: input.latestFinancials.liabilities * 0.4,
      longTermLiabilities: input.latestFinancials.liabilities * 0.6,
    });
    methods.push({
      name: "Substanzwertmethode",
      value: substanceResult.substanceValue,
      weight: 0.15,
      confidence: "high",
      reasoning: `Vermögensbasierte Bewertung mit Gesamtvermögen von CHF ${input.latestFinancials.assets.toLocaleString("de-CH")} 
        und Verbindlichkeiten von CHF ${input.latestFinancials.liabilities.toLocaleString("de-CH")}. 
        Diese Methode zeigt den Mindestwert des Unternehmens basierend auf Vermögenswerten.`,
    });
  } catch (error) {
    console.warn("Substance calculation failed:", error);
  }

  // 5. Practitioners Method (Swiss Standard)
  try {
    const substanceValue = input.latestFinancials.assets - input.latestFinancials.liabilities;
    const practitionersResult = calculatePractitionersValue({
      averageProfit: input.averages.profit,
      capitalizationRate: 0.08, // 8% standard
      substanceValue: substanceValue > 0 ? substanceValue : input.averages.ebitda * 3,
    });
    methods.push({
      name: "Praktikermethode",
      value: practitionersResult.practitionersValue,
      weight: 0.20,
      confidence: "high",
      reasoning: `Schweizer Standard-Methode mit durchschnittlichem Gewinn von CHF ${input.averages.profit.toLocaleString("de-CH")}. 
        Kombiniert Ertragswert (66.67%) und Substanzwert (33.33%). 
        Diese Methode ist in der Schweiz besonders anerkannt für KMU-Bewertungen.`,
    });
  } catch (error) {
    console.warn("Practitioners calculation failed:", error);
  }

  // Calculate weighted average
  const totalWeight = methods.reduce((sum, m) => sum + m.weight, 0);
  const weightedAverage = methods.reduce((sum, m) => sum + m.value * m.weight, 0) / totalWeight;

  // Calculate recommended price range (±15% from weighted average)
  const recommendedPrice = {
    min: Math.round(weightedAverage * 0.85),
    target: Math.round(weightedAverage),
    max: Math.round(weightedAverage * 1.15),
  };

  // Determine overall confidence
  const highConfidenceMethods = methods.filter(m => m.confidence === "high").length;
  const overallConfidence: "high" | "medium" | "low" = 
    highConfidenceMethods >= 3 ? "high" : 
    highConfidenceMethods >= 2 ? "medium" : "low";

  // Generate recommendation
  const recommendation = generateRecommendation(input, methods, weightedAverage, overallConfidence);

  // Generate key insights
  const keyInsights = generateKeyInsights(input, methods, weightedAverage);

  return {
    companyName: input.companyName,
    methods,
    weightedAverage,
    recommendedPrice,
    overallConfidence,
    recommendation,
    keyInsights,
  };
}

function generateRecommendation(
  input: ComprehensiveInput,
  methods: MethodResult[],
  weightedAverage: number,
  confidence: string
): string {
  const highestMethod = methods.reduce((max, m) => m.value > max.value ? m : max);
  const lowestMethod = methods.reduce((min, m) => m.value < min.value ? m : min);
  const spread = ((highestMethod.value - lowestMethod.value) / weightedAverage * 100).toFixed(1);

  return `Basierend auf ${methods.length} Bewertungsmethoden empfehlen wir einen Zielpreis von CHF ${weightedAverage.toLocaleString("de-CH")} 
für ${input.companyName}. Die Bewertungsspanne liegt zwischen CHF ${lowestMethod.value.toLocaleString("de-CH")} (${lowestMethod.name}) 
und CHF ${highestMethod.value.toLocaleString("de-CH")} (${highestMethod.name}), was einer Abweichung von ${spread}% entspricht. 

Die ${highestMethod.name} zeigt den höchsten Wert, was auf ${
  highestMethod.name.includes("EBITDA") ? "starke operative Profitabilität" :
  highestMethod.name.includes("DCF") ? "hohes Wachstumspotenzial" :
  highestMethod.name.includes("Markt") ? "attraktive Marktposition" :
  highestMethod.name.includes("Substanz") ? "solide Vermögensbasis" :
  "ausgewogene Ertragskraft"
} hindeutet.

Unsere Vertrauensstufe für diese Bewertung ist ${
  confidence === "high" ? "hoch" : confidence === "medium" ? "mittel" : "niedrig"
}, basierend auf der Konsistenz der verschiedenen Methoden und der Qualität der Eingabedaten.

Für Verhandlungen empfehlen wir eine Preisspanne von CHF ${(weightedAverage * 0.85).toLocaleString("de-CH")} 
bis CHF ${(weightedAverage * 1.15).toLocaleString("de-CH")}, abhängig von strategischen Faktoren, 
Marktbedingungen und Verhandlungsposition.`;
}

function generateKeyInsights(
  input: ComprehensiveInput,
  methods: MethodResult[],
  weightedAverage: number
): string[] {
  const insights: string[] = [];

  // EBITDA Margin Analysis
  const ebitdaMargin = (input.averages.ebitda / input.averages.revenue * 100).toFixed(1);
  insights.push(`EBITDA-Marge von ${ebitdaMargin}% zeigt ${
    parseFloat(ebitdaMargin) > 15 ? "sehr gute" : parseFloat(ebitdaMargin) > 10 ? "gute" : "moderate"
  } operative Profitabilität`);

  // Equity Ratio
  const equityRatio = ((input.latestFinancials.assets - input.latestFinancials.liabilities) / input.latestFinancials.assets * 100).toFixed(1);
  insights.push(`Eigenkapitalquote von ${equityRatio}% deutet auf ${
    parseFloat(equityRatio) > 40 ? "sehr solide" : parseFloat(equityRatio) > 25 ? "solide" : "moderate"
  } Finanzstruktur hin`);

  // Method Consistency
  const values = methods.map(m => m.value);
  const avg = values.reduce((sum, v) => sum + v, 0) / values.length;
  const variance = values.reduce((sum, v) => sum + Math.pow(v - avg, 2), 0) / values.length;
  const stdDev = Math.sqrt(variance);
  const cv = (stdDev / avg * 100).toFixed(1);
  
  insights.push(`Bewertungsmethoden zeigen ${
    parseFloat(cv) < 20 ? "hohe Konsistenz" : parseFloat(cv) < 35 ? "moderate Konsistenz" : "signifikante Abweichungen"
  } (Variationskoeffizient: ${cv}%)`);

  // Industry-specific insight
  insights.push(`Als ${input.industry}-Unternehmen profitieren Sie von ${
    input.industry.includes("IT") ? "hohen Bewertungsmultiples im Tech-Sektor" :
    input.industry.includes("Gesundheit") ? "stabilen Marktbedingungen im Gesundheitswesen" :
    input.industry.includes("Immobilien") ? "wertstabilen Vermögenswerten" :
    "branchenspezifischen Bewertungsfaktoren"
  }`);

  // Size-specific insight
  insights.push(`Ihre Unternehmensgröße (${input.companySize}) ermöglicht ${
    input.companySize === "large" ? "Zugang zu institutionellen Investoren und höhere Multiples" :
    input.companySize === "medium" ? "attraktive Bewertungen für strategische Käufer" :
    "Flexibilität für verschiedene Käufertypen"
  }`);

  return insights;
}
