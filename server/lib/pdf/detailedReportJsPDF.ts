import { jsPDF } from "jspdf";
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

export async function generateDetailedReportJsPDF(
  data: DetailedReportData,
  userId: number
): Promise<{ fileKey: string; fileUrl: string; fileName: string }> {
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(24);
  doc.setTextColor(59, 130, 246); // Primary color
  doc.text("Capvero", 20, 20);
  
  doc.setFontSize(10);
  doc.setTextColor(102, 102, 102);
  doc.text("Unternehmensbewertung & Nachfolgeplanung", 20, 28);
  
  // Title
  doc.setFontSize(18);
  doc.setTextColor(0, 0, 0);
  doc.text("Detaillierte Bewertung", 20, 45);
  
  // Company Info
  doc.setFontSize(14);
  doc.text(data.companyName, 20, 55);
  doc.setFontSize(10);
  doc.setTextColor(102, 102, 102);
  doc.text(`Erstellt am: ${new Date(data.createdAt).toLocaleDateString("de-CH")}`, 20, 62);
  
  // Valuation Summary
  doc.setFontSize(12);
  doc.setTextColor(0, 0, 0);
  doc.text("Unternehmenswert", 20, 75);
  
  doc.setFontSize(10);
  doc.text(`Minimum: CHF ${data.valuationMin.toLocaleString("de-CH")}`, 20, 85);
  doc.text(`Empfohlener Wert: CHF ${data.valuation.toLocaleString("de-CH")}`, 20, 92);
  doc.text(`Maximum: CHF ${data.valuationMax.toLocaleString("de-CH")}`, 20, 99);
  doc.text(`Vertrauensstufe: ${data.confidence}%`, 20, 106);
  
  // Financial Ratios
  doc.setFontSize(12);
  doc.text("Finanzkennzahlen", 20, 120);
  
  doc.setFontSize(10);
  let y = 130;
  
  doc.text("Liquidität:", 20, y);
  doc.text(`Current Ratio: ${data.ratios.currentRatio.toFixed(2)}`, 30, y + 7);
  doc.text(`Quick Ratio: ${data.ratios.quickRatio.toFixed(2)}`, 30, y + 14);
  doc.text(`Cash Ratio: ${data.ratios.cashRatio.toFixed(2)}`, 30, y + 21);
  
  y += 35;
  doc.text("Solvenz:", 20, y);
  doc.text(`Eigenkapitalquote: ${data.ratios.equityRatio.toFixed(1)}%`, 30, y + 7);
  doc.text(`Debt-to-Equity: ${data.ratios.debtToEquityRatio.toFixed(2)}`, 30, y + 14);
  doc.text(`Working Capital: CHF ${data.ratios.workingCapital.toLocaleString("de-CH")}`, 30, y + 21);
  
  y += 35;
  doc.text("Bilanz:", 20, y);
  doc.text(`Total Assets: CHF ${data.ratios.totalAssets.toLocaleString("de-CH")}`, 30, y + 7);
  doc.text(`Umlaufvermögen: CHF ${data.ratios.currentAssets.toLocaleString("de-CH")}`, 30, y + 14);
  doc.text(`Anlagevermögen: CHF ${data.ratios.fixedAssets.toLocaleString("de-CH")}`, 30, y + 21);
  
  // New page for recommendation
  doc.addPage();
  doc.setFontSize(12);
  doc.text("Empfehlung", 20, 20);
  
  doc.setFontSize(10);
  const splitRecommendation = doc.splitTextToSize(data.recommendation, 170);
  doc.text(splitRecommendation, 20, 30);
  
  // Convert to buffer
  const pdfBuffer = Buffer.from(doc.output('arraybuffer'));
  
  // Upload to S3
  const fileName = `capvero-detailed-report-${data.valuationId}-${Date.now()}.pdf`;
  const fileKey = `reports/${userId}/${fileName}`;
  
  const { url } = await storagePut(fileKey, pdfBuffer, "application/pdf");
  
  return {
    fileKey,
    fileUrl: url,
    fileName,
  };
}
