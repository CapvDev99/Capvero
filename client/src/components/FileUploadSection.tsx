import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, FileText, X, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface ExtractedData {
  year: number;
  cash: number;
  accountsReceivable: number;
  inventory: number;
  prepaidExpenses: number;
  otherCurrentAssets: number;
  financialInvestments: number;
  tangibleAssets: number;
  intangibleAssets: number;
  accountsPayable: number;
  shortTermDebt: number;
  accruedExpenses: number;
  socialSecurityPayables: number;
  otherCurrentLiabilities: number;
  longTermDebt: number;
  provisions: number;
  shareCapital: number;
  retainedEarnings: number;
  currentYearProfit: number;
}

interface FileUploadSectionProps {
  onDataExtracted?: (balanceSheets: ExtractedData[], incomeStatements: any[]) => void;
}

export function FileUploadSection({ onDataExtracted }: FileUploadSectionProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [extractedData, setExtractedData] = useState<ExtractedData | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const extractMutation = trpc.fileExtraction.extractFromFile.useMutation({
    onSuccess: (data) => {
      // Handle both single object (CSV/PDF) and array (Excel template)
      const balanceSheets = (Array.isArray(data.balanceSheets) ? data.balanceSheets : [data.balanceSheet]).filter(Boolean) as ExtractedData[];
      const incomeStatements = (Array.isArray(data.incomeStatements) ? data.incomeStatements : [data.incomeStatement]).filter(Boolean);
      
      setExtractedData(balanceSheets[0]); // Show first year for preview
      toast.success(`Daten für ${balanceSheets.length} Jahr(e) erfolgreich extrahiert!`);
      
      // Callback to parent component with arrays
      if (onDataExtracted) {
        onDataExtracted(balanceSheets, incomeStatements);
      }
    },
    onError: (error) => {
      toast.error(`Fehler beim Extrahieren: ${error.message}`);
      setFile(null);
    },
  });

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      processFile(droppedFile);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      processFile(selectedFile);
    }
  };

  const processFile = (selectedFile: File) => {
    // Validate file type (PDF disabled - too error-prone)
    const validTypes = [
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "text/csv",
    ];

    if (!validTypes.includes(selectedFile.type)) {
      toast.error("Ungültiges Dateiformat. Bitte laden Sie eine Excel (.xlsx, .xls) oder CSV Datei hoch.");
      return;
    }

    // Validate file size (max 10MB)
    if (selectedFile.size > 10 * 1024 * 1024) {
      toast.error("Datei ist zu gross. Maximale Grösse: 10MB");
      return;
    }

    setFile(selectedFile);
    extractFile(selectedFile);
  };

  const extractFile = async (file: File) => {
    try {
      // Read file as base64
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64 = e.target?.result as string;
        const base64Data = base64.split(",")[1]; // Remove data:...;base64, prefix

        // Determine file type
        let fileType: "pdf" | "excel" | "csv";
        if (file.type === "application/pdf") {
          fileType = "pdf";
        } else if (file.type === "text/csv") {
          fileType = "csv";
        } else {
          fileType = "excel";
        }

        // Call extraction API
        extractMutation.mutate({
          fileData: base64Data,
          fileType,
          fileName: file.name,
        });
      };

      reader.readAsDataURL(file);
    } catch (error) {
      toast.error("Fehler beim Lesen der Datei");
      setFile(null);
    }
  };

  const handleRemoveFile = () => {
    setFile(null);
    setExtractedData(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const calculateTotalAssets = (data: ExtractedData) => {
    return (
      data.cash +
      data.accountsReceivable +
      data.inventory +
      data.prepaidExpenses +
      data.otherCurrentAssets +
      data.financialInvestments +
      data.tangibleAssets +
      data.intangibleAssets
    );
  };

  const calculateTotalLiabilitiesAndEquity = (data: ExtractedData) => {
    return (
      data.accountsPayable +
      data.shortTermDebt +
      data.accruedExpenses +
      data.socialSecurityPayables +
      data.otherCurrentLiabilities +
      data.longTermDebt +
      data.provisions +
      data.shareCapital +
      data.retainedEarnings +
      data.currentYearProfit
    );
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Bilanz hochladen</CardTitle>
          <CardDescription>
            Laden Sie Ihre Bexio-Bilanz als Excel oder CSV hoch. Das System extrahiert automatisch alle
            Bilanzpositionen aus den strukturierten Daten.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!file ? (
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors ${
                isDragging
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50 hover:bg-accent/50"
              }`}
            >
              <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-lg font-medium mb-2">
                Datei hierher ziehen oder klicken zum Hochladen
              </p>
              <p className="text-sm text-muted-foreground">
                Unterstützte Formate: Excel (.xlsx, .xls), CSV
              </p>
              <p className="text-xs text-muted-foreground mt-2">Maximale Dateigrösse: 10MB</p>

              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 border rounded-lg bg-accent/50">
                <div className="flex items-center gap-3">
                  <FileText className="h-8 w-8 text-primary" />
                  <div>
                    <p className="font-medium">{file.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {(file.size / 1024).toFixed(2)} KB
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {extractMutation.isPending && (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin text-primary" />
                      <span className="text-sm text-muted-foreground">Extrahiere...</span>
                    </>
                  )}
                  {extractedData && (
                    <>
                      <CheckCircle2 className="h-5 w-5 text-green-500" />
                      <span className="text-sm text-green-600 dark:text-green-400">Erfolgreich</span>
                    </>
                  )}
                  <Button variant="ghost" size="icon" onClick={handleRemoveFile}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {extractMutation.isPending && (
                <div className="text-center text-sm text-muted-foreground">
                  <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                  Bilanz wird extrahiert und analysiert...
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Extracted Data Preview */}
      {extractedData && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-500" />
              Extrahierte Bilanz-Daten
            </CardTitle>
            <CardDescription>
              Überprüfen Sie die extrahierten Daten. Sie können diese bei Bedarf manuell anpassen.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Summary */}
            <div className="grid md:grid-cols-3 gap-4 p-4 bg-accent/30 rounded-lg">
              <div>
                <p className="text-sm text-muted-foreground">Jahr</p>
                <p className="text-2xl font-bold">{extractedData.year}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Aktiven</p>
                <p className="text-2xl font-bold text-primary">
                  CHF {calculateTotalAssets(extractedData).toLocaleString("de-CH")}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Passiven</p>
                <p className="text-2xl font-bold text-chart-2">
                  CHF {calculateTotalLiabilitiesAndEquity(extractedData).toLocaleString("de-CH")}
                </p>
              </div>
            </div>

            {/* Balance Check */}
            {Math.abs(
              calculateTotalAssets(extractedData) - calculateTotalLiabilitiesAndEquity(extractedData)
            ) > 100 && (
              <div className="flex items-start gap-3 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-500 mt-0.5" />
                <div>
                  <p className="font-medium text-yellow-900 dark:text-yellow-100">
                    Bilanz nicht ausgeglichen
                  </p>
                  <p className="text-sm text-yellow-800 dark:text-yellow-200 mt-1">
                    Die Summe der Aktiven und Passiven stimmt nicht überein. Bitte überprüfen Sie die
                    extrahierten Daten.
                  </p>
                </div>
              </div>
            )}

            {/* Detailed Data */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* AKTIVEN */}
              <div>
                <h4 className="font-semibold text-primary mb-3">AKTIVEN</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Flüssige Mittel:</span>
                    <span className="font-medium">CHF {extractedData.cash.toLocaleString("de-CH")}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Forderungen:</span>
                    <span className="font-medium">
                      CHF {extractedData.accountsReceivable.toLocaleString("de-CH")}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Vorräte:</span>
                    <span className="font-medium">CHF {extractedData.inventory.toLocaleString("de-CH")}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Finanzanlagen:</span>
                    <span className="font-medium">
                      CHF {extractedData.financialInvestments.toLocaleString("de-CH")}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Sachanlagen:</span>
                    <span className="font-medium">
                      CHF {extractedData.tangibleAssets.toLocaleString("de-CH")}
                    </span>
                  </div>
                </div>
              </div>

              {/* PASSIVEN */}
              <div>
                <h4 className="font-semibold text-chart-2 mb-3">PASSIVEN</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Verbindlichkeiten:</span>
                    <span className="font-medium">
                      CHF {extractedData.accountsPayable.toLocaleString("de-CH")}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Kurzfristige Schulden:</span>
                    <span className="font-medium">
                      CHF {extractedData.shortTermDebt.toLocaleString("de-CH")}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Langfristige Schulden:</span>
                    <span className="font-medium">
                      CHF {extractedData.longTermDebt.toLocaleString("de-CH")}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Eigenkapital:</span>
                    <span className="font-medium">
                      CHF {extractedData.shareCapital.toLocaleString("de-CH")}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Jahresgewinn:</span>
                    <span className="font-medium">
                      CHF {extractedData.currentYearProfit.toLocaleString("de-CH")}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t">
              <Button className="w-full" size="lg">
                Mit diesen Daten fortfahren
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
