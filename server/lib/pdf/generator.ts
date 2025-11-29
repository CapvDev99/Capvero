/**
 * PDF Report Generator for Capvero Valuations
 * Generates professional Swiss-standard valuation reports
 */

import PDFDocument from "pdfkit";
import { Readable } from "stream";
import { storagePut } from "../../storage";

export interface ReportData {
  valuationId: number;
  companyName: string;
  method: string;
  valuation: number;
  valuationMin?: number;
  valuationMax?: number;
  details: any;
  createdAt: Date;
  forecast?: {
    years: any[];
    assumptions: string[];
    risks: string[];
    opportunities: string[];
  };
}

export async function generateValuationReport(
  data: ReportData,
  userId: number
): Promise<{ fileKey: string; fileUrl: string; fileName: string }> {
  return new Promise((resolve, reject) => {
    try {
      // Create PDF document
      const doc = new PDFDocument({
        size: "A4",
        margins: { top: 50, bottom: 50, left: 50, right: 50 },
        info: {
          Title: `Unternehmensbewertung - ${data.companyName}`,
          Author: "Capvero",
          Subject: "Unternehmensbewertung",
          Keywords: "Bewertung, Valuation, Schweiz",
        },
      });

      const chunks: Buffer[] = [];
      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", async () => {
        try {
          const pdfBuffer = Buffer.concat(chunks);
          const fileName = `bewertung-${data.companyName.replace(/[^a-z0-9]/gi, "-").toLowerCase()}-${Date.now()}.pdf`;
          const fileKey = `reports/${userId}/${fileName}`;

          // Upload to S3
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
        .font("Helvetica-Bold")
        .fillColor("#3b82f6")
        .text("Unternehmensbewertung", { align: "center" })
        .moveDown(0.5);

      doc
        .fontSize(18)
        .fillColor("#1a1a1a")
        .text(data.companyName, { align: "center" })
        .moveDown(2);

      // Metadata
      doc
        .fontSize(10)
        .font("Helvetica")
        .fillColor("#4b5563")
        .text(`Bewertungsmethode: ${getMethodName(data.method)}`, { align: "left" })
        .text(`Datum: ${data.createdAt.toLocaleDateString("de-CH")}`, { align: "left" })
        .text(`Report-ID: #${data.valuationId}`, { align: "left" })
        .moveDown(2);

      // Valuation Result Box
      doc
        .rect(50, doc.y, 495, 100)
        .fillAndStroke("#f0f9ff", "#3b82f6")
        .fillColor("#1a1a1a");

      const boxY = doc.y + 20;
      doc
        .fontSize(14)
        .font("Helvetica-Bold")
        .text("Unternehmenswert", 70, boxY);

      doc
        .fontSize(32)
        .fillColor("#3b82f6")
        .text(`CHF ${data.valuation.toLocaleString("de-CH")}`, 70, boxY + 25);

      if (data.valuationMin && data.valuationMax) {
        doc
          .fontSize(10)
          .fillColor("#4b5563")
          .text(
            `Bandbreite: CHF ${data.valuationMin.toLocaleString("de-CH")} - ${data.valuationMax.toLocaleString("de-CH")}`,
            70,
            boxY + 70
          );
      }

      doc.moveDown(8);

      // Method Details
      doc
        .fontSize(16)
        .font("Helvetica-Bold")
        .fillColor("#1a1a1a")
        .text("Details der Bewertung")
        .moveDown(0.5);

      doc.fontSize(10).font("Helvetica").fillColor("#4b5563");

      // Method-specific details
      renderMethodDetails(doc, data.method, data.details);

      doc.moveDown(2);

      // Forecast Section (if available)
      if (data.forecast) {
        doc.addPage();
        doc
          .fontSize(16)
          .font("Helvetica-Bold")
          .fillColor("#1a1a1a")
          .text("5-Jahres-Prognose")
          .moveDown(1);

        doc.fontSize(10).font("Helvetica").fillColor("#4b5563");

        // Yearly projections
        data.forecast.years.forEach((year: any, index: number) => {
          doc
            .font("Helvetica-Bold")
            .text(`Jahr ${year.year}:`)
            .font("Helvetica")
            .text(`  Umsatz: CHF ${Math.round(year.revenue).toLocaleString("de-CH")}`)
            .text(`  EBITDA: CHF ${Math.round(year.ebitda).toLocaleString("de-CH")}`)
            .text(`  Free Cash Flow: CHF ${Math.round(year.freeCashFlow).toLocaleString("de-CH")}`)
            .moveDown(0.5);
        });

        doc.moveDown(1);

        // Assumptions
        if (data.forecast.assumptions.length > 0) {
          doc.font("Helvetica-Bold").text("Annahmen:").font("Helvetica");
          data.forecast.assumptions.forEach((assumption: string) => {
            doc.text(`• ${assumption}`);
          });
          doc.moveDown(1);
        }

        // Risks
        if (data.forecast.risks.length > 0) {
          doc.font("Helvetica-Bold").text("Risiken:").font("Helvetica");
          data.forecast.risks.forEach((risk: string) => {
            doc.text(`• ${risk}`);
          });
          doc.moveDown(1);
        }

        // Opportunities
        if (data.forecast.opportunities.length > 0) {
          doc.font("Helvetica-Bold").text("Chancen:").font("Helvetica");
          data.forecast.opportunities.forEach((opportunity: string) => {
            doc.text(`• ${opportunity}`);
          });
        }
      }

      // Footer
      doc.addPage();
      doc
        .fontSize(10)
        .fillColor("#9ca3af")
        .text(
          "Dieser Report wurde automatisch von Capvero generiert.",
          50,
          doc.page.height - 100,
          { align: "center" }
        )
        .text("© 2025 Capvero - Unternehmensbewertung & Nachfolgeplanung", {
          align: "center",
        })
        .text("https://capvero.ch", { align: "center" });

      // Finalize PDF
      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

function getMethodName(method: string): string {
  const names: Record<string, string> = {
    EBITDA: "EBITDA-Methode (Multiple-basiert)",
    DCF: "DCF-Methode (Discounted Cash Flow)",
    MARKET: "Marktwertmethode (Comparable Companies)",
    SUBSTANCE: "Substanzwertmethode (Asset-Based)",
    PRACTITIONERS: "Praktikermethode (Schweizer Standard)",
  };
  return names[method] || method;
}

function renderMethodDetails(doc: PDFKit.PDFDocument, method: string, details: any) {
  switch (method) {
    case "EBITDA":
      doc.text(`Branche: ${details.details?.industry || "N/A"}`);
      doc.text(`EBITDA-Multiple: ${details.multiple || "N/A"}x`);
      doc.text(`Angepasstes EBITDA: CHF ${(details.adjustedEBITDA || 0).toLocaleString("de-CH")}`);
      break;

    case "DCF":
      doc.text(`Wachstumsrate: ${details.details?.assumptions?.growthRate || "N/A"}`);
      doc.text(`Diskontierungssatz: ${details.details?.assumptions?.discountRate || "N/A"}`);
      doc.text(`Terminal Growth: ${details.details?.assumptions?.terminalGrowthRate || "N/A"}`);
      doc.text(
        `Terminal Value: CHF ${(details.terminalValue || 0).toLocaleString("de-CH")}`
      );
      break;

    case "MARKET":
      doc.text(`Branche: ${details.details?.industry || "N/A"}`);
      doc.text(`Unternehmensgröße: ${details.details?.size || "N/A"}`);
      doc.text(`Revenue Multiple: ${details.details?.revenueMultiple || "N/A"}x`);
      doc.text(`EBITDA Multiple: ${details.details?.ebitdaMultiple || "N/A"}x`);
      break;

    case "SUBSTANCE":
      doc.text(`Gesamtvermögen: CHF ${(details.totalAssets || 0).toLocaleString("de-CH")}`);
      doc.text(
        `Gesamtverbindlichkeiten: CHF ${(details.totalLiabilities || 0).toLocaleString("de-CH")}`
      );
      doc.text(`Substanzwert: CHF ${(details.substanceValue || 0).toLocaleString("de-CH")}`);
      break;

    case "PRACTITIONERS":
      doc.text(
        `Ertragswert: CHF ${(details.earningsValue || 0).toLocaleString("de-CH")}`
      );
      doc.text(
        `Substanzwert: CHF ${(details.substanceValue || 0).toLocaleString("de-CH")}`
      );
      doc.text(
        `Normalisierter Gewinn: CHF ${(details.normalizedProfit || 0).toLocaleString("de-CH")}`
      );
      doc.text(`Kapitalisierungszinssatz: ${details.details?.capitalizationRate || "N/A"}`);
      break;
  }
}
