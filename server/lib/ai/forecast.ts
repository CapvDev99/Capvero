/**
 * AI-Powered Forecast Generator
 * Uses Manus OpenAI API (Gemini 2.5 Flash) for financial projections
 */

import { invokeLLM } from "../../_core/llm";

export interface ForecastInput {
  companyName: string;
  industry: string;
  revenue: number;
  ebitda: number;
  historicalData?: {
    year: number;
    revenue: number;
    ebitda: number;
  }[];
}

export interface YearlyForecast {
  year: number;
  revenue: number;
  revenueGrowth: number;
  ebitda: number;
  ebitdaMargin: number;
  freeCashFlow: number;
}

export interface ForecastResult {
  years: YearlyForecast[];
  assumptions: string[];
  risks: string[];
  opportunities: string[];
  marketTrends: string[];
}

export async function generateForecast(input: ForecastInput): Promise<ForecastResult> {
  const ebitdaMargin = ((input.ebitda / input.revenue) * 100).toFixed(1);

  const prompt = `Du bist ein Experte für Unternehmensbewertungen und Finanzprognosen in der Schweiz.

Erstelle eine detaillierte 5-Jahres-Prognose für folgendes Unternehmen:

**Unternehmensdaten:**
- Firma: ${input.companyName}
- Branche: ${input.industry}
- Aktueller Umsatz: CHF ${input.revenue.toLocaleString("de-CH")}
- Aktuelles EBITDA: CHF ${input.ebitda.toLocaleString("de-CH")}
- EBITDA-Marge: ${ebitdaMargin}%

**Aufgabe:**
Prognostiziere für die nächsten 5 Jahre:
1. Umsatzentwicklung (absolut und Wachstumsrate in %)
2. EBITDA-Entwicklung (absolut und Marge in %)
3. Free Cash Flow (schätze 70-80% des EBITDA)
4. Wichtige Annahmen und Treiber
5. Risiken und Chancen
6. Markttrends in der Branche

**Wichtig:**
- Berücksichtige branchenspezifische Trends und Schweizer Marktbedingungen
- Sei realistisch und konservativ in den Schätzungen
- Alle Beträge in CHF (Schweizer Franken)

**Format:** JSON mit folgender Struktur:
{
  "years": [
    {
      "year": 1,
      "revenue": number (in CHF),
      "revenueGrowth": number (in % als Dezimalzahl, z.B. 0.05 für 5%),
      "ebitda": number (in CHF),
      "ebitdaMargin": number (in % als Dezimalzahl, z.B. 0.15 für 15%),
      "freeCashFlow": number (in CHF)
    },
    ...
  ],
  "assumptions": [
    "Annahme 1",
    "Annahme 2",
    ...
  ],
  "risks": [
    "Risiko 1",
    "Risiko 2",
    ...
  ],
  "opportunities": [
    "Chance 1",
    "Chance 2",
    ...
  ],
  "marketTrends": [
    "Trend 1",
    "Trend 2",
    ...
  ]
}`;

  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content:
            "Du bist ein Experte für Unternehmensbewertungen und Finanzprognosen mit 20 Jahren Erfahrung im Schweizer Markt. Du gibst ausschließlich JSON-Antworten zurück.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "forecast",
          strict: true,
          schema: {
            type: "object",
            properties: {
              years: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    year: { type: "integer" },
                    revenue: { type: "number" },
                    revenueGrowth: { type: "number" },
                    ebitda: { type: "number" },
                    ebitdaMargin: { type: "number" },
                    freeCashFlow: { type: "number" },
                  },
                  required: [
                    "year",
                    "revenue",
                    "revenueGrowth",
                    "ebitda",
                    "ebitdaMargin",
                    "freeCashFlow",
                  ],
                  additionalProperties: false,
                },
              },
              assumptions: {
                type: "array",
                items: { type: "string" },
              },
              risks: {
                type: "array",
                items: { type: "string" },
              },
              opportunities: {
                type: "array",
                items: { type: "string" },
              },
              marketTrends: {
                type: "array",
                items: { type: "string" },
              },
            },
            required: ["years", "assumptions", "risks", "opportunities", "marketTrends"],
            additionalProperties: false,
          },
        },
      },
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error("Keine Antwort vom AI-Modell erhalten");
    }

    const contentString = typeof content === 'string' ? content : JSON.stringify(content);
    const forecast: ForecastResult = JSON.parse(contentString);

    // Validierung
    if (!forecast.years || forecast.years.length !== 5) {
      throw new Error("Forecast muss genau 5 Jahre enthalten");
    }

    return forecast;
  } catch (error) {
    console.error("Forecast generation error:", error);
    throw new Error(
      `Fehler bei der AI-Prognose-Generierung: ${error instanceof Error ? error.message : "Unbekannter Fehler"}`
    );
  }
}
