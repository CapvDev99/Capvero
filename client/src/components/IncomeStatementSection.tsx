import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface IncomeStatementData {
  year: number;
  revenue: number; // Umsatz
  costOfGoodsSold: number; // Materialaufwand
  personnelExpenses: number; // Personalaufwand
  operatingExpenses: number; // Betriebsaufwand
  ebitda: number; // EBITDA (calculated)
  depreciation: number; // Abschreibungen
  ebit: number; // EBIT (calculated)
  interestExpense: number; // Zinsaufwand
  taxExpense: number; // Steueraufwand
  netProfit: number; // Jahresgewinn/-verlust (calculated)
}

interface IncomeStatementSectionProps {
  incomeStatements: IncomeStatementData[];
  onUpdate: (statements: IncomeStatementData[]) => void;
}

export function IncomeStatementSection({ incomeStatements, onUpdate }: IncomeStatementSectionProps) {
  const [currentYearIndex, setCurrentYearIndex] = useState(0);

  const updateIncomeStatement = (field: keyof IncomeStatementData, value: string) => {
    const numValue = parseFloat(value) || 0;
    const updated = [...incomeStatements];
    updated[currentYearIndex] = {
      ...updated[currentYearIndex],
      [field]: numValue,
    };

    // Auto-calculate EBITDA, EBIT, and Net Profit
    const current = updated[currentYearIndex];
    current.ebitda = current.revenue - current.costOfGoodsSold - current.personnelExpenses - current.operatingExpenses;
    current.ebit = current.ebitda - current.depreciation;
    current.netProfit = current.ebit - current.interestExpense - current.taxExpense;

    onUpdate(updated);
  };

  const currentIS = incomeStatements[currentYearIndex];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Erfolgsrechnung</CardTitle>
        <CardDescription>
          Geben Sie die Erfolgsrechnung für die letzten 3 Jahre ein (EBITDA, EBIT und Jahresgewinn werden automatisch berechnet)
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Year Selector */}
        <div className="flex items-center justify-between mb-6 p-4 bg-muted rounded-lg">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentYearIndex(Math.max(0, currentYearIndex - 1))}
            disabled={currentYearIndex === 0}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div className="text-center">
            <div className="text-sm text-muted-foreground">Jahr</div>
            <div className="text-2xl font-bold">{currentIS.year}</div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentYearIndex(Math.min(incomeStatements.length - 1, currentYearIndex + 1))}
            disabled={currentYearIndex === incomeStatements.length - 1}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="space-y-6">
          {/* Revenue & Expenses */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Erträge & Aufwände</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="revenue">Umsatz (CHF)</Label>
                <Input
                  id="revenue"
                  type="number"
                  value={currentIS.revenue || ""}
                  onChange={(e) => updateIncomeStatement("revenue", e.target.value)}
                  placeholder="0"
                />
              </div>

              <div>
                <Label htmlFor="costOfGoodsSold">Materialaufwand (CHF)</Label>
                <Input
                  id="costOfGoodsSold"
                  type="number"
                  value={currentIS.costOfGoodsSold || ""}
                  onChange={(e) => updateIncomeStatement("costOfGoodsSold", e.target.value)}
                  placeholder="0"
                />
              </div>

              <div>
                <Label htmlFor="personnelExpenses">Personalaufwand (CHF)</Label>
                <Input
                  id="personnelExpenses"
                  type="number"
                  value={currentIS.personnelExpenses || ""}
                  onChange={(e) => updateIncomeStatement("personnelExpenses", e.target.value)}
                  placeholder="0"
                />
              </div>

              <div>
                <Label htmlFor="operatingExpenses">Betriebsaufwand (CHF)</Label>
                <Input
                  id="operatingExpenses"
                  type="number"
                  value={currentIS.operatingExpenses || ""}
                  onChange={(e) => updateIncomeStatement("operatingExpenses", e.target.value)}
                  placeholder="0"
                />
              </div>
            </div>
          </div>

          {/* Calculated EBITDA */}
          <div className="p-4 bg-chart-2/10 rounded-lg border border-chart-2/20">
            <div className="flex justify-between items-center">
              <span className="font-semibold">EBITDA (berechnet)</span>
              <span className="text-xl font-bold text-chart-2">
                {currentIS.ebitda.toLocaleString('de-CH')} CHF
              </span>
            </div>
          </div>

          {/* Depreciation & Interest */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Abschreibungen & Zinsen</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="depreciation">Abschreibungen (CHF)</Label>
                <Input
                  id="depreciation"
                  type="number"
                  value={currentIS.depreciation || ""}
                  onChange={(e) => updateIncomeStatement("depreciation", e.target.value)}
                  placeholder="0"
                />
              </div>

              <div>
                <Label htmlFor="interestExpense">Zinsaufwand (CHF)</Label>
                <Input
                  id="interestExpense"
                  type="number"
                  value={currentIS.interestExpense || ""}
                  onChange={(e) => updateIncomeStatement("interestExpense", e.target.value)}
                  placeholder="0"
                />
              </div>
            </div>
          </div>

          {/* Calculated EBIT */}
          <div className="p-4 bg-chart-3/10 rounded-lg border border-chart-3/20">
            <div className="flex justify-between items-center">
              <span className="font-semibold">EBIT (berechnet)</span>
              <span className="text-xl font-bold text-chart-3">
                {currentIS.ebit.toLocaleString('de-CH')} CHF
              </span>
            </div>
          </div>

          {/* Tax */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Steuern</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="taxExpense">Steueraufwand (CHF)</Label>
                <Input
                  id="taxExpense"
                  type="number"
                  value={currentIS.taxExpense || ""}
                  onChange={(e) => updateIncomeStatement("taxExpense", e.target.value)}
                  placeholder="0"
                />
              </div>
            </div>
          </div>

          {/* Calculated Net Profit */}
          <div className={`p-4 rounded-lg border ${currentIS.netProfit >= 0 ? 'bg-green-500/10 border-green-500/20' : 'bg-red-500/10 border-red-500/20'}`}>
            <div className="flex justify-between items-center">
              <span className="font-semibold">Jahresgewinn/-verlust (berechnet)</span>
              <span className={`text-xl font-bold ${currentIS.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {currentIS.netProfit.toLocaleString('de-CH')} CHF
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
