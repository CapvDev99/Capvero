import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, TrendingUp, Loader2 } from "lucide-react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";

export default function DCFForm() {
  const [, setLocation] = useLocation();
  const [companyName, setCompanyName] = useState("");
  const [freeCashFlow, setFreeCashFlow] = useState("");
  const [growthRate, setGrowthRate] = useState("5");
  const [discountRate, setDiscountRate] = useState("10");
  const [years, setYears] = useState("5");
  const [terminalGrowthRate, setTerminalGrowthRate] = useState("2");

  const calculateMutation = trpc.valuations.calculateDCF.useMutation({
    onSuccess: (data) => {
      toast.success("Bewertung erfolgreich erstellt!");
      setLocation(`/dashboard/result/dcf?data=${encodeURIComponent(JSON.stringify(data))}`);
    },
    onError: (error) => {
      toast.error(`Fehler: ${error.message}`);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!companyName || !freeCashFlow) {
      toast.error("Bitte füllen Sie alle Pflichtfelder aus");
      return;
    }

    calculateMutation.mutate({
      companyName,
      freeCashFlow: parseFloat(freeCashFlow),
      growthRate: parseFloat(growthRate) / 100,
      discountRate: parseFloat(discountRate) / 100,
      years: parseInt(years),
      terminalGrowthRate: parseFloat(terminalGrowthRate) / 100,
    });
  };

  return (
    <div className="min-h-screen bg-background">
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

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <Link href="/dashboard/new-valuation">
            <Button variant="ghost" size="sm" className="mb-4">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Zurück zur Methodenauswahl
            </Button>
          </Link>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <TrendingUp className="h-8 w-8 text-chart-2" />
                <CardTitle className="text-2xl">DCF-Methode</CardTitle>
              </div>
              <CardDescription>
                Discounted Cash Flow - Zukunftsorientierte Bewertung
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="companyName">Firmenname *</Label>
                  <Input id="companyName" value={companyName} onChange={(e) => setCompanyName(e.target.value)} required />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="freeCashFlow">Free Cash Flow (CHF) *</Label>
                  <Input id="freeCashFlow" type="number" value={freeCashFlow} onChange={(e) => setFreeCashFlow(e.target.value)} required min="0" step="1000" />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="growthRate">Wachstumsrate (%)</Label>
                    <Input id="growthRate" type="number" value={growthRate} onChange={(e) => setGrowthRate(e.target.value)} min="0" max="100" step="0.1" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="discountRate">Diskontierungssatz (%)</Label>
                    <Input id="discountRate" type="number" value={discountRate} onChange={(e) => setDiscountRate(e.target.value)} min="0" max="100" step="0.1" />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="years">Prognosejahre</Label>
                    <Input id="years" type="number" value={years} onChange={(e) => setYears(e.target.value)} min="3" max="10" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="terminalGrowthRate">Terminal Growth (%)</Label>
                    <Input id="terminalGrowthRate" type="number" value={terminalGrowthRate} onChange={(e) => setTerminalGrowthRate(e.target.value)} min="0" max="10" step="0.1" />
                  </div>
                </div>

                <div className="pt-4">
                  <Button type="submit" className="w-full" size="lg" disabled={calculateMutation.isPending}>
                    {calculateMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Berechnung läuft...
                      </>
                    ) : (
                      <>
                        <TrendingUp className="mr-2 h-4 w-4" />
                        Bewertung berechnen
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
