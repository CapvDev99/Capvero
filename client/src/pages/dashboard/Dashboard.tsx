import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { 
  Calculator, 
  TrendingUp, 
  FileText, 
  Plus,
  ArrowRight,
  Loader2
} from "lucide-react";
import { Link, useLocation } from "wouter";

export default function Dashboard() {
  const { user, loading: authLoading, logout } = useAuth();
  const [, setLocation] = useLocation();

  // Fetch user's valuations
  const { data: valuations, isLoading: valuationsLoading } = trpc.valuations.list.useQuery();
  
  // PDF download mutations
  const generateDetailedPdf = trpc.reports.generateDetailed.useMutation();
  const generateComprehensivePdf = trpc.reports.generateComprehensive.useMutation();

  const handlePdfDownload = async (valuationId: number, mode: string) => {
    try {
      let result;
      if (mode === "DETAILED") {
        result = await generateDetailedPdf.mutateAsync({ valuationId });
      } else {
        result = await generateComprehensivePdf.mutateAsync({ valuationId });
      }
      
      // Open PDF in new tab
      if (result?.fileUrl) {
        window.open(result.fileUrl, "_blank");
      }
    } catch (error) {
      console.error("PDF-Download fehlgeschlagen:", error);
      alert("PDF-Download fehlgeschlagen. Bitte versuchen Sie es erneut.");
    }
  };

  if (authLoading || valuationsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    setLocation("/");
    return null;
  }

  const recentValuations = valuations?.slice(0, 5) || [];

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
            
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">
                {user.name || user.email}
              </span>
              <Button variant="ghost" size="sm" onClick={() => logout()}>
                Logout
              </Button>
            </div>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">
            Willkommen zurück, {user.name?.split(" ")[0] || "User"}!
          </h1>
          <p className="text-muted-foreground">
            Erstellen Sie neue Bewertungen oder verwalten Sie bestehende.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-4 gap-6 mb-12">
          <Link href="/dashboard/valuation-mode">
            <Card className="cursor-pointer hover:border-primary transition-colors">
              <CardHeader>
                <Calculator className="h-10 w-10 text-primary mb-2" />
                <CardTitle>Neue Bewertung</CardTitle>
                <CardDescription>
                  Starten Sie eine neue Unternehmensbewertung
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full">
                  <Plus className="mr-2 h-4 w-4" />
                  Bewertung erstellen
                </Button>
              </CardContent>
            </Card>
          </Link>

          <Link href="/dashboard/compare">
            <Card className="cursor-pointer hover:border-primary transition-colors">
              <CardHeader>
                <TrendingUp className="h-10 w-10 text-chart-2 mb-2" />
                <CardTitle>Vergleichen</CardTitle>
                <CardDescription>
                  Bewertungen side-by-side vergleichen
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="w-full">
                  Vergleich starten
                </Button>
              </CardContent>
            </Card>
          </Link>

          <Card>
            <CardHeader>
              <TrendingUp className="h-10 w-10 text-chart-2 mb-2" />
              <CardTitle>Bewertungen</CardTitle>
              <CardDescription>
                Ihre bisherigen Bewertungen
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">
                {valuations?.length || 0}
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                Gesamt erstellt
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <FileText className="h-10 w-10 text-chart-3 mb-2" />
              <CardTitle>Reports</CardTitle>
              <CardDescription>
                Generierte PDF-Reports
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">
                {valuations?.length || 0}
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                Verfügbar zum Download
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Valuations */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Letzte Bewertungen</h2>
            {valuations && valuations.length > 5 && (
              <Link href="/dashboard/valuation-mode">              <Button variant="ghost">
                  Alle anzeigen
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            )}
          </div>

          {recentValuations.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Calculator className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Noch keine Bewertungen</h3>
                <p className="text-muted-foreground mb-6">
                  Erstellen Sie Ihre erste Unternehmensbewertung
                </p>
                <Link href="/dashboard/valuation-mode">
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Erste Bewertung erstellen
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {recentValuations.map((valuation) => (
                <Card key={valuation.id} className="hover:border-primary/50 transition-colors">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle>{valuation.companyName}</CardTitle>
                        <CardDescription>
                          {getMethodName(valuation.method, valuation.mode)} • {" "}
                          {new Date(valuation.createdAt).toLocaleDateString("de-CH")}
                        </CardDescription>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-primary">
                          CHF {valuation.valuation.toLocaleString("de-CH")}
                        </div>
                        {valuation.valuationMin && valuation.valuationMax && (
                          <div className="text-xs text-muted-foreground">
                            {valuation.valuationMin.toLocaleString("de-CH")} - {" "}
                            {valuation.valuationMax.toLocaleString("de-CH")}
                          </div>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex gap-2">
                      <Link href={getDetailsUrl(valuation)}>
                        <Button variant="outline" size="sm">
                          Details anzeigen
                        </Button>
                      </Link>
                      <Button variant="ghost" size="sm" onClick={() => handlePdfDownload(valuation.id, valuation.mode)}>
                        <FileText className="mr-2 h-4 w-4" />
                        PDF Download
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function getMethodName(method: string, mode?: string): string {
  // Detailed valuations show "Detaillierte Bewertung" regardless of method
  if (mode === "DETAILED") {
    return "Detaillierte Bewertung";
  }
  
  const names: Record<string, string> = {
    EBITDA: "EBITDA-Methode",
    DCF: "DCF-Methode",
    MARKET: "Marktwertmethode",
    SUBSTANCE: "Substanzwertmethode",
    PRACTITIONERS: "Praktikermethode",
    COMPREHENSIVE: "Umfassende Bewertung",
  };
  return names[method] || method;
}

function getDetailsUrl(valuation: any): string {
  // Check if it's a detailed valuation (has mode field)
  if (valuation.mode === "DETAILED") {
    return `/dashboard/detailed-valuation/result/${valuation.id}`;
  }
  // For COMPREHENSIVE valuations
  if (valuation.method === "COMPREHENSIVE") {
    return `/dashboard/comprehensive-result?id=${valuation.id}`;
  }
  // For single-method valuations (EBITDA, DCF, etc.)
  return `/dashboard/result/${valuation.method.toLowerCase()}?id=${valuation.id}`;
}


