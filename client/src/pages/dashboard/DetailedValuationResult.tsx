import { useEffect } from "react";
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
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

const COLORS = {
  primary: "hsl(var(--primary))",
  chart2: "hsl(var(--chart-2))",
  chart3: "hsl(var(--chart-3))",
  chart4: "hsl(var(--chart-4))",
  chart5: "hsl(var(--chart-5))",
};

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

export default function DetailedValuationResult() {
  const [, setLocation] = useLocation();
  const [match, params] = useRoute("/dashboard/detailed-valuation/result/:id");
  const valuationId = params?.id ? parseInt(params.id) : null;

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
  const methodsData = [
    { name: "EBITDA", value: details?.methods?.ebitda?.value || 0 },
    { name: "DCF", value: details?.methods?.dcf?.value || 0 },
    { name: "Marktwert", value: details?.methods?.market?.value || 0 },
    { name: "Substanzwert", value: details?.methods?.substance?.value || 0 },
    { name: "Praktiker", value: details?.methods?.practitioners?.value || 0 },
  ];

  const balanceStructureData = [
    { name: "Umlaufvermögen", value: metrics.currentAssets || 0 },
    { name: "Anlagevermögen", value: metrics.fixedAssets || 0 },
  ];

  const capitalStructureData = [
    { name: "Eigenkapital", value: metrics.equity || 0 },
    { name: "Fremdkapital", value: metrics.totalDebt || 0 },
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
              <Button size="lg" className="gap-2">
                <Download className="h-4 w-4" />
                PDF herunterladen
              </Button>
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
                <p className="text-muted-foreground">{details?.recommendation?.reasoning || 'Keine Empfehlung verfügbar'}</p>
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
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {/* Methods Comparison */}
            <Card>
              <CardHeader>
                <CardTitle>Bewertungsmethoden im Vergleich</CardTitle>
                <CardDescription>Unternehmenswert nach verschiedenen Methoden</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={methodsData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip
                      formatter={(value: number) => `CHF ${value.toLocaleString("de-CH")}`}
                    />
                    <Bar dataKey="value" fill={COLORS.primary} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Balance Structure */}
            <Card>
              <CardHeader>
                <CardTitle>Bilanz-Struktur</CardTitle>
                <CardDescription>Verteilung Aktiven und Passiven</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-medium mb-2 text-center">Aktiven</h4>
                    <ResponsiveContainer width="100%" height={200}>
                      <PieChart>
                        <Pie
                          data={balanceStructureData}
                          cx="50%"
                          cy="50%"
                          innerRadius={40}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                          label={(entry) => entry.name}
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
                    <h4 className="text-sm font-medium mb-2 text-center">Passiven</h4>
                    <ResponsiveContainer width="100%" height={200}>
                      <PieChart>
                        <Pie
                          data={capitalStructureData}
                          cx="50%"
                          cy="50%"
                          innerRadius={40}
                          outerRadius={80}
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

          {/* Methods Details */}
          <Card>
            <CardHeader>
              <CardTitle>Detaillierte Methodenanalyse</CardTitle>
              <CardDescription>Bewertung und Argumentation für jede Methode</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {details?.methods && Object.entries(details.methods).map(([key, method]: [string, any]) => (
                <div key={key} className="border-l-4 border-primary pl-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-lg">{method.name}</h4>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-primary">
                        CHF {method.value.toLocaleString("de-CH")}
                      </p>
                      <p className="text-sm text-muted-foreground">Gewichtung: {(method.weight * 100)}%</p>
                    </div>
                  </div>
                  <p className="text-muted-foreground">{method.reasoning}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
