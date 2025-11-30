import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, TrendingUp, TrendingDown } from "lucide-react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

const COLORS = {
  primary: "hsl(var(--primary))",
  chart2: "hsl(var(--chart-2))",
  chart3: "hsl(var(--chart-3))",
  chart4: "hsl(var(--chart-4))",
};

export default function CompareValuations() {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const { data: valuations } = trpc.valuations.list.useQuery();

  const toggleSelection = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  // Get selected valuations data
  const selectedValuations = valuations?.filter((v) => selectedIds.includes(v.id)) || [];

  // Prepare comparison data
  const comparisonData = selectedValuations.map((v) => {
    const details = v.details ? JSON.parse(v.details) : null;
    return {
      name: v.companyName,
      valuation: v.valuation,
      confidence: details?.confidence || 0,
      currentRatio: details?.ratios?.currentRatio || 0,
      equityRatio: details?.ratios?.equityRatio || 0,
    };
  });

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
        <div className="max-w-7xl mx-auto">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm" className="mb-6">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Zurück zum Dashboard
            </Button>
          </Link>

          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2">Bewertungen vergleichen</h1>
            <p className="text-muted-foreground">
              Wählen Sie bis zu 4 Bewertungen aus um sie zu vergleichen
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Selection Panel */}
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle>Bewertungen auswählen</CardTitle>
                <CardDescription>
                  {selectedIds.length} von {valuations?.length || 0} ausgewählt
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {valuations?.map((v) => (
                    <div
                      key={v.id}
                      className="flex items-center space-x-2 p-3 rounded-lg border hover:bg-accent cursor-pointer"
                      onClick={() => toggleSelection(v.id)}
                    >
                      <Checkbox
                        checked={selectedIds.includes(v.id)}
                        disabled={!selectedIds.includes(v.id) && selectedIds.length >= 4}
                      />
                      <div className="flex-1">
                        <p className="font-medium">{v.companyName}</p>
                        <p className="text-sm text-muted-foreground">
                          CHF {v.valuation.toLocaleString("de-CH")}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Comparison Panel */}
            <div className="lg:col-span-2 space-y-6">
              {selectedIds.length === 0 ? (
                <Card>
                  <CardContent className="flex items-center justify-center h-64">
                    <p className="text-muted-foreground">
                      Wählen Sie mindestens eine Bewertung aus um sie zu vergleichen
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <>
                  {/* Valuation Comparison Chart */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Unternehmenswert Vergleich</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={comparisonData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`} />
                          <Tooltip formatter={(value: number) => `CHF ${value.toLocaleString("de-CH")}`} />
                          <Legend />
                          <Bar dataKey="valuation" fill={COLORS.primary} name="Unternehmenswert" />
                        </BarChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>

                  {/* Financial Ratios Comparison */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Finanzkennzahlen Vergleich</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={comparisonData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip />
                          <Legend />
                          <Bar dataKey="currentRatio" fill={COLORS.chart2} name="Current Ratio" />
                          <Bar dataKey="equityRatio" fill={COLORS.chart3} name="Eigenkapitalquote %" />
                        </BarChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>

                  {/* Comparison Table */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Detaillierter Vergleich</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="border-b">
                              <th className="text-left p-3 font-medium">Kennzahl</th>
                              {selectedValuations.map((v) => (
                                <th key={v.id} className="text-left p-3 font-medium">
                                  {v.companyName}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            <tr className="border-b">
                              <td className="p-3 text-muted-foreground">Unternehmenswert</td>
                              {selectedValuations.map((v) => (
                                <td key={v.id} className="p-3 font-medium">
                                  CHF {v.valuation.toLocaleString("de-CH")}
                                </td>
                              ))}
                            </tr>
                            <tr className="border-b">
                              <td className="p-3 text-muted-foreground">Vertrauensstufe</td>
                              {selectedValuations.map((v) => {
                                const details = v.details ? JSON.parse(v.details) : null;
                                return (
                                  <td key={v.id} className="p-3">
                                    {details?.confidence || 0}%
                                  </td>
                                );
                              })}
                            </tr>
                            <tr className="border-b">
                              <td className="p-3 text-muted-foreground">Current Ratio</td>
                              {selectedValuations.map((v) => {
                                const details = v.details ? JSON.parse(v.details) : null;
                                return (
                                  <td key={v.id} className="p-3">
                                    {details?.ratios?.currentRatio?.toFixed(2) || "N/A"}
                                  </td>
                                );
                              })}
                            </tr>
                            <tr className="border-b">
                              <td className="p-3 text-muted-foreground">Eigenkapitalquote</td>
                              {selectedValuations.map((v) => {
                                const details = v.details ? JSON.parse(v.details) : null;
                                return (
                                  <td key={v.id} className="p-3">
                                    {details?.ratios?.equityRatio?.toFixed(1) || "N/A"}%
                                  </td>
                                );
                              })}
                            </tr>
                            <tr className="border-b">
                              <td className="p-3 text-muted-foreground">Erstellt am</td>
                              {selectedValuations.map((v) => (
                                <td key={v.id} className="p-3 text-sm">
                                  {new Date(v.createdAt).toLocaleDateString("de-CH")}
                                </td>
                              ))}
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
