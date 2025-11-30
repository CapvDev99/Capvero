import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, TrendingUp, FileText, Download, CheckCircle2, AlertCircle } from "lucide-react";
import { Link, useLocation, useSearch } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

function DownloadPDFButton({ valuationId }: { valuationId: number | null }) {
  const generateReportMutation = trpc.reports.generateComprehensive.useMutation({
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
      className="w-full" 
      size="lg"
      onClick={handleDownload}
      disabled={generateReportMutation.isPending || !valuationId}
    >
      {generateReportMutation.isPending ? (
        <>
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
          Erstelle PDF...
        </>
      ) : (
        <>
          <Download className="mr-2 h-4 w-4" />
          PDF-Report herunterladen
        </>
      )}
    </Button>
  );
}

interface MethodResult {
  name: string;
  value: number;
  weight: number;
  confidence: "high" | "medium" | "low";
  reasoning: string;
}

interface ComprehensiveResultData {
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

export default function ComprehensiveResult() {
  const search = useSearch();
  const [, setLocation] = useLocation();
  const [result, setResult] = useState<ComprehensiveResultData | null>(null);
  const [valuationId, setValuationId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const calculateMutation = trpc.valuations.calculateComprehensive.useMutation({
    onSuccess: (data: any) => {
      setResult(data);
      setValuationId(data.valuationId);
      setLoading(false);
      toast.success("Bewertung erfolgreich berechnet!");
    },
    onError: (error) => {
      toast.error(`Fehler: ${error.message}`);
      setLoading(false);
    },
  });

  useEffect(() => {
    const params = new URLSearchParams(search);
    const dataParam = params.get("data");
    if (dataParam) {
      try {
        const inputData = JSON.parse(decodeURIComponent(dataParam));
        // Trigger calculation
        calculateMutation.mutate(inputData);
      } catch (error) {
        toast.error("Fehler beim Laden der Daten");
        setLocation("/dashboard");
      }
    } else {
      setLocation("/dashboard");
    }
  }, [search]);

  if (loading || !result) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Berechne alle 5 Bewertungsmethoden...</p>
        </div>
      </div>
    );
  }

  const formatCurrency = (value: number) => `CHF ${value.toLocaleString("de-CH")}`;
  const getConfidenceBadge = (confidence: string) => {
    const variants = {
      high: "default",
      medium: "secondary",
      low: "outline",
    } as const;
    const labels = {
      high: "Hoch",
      medium: "Mittel",
      low: "Niedrig",
    };
    return (
      <Badge variant={variants[confidence as keyof typeof variants]}>
        {labels[confidence as keyof typeof labels]}
      </Badge>
    );
  };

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
            <Button variant="ghost" size="sm" className="mb-4">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Zurück zum Dashboard
            </Button>
          </Link>

          {/* Main Result Card */}
          <Card className="mb-8">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-3xl mb-2">{result.companyName}</CardTitle>
                  <CardDescription className="text-lg">
                    Umfassende Bewertung mit allen 5 Methoden
                  </CardDescription>
                </div>
                <TrendingUp className="h-12 w-12 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="bg-gradient-to-br from-primary/10 to-chart-2/10 rounded-lg p-8">
                <div className="grid md:grid-cols-3 gap-6 text-center">
                  <div>
                    <div className="text-sm text-muted-foreground mb-2">Minimum</div>
                    <div className="text-2xl font-bold text-primary">
                      {formatCurrency(result.recommendedPrice.min)}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground mb-2">Empfohlener Preis</div>
                    <div className="text-4xl font-bold text-primary">
                      {formatCurrency(result.recommendedPrice.target)}
                    </div>
                    <div className="mt-2">
                      {getConfidenceBadge(result.overallConfidence)}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground mb-2">Maximum</div>
                    <div className="text-2xl font-bold text-primary">
                      {formatCurrency(result.recommendedPrice.max)}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Methods Comparison */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Bewertungsmethoden im Vergleich</CardTitle>
              <CardDescription>
                Alle 5 Methoden wurden angewendet und gewichtet
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {result.methods.map((method, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                          <h4 className="font-semibold text-lg">{method.name}</h4>
                          {getConfidenceBadge(method.confidence)}
                          <Badge variant="outline">Gewichtung: {(method.weight * 100).toFixed(0)}%</Badge>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-primary">
                          {formatCurrency(method.value)}
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {method.reasoning}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recommendation */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-chart-2" />
                Unsere Empfehlung
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="prose prose-sm max-w-none text-foreground">
                {result.recommendation.split('\n\n').map((paragraph, index) => (
                  <p key={index} className="mb-4 leading-relaxed">
                    {paragraph}
                  </p>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Key Insights */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-chart-3" />
                Wichtige Erkenntnisse
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {result.keyInsights.map((insight, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-chart-2 mt-0.5 flex-shrink-0" />
                    <span className="text-sm leading-relaxed">{insight}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="hover:border-primary transition-colors">
              <CardHeader>
                <FileText className="h-8 w-8 text-primary mb-2" />
                <CardTitle>Umfassender PDF-Report</CardTitle>
                <CardDescription>
                  Detaillierter Report mit allen Methoden, Argumentationen und Empfehlungen
                </CardDescription>
              </CardHeader>
              <CardContent>
                <DownloadPDFButton valuationId={valuationId} />
              </CardContent>
            </Card>

            <Card className="hover:border-primary transition-colors">
              <CardHeader>
                <TrendingUp className="h-8 w-8 text-chart-2 mb-2" />
                <CardTitle>Neue Bewertung</CardTitle>
                <CardDescription>
                  Erstellen Sie eine weitere Bewertung oder vergleichen Sie verschiedene Szenarien
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/dashboard/comprehensive-valuation">
                  <Button className="w-full" size="lg" variant="outline">
                    Neue Bewertung starten
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
