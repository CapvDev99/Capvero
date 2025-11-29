import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getLoginUrl } from "@/const";
import { 
  Calculator, 
  TrendingUp, 
  FileText, 
  Sparkles, 
  CheckCircle,
  ArrowRight,
  BarChart3,
  Shield,
  Zap
} from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 bg-background/95 backdrop-blur-sm border-b z-50">
        <div className="container mx-auto px-4">
          <nav className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="text-2xl font-bold bg-gradient-to-r from-primary via-chart-2 to-chart-3 bg-clip-text text-transparent">
                Capvero
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              {isAuthenticated ? (
                <Link href="/dashboard">
                  <Button>
                    Dashboard
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              ) : (
                <>
                  <a href={getLoginUrl()}>
                    <Button variant="ghost">Login</Button>
                  </a>
                  <a href={getLoginUrl()}>
                    <Button>
                      Kostenlos starten
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </a>
                </>
              )}
            </div>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 bg-gradient-to-br from-background via-primary/5 to-chart-2/5">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Sparkles className="h-4 w-4" />
              KI-gestützte Unternehmensbewertung
            </div>
            
            <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
              Digitaler Leitfaden für{" "}
              <span className="bg-gradient-to-r from-primary to-chart-2 bg-clip-text text-transparent">
                Unternehmensnachfolge
              </span>
            </h1>
            
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Professionelle Unternehmensbewertung mit 5 anerkannten Methoden und KI-gestützten 
              Prognosen. Für erfolgreiche Unternehmensübergaben in der Schweiz.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {isAuthenticated ? (
                <Link href="/dashboard">
                  <Button size="lg" className="text-lg px-8">
                    Zum Dashboard
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
              ) : (
                <>
                  <a href={getLoginUrl()}>
                    <Button size="lg" className="text-lg px-8">
                      Kostenlos starten
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </a>
                  <Button size="lg" variant="outline" className="text-lg px-8">
                    Mehr erfahren
                  </Button>
                </>
              )}
            </div>

            <div className="mt-12 flex items-center justify-center gap-8 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-chart-2" />
                <span>5 Bewertungsmethoden</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-chart-2" />
                <span>KI-Prognosen</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-chart-2" />
                <span>PDF-Reports</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Professionelle Bewertungsmethoden
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Nutzen Sie bewährte Schweizer Standards für präzise Unternehmensbewertungen
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <Calculator className="h-10 w-10 text-primary mb-2" />
                <CardTitle>EBITDA-Methode</CardTitle>
                <CardDescription>
                  Multiple-basierte Bewertung mit branchenspezifischen Faktoren
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <TrendingUp className="h-10 w-10 text-chart-2 mb-2" />
                <CardTitle>DCF-Methode</CardTitle>
                <CardDescription>
                  Zukunftsorientierte Bewertung mit diskontierten Cash Flows
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <BarChart3 className="h-10 w-10 text-chart-3 mb-2" />
                <CardTitle>Marktwertmethode</CardTitle>
                <CardDescription>
                  Vergleichswerte ähnlicher Unternehmen in Ihrer Branche
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <Shield className="h-10 w-10 text-primary mb-2" />
                <CardTitle>Substanzwertmethode</CardTitle>
                <CardDescription>
                  Vermögensbasierte Bewertung mit Marktwertanpassungen
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <Sparkles className="h-10 w-10 text-chart-2 mb-2" />
                <CardTitle>Praktikermethode</CardTitle>
                <CardDescription>
                  Schweizer Standard-Methode mit Ertragswert-Gewichtung
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <Zap className="h-10 w-10 text-chart-3 mb-2" />
                <CardTitle>KI-Prognosen</CardTitle>
                <CardDescription>
                  5-Jahres-Finanzprognose mit Risiko-Assessment
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Warum Capvero?
              </h2>
              <p className="text-xl text-muted-foreground">
                Ihre Vorteile auf einen Blick
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              <Card>
                <CardHeader>
                  <FileText className="h-8 w-8 text-primary mb-2" />
                  <CardTitle>Professionelle Reports</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Erhalten Sie detaillierte PDF-Reports im Schweizer Standard-Layout 
                    mit allen Bewertungsdetails und Prognosen.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <Sparkles className="h-8 w-8 text-chart-2 mb-2" />
                  <CardTitle>KI-gestützte Analysen</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Nutzen Sie modernste KI-Technologie für präzise 5-Jahres-Prognosen 
                    und branchenspezifische Marktanalysen.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <Shield className="h-8 w-8 text-primary mb-2" />
                  <CardTitle>Schweizer Standards</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Alle Bewertungsmethoden entsprechen Schweizer Standards und 
                    berücksichtigen lokale Marktbedingungen.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <Zap className="h-8 w-8 text-chart-3 mb-2" />
                  <CardTitle>Schnell & Einfach</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Erstellen Sie in wenigen Minuten professionelle Bewertungen 
                    ohne komplizierte Berechnungen.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Bereit für Ihre erste Bewertung?
            </h2>
            <p className="text-xl text-muted-foreground mb-8">
              Starten Sie jetzt kostenlos und erstellen Sie Ihre erste 
              professionelle Unternehmensbewertung.
            </p>
            {!isAuthenticated && (
              <a href={getLoginUrl()}>
                <Button size="lg" className="text-lg px-8">
                  Jetzt kostenlos starten
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center text-muted-foreground">
            <div className="text-2xl font-bold bg-gradient-to-r from-primary via-chart-2 to-chart-3 bg-clip-text text-transparent mb-4">
              Capvero
            </div>
            <p className="mb-2">© 2025 Capvero - Unternehmensbewertung & Nachfolgeplanung</p>
            <p className="text-sm">Professionelle Bewertungen für die Schweiz</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
