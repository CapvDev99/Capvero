import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, Calculator, Loader2 } from "lucide-react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";

export default function EBITDAForm() {
  const [, setLocation] = useLocation();
  const [companyName, setCompanyName] = useState("");
  const [ebitda, setEbitda] = useState("");
  const [industry, setIndustry] = useState("");
  const [adjustments, setAdjustments] = useState("");

  const { data: industries } = trpc.valuations.getIndustries.useQuery();
  const calculateMutation = trpc.valuations.calculateEBITDA.useMutation({
    onSuccess: (data) => {
      toast.success("Bewertung erfolgreich erstellt!");
      // Navigate to result page (we'll create this next)
      setLocation(`/dashboard/result/ebitda?data=${encodeURIComponent(JSON.stringify(data))}`);
    },
    onError: (error) => {
      toast.error(`Fehler: ${error.message}`);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!companyName || !ebitda || !industry) {
      toast.error("Bitte füllen Sie alle Pflichtfelder aus");
      return;
    }

    calculateMutation.mutate({
      companyName,
      ebitda: parseFloat(ebitda),
      industry,
      adjustments: adjustments ? parseFloat(adjustments) : undefined,
    });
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
                <Calculator className="h-8 w-8 text-primary" />
                <CardTitle className="text-2xl">EBITDA-Methode</CardTitle>
              </div>
              <CardDescription>
                Multiple-basierte Bewertung mit branchenspezifischen Faktoren
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Company Name */}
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

                {/* EBITDA */}
                <div className="space-y-2">
                  <Label htmlFor="ebitda">
                    EBITDA (CHF) <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="ebitda"
                    type="number"
                    placeholder="z.B. 500000"
                    value={ebitda}
                    onChange={(e) => setEbitda(e.target.value)}
                    required
                    min="0"
                    step="1000"
                  />
                  <p className="text-sm text-muted-foreground">
                    Earnings Before Interest, Taxes, Depreciation and Amortization
                  </p>
                </div>

                {/* Industry */}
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

                {/* Adjustments */}
                <div className="space-y-2">
                  <Label htmlFor="adjustments">
                    Anpassungen (CHF) <span className="text-muted-foreground">(optional)</span>
                  </Label>
                  <Input
                    id="adjustments"
                    type="number"
                    placeholder="z.B. 50000"
                    value={adjustments}
                    onChange={(e) => setAdjustments(e.target.value)}
                    step="1000"
                  />
                  <p className="text-sm text-muted-foreground">
                    Einmalige Kosten oder außerordentliche Erträge
                  </p>
                </div>

                {/* Submit Button */}
                <div className="pt-4">
                  <Button 
                    type="submit" 
                    className="w-full" 
                    size="lg"
                    disabled={calculateMutation.isPending}
                  >
                    {calculateMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Berechnung läuft...
                      </>
                    ) : (
                      <>
                        <Calculator className="mr-2 h-4 w-4" />
                        Bewertung berechnen
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Info Card */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="text-lg">Über die EBITDA-Methode</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-2">
              <p>
                Die EBITDA-Methode ist eine der am häufigsten verwendeten Bewertungsmethoden 
                für etablierte Unternehmen.
              </p>
              <p>
                <strong>Formel:</strong> Unternehmenswert = EBITDA × Branchenmultiple
              </p>
              <p>
                <strong>Geeignet für:</strong> Unternehmen mit stabilen Gewinnen und 
                vergleichbaren Branchen-Benchmarks.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
