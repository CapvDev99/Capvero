import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  DollarSign,
  FileText,
  Download,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
} from "lucide-react";
import { Link, useLocation, useRoute } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

const COLORS = {
  primary: "#3b82f6", // Blue
  chart2: "#10b981", // Green
  chart3: "#f59e0b", // Orange
  chart4: "#8b5cf6", // Purple
  chart5: "#ef4444", // Red
};

// Excel Export Button Component
function ExcelExportButton({ valuation, details }: { valuation: any; details: any }) {
  const handleExport = async () => {
    try {
      const XLSX = await import('xlsx');
      
      // Create workbook
      const wb = XLSX.utils.book_new();
      
      // Sheet 1: Overview
      const overviewData = [
        ['Capvero - Detaillierte Bewertung'],
        [],
        ['Unternehmen', valuation.companyName],
        ['Bewertungsdatum', new Date(valuation.createdAt).toLocaleDateString('de-CH')],
        [],
        ['Unternehmenswert'],
        ['Minimum', valuation.valuationMin || valuation.valuation * 0.85],
        ['Empfohlener Wert', valuation.valuation],
        ['Maximum', valuation.valuationMax || valuation.valuation * 1.15],
        [],
        ['Vertrauensstufe', `${details.confidence}%`],
      ];
      const ws1 = XLSX.utils.aoa_to_sheet(overviewData);
      XLSX.utils.book_append_sheet(wb, ws1, 'Übersicht');
      
      // Sheet 2: Financial Ratios
      if (details.ratios) {
        const ratiosData = [
          ['Finanzkennzahlen'],
          [],
          ['Liquidität'],
          ['Current Ratio', details.ratios.currentRatio],
          ['Quick Ratio', details.ratios.quickRatio],
          ['Cash Ratio', details.ratios.cashRatio],
          [],
          ['Solvenz'],
          ['Eigenkapitalquote', `${details.ratios.equityRatio}%`],
          ['Debt-to-Equity', details.ratios.debtToEquityRatio],
          ['Working Capital', details.ratios.workingCapital],
          [],
          ['Bilanz'],
          ['Total Assets', details.ratios.totalAssets],
          ['Umlaufvermögen', details.ratios.currentAssets],
          ['Anlagevermögen', details.ratios.fixedAssets],
          ['Total Liabilities', details.ratios.totalLiabilities],
          ['Total Equity', details.ratios.totalEquity],
        ];
        const ws2 = XLSX.utils.aoa_to_sheet(ratiosData);
        XLSX.utils.book_append_sheet(wb, ws2, 'Kennzahlen');
      }
      
      // Sheet 3: Recommendation
      const recommendationData = [
        ['Empfehlung'],
        [],
        [details.recommendation || 'Keine Empfehlung verfügbar'],
      ];
      const ws3 = XLSX.utils.aoa_to_sheet(recommendationData);
      XLSX.utils.book_append_sheet(wb, ws3, 'Empfehlung');
      
      // Generate file
      const fileName = `capvero-bewertung-${valuation.companyName.replace(/\s+/g, '-')}-${Date.now()}.xlsx`;
      XLSX.writeFile(wb, fileName);
      
      toast.success('Excel-Export erfolgreich!');
    } catch (error) {
      console.error('Excel-Export fehlgeschlagen:', error);
      toast.error('Excel-Export fehlgeschlagen. Bitte versuchen Sie es erneut.');
    }
  };

  return (
    <Button onClick={handleExport} variant="outline">
      <Download className="mr-2 h-4 w-4" />
      Excel Export
    </Button>
  );
}

function DownloadPDFButton({ valuationId }: { valuationId: number | null }) {
  const generateReportMutation = trpc.reports.generateDetailed.useMutation({
    onSuccess: (data) => {
      toast.success("PDF-Report erfolgreich erstellt!");
      // Open PDF in new tab
      window.open(data.fileUrl, "_blank");
    },
    onError: (error) => {
      toast.error(`Fehler: ${error.message}`);
    },
  });

  const handleDownload = () => {
    if (!valuationId) {
      toast.error("Bewertung muss zuerst gespeichert werden");
      return;
    }
    generateReportMutation.mutate({ valuationId });
  };

  return (
    <Button 
      size="lg" 
      className="gap-2"
      onClick={handleDownload}
      disabled={generateReportMutation.isPending || !valuationId}
    >
      {generateReportMutation.isPending ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          Erstelle PDF...
        </>
      ) : (
        <>
          <Download className="h-4 w-4" />
          PDF herunterladen
        </>
      )}
    </Button>
  );
}

interface QualityBadgeProps {
  quality: "excellent" | "good" | "fair" | "poor";
}

function QualityBadge({ quality }: QualityBadgeProps) {
  const config = {
    excellent: { label: "Hervorragend", variant: "default" as const, color: "bg-green-500" },
    good: { label: "Gut", variant: "secondary" as const, color: "bg-blue-500" },
    fair: { label: "Befriedigend", variant: "outline" as const, color: "bg-yellow-500" },
    poor: { label: "Schwach", variant: "destructive" as const, color: "bg-red-500" },
  };

  const { label, variant, color } = config[quality];

  return (
    <Badge variant={variant} className="gap-1">
      <div className={`w-2 h-2 rounded-full ${color}`} />
      {label}
    </Badge>
  );
}

// Time Series Charts Component
function TimeSeriesCharts({ valuationId }: { valuationId: number | null }) {
  const { data: timeSeriesData, isLoading } = trpc.valuations.getTimeSeriesData.useQuery(
    { valuationId: valuationId! },
    { enabled: !!valuationId }
  );
  
  console.log("[TimeSeriesCharts] valuationId:", valuationId);
  console.log("[TimeSeriesCharts] isLoading:", isLoading);
  console.log("[TimeSeriesCharts] timeSeriesData:", timeSeriesData);

  if (isLoading) {
    return (
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>3-Jahres-Vergleich</CardTitle>
          <CardDescription>Entwicklung der Kennzahlen über 3 Jahre</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </CardContent>
      </Card>
    );
  }

  // Temporarily disabled to debug
  // if (!timeSeriesData || timeSeriesData.length === 0) {
  //   return null;
  // }

  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle>3-Jahres-Vergleich</CardTitle>
        <CardDescription>Entwicklung der Kennzahlen über 3 Jahre</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Revenue Chart */}
          <div>
            <h4 className="text-sm font-medium mb-4">Umsatz</h4>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={timeSeriesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="year" />
                <YAxis tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(value: number) => `CHF ${value.toLocaleString("de-CH")}`} />
                <Legend />
                <Line type="monotone" dataKey="revenue" stroke={COLORS.primary} strokeWidth={2} name="Umsatz" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* EBITDA Chart */}
          <div>
            <h4 className="text-sm font-medium mb-4">EBITDA</h4>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={timeSeriesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="year" />
                <YAxis tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(value: number) => `CHF ${value.toLocaleString("de-CH")}`} />
                <Legend />
                <Line type="monotone" dataKey="ebitda" stroke={COLORS.chart2} strokeWidth={2} name="EBITDA" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Equity Ratio Chart */}
          <div>
            <h4 className="text-sm font-medium mb-4">Eigenkapitalquote</h4>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={timeSeriesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="year" />
                <YAxis tickFormatter={(value) => `${value}%`} />
                <Tooltip formatter={(value: number) => `${value}%`} />
                <Legend />
                <Line type="monotone" dataKey="equityRatio" stroke={COLORS.chart3} strokeWidth={2} name="Eigenkapitalquote" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Total Assets Chart */}
          <div>
            <h4 className="text-sm font-medium mb-4">Bilanzsumme</h4>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={timeSeriesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="year" />
                <YAxis tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(value: number) => `CHF ${value.toLocaleString("de-CH")}`} />
                <Legend />
                <Line type="monotone" dataKey="totalAssets" stroke={COLORS.chart4} strokeWidth={2} name="Bilanzsumme" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Forecast Section Component
function ForecastSection({ valuationId }: { valuationId: number | null }) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [forecastData, setForecastData] = useState<any>(null);
  
  const generateForecastMutation = trpc.forecast.generateWithInsights.useMutation({
    onSuccess: (data) => {
      setForecastData(data);
      setIsGenerating(false);
      toast.success("Prognose erfolgreich erstellt!");
    },
    onError: (error) => {
      setIsGenerating(false);
      toast.error(`Fehler: ${error.message}`);
    },
  });

  const handleGenerateForecast = () => {
    if (!valuationId) return;
    setIsGenerating(true);
    generateForecastMutation.mutate({ valuationId });
  };

  if (!forecastData && !isGenerating) {
    return (
      <Card className="mb-8 border-2 border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-6 w-6 text-primary" />
            KI-gestützte 3-Jahres-Prognose
          </CardTitle>
          <CardDescription>
            Erhalten Sie eine detaillierte Finanzprognose und KI-basierte Empfehlungen für Ihr Unternehmen
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleGenerateForecast} size="lg" className="w-full">
            <TrendingUp className="mr-2 h-5 w-5" />
            Prognose & Insights generieren
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (isGenerating) {
    return (
      <Card className="mb-8">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
          <p className="text-lg font-medium">KI-Analyse läuft...</p>
          <p className="text-sm text-muted-foreground">Dies kann bis zu 30 Sekunden dauern</p>
        </CardContent>
      </Card>
    );
  }

  const { forecast, aiInsights } = forecastData;

  // Prepare combined data for chart (historical + forecast)
  const combinedData = [
    ...forecast.historicalData.map((d: any) => ({
      year: d.year,
      revenue: d.revenue,
      ebitda: d.ebitda,
      type: 'Historisch',
    })),
    ...forecast.forecast.map((d: any) => ({
      year: d.year,
      revenue: d.revenue,
      ebitda: d.ebitda,
      type: 'Prognose',
    })),
  ];

  return (
    <div className="space-y-6 mb-8">
      {/* Forecast Charts */}
      <Card>
        <CardHeader>
          <CardTitle>3-Jahres-Finanzprognose</CardTitle>
          <CardDescription>
            Basierend auf historischen Daten und Wachstumstrends
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Revenue Forecast */}
            <div>
              <h4 className="text-sm font-medium mb-4">Umsatzentwicklung</h4>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={combinedData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="year" />
                  <YAxis tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`} />
                  <Tooltip formatter={(value: number) => `CHF ${value.toLocaleString("de-CH")}`} />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke={COLORS.primary} 
                    strokeWidth={2} 
                    name="Umsatz"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* EBITDA Forecast */}
            <div>
              <h4 className="text-sm font-medium mb-4">EBITDA-Entwicklung</h4>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={combinedData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="year" />
                  <YAxis tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`} />
                  <Tooltip formatter={(value: number) => `CHF ${value.toLocaleString("de-CH")}`} />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="ebitda" 
                    stroke={COLORS.chart2} 
                    strokeWidth={2} 
                    name="EBITDA"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Forecast Summary */}
          <div className="mt-6 p-4 bg-accent/50 rounded-lg">
            <h4 className="font-semibold mb-2">Prognose-Insights</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Durchschn. Wachstum</p>
                <p className="text-lg font-bold">{forecast.insights.averageGrowthRate}%</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">CAGR</p>
                <p className="text-lg font-bold">{forecast.insights.revenueCAGR}%</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">EBITDA-Margin</p>
                <p className="text-lg font-bold">{forecast.insights.ebitdaMarginTrend}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Finanzielle Gesundheit</p>
                <p className="text-lg font-bold capitalize">{forecast.insights.financialHealth}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* AI Insights Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Improvements */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-500" />
              Verbesserungsvorschläge
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {aiInsights.improvements.map((item: string, index: number) => (
                <li key={index} className="flex gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span className="text-sm">{item}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Industry Trends */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-blue-500" />
              Branchen-Trends
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {aiInsights.industryTrends.map((item: string, index: number) => (
                <li key={index} className="flex gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span className="text-sm">{item}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Urgent Topics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-yellow-500" />
              Dringende Themen
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {aiInsights.urgentTopics.map((item: string, index: number) => (
                <li key={index} className="flex gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span className="text-sm">{item}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Scaling Strategies */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-purple-500" />
              Skalierungsstrategien
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {aiInsights.scalingStrategies.map((item: string, index: number) => (
                <li key={index} className="flex gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span className="text-sm">{item}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Risks */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <XCircle className="h-5 w-5 text-red-500" />
              Risiken
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {aiInsights.risks.map((item: string, index: number) => (
                <li key={index} className="flex gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span className="text-sm">{item}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Opportunities */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-green-500" />
              Chancen
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {aiInsights.opportunities.map((item: string, index: number) => (
                <li key={index} className="flex gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span className="text-sm">{item}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function DetailedValuationResult() {
  const [, setLocation] = useLocation();
  const [match, params] = useRoute("/dashboard/detailed-valuation/result/:id");
  const valuationId = params?.id ? parseInt(params.id) : null;
  
  console.log("[DetailedValuationResult] params:", params);
  console.log("[DetailedValuationResult] valuationId:", valuationId);

  const { data: valuation, isLoading, error } = trpc.valuations.getById.useQuery(
    { id: valuationId! },
    { enabled: !!valuationId }
  );

  useEffect(() => {
    if (error) {
      toast.error("Fehler beim Laden der Bewertung");
      setLocation("/dashboard");
    }
  }, [error, setLocation]);

  if (isLoading || !valuation) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">Bewertung wird geladen...</p>
        </div>
      </div>
    );
  }

  // Parse details JSON
  const details = typeof valuation.details === 'string' 
    ? JSON.parse(valuation.details) 
    : valuation.details as any;
  
  // Handle both metrics and ratios (backend uses 'ratios')
  const metrics = details?.ratios || details?.metrics || {
    currentRatio: 0,
    quickRatio: 0,
    cashRatio: 0,
    equityRatio: 0,
    debtToEquity: 0,
    currentAssets: 0,
    fixedAssets: 0,
  };
  const adjustments = details?.adjustments || [];

  // Prepare chart data
  const balanceStructureData = [
    { name: "Umlaufvermögen", value: metrics.currentAssets || 0 },
    { name: "Anlagevermögen", value: metrics.fixedAssets || 0 },
  ];

  const capitalStructureData = [
    { name: "Eigenkapital", value: metrics.totalEquity || 0 },
    { name: "Fremdkapital", value: metrics.totalLiabilities || 0 },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4">
          <nav className="flex items-center justify-between h-16">
            <Link href="/dashboard">
              <div className="text-2xl font-bold bg-gradient-to-r from-primary via-chart-2 to-chart-3 bg-clip-text text-transparent cursor-pointer">
                Capvero
              </div>
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm" className="mb-6">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Zurück zum Dashboard
            </Button>
          </Link>

          {/* Hero Section */}
          <div className="mb-8">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-4xl font-bold mb-2">{valuation.companyName}</h1>
                <p className="text-muted-foreground">
                  Detaillierte Bewertung • {new Date(valuation.createdAt).toLocaleDateString("de-CH")}
                </p>
              </div>
              <div className="flex gap-2">
                <ExcelExportButton valuation={valuation} details={details} />
                <DownloadPDFButton valuationId={valuationId} />
              </div>
            </div>
          </div>

          {/* Valuation Summary */}
          <Card className="mb-8 border-2 border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="h-6 w-6 text-green-500" />
                Unternehmenswert
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-6">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground mb-2">Minimum</p>
                  <p className="text-2xl font-bold text-muted-foreground">
                    CHF {(details?.recommendation?.minValue || valuation.valuationMin || 0).toLocaleString("de-CH")}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-muted-foreground mb-2">Empfohlener Wert</p>
                  <p className="text-5xl font-bold bg-gradient-to-r from-primary via-chart-2 to-chart-3 bg-clip-text text-transparent">
                    CHF {(details?.recommendation?.targetValue || valuation.valuation).toLocaleString("de-CH")}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-muted-foreground mb-2">Maximum</p>
                  <p className="text-2xl font-bold text-muted-foreground">
                    CHF {(details?.recommendation?.maxValue || valuation.valuationMax || 0).toLocaleString("de-CH")}
                  </p>
                </div>
              </div>

              <Separator className="my-6" />

              <div className="space-y-2">
                <h4 className="font-semibold">Empfehlung:</h4>
                <p className="text-muted-foreground">{details?.recommendation || 'Keine Empfehlung verfügbar'}</p>
              </div>
            </CardContent>
          </Card>

          {/* Financial Metrics Dashboard */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            {/* Liquidity */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center justify-between">
                  Liquidität
                  <QualityBadge quality={metrics.liquidityQuality} />
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm text-muted-foreground">Current Ratio</span>
                    <span className="font-semibold">{(metrics.currentRatio || 0).toFixed(2)}</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary"
                      style={{ width: `${Math.min((metrics.currentRatio / 3) * 100, 100)}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm text-muted-foreground">Quick Ratio</span>
                    <span className="font-semibold">{(metrics.quickRatio || 0).toFixed(2)}</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-chart-2"
                      style={{ width: `${Math.min((metrics.quickRatio / 2) * 100, 100)}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm text-muted-foreground">Cash Ratio</span>
                    <span className="font-semibold">{(metrics.cashRatio || 0).toFixed(2)}</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-chart-3"
                      style={{ width: `${Math.min((metrics.cashRatio / 1) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Solvency */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center justify-between">
                  Solvenz
                  <QualityBadge quality={metrics.solvencyQuality} />
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm text-muted-foreground">Eigenkapitalquote</span>
                    <span className="font-semibold">{((metrics.equityRatio || 0) * 100).toFixed(1)}%</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-primary" style={{ width: `${metrics.equityRatio * 100}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm text-muted-foreground">Debt-to-Equity</span>
                    <span className="font-semibold">{(metrics.debtToEquity || 0).toFixed(2)}</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-chart-2"
                      style={{ width: `${Math.min((1 / (metrics.debtToEquity + 1)) * 100, 100)}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm text-muted-foreground">Working Capital</span>
                    <span className="font-semibold">
                      CHF {metrics.workingCapital.toLocaleString("de-CH")}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {metrics.workingCapital > 0 ? "Positiv" : "Negativ"}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Asset Quality */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center justify-between">
                  Asset-Qualität
                  <QualityBadge quality={metrics.assetQuality} />
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm text-muted-foreground">Umlaufvermögen</span>
                    <span className="font-semibold">
                      CHF {(metrics.currentAssets || 0).toLocaleString("de-CH")}
                    </span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm text-muted-foreground">Anlagevermögen</span>
                    <span className="font-semibold">
                      CHF {(metrics.fixedAssets || 0).toLocaleString("de-CH")}
                    </span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm text-muted-foreground">Total Assets</span>
                    <span className="font-semibold">
                      CHF {((metrics.currentAssets || 0) + (metrics.fixedAssets || 0)).toLocaleString("de-CH")}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts Section */}
          <div className="mb-8">
            {/* Balance Structure */}
            <Card>
              <CardHeader>
                <CardTitle>Bilanz-Struktur</CardTitle>
                <CardDescription>Verteilung Aktiven und Passiven</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-8">
                  <div>
                    <h4 className="text-base font-semibold mb-4 text-center">Aktiven</h4>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={balanceStructureData}
                          cx="50%"
                          cy="50%"
                          innerRadius={70}
                          outerRadius={120}
                          fill="#8884d8"
                          dataKey="value"
                          label={(entry) => entry.name}
                          labelLine={true}
                        >
                          {balanceStructureData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={index === 0 ? COLORS.primary : COLORS.chart2} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value: number) => `CHF ${value.toLocaleString("de-CH")}`} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div>
                    <h4 className="text-base font-semibold mb-4 text-center">Passiven</h4>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={capitalStructureData}
                          cx="50%"
                          cy="50%"
                          innerRadius={70}
                          outerRadius={120}
                          fill="#8884d8"
                          dataKey="value"
                          label={(entry) => entry.name}
                        >
                          {capitalStructureData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={index === 0 ? COLORS.chart3 : COLORS.chart4} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value: number) => `CHF ${value.toLocaleString("de-CH")}`} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Time Series Charts - 3-Jahres-Vergleich */}
          <TimeSeriesCharts valuationId={valuationId} />

          {/* KI-Prognose & Insights */}
          <ForecastSection valuationId={valuationId} />

          {/* Valuation Adjustments */}
          {adjustments && adjustments.length > 0 && (
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Bewertungsanpassungen</CardTitle>
                <CardDescription>Faktoren, die den Unternehmenswert beeinflussen</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {adjustments.map((adj: any, index: number) => (
                    <div
                      key={index}
                      className="flex items-start gap-3 p-3 rounded-lg bg-accent/50"
                    >
                      {adj.impact > 0 ? (
                        <TrendingUp className="h-5 w-5 text-green-500 mt-0.5" />
                      ) : (
                        <TrendingDown className="h-5 w-5 text-red-500 mt-0.5" />
                      )}
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium">{adj.factor}</span>
                          <span
                            className={`font-semibold ${adj.impact > 0 ? "text-green-600" : "text-red-600"}`}
                          >
                            {adj.impact > 0 ? "+" : ""}
                            {(adj.impact * 100).toFixed(1)}%
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">{adj.reasoning}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Valuation Basis */}
          <Card>
            <CardHeader>
              <CardTitle>Bewertungsgrundlage</CardTitle>
              <CardDescription>Wie wurde der Unternehmenswert berechnet?</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="prose prose-sm max-w-none">
                <p className="text-muted-foreground whitespace-pre-line">
                  {details?.explanation || 'Die Bewertung basiert auf einer umfassenden Analyse der Bilanz- und Finanzkennzahlen des Unternehmens.'}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
