# Capvero - Projekt Status & Continuity Dokumentation

**Datum:** 30. November 2025  
**Version:** v2.8 - Erfolgsrechnung komplett integriert (Frontend, Backend, Extraktion)  
**Checkpoint:** IncomeStatementSection in UI eingebunden, PDF/Excel/CSV-Extraktoren um Erfolgsrechnung erweitert (parseBexioIncomeStatement, mapBexioIncomeStatementAccounts), Backend extrahiert automatisch Bilanz + Erfolgsrechnung aus allen Formaten, intelligente Fallback-Logik nutzt echte EBITDA/Revenue wenn verfügbar. Bereit für Upload-Validierung-Fix und Testing.

---

## 🎯 Projekt-Übersicht

**Capvero** ist eine SaaS-Plattform für Unternehmensbewertungen und Nachfolgeplanung in der Schweiz.

### Tech Stack
- **Frontend & Backend:** Next.js 14 (App Router, TypeScript)
- **Styling:** Tailwind CSS 4 + shadcn/ui
- **Authentication:** Manus OAuth
- **Datenbank:** Vercel Postgres (via Drizzle ORM)
- **AI:** Manus OpenAI API (Gemini 2.5 Flash)
- **PDF-Generation:** pdfkit
- **Deployment:** Vercel Pro Plan
- **Domain:** capvero.ch (bei Hostpoint registriert)

---

## 📦 Implementierte Features

### ✅ Phase 1-12: MVP v2.4 (Aktuell)

#### Kern-Features:
1. **Authentication System**
   - Manus OAuth Integration
   - User Roles (Admin, User)
   - Session Management

2. **5 Bewertungsmethoden (Business Logic)**
   - EBITDA-Methode (Multiple-basiert)
   - DCF-Methode (Discounted Cash Flow)
   - Marktwertmethode (Comparable Companies)
   - Substanzwertmethode (Asset-Based)
   - Praktikermethode (Schweizer Standard)

3. **Zwei Bewertungsmodi**
   - **Schnelle Bewertung:** 5 Felder (Umsatz, EBITDA, Gewinn, Vermögen, Verbindlichkeiten), 5 Minuten
   - **Detaillierte Bewertung:** Vollständige Bilanz (19 Positionen), 15-20 Minuten

#### Schnelle Bewertung (COMPREHENSIVE):
- Unified Input Form (5 Felder, 3 Jahre)
- Automatische Berechnung aller 5 Methoden
- Gewichteter Durchschnitt mit Preisempfehlung (Min/Target/Max)
- Detaillierte Argumentationen für jede Methode
- Key Insights (EBITDA-Marge, Eigenkapitalquote, Konsistenz)
- Umfassender PDF-Report

#### Detaillierte Bewertung (DETAILED) - NEU:
1. **Vollständiges Bilanz-Eingabeformular**
   - 19 Bilanzpositionen (Aktiven & Passiven)
   - 3 Jahre historische Daten mit Jahr-Switcher
   - Automatische Bilanz-Validierung (Aktiven = Passiven)
   - Tab-basierte UI: "Manuelle Eingabe" vs. "Datei hochladen"

2. **File-Upload mit Drag & Drop**
   - PDF/Excel/CSV-Upload
   - Automatische Extraktion von Bexio-Bilanzen
   - Echtzeit-Progress-Anzeige
   - Vollständige Daten-Vorschau mit Validierung
   - "Mit diesen Daten fortfahren"-Button

3. **PDF/Excel/CSV-Extraktion**
   - PDF-Extraktor mit Bexio-Pattern-Matching
   - Excel/CSV-Parser mit automatischem Konto-Mapping
   - Backend tRPC API: `fileExtraction.extractFromFile`
   - Automatisches Mapping nach Schweizer Kontenrahmen (1000-2999)

4. **Erweiterte Bewertungslogik**
   - Vollständige Bilanz-Integration
   - Finanzielle Kennzahlen:
     * Liquidität: Current Ratio, Quick Ratio, Cash Ratio
     * Verschuldung: Debt-to-Equity, Eigenkapitalquote
     * Working Capital Analyse
   - Qualitätsbewertungen (excellent/good/fair/poor):
     * Asset Quality
     * Liquidity Quality
     * Solvency Quality
   - Intelligente Bewertungsanpassungen:
     * +10% für hervorragende Liquidität
     * +10% für hervorragende Solvenz
     * +5% für gute Asset-Qualität

5. **Detaillierte Bewertungsergebnis-Seite**
   - Kennzahlen-Dashboard (Current Ratio, Quick Ratio, Debt-to-Equity als Cards)
   - Qualitätsbewertungen mit Farb-Badges
   - Recharts-Visualisierungen:
     * Bar-Chart: Bewertungsmethoden im Vergleich
     * Pie-Charts: Bilanz-Struktur (Aktiven & Passiven)
   - Bewertungsanpassungen mit Trend-Indikatoren
   - Detaillierte Methodenanalyse

6. **Backend-Integration**
   - tRPC Router `valuations.calculateDetailed`
   - Automatische Revenue/EBITDA-Schätzung aus Bilanz
   - Integration mit erweiterter Bewertungslogik
   - Vollständige Datenbank-Speicherung

#### Weitere Features:
7. **AI-Integration**
   - 5-Jahres-Finanzprognose Generator
   - Branchen-spezifische Analyse
   - Risiko-Assessment
   - Chancen-Identifikation

8. **PDF-Report-Generierung**
   - Professionelles Schweizer Standard-Layout
   - Capvero-Branding (Blue/Green/Orange)
   - S3-Integration
   - Mehrseitige Reports

9. **Dashboard & UI**
   - Landing Page mit Hero Section
   - User Dashboard mit Bewertungsübersicht
   - Mode-Selection-Seite
   - Responsive Design

10. **Testing**
    - 22/22 Vitest Tests bestanden

---

## 📂 Projekt-Struktur

```
/home/ubuntu/capvero/
├── client/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.tsx
│   │   │   └── dashboard/
│   │   │       ├── Dashboard.tsx
│   │   │       ├── ValuationModeSelection.tsx
│   │   │       ├── ComprehensiveValuation.tsx
│   │   │       ├── ComprehensiveResult.tsx
│   │   │       ├── DetailedValuation.tsx           # NEU
│   │   │       └── DetailedValuationResult.tsx     # NEU
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   └── FileUploadSection.tsx               # NEU
│   │   └── index.css
├── server/
│   ├── routers.ts                                  # Erweitert mit calculateDetailed
│   ├── db.ts
│   ├── lib/
│   │   ├── valuations/
│   │   │   ├── comprehensive.ts
│   │   │   └── detailed/
│   │   │       └── detailedValuation.ts            # NEU
│   │   ├── extractors/                             # NEU
│   │   │   ├── pdfExtractor.ts
│   │   │   └── excelCsvExtractor.ts
│   │   ├── ai/
│   │   │   └── forecast.ts
│   │   └── pdf/
│   │       ├── generator.ts
│   │       └── comprehensiveReport.ts
├── drizzle/
│   └── schema.ts                                   # Erweitert mit detailed_balances
├── todo.md
├── PROJECT_STATUS.md
└── package.json
```

---

## 🗄️ Datenbank-Schema

### Tabellen

#### `valuations`
- **Wichtige Felder:**
  - `method`: EBITDA | DCF | MARKET | SUBSTANCE | PRACTITIONERS | COMPREHENSIVE
  - `mode`: QUICK | DETAILED
  - `inputData`: JSON mit Eingabedaten
  - `details`: JSON mit Berechnungsergebnissen

#### `detailed_balances`
- **27 Spalten:**
  - AKTIVEN: cash, accountsReceivable, inventory, prepaidExpenses, otherCurrentAssets, financialInvestments, tangibleAssets, intangibleAssets
  - PASSIVEN: accountsPayable, shortTermDebt, accruedExpenses, socialSecurityPayables, otherCurrentLiabilities, longTermDebt, provisions, shareCapital, retainedEarnings, currentYearProfit
  - Metadata: year, source (manual|pdf|csv|excel|api), valuationId, userId

---

## 🔌 API Routes (tRPC)

### `valuations`
- `calculateComprehensive`: Schnelle Bewertung (alle 5 Methoden)
- `calculateDetailed`: Detaillierte Bewertung mit vollständiger Bilanz ✨ NEU
- `list`: User's Valuations
- `getById`: Single Valuation
- `getIndustries`: Available Industries

### `fileExtraction` ✨ NEU
- `extractFromFile`: PDF/Excel/CSV-Extraktion mit Bexio-Mapping

### `forecast`
- `generate`: AI-Prognose generieren
- `getByValuationId`: Gespeicherte Prognose laden

### `reports`
- `generate`: PDF-Report generieren
- `generateComprehensive`: Umfassender PDF-Report

---

## 📋 Nächste Schritte (Priorisiert)

### Sofort (Phase 12):
1. **Frontend-Integration vervollständigen**
   - DetailedValuation → calculateDetailed → DetailedValuationResult
   - Submit-Button mit tRPC-Mutation verbinden
   - Navigation zur Result-Page nach erfolgreicher Berechnung

2. **Testing**
   - Vitest Tests für calculateDetailed
   - Integration Tests für Upload-Flow
   - E2E-Test: Upload → Extraktion → Bewertung → Result

3. **Vercel Deployment**
   - GitHub Push zu CapveroZero
   - Vercel Projekt erstellen via MCP
   - Environment Variables konfigurieren
   - Domain capvero.ch verbinden

### Zukünftige Features:
- Bexio API-Integration (direkte Anbindung)
- AI-Prognose-UI mit Chart.js
- Bewertungs-Vergleich
- Excel-Export
- Payment-Integration (Stripe)

---

## 🚀 Deployment-Status

### Aktuell
- **Lokal:** https://3000-i1156ud8dgcuzzdd6xnra-6cb2c1c3.manusvm.computer
- **Status:** Development Server läuft

### Noch zu tun
1. **GitHub Push**
   - Repository: https://github.com/CapvDev99/CapveroZero
   - Command: `gh repo clone CapvDev99/CapveroZero && cd CapveroZero && cp -r /home/ubuntu/capvero/* . && git add . && git commit -m "MVP v2.4" && git push`

2. **Vercel Deployment**
   - Via MCP Connector
   - Account: CapvDev99 (Vercel Pro Plan)

3. **Domain-Konfiguration**
   - capvero.ch bei Hostpoint
   - DNS-Einträge setzen

---

## 🔄 Task Continuity

### Bei Übertragung in neuen Manus Task:

1. **Projekt-Zugriff:**
   - Projekt-Pfad: `/home/ubuntu/capvero`
   - Neuester Checkpoint verwenden
   - GitHub: https://github.com/CapvDev99/CapveroZero

2. **Wichtige Dateien:**
   - `/home/ubuntu/capvero/PROJECT_STATUS.md` (diese Datei)
   - `/home/ubuntu/capvero/todo.md` (Feature-Tracking)

3. **Nächster Schritt:**
   - Frontend-Integration vervollständigen
   - Testing
   - Vercel Deployment

4. **Commands:**
   ```bash
   cd /home/ubuntu/capvero
   pnpm dev          # Start dev server
   pnpm test         # Run tests
   pnpm db:push      # Push schema changes
   ```

---

**Erstellt:** 30. November 2025  
**Letztes Update:** 30. November 2025  
**Version:** v2.4
