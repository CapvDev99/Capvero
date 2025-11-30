import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Zap, FileText, CheckCircle2 } from "lucide-react";
import { Link, useLocation } from "wouter";

export default function ValuationModeSelection() {
  const [, setLocation] = useLocation();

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
        <div className="max-w-5xl mx-auto">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm" className="mb-6">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Zurück zum Dashboard
            </Button>
          </Link>

          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold mb-4">Bewertungsmodus wählen</h1>
            <p className="text-muted-foreground text-lg">
              Wählen Sie den passenden Modus für Ihre Unternehmensbewertung
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Quick Mode */}
            <Card className="relative hover:border-primary transition-all hover:shadow-lg">
              <div className="absolute top-4 right-4">
                <Badge variant="secondary">Empfohlen für Erstbewertung</Badge>
              </div>
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-3 rounded-lg bg-primary/10">
                    <Zap className="h-8 w-8 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-2xl">Schnelle Bewertung</CardTitle>
                    <CardDescription>5 Minuten</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-6">
                  Für eine erste Einschätzung des Unternehmenswerts mit wenigen Kerndaten.
                  Ideal für schnelle Orientierung und Verhandlungsvorbereitung.
                </p>

                <div className="space-y-3 mb-6">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 text-chart-2 mt-0.5 flex-shrink-0" />
                    <span className="text-sm">Nur 5 Eingabefelder (Umsatz, EBITDA, Gewinn, Vermögen, Verbindlichkeiten)</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 text-chart-2 mt-0.5 flex-shrink-0" />
                    <span className="text-sm">Alle 5 Bewertungsmethoden automatisch</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 text-chart-2 mt-0.5 flex-shrink-0" />
                    <span className="text-sm">Gewichteter Durchschnitt mit Preisempfehlung</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 text-chart-2 mt-0.5 flex-shrink-0" />
                    <span className="text-sm">PDF-Report mit Zusammenfassung</span>
                  </div>
                </div>

                <Button 
                  className="w-full" 
                  size="lg"
                  onClick={() => setLocation("/dashboard/comprehensive-valuation")}
                >
                  Schnelle Bewertung starten
                </Button>
              </CardContent>
            </Card>

            {/* Detailed Mode */}
            <Card className="relative hover:border-primary transition-all hover:shadow-lg border-2">
              <div className="absolute top-4 right-4">
                <Badge>Präzise Bewertung</Badge>
              </div>
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-3 rounded-lg bg-chart-2/10">
                    <FileText className="h-8 w-8 text-chart-2" />
                  </div>
                  <div>
                    <CardTitle className="text-2xl">Detaillierte Bewertung</CardTitle>
                    <CardDescription>15-20 Minuten</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-6">
                  Für eine präzise Bewertung mit vollständiger Bilanzanalyse.
                  Ideal für Due Diligence, Verkaufsvorbereitung und Finanzierung.
                </p>

                <div className="space-y-3 mb-6">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 text-chart-2 mt-0.5 flex-shrink-0" />
                    <span className="text-sm">Vollständige Bilanz (Aktiven & Passiven)</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 text-chart-2 mt-0.5 flex-shrink-0" />
                    <span className="text-sm">3 Jahre historische Daten</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 text-chart-2 mt-0.5 flex-shrink-0" />
                    <span className="text-sm">PDF/Excel/CSV-Upload oder manuelle Eingabe</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 text-chart-2 mt-0.5 flex-shrink-0" />
                    <span className="text-sm">Erweiterte Finanzanalyse (Liquidität, Verschuldung, Working Capital)</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 text-chart-2 mt-0.5 flex-shrink-0" />
                    <span className="text-sm">Umfassender PDF-Report mit detaillierter Argumentation</span>
                  </div>
                </div>

                <Button 
                  className="w-full" 
                  size="lg"
                  variant="default"
                  onClick={() => setLocation("/dashboard/detailed-valuation")}
                >
                  Detaillierte Bewertung starten
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Info Box */}
          <Card className="mt-8 bg-muted/50">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div className="p-2 rounded-lg bg-primary/10">
                  <FileText className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Nicht sicher welcher Modus?</h3>
                  <p className="text-sm text-muted-foreground">
                    Starten Sie mit der <strong>Schnellen Bewertung</strong> für eine erste Einschätzung. 
                    Sie können jederzeit eine <strong>Detaillierte Bewertung</strong> durchführen, 
                    wenn Sie präzisere Ergebnisse benötigen oder Ihre vollständige Bilanz vorliegen haben.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
