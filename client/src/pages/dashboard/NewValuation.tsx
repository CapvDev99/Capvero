import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Calculator, 
  TrendingUp, 
  BarChart3,
  Shield,
  Sparkles,
  ArrowLeft
} from "lucide-react";
import { Link, useLocation } from "wouter";

export default function NewValuation() {
  const [, setLocation] = useLocation();

  const methods = [
    {
      id: "ebitda",
      name: "EBITDA-Methode",
      description: "Multiple-basierte Bewertung mit branchenspezifischen Faktoren",
      icon: Calculator,
      color: "text-primary",
      path: "/dashboard/valuation/ebitda"
    },
    {
      id: "dcf",
      name: "DCF-Methode",
      description: "Zukunftsorientierte Bewertung mit diskontierten Cash Flows",
      icon: TrendingUp,
      color: "text-chart-2",
      path: "/dashboard/valuation/dcf"
    },
    {
      id: "market",
      name: "Marktwertmethode",
      description: "Vergleichswerte ähnlicher Unternehmen in Ihrer Branche",
      icon: BarChart3,
      color: "text-chart-3",
      path: "/dashboard/valuation/market"
    },
    {
      id: "substance",
      name: "Substanzwertmethode",
      description: "Vermögensbasierte Bewertung mit Marktwertanpassungen",
      icon: Shield,
      color: "text-primary",
      path: "/dashboard/valuation/substance"
    },
    {
      id: "practitioners",
      name: "Praktikermethode",
      description: "Schweizer Standard-Methode mit Ertragswert-Gewichtung",
      icon: Sparkles,
      color: "text-chart-2",
      path: "/dashboard/valuation/practitioners"
    }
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
        <div className="mb-8">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm" className="mb-4">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Zurück zum Dashboard
            </Button>
          </Link>
          
          <h1 className="text-3xl font-bold mb-2">
            Neue Bewertung erstellen
          </h1>
          <p className="text-muted-foreground">
            Wählen Sie eine Bewertungsmethode für Ihr Unternehmen
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl">
          {methods.map((method) => {
            const Icon = method.icon;
            return (
              <Card 
                key={method.id}
                className="cursor-pointer hover:border-primary transition-all hover:shadow-lg"
                onClick={() => setLocation(method.path)}
              >
                <CardHeader>
                  <Icon className={`h-12 w-12 ${method.color} mb-4`} />
                  <CardTitle>{method.name}</CardTitle>
                  <CardDescription className="min-h-[3rem]">
                    {method.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button className="w-full">
                    Methode auswählen
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Info Section */}
        <Card className="mt-12 max-w-4xl">
          <CardHeader>
            <CardTitle>Welche Methode ist die richtige?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-semibold mb-1">EBITDA-Methode</h4>
              <p className="text-sm text-muted-foreground">
                Ideal für etablierte Unternehmen mit stabilen Gewinnen. Schnell und einfach.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-1">DCF-Methode</h4>
              <p className="text-sm text-muted-foreground">
                Perfekt für wachstumsstarke Unternehmen mit planbaren Cash Flows.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-1">Marktwertmethode</h4>
              <p className="text-sm text-muted-foreground">
                Nutzt Vergleichswerte ähnlicher Unternehmen in Ihrer Branche.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-1">Substanzwertmethode</h4>
              <p className="text-sm text-muted-foreground">
                Geeignet für vermögensintensive Unternehmen (Immobilien, Produktion).
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-1">Praktikermethode</h4>
              <p className="text-sm text-muted-foreground">
                Schweizer Standard-Methode, kombiniert Ertragswert und Substanzwert.
              </p>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
