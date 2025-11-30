import PDFDocument from "pdfkit";
import { storagePut } from "../../storage";

interface FinancialRatios {
  currentRatio: number;
  quickRatio: number;
  cashRatio: number;
  debtToEquityRatio: number;
  equityRatio: number;
  debtRatio: number;
  workingCapital: number;
  totalAssets: number;
  totalLiabilities: number;
  totalEquity: number;
  currentAssets: number;
  fixedAssets: number;
  assetQuality: "excellent" | "good" | "fair" | "poor";
  liquidityQuality: "excellent" | "good" | "fair" | "poor";
  solvencyQuality: "excellent" | "good" | "fair" | "poor";
}

interface DetailedReportData {
  valuationId: number;
  companyName: string;
  valuation: number;
  valuationMin: number;
  valuationMax: number;
  ratios: FinancialRatios;
  adjustments: {
    liquidityAdjustment: number;
    solvencyAdjustment: number;
    assetQualityAdjustment: number;
  };
  confidence: number;
  explanation: string;
  recommendation: string;
  createdAt: Date;
}

export async function generateDetailedReport(
  data: DetailedReportData,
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
          const fileName = `capvero-detailed-report-${data.valuationId}-${Date.now()}.pdf`;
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
        .text("Detaillierte Unternehmensbewertung", 50, 120);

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

      // Valuation Box
      doc
        .rect(50, yPosition, 495, 120)
        .fillAndStroke("#f0f9ff", "#3b82f6");

      doc
        .fontSize(12)
        .fillColor("#000000")
        .text("Empfohlener Unternehmenswert", 70, yPosition + 20);

      doc
        .fontSize(28)
        .fillColor("#3b82f6")
        .text(
          `CHF ${data.valuation.toLocaleString("de-CH")}`,
          70,
          yPosition + 45
        );

      doc
        .fontSize(10)
        .fillColor("#666666")
        .text(
          `Verhandlungsspanne: CHF ${data.valuationMin.toLocaleString("de-CH")} - CHF ${data.valuationMax.toLocaleString("de-CH")}`,
          70,
          yPosition + 85
        );

      doc
        .fontSize(10)
        .text(
          `Vertrauensstufe: ${Math.round(data.confidence * 100)}%`,
          70,
          yPosition + 100
        );

      yPosition += 150;

      // Financial Ratios Section
      doc
        .fontSize(16)
        .fillColor("#000000")
        .text("Finanzkennzahlen", 50, yPosition);

      yPosition += 30;

      // Liquidity
      doc
        .fontSize(12)
        .fillColor("#000000")
        .text("Liquidität", 50, yPosition);

      yPosition += 20;

      doc
        .fontSize(10)
        .fillColor("#666666")
        .text(`Current Ratio: ${data.ratios.currentRatio.toFixed(2)}`, 70, yPosition);

      yPosition += 15;

      doc
        .text(`Quick Ratio: ${data.ratios.quickRatio.toFixed(2)}`, 70, yPosition);

      yPosition += 15;

      doc
        .text(`Cash Ratio: ${data.ratios.cashRatio.toFixed(2)}`, 70, yPosition);

      yPosition += 15;

      doc
        .text(`Qualität: ${translateQuality(data.ratios.liquidityQuality)}`, 70, yPosition);

      yPosition += 30;

      // Solvency
      doc
        .fontSize(12)
        .fillColor("#000000")
        .text("Solvenz", 50, yPosition);

      yPosition += 20;

      doc
        .fontSize(10)
        .fillColor("#666666")
        .text(`Eigenkapitalquote: ${(data.ratios.equityRatio * 100).toFixed(1)}%`, 70, yPosition);

      yPosition += 15;

      doc
        .text(`Debt-to-Equity: ${data.ratios.debtToEquityRatio.toFixed(2)}`, 70, yPosition);

      yPosition += 15;

      doc
        .text(`Working Capital: CHF ${data.ratios.workingCapital.toLocaleString("de-CH")}`, 70, yPosition);

      yPosition += 15;

      doc
        .text(`Qualität: ${translateQuality(data.ratios.solvencyQuality)}`, 70, yPosition);

      yPosition += 30;

      // Asset Quality
      doc
        .fontSize(12)
        .fillColor("#000000")
        .text("Vermögensstruktur", 50, yPosition);

      yPosition += 20;

      doc
        .fontSize(10)
        .fillColor("#666666")
        .text(`Umlaufvermögen: CHF ${data.ratios.currentAssets.toLocaleString("de-CH")}`, 70, yPosition);

      yPosition += 15;

      doc
        .text(`Anlagevermögen: CHF ${data.ratios.fixedAssets.toLocaleString("de-CH")}`, 70, yPosition);

      yPosition += 15;

      doc
        .text(`Total Assets: CHF ${data.ratios.totalAssets.toLocaleString("de-CH")}`, 70, yPosition);

      yPosition += 15;

      doc
        .text(`Qualität: ${translateQuality(data.ratios.assetQuality)}`, 70, yPosition);

      yPosition += 40;

      // New Page if needed
      if (yPosition > 700) {
        doc.addPage();
        yPosition = 50;
      }

      // Bewertungsgrundlage
      doc
        .fontSize(16)
        .fillColor("#000000")
        .text("Bewertungsgrundlage", 50, yPosition);

      yPosition += 30;

      doc
        .fontSize(10)
        .fillColor("#666666")
        .text(data.explanation, 50, yPosition, {
          width: 495,
          align: "left",
        });

      yPosition += 100;

      // New Page if needed
      if (yPosition > 650) {
        doc.addPage();
        yPosition = 50;
      }

      // Empfehlung
      doc
        .fontSize(16)
        .fillColor("#000000")
        .text("Empfehlung", 50, yPosition);

      yPosition += 30;

      doc
        .fontSize(10)
        .fillColor("#666666")
        .text(data.recommendation, 50, yPosition, {
          width: 495,
          align: "left",
        });

      // Footer
      const pageCount = doc.bufferedPageRange().count;
      for (let i = 0; i < pageCount; i++) {
        doc.switchToPage(i);
        doc
          .fontSize(8)
          .fillColor("#999999")
          .text(
            `Seite ${i + 1} von ${pageCount}`,
            50,
            doc.page.height - 50,
            { align: "center" }
          );

        doc
          .text(
            "Erstellt mit Capvero - www.capvero.ch",
            50,
            doc.page.height - 35,
            { align: "center" }
          );
      }

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

function translateQuality(quality: string): string {
  const translations: Record<string, string> = {
    excellent: "Hervorragend",
    good: "Gut",
    fair: "Befriedigend",
    poor: "Schwach",
  };
  return translations[quality] || quality;
}
