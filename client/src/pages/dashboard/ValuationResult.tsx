import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, FileText, TrendingUp, Download, Sparkles } from "lucide-react";
import { Link, useLocation, useSearch } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function ValuationResult() {
  const search = useSearch();
  const [, setLocation] = useLocation();
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    const params = new URLSearchParams(search);
    const dataParam = params.get("data");
    if (dataParam) {
      try {
        const parsed = JSON.parse(decodeURIComponent(dataParam));
        setResult(parsed);
      } catch (error) {
        toast.error("Fehler beim Laden der Bewertung");
        setLocation("/dashboard");
      }
    } else {
      setLocation("/dashboard");
    }
  }, [search, setLocation]);

  if (!result) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const formatCurrency = (value: number) => {
    return `CHF ${value.toLocaleString("de-CH")}`;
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
        <div className="max-w-4xl mx-auto">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm" className="mb-4">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Zurück zum Dashboard
            </Button>
          </Link>

          {/* Result Card */}
          <Card className="mb-6">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-3xl mb-2">Bewertungsergebnis</CardTitle>
                  <CardDescription className="text-lg">
                    {getMethodName(result.method)}
                  </CardDescription>
                </div>
                <TrendingUp className="h-12 w-12 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="bg-gradient-to-br from-primary/10 to-chart-2/10 rounded-lg p-8 text-center">
                <div className="text-sm text-muted-foreground mb-2">Unternehmenswert</div>
                <div className="text-5xl font-bold text-primary mb-4">
                  {formatCurrency(getMainValue(result))}
                </div>
                {result.valuationMin && result.valuationMax && (
                  <div className="text-sm text-muted-foreground">
                    Bandbreite: {formatCurrency(result.valuationMin)} - {formatCurrency(result.valuationMax)}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Details */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Bewertungsdetails</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {renderMethodDetails(result)}
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="cursor-pointer hover:border-primary transition-colors">
              <CardHeader>
                <Sparkles className="h-8 w-8 text-chart-2 mb-2" />
                <CardTitle>KI-Prognose erstellen</CardTitle>
                <CardDescription>
                  5-Jahres-Finanzprognose mit Risiko-Assessment
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full" variant="outline">
                  <Sparkles className="mr-2 h-4 w-4" />
                  Prognose generieren
                </Button>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:border-primary transition-colors">
              <CardHeader>
                <FileText className="h-8 w-8 text-chart-3 mb-2" />
                <CardTitle>PDF-Report</CardTitle>
                <CardDescription>
                  Professioneller Report im Schweizer Standard
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full" variant="outline">
                  <Download className="mr-2 h-4 w-4" />
                  PDF herunterladen
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* New Valuation */}
          <div className="mt-8 text-center">
            <Link href="/dashboard/new-valuation">
              <Button size="lg">
                Neue Bewertung erstellen
              </Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

function getMethodName(method: string): string {
  const names: Record<string, string> = {
    EBITDA: "EBITDA-Methode",
    DCF: "DCF-Methode",
    MARKET: "Marktwertmethode",
    SUBSTANCE: "Substanzwertmethode",
    PRACTITIONERS: "Praktikermethode",
  };
  return names[method] || method;
}

function getMainValue(result: any): number {
  switch (result.method) {
    case "EBITDA":
      return result.valuationAvg;
    case "DCF":
      return result.enterpriseValue;
    case "MARKET":
      return result.averageValuation;
    case "SUBSTANCE":
      return result.substanceValue;
    case "PRACTITIONERS":
      return result.practitionersValue;
    default:
      return 0;
  }
}

function renderMethodDetails(result: any) {
  const formatCurrency = (value: number) => `CHF ${value.toLocaleString("de-CH")}`;

  switch (result.method) {
    case "EBITDA":
      return (
        <>
          <DetailRow label="EBITDA" value={formatCurrency(result.adjustedEBITDA)} />
          <DetailRow label="Multiple" value={`${result.multiple}x`} />
          <DetailRow label="Branche" value={result.details?.industry || "N/A"} />
          <DetailRow label="Bewertung (Min)" value={formatCurrency(result.valuationMin)} />
          <DetailRow label="Bewertung (Durchschnitt)" value={formatCurrency(result.valuationAvg)} />
          <DetailRow label="Bewertung (Max)" value={formatCurrency(result.valuationMax)} />
        </>
      );

    case "DCF":
      return (
        <>
          <DetailRow label="Diskontierte Cash Flows" value={formatCurrency(result.sumDiscountedCF)} />
          <DetailRow label="Terminal Value" value={formatCurrency(result.terminalValue)} />
          <DetailRow label="Diskontierter Terminal Value" value={formatCurrency(result.discountedTerminalValue)} />
          <DetailRow label="Enterprise Value" value={formatCurrency(result.enterpriseValue)} />
          <DetailRow label="Wachstumsrate" value={result.details?.assumptions?.growthRate || "N/A"} />
          <DetailRow label="Diskontierungssatz" value={result.details?.assumptions?.discountRate || "N/A"} />
        </>
      );

    case "MARKET":
      return (
        <>
          <DetailRow label="Revenue Valuation" value={formatCurrency(result.revenueValuation)} />
          <DetailRow label="EBITDA Valuation" value={formatCurrency(result.ebitdaValuation)} />
          <DetailRow label="Durchschnitt" value={formatCurrency(result.averageValuation)} />
          <DetailRow label="Branche" value={result.details?.industry || "N/A"} />
          <DetailRow label="Unternehmensgröße" value={result.details?.size || "N/A"} />
        </>
      );

    case "SUBSTANCE":
      return (
        <>
          <DetailRow label="Gesamtvermögen" value={formatCurrency(result.totalAssets)} />
          <DetailRow label="Gesamtverbindlichkeiten" value={formatCurrency(result.totalLiabilities)} />
          <DetailRow label="Substanzwert" value={formatCurrency(result.substanceValue)} />
        </>
      );

    case "PRACTITIONERS":
      return (
        <>
          <DetailRow label="Ertragswert" value={formatCurrency(result.earningsValue)} />
          <DetailRow label="Substanzwert" value={formatCurrency(result.substanceValue)} />
          <DetailRow label="Praktikerwert" value={formatCurrency(result.practitionersValue)} />
          <DetailRow label="Normalisierter Gewinn" value={formatCurrency(result.normalizedProfit)} />
          <DetailRow label="Gewichtung Ertragswert" value={result.weighting?.earningsValue || "N/A"} />
          <DetailRow label="Gewichtung Substanzwert" value={result.weighting?.substanceValue || "N/A"} />
        </>
      );

    default:
      return <p className="text-muted-foreground">Keine Details verfügbar</p>;
  }
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-2 border-b last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}
