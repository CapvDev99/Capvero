import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, Calculator, Loader2, TrendingUp } from "lucide-react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";

interface YearData {
  year: number;
  revenue: string;
  ebitda: string;
  profit: string;
  assets: string;
  liabilities: string;
}

export default function ComprehensiveValuation() {
  const [, setLocation] = useLocation();
  const [companyName, setCompanyName] = useState("");
  const [industry, setIndustry] = useState("");
  const [companySize, setCompanySize] = useState<"small" | "medium" | "large">("medium");
  
  const [yearData, setYearData] = useState<YearData[]>([
    { year: 2023, revenue: "", ebitda: "", profit: "", assets: "", liabilities: "" },
    { year: 2024, revenue: "", ebitda: "", profit: "", assets: "", liabilities: "" },
    { year: 2025, revenue: "", ebitda: "", profit: "", assets: "", liabilities: "" },
  ]);

  const { data: industries } = trpc.valuations.getIndustries.useQuery();

  const updateYearData = (index: number, field: keyof YearData, value: string) => {
    const newData = [...yearData];
    newData[index] = { ...newData[index]!, [field]: value };
    setYearData(newData);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!companyName || !industry) {
      toast.error("Bitte füllen Sie alle Pflichtfelder aus");
      return;
    }

    // Validate that at least the most recent year has data
    const latestYear = yearData[yearData.length - 1];
    if (!latestYear?.revenue || !latestYear?.ebitda || !latestYear?.profit) {
      toast.error("Bitte geben Sie mindestens die Daten für das aktuelle Jahr ein");
      return;
    }

    // Calculate averages from 3 years
    const validYears = yearData.filter(y => y.revenue && y.ebitda && y.profit);
    const avgRevenue = validYears.reduce((sum, y) => sum + parseFloat(y.revenue), 0) / validYears.length;
    const avgEBITDA = validYears.reduce((sum, y) => sum + parseFloat(y.ebitda), 0) / validYears.length;
    const avgProfit = validYears.reduce((sum, y) => sum + parseFloat(y.profit), 0) / validYears.length;
    
    const latestAssets = parseFloat(latestYear.assets || "0");
    const latestLiabilities = parseFloat(latestYear.liabilities || "0");

    // Navigate to comprehensive result with all data
    const data = {
      companyName,
      industry,
      companySize,
      yearData: validYears,
      averages: {
        revenue: avgRevenue,
        ebitda: avgEBITDA,
        profit: avgProfit,
      },
      latestFinancials: {
        assets: latestAssets,
        liabilities: latestLiabilities,
      },
    };

    setLocation(`/dashboard/comprehensive-result?data=${encodeURIComponent(JSON.stringify(data))}`);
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

          <Card className="mb-6">
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <TrendingUp className="h-8 w-8 text-primary" />
                <CardTitle className="text-2xl">Umfassende Unternehmensbewertung</CardTitle>
              </div>
              <CardDescription>
                Geben Sie Ihre Finanzdaten der letzten 3 Jahre ein. Wir berechnen automatisch 
                alle 5 Bewertungsmethoden und erstellen eine fundierte Preisempfehlung.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-8">
                {/* Company Info */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Unternehmensinformationen</h3>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="companyName">
                        Firmenname <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="companyName"
                        placeholder="z.B. Muster AG"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="industry">
                        Branche <span className="text-destructive">*</span>
                      </Label>
                      <Select value={industry} onValueChange={setIndustry} required>
                        <SelectTrigger>
                          <SelectValue placeholder="Branche auswählen" />
                        </SelectTrigger>
                        <SelectContent>
                          {industries?.map((ind) => (
                            <SelectItem key={ind} value={ind}>
                              {ind}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="companySize">Unternehmensgröße</Label>
                    <Select value={companySize} onValueChange={(v) => setCompanySize(v as any)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="small">Klein ({"<"} 10M CHF Umsatz)</SelectItem>
                        <SelectItem value="medium">Mittel (10-50M CHF Umsatz)</SelectItem>
                        <SelectItem value="large">Groß ({">"}50M CHF Umsatz)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* 3-Year Financial Data */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Finanzdaten (letzte 3 Jahre)</h3>
                  <p className="text-sm text-muted-foreground">
                    Geben Sie die Daten für mindestens das aktuelle Jahr ein. 
                    Mehr Jahre verbessern die Genauigkeit.
                  </p>

                  {yearData.map((year, index) => (
                    <Card key={year.year} className="bg-muted/30">
                      <CardHeader>
                        <CardTitle className="text-base">Jahr {year.year}</CardTitle>
                      </CardHeader>
                      <CardContent className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor={`revenue-${index}`}>Umsatz (CHF)</Label>
                          <Input
                            id={`revenue-${index}`}
                            type="number"
                            placeholder="z.B. 2000000"
                            value={year.revenue}
                            onChange={(e) => updateYearData(index, "revenue", e.target.value)}
                            min="0"
                            step="1000"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`ebitda-${index}`}>EBITDA (CHF)</Label>
                          <Input
                            id={`ebitda-${index}`}
                            type="number"
                            placeholder="z.B. 500000"
                            value={year.ebitda}
                            onChange={(e) => updateYearData(index, "ebitda", e.target.value)}
                            min="0"
                            step="1000"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`profit-${index}`}>Gewinn (CHF)</Label>
                          <Input
                            id={`profit-${index}`}
                            type="number"
                            placeholder="z.B. 300000"
                            value={year.profit}
                            onChange={(e) => updateYearData(index, "profit", e.target.value)}
                            min="0"
                            step="1000"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`assets-${index}`}>Vermögen (CHF)</Label>
                          <Input
                            id={`assets-${index}`}
                            type="number"
                            placeholder="z.B. 3000000"
                            value={year.assets}
                            onChange={(e) => updateYearData(index, "assets", e.target.value)}
                            min="0"
                            step="1000"
                          />
                        </div>

                        <div className="space-y-2 md:col-span-2">
                          <Label htmlFor={`liabilities-${index}`}>Verbindlichkeiten (CHF)</Label>
                          <Input
                            id={`liabilities-${index}`}
                            type="number"
                            placeholder="z.B. 1000000"
                            value={year.liabilities}
                            onChange={(e) => updateYearData(index, "liabilities", e.target.value)}
                            min="0"
                            step="1000"
                          />
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Submit Button */}
                <div className="pt-4">
                  <Button type="submit" className="w-full" size="lg">
                    <Calculator className="mr-2 h-5 w-5" />
                    Alle 5 Methoden berechnen & Empfehlung erhalten
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Info Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Was passiert als Nächstes?</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-2">
              <p>
                Basierend auf Ihren Eingaben berechnen wir automatisch:
              </p>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li><strong>EBITDA-Methode:</strong> Multiple-basierte Bewertung</li>
                <li><strong>DCF-Methode:</strong> Discounted Cash Flow Analyse</li>
                <li><strong>Marktwertmethode:</strong> Vergleichswerte ähnlicher Unternehmen</li>
                <li><strong>Substanzwertmethode:</strong> Vermögensbasierte Bewertung</li>
                <li><strong>Praktikermethode:</strong> Schweizer Standard-Methode</li>
              </ul>
              <p className="pt-2">
                Sie erhalten einen <strong>gewichteten Durchschnitt</strong> aller Methoden 
                sowie eine <strong>fundierte Preisempfehlung</strong> mit detailliertem PDF-Report.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
