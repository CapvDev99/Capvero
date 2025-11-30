import PDFDocument from "pdfkit";
import { storagePut } from "../../storage";

interface MethodResult {
  name: string;
  value: number;
  weight: number;
  confidence: "high" | "medium" | "low";
  reasoning: string;
}

interface ComprehensiveReportData {
  valuationId: number;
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
  createdAt: Date;
}

export async function generateComprehensiveReport(
  data: ComprehensiveReportData,
  userId: number
): Promise<{ fileKey: string; fileUrl: string; fileName: string }> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: "A4", margin: 50 });
      const chunks: Buffer[] = [];

      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", async () => {
        try {
          const pdfBuffer = Buffer.concat(chunks);
          const fileName = `capvero-comprehensive-report-${data.valuationId}-${Date.now()}.pdf`;
          const fileKey = `reports/${userId}/${fileName}`;

          const { url } = await storagePut(fileKey, pdfBuffer, "application/pdf");

          resolve({
            fileKey,
            fileUrl: url,
            fileName,
          });
        } catch (error) {
          reject(error);
        }
      });

      // Header
      doc
        .fontSize(24)
        .fillColor("#3b82f6")
        .text("Capvero", 50, 50);

      doc
        .fontSize(10)
        .fillColor("#666666")
        .text("Unternehmensbewertung & Nachfolgeplanung", 50, 80);

      // Title
      doc
        .fontSize(20)
        .fillColor("#000000")
        .text("Umfassende Unternehmensbewertung", 50, 120);

      doc
        .fontSize(14)
        .fillColor("#666666")
        .text(data.companyName, 50, 150);

      doc
        .fontSize(10)
        .text(`Erstellt am: ${data.createdAt.toLocaleDateString("de-CH")}`, 50, 175);

      // Horizontal line
      doc
        .moveTo(50, 200)
        .lineTo(545, 200)
        .stroke("#cccccc");

      let yPosition = 230;

      // Executive Summary
      doc
        .fontSize(16)
        .fillColor("#000000")
        .text("Executive Summary", 50, yPosition);

      yPosition += 30;

      // Recommended Price Box
      doc
        .rect(50, yPosition, 495, 100)
        .fillAndStroke("#f0f9ff", "#3b82f6");

      doc
        .fontSize(12)
        .fillColor("#666666")
        .text("Empfohlener Unternehmenswert", 70, yPosition + 15);

      doc
        .fontSize(28)
        .fillColor("#3b82f6")
        .text(`CHF ${data.recommendedPrice.target.toLocaleString("de-CH")}`, 70, yPosition + 35);

      doc
        .fontSize(10)
        .fillColor("#666666")
        .text(
          `Bandbreite: CHF ${data.recommendedPrice.min.toLocaleString("de-CH")} - CHF ${data.recommendedPrice.max.toLocaleString("de-CH")}`,
          70,
          yPosition + 70
        );

      const confidenceText = {
        high: "Hoch",
        medium: "Mittel",
        low: "Niedrig",
      }[data.overallConfidence];

      doc
        .fontSize(10)
        .fillColor("#666666")
        .text(`Vertrauensstufe: ${confidenceText}`, 70, yPosition + 85);

      yPosition += 130;

      // Methods Overview
      doc
        .fontSize(16)
        .fillColor("#000000")
        .text("Bewertungsmethoden im Überblick", 50, yPosition);

      yPosition += 30;

      data.methods.forEach((method, index) => {
        if (yPosition > 700) {
          doc.addPage();
          yPosition = 50;
        }

        // Method box
        doc
          .rect(50, yPosition, 495, 80)
          .fillAndStroke("#fafafa", "#e5e5e5");

        doc
          .fontSize(12)
          .fillColor("#000000")
          .text(method.name, 70, yPosition + 15);

        doc
          .fontSize(10)
          .fillColor("#666666")
          .text(`Gewichtung: ${(method.weight * 100).toFixed(0)}%`, 70, yPosition + 35);

        doc
          .fontSize(14)
          .fillColor("#3b82f6")
          .text(`CHF ${method.value.toLocaleString("de-CH")}`, 400, yPosition + 15);

        const confidenceBadge = {
          high: "Hoch",
          medium: "Mittel",
          low: "Niedrig",
        }[method.confidence];

        doc
          .fontSize(9)
          .fillColor("#666666")
          .text(`Vertrauen: ${confidenceBadge}`, 400, yPosition + 40);

        yPosition += 95;
      });

      // New page for detailed analysis
      doc.addPage();
      yPosition = 50;

      // Detailed Method Analysis
      doc
        .fontSize(16)
        .fillColor("#000000")
        .text("Detaillierte Methodenanalyse", 50, yPosition);

      yPosition += 30;

      data.methods.forEach((method, index) => {
        if (yPosition > 650) {
          doc.addPage();
          yPosition = 50;
        }

        doc
          .fontSize(14)
          .fillColor("#3b82f6")
          .text(`${index + 1}. ${method.name}`, 50, yPosition);

        yPosition += 25;

        doc
          .fontSize(12)
          .fillColor("#000000")
          .text(`Bewertung: CHF ${method.value.toLocaleString("de-CH")}`, 70, yPosition);

        yPosition += 20;

        // Reasoning (word wrap)
        const reasoningLines = doc.heightOfString(method.reasoning, {
          width: 475,
          align: "left",
        });

        doc
          .fontSize(10)
          .fillColor("#333333")
          .text(method.reasoning, 70, yPosition, {
            width: 475,
            align: "left",
          });

        yPosition += reasoningLines + 25;
      });

      // New page for recommendation
      doc.addPage();
      yPosition = 50;

      // Recommendation Section
      doc
        .fontSize(16)
        .fillColor("#000000")
        .text("Unsere Empfehlung", 50, yPosition);

      yPosition += 30;

      const recommendationParagraphs = data.recommendation.split("\n\n");
      recommendationParagraphs.forEach((paragraph) => {
        if (yPosition > 700) {
          doc.addPage();
          yPosition = 50;
        }

        const paragraphHeight = doc.heightOfString(paragraph, {
          width: 495,
          align: "left",
        });

        doc
          .fontSize(10)
          .fillColor("#333333")
          .text(paragraph, 50, yPosition, {
            width: 495,
            align: "left",
          });

        yPosition += paragraphHeight + 15;
      });

      // Key Insights
      yPosition += 20;

      if (yPosition > 650) {
        doc.addPage();
        yPosition = 50;
      }

      doc
        .fontSize(16)
        .fillColor("#000000")
        .text("Wichtige Erkenntnisse", 50, yPosition);

      yPosition += 30;

      data.keyInsights.forEach((insight, index) => {
        if (yPosition > 720) {
          doc.addPage();
          yPosition = 50;
        }

        // Bullet point
        doc
          .circle(60, yPosition + 5, 2)
          .fillAndStroke("#10b981", "#10b981");

        const insightHeight = doc.heightOfString(insight, {
          width: 470,
          align: "left",
        });

        doc
          .fontSize(10)
          .fillColor("#333333")
          .text(insight, 70, yPosition, {
            width: 470,
            align: "left",
          });

        yPosition += insightHeight + 12;
      });

      // Footer on last page
      doc
        .fontSize(8)
        .fillColor("#999999")
        .text(
          "Dieser Report wurde automatisch von Capvero generiert. Alle Angaben ohne Gewähr.",
          50,
          750,
          { align: "center", width: 495 }
        );

      doc
        .fontSize(8)
        .fillColor("#3b82f6")
        .text("www.capvero.ch | info@capvero.ch", 50, 765, {
          align: "center",
          width: 495,
        });

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}
