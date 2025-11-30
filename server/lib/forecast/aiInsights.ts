import { invokeLLM } from "../../_core/llm";

interface CompanyData {
  companyName: string;
  industry: string;
  size: string;
  revenue: number;
  ebitda: number;
  equityRatio: number;
  currentRatio: number;
  growthRate: number;
}

interface AIInsights {
  improvements: string[];
  industryTrends: string[];
  urgentTopics: string[];
  scalingStrategies: string[];
  risks: string[];
  opportunities: string[];
}

/**
 * Generiert KI-gestützte Insights für Unternehmensverbesserung
 */
export async function generateAIInsights(data: CompanyData): Promise<AIInsights> {
  const prompt = `Du bist ein erfahrener Unternehmensberater für KMU in der Schweiz. Analysiere folgendes Unternehmen und gib konkrete, umsetzbare Empfehlungen:

**Unternehmensdaten:**
- Name: ${data.companyName}
- Branche: ${data.industry}
- Grösse: ${data.size}
- Umsatz: CHF ${data.revenue.toLocaleString("de-CH")}
- EBITDA: CHF ${data.ebitda.toLocaleString("de-CH")}
- EBITDA-Marge: ${((data.ebitda / data.revenue) * 100).toFixed(1)}%
- Eigenkapitalquote: ${data.equityRatio.toFixed(1)}%
- Current Ratio: ${data.currentRatio.toFixed(2)}
- Wachstumsrate: ${data.growthRate.toFixed(1)}%

**Aufgabe:**
Erstelle eine strukturierte Analyse mit folgenden Bereichen:

1. **Verbesserungsvorschläge** (3-5 konkrete Massnahmen zur Optimierung der Finanzstruktur und Rentabilität)
2. **Branchen-Trends** (3-4 aktuelle Entwicklungen in der ${data.industry}-Branche in der Schweiz)
3. **Dringende Themen** (2-3 kritische Herausforderungen die sofort angegangen werden sollten)
4. **Skalierungsstrategien** (3-4 konkrete Wachstumsstrategien für die nächsten 3 Jahre)
5. **Risiken** (2-3 potenzielle Risiken basierend auf den Finanzkennzahlen)
6. **Chancen** (2-3 Wachstumschancen in der aktuellen Marktsituation)

Antworte im JSON-Format mit folgender Struktur:
{
  "improvements": ["...", "..."],
  "industryTrends": ["...", "..."],
  "urgentTopics": ["...", "..."],
  "scalingStrategies": ["...", "..."],
  "risks": ["...", "..."],
  "opportunities": ["...", "..."]
}

Alle Texte sollten auf Deutsch sein und spezifisch für den Schweizer Markt.`;

  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: "Du bist ein erfahrener Unternehmensberater für KMU in der Schweiz mit Fokus auf Nachfolgeplanung und Unternehmensbewertung.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "ai_insights",
          strict: true,
          schema: {
            type: "object",
            properties: {
              improvements: {
                type: "array",
                items: { type: "string" },
                description: "Konkrete Verbesserungsvorschläge",
              },
              industryTrends: {
                type: "array",
                items: { type: "string" },
                description: "Aktuelle Branchen-Trends",
              },
              urgentTopics: {
                type: "array",
                items: { type: "string" },
                description: "Dringende Themen",
              },
              scalingStrategies: {
                type: "array",
                items: { type: "string" },
                description: "Skalierungsstrategien",
              },
              risks: {
                type: "array",
                items: { type: "string" },
                description: "Potenzielle Risiken",
              },
              opportunities: {
                type: "array",
                items: { type: "string" },
                description: "Wachstumschancen",
              },
            },
            required: ["improvements", "industryTrends", "urgentTopics", "scalingStrategies", "risks", "opportunities"],
            additionalProperties: false,
          },
        },
      },
    });

    const content = response.choices[0].message.content;
    if (!content || typeof content !== 'string') {
      throw new Error("No valid content in LLM response");
    }

    const insights: AIInsights = JSON.parse(content);
    return insights;
  } catch (error) {
    console.error("Error generating AI insights:", error);
    
    // Fallback: Return generic insights
    return {
      improvements: [
        "Optimierung der Liquiditätsplanung zur Verbesserung des Cashflows",
        "Digitalisierung von Geschäftsprozessen zur Effizienzsteigerung",
        "Aufbau eines systematischen Controllings für bessere Entscheidungsgrundlagen",
      ],
      industryTrends: [
        "Zunehmende Digitalisierung und Automatisierung",
        "Nachhaltigkeit als Wettbewerbsvorteil",
        "Fachkräftemangel als zentrale Herausforderung",
      ],
      urgentTopics: [
        "Nachfolgeplanung frühzeitig strukturieren",
        "Digitale Transformation vorantreiben",
      ],
      scalingStrategies: [
        "Erschliessung neuer Marktsegmente",
        "Investition in Technologie und Innovation",
        "Strategische Partnerschaften aufbauen",
      ],
      risks: [
        "Abhängigkeit von Schlüsselkunden",
        "Technologische Disruption in der Branche",
      ],
      opportunities: [
        "Wachsende Nachfrage nach nachhaltigen Lösungen",
        "Digitale Geschäftsmodelle entwickeln",
      ],
    };
  }
}
