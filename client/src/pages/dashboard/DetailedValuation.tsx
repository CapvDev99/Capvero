import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Upload, FileText, Loader2 } from "lucide-react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { FileUploadSection } from "@/components/FileUploadSection";
import { IncomeStatementSection, type IncomeStatementData } from "@/components/IncomeStatementSection";

interface BalanceSheetData {
  year: number;
  // Aktiven - Umlaufvermögen
  cash: number;
  accountsReceivable: number;
  inventory: number;
  prepaidExpenses: number;
  otherCurrentAssets: number;
  // Aktiven - Anlagevermögen
  financialInvestments: number;
  tangibleAssets: number;
  intangibleAssets: number;
  // Passiven - Kurzfristiges Fremdkapital
  accountsPayable: number;
  shortTermDebt: number;
  accruedExpenses: number;
  socialSecurityPayables: number;
  otherCurrentLiabilities: number;
  // Passiven - Langfristiges Fremdkapital
  longTermDebt: number;
  provisions: number;
  // Passiven - Eigenkapital
  shareCapital: number;
  retainedEarnings: number;
  currentYearProfit: number;
}

export default function DetailedValuation() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("manual");
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [hasUploadedData, setHasUploadedData] = useState(false);
  
  // Company Info
  const [companyName, setCompanyName] = useState("");
  const [industry, setIndustry] = useState("");
  const [companySize, setCompanySize] = useState("");
  
  // Balance Sheet Data for 3 years
  const [balanceSheets, setBalanceSheets] = useState<BalanceSheetData[]>([
    {
      year: new Date().getFullYear() - 2,
      cash: 0, accountsReceivable: 0, inventory: 0, prepaidExpenses: 0, otherCurrentAssets: 0,
      financialInvestments: 0, tangibleAssets: 0, intangibleAssets: 0,
      accountsPayable: 0, shortTermDebt: 0, accruedExpenses: 0, socialSecurityPayables: 0, otherCurrentLiabilities: 0,
      longTermDebt: 0, provisions: 0,
      shareCapital: 0, retainedEarnings: 0, currentYearProfit: 0,
    },
    {
      year: new Date().getFullYear() - 1,
      cash: 0, accountsReceivable: 0, inventory: 0, prepaidExpenses: 0, otherCurrentAssets: 0,
      financialInvestments: 0, tangibleAssets: 0, intangibleAssets: 0,
      accountsPayable: 0, shortTermDebt: 0, accruedExpenses: 0, socialSecurityPayables: 0, otherCurrentLiabilities: 0,
      longTermDebt: 0, provisions: 0,
      shareCapital: 0, retainedEarnings: 0, currentYearProfit: 0,
    },
    {
      year: new Date().getFullYear(),
      cash: 0, accountsReceivable: 0, inventory: 0, prepaidExpenses: 0, otherCurrentAssets: 0,
      financialInvestments: 0, tangibleAssets: 0, intangibleAssets: 0,
      accountsPayable: 0, shortTermDebt: 0, accruedExpenses: 0, socialSecurityPayables: 0, otherCurrentLiabilities: 0,
      longTermDebt: 0, provisions: 0,
      shareCapital: 0, retainedEarnings: 0, currentYearProfit: 0,
    },
  ]);
  
  const [currentYearIndex, setCurrentYearIndex] = useState(0);

  // Income Statement Data for 3 years
  const [incomeStatements, setIncomeStatements] = useState<IncomeStatementData[]>([
    {
      year: new Date().getFullYear() - 2,
      revenue: 0, costOfGoodsSold: 0, personnelExpenses: 0, operatingExpenses: 0,
      ebitda: 0, depreciation: 0, ebit: 0, interestExpense: 0, taxExpense: 0, netProfit: 0,
    },
    {
      year: new Date().getFullYear() - 1,
      revenue: 0, costOfGoodsSold: 0, personnelExpenses: 0, operatingExpenses: 0,
      ebitda: 0, depreciation: 0, ebit: 0, interestExpense: 0, taxExpense: 0, netProfit: 0,
    },
    {
      year: new Date().getFullYear(),
      revenue: 0, costOfGoodsSold: 0, personnelExpenses: 0, operatingExpenses: 0,
      ebitda: 0, depreciation: 0, ebit: 0, interestExpense: 0, taxExpense: 0, netProfit: 0,
    },
  ]);

  const updateBalanceSheet = (field: keyof BalanceSheetData, value: string) => {
    const numValue = parseFloat(value) || 0;
    setBalanceSheets(prev => {
      const updated = [...prev];
      updated[currentYearIndex] = {
        ...updated[currentYearIndex],
        [field]: numValue,
      };
      return updated;
    });
  };

  const calculateTotalAssets = (bs: BalanceSheetData) => {
    return bs.cash + bs.accountsReceivable + bs.inventory + bs.prepaidExpenses + bs.otherCurrentAssets +
           bs.financialInvestments + bs.tangibleAssets + bs.intangibleAssets;
  };

  const calculateTotalLiabilitiesAndEquity = (bs: BalanceSheetData) => {
    return bs.accountsPayable + bs.shortTermDebt + bs.accruedExpenses + bs.socialSecurityPayables + bs.otherCurrentLiabilities +
           bs.longTermDebt + bs.provisions +
           bs.shareCapital + bs.retainedEarnings + bs.currentYearProfit;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFile(file);
      toast.success(`Datei "${file.name}" hochgeladen. Extraktion wird gestartet...`);
      // TODO: Implement file extraction logic
    }
  };

  const calculateDetailedMutation = trpc.valuations.calculateDetailed.useMutation({
    onSuccess: (data) => {
      toast.success("Bewertung erfolgreich berechnet!");
      setLocation(`/dashboard/detailed-valuation/result/${data.valuationId}`);
    },
    onError: (error) => {
      toast.error(`Fehler bei der Bewertung: ${error.message}`);
    },
  });

  const handleDataExtracted = (balanceSheetsData: any[], incomeStatementsData: any[]) => {
    // Update all 3 years with uploaded data
    const updatedBalanceSheets = [...balanceSheets];
    const updatedIncomeStatements = [...incomeStatements];
    
    // Map extracted data to years (2025, 2024, 2023 -> index 2, 1, 0)
    balanceSheetsData.forEach((bs, idx) => {
      const yearIndex = 2 - idx; // 2025->2, 2024->1, 2023->0
      if (yearIndex >= 0 && yearIndex < 3) {
        updatedBalanceSheets[yearIndex] = {
          ...updatedBalanceSheets[yearIndex],
          ...bs,
        };
      }
    });
    
    incomeStatementsData.forEach((is, idx) => {
      const yearIndex = 2 - idx; // 2025->2, 2024->1, 2023->0
      if (yearIndex >= 0 && yearIndex < 3) {
        updatedIncomeStatements[yearIndex] = {
          ...updatedIncomeStatements[yearIndex],
          ...is,
        };
      }
    });
    
    setBalanceSheets(updatedBalanceSheets);
    setIncomeStatements(updatedIncomeStatements);
    
    setHasUploadedData(true);
    toast.success("Daten erfolgreich übernommen! Sie können jetzt die Bewertung berechnen.");
  };

  const handleSubmit = () => {
    if (!companyName || !industry || !companySize) {
      toast.error("Bitte füllen Sie alle Pflichtfelder aus");
      return;
    }

    // Validate balance sheets: Check if ANY year has data (uploaded OR manual)
    const hasAnyBalanceData = balanceSheets.some(bs => {
      const assets = calculateTotalAssets(bs);
      const liabilities = calculateTotalLiabilitiesAndEquity(bs);
      return assets > 0 || liabilities > 0;
    });

    if (!hasAnyBalanceData) {
      toast.error("Bitte geben Sie mindestens einige Bilanzpositionen ein oder laden Sie eine Datei hoch");
      return;
    }

    // Filter out years with no data (all zeros)
    const validBalanceSheets = balanceSheets.filter(bs => {
      const assets = calculateTotalAssets(bs);
      const liabilities = calculateTotalLiabilitiesAndEquity(bs);
      return assets > 0 || liabilities > 0;
    });

    const validIncomeStatements = incomeStatements.filter(is => {
      return is.revenue > 0 || is.ebitda > 0 || is.netProfit > 0;
    });

    // Ensure at least one year of data
    if (validBalanceSheets.length === 0) {
      toast.error("Bitte geben Sie mindestens f\u00fcr ein Jahr Bilanzdaten ein");
      return;
    }

    // Call backend API with only valid years
    calculateDetailedMutation.mutate({
      companyName,
      industry,
      companySize,
      balanceSheets: validBalanceSheets,
      incomeStatements: validIncomeStatements.length > 0 ? validIncomeStatements : incomeStatements.slice(-1), // At least one year
    });
  };

  const currentBS = balanceSheets[currentYearIndex];
  const totalAssets = calculateTotalAssets(currentBS);
  const totalLiabilitiesAndEquity = calculateTotalLiabilitiesAndEquity(currentBS);
  const isBalanced = Math.abs(totalAssets - totalLiabilitiesAndEquity) < 100; // Allow small rounding differences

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
          <Link href="/dashboard/valuation-mode">
            <Button variant="ghost" size="sm" className="mb-6">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Zurück zur Modusauswahl
            </Button>
          </Link>

          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2">Detaillierte Bewertung</h1>
            <p className="text-muted-foreground">
              Vollständige Bilanzanalyse für präzise Unternehmensbewertung
            </p>
          </div>

          {/* Company Info */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Unternehmensinformationen</CardTitle>
              <CardDescription>Grundlegende Angaben zum bewertenden Unternehmen</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="companyName">Firmenname *</Label>
                <Input
                  id="companyName"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="z.B. Digital Minds GmbH"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="industry">Branche *</Label>
                  <Select value={industry} onValueChange={setIndustry}>
                    <SelectTrigger id="industry">
                      <SelectValue placeholder="Branche wählen" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="IT & Software">IT & Software</SelectItem>
                      <SelectItem value="Handel & E-Commerce">Handel & E-Commerce</SelectItem>
                      <SelectItem value="Dienstleistungen">Dienstleistungen</SelectItem>
                      <SelectItem value="Produktion & Fertigung">Produktion & Fertigung</SelectItem>
                      <SelectItem value="Gesundheitswesen">Gesundheitswesen</SelectItem>
                      <SelectItem value="Immobilien">Immobilien</SelectItem>
                      <SelectItem value="Finanzdienstleistungen">Finanzdienstleistungen</SelectItem>
                      <SelectItem value="Andere">Andere</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="companySize">Unternehmensgrösse *</Label>
                  <Select value={companySize} onValueChange={setCompanySize}>
                    <SelectTrigger id="companySize">
                      <SelectValue placeholder="Grösse wählen" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="small">Klein (1-10 Mitarbeiter)</SelectItem>
                      <SelectItem value="medium">Mittel (11-50 Mitarbeiter)</SelectItem>
                      <SelectItem value="large">Gross (50+ Mitarbeiter)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Balance Sheet Input */}
          <Card>
            <CardHeader>
              <CardTitle>Bilanz-Daten</CardTitle>
              <CardDescription>
                Geben Sie die vollständige Bilanz für die letzten 3 Jahre ein oder laden Sie Ihre Bexio-Bilanz hoch
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-2 mb-6">
                  <TabsTrigger value="manual">
                    <FileText className="mr-2 h-4 w-4" />
                    Manuelle Eingabe
                  </TabsTrigger>
                  <TabsTrigger value="upload">
                    <Upload className="mr-2 h-4 w-4" />
                    Datei hochladen
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="manual" className="space-y-6">
                  {/* Year Selector */}
                  <div className="flex items-center gap-4 mb-6">
                    <Label>Jahr:</Label>
                    <div className="flex gap-2">
                      {balanceSheets.map((bs, index) => (
                        <Button
                          key={bs.year}
                          variant={currentYearIndex === index ? "default" : "outline"}
                          onClick={() => setCurrentYearIndex(index)}
                        >
                          {bs.year}
                        </Button>
                      ))}
                    </div>
                  </div>

                  {/* AKTIVEN */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4 text-primary">AKTIVEN</h3>
                    
                    <div className="space-y-4 pl-4">
                      <h4 className="font-medium text-sm text-muted-foreground">Umlaufvermögen</h4>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="cash">Flüssige Mittel (CHF)</Label>
                          <Input
                            id="cash"
                            type="number"
                            value={currentBS.cash || ""}
                            onChange={(e) => updateBalanceSheet("cash", e.target.value)}
                            placeholder="0"
                          />
                        </div>
                        <div>
                          <Label htmlFor="accountsReceivable">Forderungen (CHF)</Label>
                          <Input
                            id="accountsReceivable"
                            type="number"
                            value={currentBS.accountsReceivable || ""}
                            onChange={(e) => updateBalanceSheet("accountsReceivable", e.target.value)}
                            placeholder="0"
                          />
                        </div>
                        <div>
                          <Label htmlFor="inventory">Vorräte (CHF)</Label>
                          <Input
                            id="inventory"
                            type="number"
                            value={currentBS.inventory || ""}
                            onChange={(e) => updateBalanceSheet("inventory", e.target.value)}
                            placeholder="0"
                          />
                        </div>
                        <div>
                          <Label htmlFor="prepaidExpenses">Aktive Rechnungsabgrenzungen (CHF)</Label>
                          <Input
                            id="prepaidExpenses"
                            type="number"
                            value={currentBS.prepaidExpenses || ""}
                            onChange={(e) => updateBalanceSheet("prepaidExpenses", e.target.value)}
                            placeholder="0"
                          />
                        </div>
                        <div>
                          <Label htmlFor="otherCurrentAssets">Übrige kurzfristige Aktiven (CHF)</Label>
                          <Input
                            id="otherCurrentAssets"
                            type="number"
                            value={currentBS.otherCurrentAssets || ""}
                            onChange={(e) => updateBalanceSheet("otherCurrentAssets", e.target.value)}
                            placeholder="0"
                          />
                        </div>
                      </div>

                      <h4 className="font-medium text-sm text-muted-foreground mt-6">Anlagevermögen</h4>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="financialInvestments">Finanzanlagen (CHF)</Label>
                          <Input
                            id="financialInvestments"
                            type="number"
                            value={currentBS.financialInvestments || ""}
                            onChange={(e) => updateBalanceSheet("financialInvestments", e.target.value)}
                            placeholder="0"
                          />
                        </div>
                        <div>
                          <Label htmlFor="tangibleAssets">Sachanlagen (CHF)</Label>
                          <Input
                            id="tangibleAssets"
                            type="number"
                            value={currentBS.tangibleAssets || ""}
                            onChange={(e) => updateBalanceSheet("tangibleAssets", e.target.value)}
                            placeholder="0"
                          />
                        </div>
                        <div>
                          <Label htmlFor="intangibleAssets">Immaterielle Anlagen (CHF)</Label>
                          <Input
                            id="intangibleAssets"
                            type="number"
                            value={currentBS.intangibleAssets || ""}
                            onChange={(e) => updateBalanceSheet("intangibleAssets", e.target.value)}
                            placeholder="0"
                          />
                        </div>
                      </div>

                      <div className="pt-4 border-t">
                        <div className="flex justify-between items-center font-semibold">
                          <span>Total Aktiven:</span>
                          <span className="text-primary">CHF {totalAssets.toLocaleString('de-CH')}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* PASSIVEN */}
                  <div className="mt-8">
                    <h3 className="text-lg font-semibold mb-4 text-chart-2">PASSIVEN</h3>
                    
                    <div className="space-y-4 pl-4">
                      <h4 className="font-medium text-sm text-muted-foreground">Kurzfristiges Fremdkapital</h4>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="accountsPayable">Verbindlichkeiten L+L (CHF)</Label>
                          <Input
                            id="accountsPayable"
                            type="number"
                            value={currentBS.accountsPayable || ""}
                            onChange={(e) => updateBalanceSheet("accountsPayable", e.target.value)}
                            placeholder="0"
                          />
                        </div>
                        <div>
                          <Label htmlFor="shortTermDebt">Kurzfristige Verbindlichkeiten (CHF)</Label>
                          <Input
                            id="shortTermDebt"
                            type="number"
                            value={currentBS.shortTermDebt || ""}
                            onChange={(e) => updateBalanceSheet("shortTermDebt", e.target.value)}
                            placeholder="0"
                          />
                        </div>
                        <div>
                          <Label htmlFor="accruedExpenses">Passive Rechnungsabgrenzungen (CHF)</Label>
                          <Input
                            id="accruedExpenses"
                            type="number"
                            value={currentBS.accruedExpenses || ""}
                            onChange={(e) => updateBalanceSheet("accruedExpenses", e.target.value)}
                            placeholder="0"
                          />
                        </div>
                        <div>
                          <Label htmlFor="socialSecurityPayables">Sozialversicherungen (CHF)</Label>
                          <Input
                            id="socialSecurityPayables"
                            type="number"
                            value={currentBS.socialSecurityPayables || ""}
                            onChange={(e) => updateBalanceSheet("socialSecurityPayables", e.target.value)}
                            placeholder="0"
                          />
                        </div>
                        <div>
                          <Label htmlFor="otherCurrentLiabilities">Übrige kurzfristige Verbindlichkeiten (CHF)</Label>
                          <Input
                            id="otherCurrentLiabilities"
                            type="number"
                            value={currentBS.otherCurrentLiabilities || ""}
                            onChange={(e) => updateBalanceSheet("otherCurrentLiabilities", e.target.value)}
                            placeholder="0"
                          />
                        </div>
                      </div>

                      <h4 className="font-medium text-sm text-muted-foreground mt-6">Langfristiges Fremdkapital</h4>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="longTermDebt">Langfristige Verbindlichkeiten (CHF)</Label>
                          <Input
                            id="longTermDebt"
                            type="number"
                            value={currentBS.longTermDebt || ""}
                            onChange={(e) => updateBalanceSheet("longTermDebt", e.target.value)}
                            placeholder="0"
                          />
                        </div>
                        <div>
                          <Label htmlFor="provisions">Rückstellungen (CHF)</Label>
                          <Input
                            id="provisions"
                            type="number"
                            value={currentBS.provisions || ""}
                            onChange={(e) => updateBalanceSheet("provisions", e.target.value)}
                            placeholder="0"
                          />
                        </div>
                      </div>

                      <h4 className="font-medium text-sm text-muted-foreground mt-6">Eigenkapital</h4>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="shareCapital">Kapital (CHF)</Label>
                          <Input
                            id="shareCapital"
                            type="number"
                            value={currentBS.shareCapital || ""}
                            onChange={(e) => updateBalanceSheet("shareCapital", e.target.value)}
                            placeholder="0"
                          />
                        </div>
                        <div>
                          <Label htmlFor="retainedEarnings">Reserven/Gewinnvortrag (CHF)</Label>
                          <Input
                            id="retainedEarnings"
                            type="number"
                            value={currentBS.retainedEarnings || ""}
                            onChange={(e) => updateBalanceSheet("retainedEarnings", e.target.value)}
                            placeholder="0"
                          />
                        </div>
                        <div>
                          <Label htmlFor="currentYearProfit">Jahresgewinn/-verlust (CHF)</Label>
                          <Input
                            id="currentYearProfit"
                            type="number"
                            value={currentBS.currentYearProfit || ""}
                            onChange={(e) => updateBalanceSheet("currentYearProfit", e.target.value)}
                            placeholder="0"
                          />
                        </div>
                      </div>

                      <div className="pt-4 border-t">
                        <div className="flex justify-between items-center font-semibold">
                          <span>Total Passiven:</span>
                          <span className="text-chart-2">CHF {totalLiabilitiesAndEquity.toLocaleString('de-CH')}</span>
                        </div>
                      </div>

                      {/* Balance Check */}
                      {totalAssets > 0 && totalLiabilitiesAndEquity > 0 && (
                        <div className={`mt-4 p-4 rounded-lg ${isBalanced ? 'bg-chart-2/10 text-chart-2' : 'bg-destructive/10 text-destructive'}`}>
                          <div className="flex items-center justify-between">
                            <span className="font-medium">
                              {isBalanced ? '✓ Bilanz ausgeglichen' : '⚠ Bilanz nicht ausgeglichen'}
                            </span>
                            <span className="text-sm">
                              Differenz: CHF {Math.abs(totalAssets - totalLiabilitiesAndEquity).toLocaleString('de-CH')}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="upload" className="space-y-4">
                  <FileUploadSection onDataExtracted={handleDataExtracted} />

                  <div className="bg-muted/50 p-4 rounded-lg">
                    <h4 className="font-medium mb-2">Unterstützte Formate:</h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• PDF: Bexio-Bilanz Export</li>
                      <li>• Excel (.xlsx, .xls): Strukturierte Bilanz-Tabellen</li>
                      <li>• CSV: Komma-separierte Bilanz-Daten</li>
                    </ul>
                  </div>
                </TabsContent>
              </Tabs>

              <div className="mt-8 flex justify-end gap-4">
                <Link href="/dashboard/valuation-mode">
                  <Button variant="outline">Abbrechen</Button>
                </Link>
                <Button 
                  onClick={handleSubmit} 
                  size="lg"
                  disabled={calculateDetailedMutation.isPending}
                >
                  {calculateDetailedMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Bewertung berechnen
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Income Statement Input */}
          <IncomeStatementSection 
            incomeStatements={incomeStatements}
            onUpdate={setIncomeStatements}
          />
        </div>
      </main>
    </div>
  );
}
