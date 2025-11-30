# Capvero - Projekt Status & Continuity Dokumentation

**Datum:** 30. November 2025  
**Version:** v2.3 - Frontend File-Upload Integration  
**Checkpoint:** Drag & Drop File-Upload mit Extraktion und Daten-Vorschau implementiert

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

### ✅ Phase 1-9: MVP v2.0 (Abgeschlossen)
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

3. **Comprehensive Valuation (Schnelle Bewertung)**
   - Unified Input Form (5 Felder: Umsatz, EBITDA, Gewinn, Vermögen, Verbindlichkeiten)
   - Automatische Berechnung aller 5 Methoden
   - Gewichteter Durchschnitt mit Preisempfehlung (Min/Target/Max)
   - Detaillierte Argumentationen für jede Methode
   - Key Insights (EBITDA-Marge, Eigenkapitalquote, Konsistenz)

4. **AI-Integration**
   - 5-Jahres-Finanzprognose Generator
   - Branchen-spezifische Analyse
   - Risiko-Assessment
   - Chancen-Identifikation
   - Markttrends-Analyse

5. **PDF-Report-Generierung**
   - Professionelles Schweizer Standard-Layout
   - Capvero-Branding (Blue/Green/Orange)
   - Automatische S3-Upload-Integration
   - Mehrseitige Reports mit allen Details
   - Method-spezifische Detail-Darstellung

6. **Dashboard & UI**
   - Landing Page mit Hero Section
   - User Dashboard mit Bewertungsübersicht
   - Historische Daten und Statistiken
   - Responsive Design

7. **Testing**
   - 22/22 Vitest Tests bestanden
   - Comprehensive Valuation Tests
   - Auth Logout Tests

### ✅ Phase 11: Bilanz-Integration (Teilweise abgeschlossen)

#### Implementiert:
1. **Datenbank-Schema Erweiterung**
   - Neue Tabelle: `detailed_balances` (27 Spalten)
   - AKTIVEN: Umlaufvermögen + Anlagevermögen
   - PASSIVEN: Kurzfristiges/Langfristiges Fremdkapital + Eigenkapital
   - Source-Tracking (manual, pdf, csv, excel, api)
   - Neues Feld in `valuations`: `mode` (QUICK vs. DETAILED)

2. **Zwei Bewertungsmodi**
   - **Schnelle Bewertung:** 5 Felder, 5 Minuten
   - **Detaillierte Bewertung:** Vollständige Bilanz, 15-20 Minuten
   - Mode-Selection-Seite mit Feature-Vergleich

3. **Detailliertes Eingabeformular**
   - Vollständige Bilanz-Felder (19 Positionen)
   - 3 Jahre historische Daten mit Jahr-Switcher
   - Automatische Bilanz-Validierung (Aktiven = Passiven)
   - Tab-basierte UI: "Manuelle Eingabe" vs. "Datei hochladen"
   - Upload-Bereich für PDF/Excel/CSV

4. **PDF/Excel/CSV-Extraktion (NEU)**
   - PDF-Extraktor mit Bexio-Pattern-Matching
   - Excel/CSV-Parser mit automatischem Konto-Mapping
   - Backend tRPC API: `fileExtraction.extractFromFile`
   - Unterstützte Formate: PDF, Excel (.xlsx, .xls), CSV
   - Automatisches Mapping nach Schweizer Kontenrahmen (1000-2999)

5. **Erweiterte Bewertungslogik (NEU)**
   - Vollständige Bilanz-Integration in Bewertungsmethoden
   - Finanzielle Kennzahlen:
     * Liquidität: Current Ratio, Quick Ratio, Cash Ratio
     * Verschuldung: Debt-to-Equity, Eigenkapitalquote, Debt Ratio
     * Working Capital Analyse
   - Qualitätsbewertungen (excellent/good/fair/poor):
     * Asset Quality
     * Liquidity Quality
     * Solvency Quality
   - Intelligente Bewertungsanpassungen:
     * +10% für hervorragende Liquidität
     * +10% für hervorragende Solvenz
     * +5% für gute Asset-Qualität
     * Automatische Abschläge bei Schwächen
   - Schweizer Standards-konform

6. **Frontend File-Upload (NEU)**
   - Drag & Drop UI im "Datei hochladen"-Tab
   - File-Validierung (PDF, Excel, CSV, max 10MB)
   - Verbindung mit `trpc.fileExtraction.extractFromFile`
   - Extraktion-Progress mit Loader-Animation
   - Vollständige Daten-Vorschau:
     * Jahr, Total Aktiven, Total Passiven
     * Detaillierte Aufschlüsselung (Aktiven & Passiven)
     * Bilanz-Validierung (Warnung bei Ungleichgewicht)
     * "Mit diesen Daten fortfahren"-Button
   - Component: `client/src/components/FileUploadSection.tsx`

#### Noch zu implementieren:
1. **Frontend-Integration**
   - Detaillierte Bewertungsergebnis-Seite mit Kennzahlen
   - Kennzahlen-Dashboard (Current Ratio, Quick Ratio, Debt-to-Equity als Cards)
   - Qualitätsbewertungen mit Farb-Badges (excellent/good/fair/poor)
   - Recharts-Visualisierungen für Bilanz-Struktur

3. **Backend-Integration**
   - tRPC Router für detaillierte Bewertungen
   - DetailedBalance CRUD-Operationen
   - Erweiterte PDF-Report-Generierung

4. **Bexio API-Integration (Zukunft)**
   - Direkte API-Anbindung statt Upload
   - Automatischer Daten-Import

---

## 📂 Projekt-Struktur

```
/home/ubuntu/capvero/
├── client/                      # Frontend (React)
│   ├── public/                  # Static assets (favicon, etc.)
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.tsx         # Landing Page
│   │   │   └── dashboard/
│   │   │       ├── Dashboard.tsx
│   │   │       ├── ValuationModeSelection.tsx  # NEW: Mode-Auswahl
│   │   │       ├── ComprehensiveValuation.tsx  # Schnelle Bewertung
│   │   │       ├── ComprehensiveResult.tsx
│   │   │       └── DetailedValuation.tsx       # NEW: Detaillierte Bewertung
│   │   ├── components/ui/       # shadcn/ui Components
│   │   ├── lib/trpc.ts
│   │   └── index.css            # Capvero Design-System
│   └── index.html
├── server/
│   ├── routers.ts               # tRPC API Routes
│   ├── db.ts                    # Database Helpers
│   ├── lib/
│   │   ├── valuations/          # Bewertungsmethoden
│   │   │   ├── ebitda.ts
│   │   │   ├── dcf.ts
│   │   │   ├── market.ts
│   │   │   ├── substance.ts
│   │   │   ├── practitioners.ts
│   │   │   ├── comprehensive.ts # Multi-Method Calculator
│   │   │   ├── detailed/        # NEU: Detaillierte Bewertung
│   │   │   │   └── detailedValuation.ts
│   │   │   └── index.ts
│   │   ├── extractors/          # NEU: File-Extraktion
│   │   │   ├── pdfExtractor.ts  # PDF-Extraktion mit Bexio-Parsing
│   │   │   └── excelCsvExtractor.ts  # Excel/CSV-Extraktion
│   │   ├── ai/
│   │   │   └── forecast.ts      # AI Prognose Generator
│   │   └── pdf/
│   │       ├── generator.ts     # PDF Report (einzelne Methode)
│   │       └── comprehensiveReport.ts  # Umfassender Report
│   └── _core/                   # Framework (nicht editieren)
├── drizzle/
│   ├── schema.ts                # Datenbank-Schema
│   └── migrations/
├── todo.md                      # Feature-Tracking
├── PROJECT_STATUS.md            # Diese Datei
└── package.json

/home/ubuntu/capvero-project/    # Externe Dokumentation
├── bexio-bilanz-analyse.md      # Bexio Bilanz-Struktur Analyse
└── landing-page-analysis.txt    # Bestehende Landing Page Analyse
```

---

## 🗄️ Datenbank-Schema

### Tabellen

#### `users`
- Standard Manus Auth User-Tabelle
- Felder: id, openId, name, email, role, createdAt, updatedAt, lastSignedIn

#### `companies`
- Firmeninformationen
- Felder: id, userId, name, industry, size, revenue, employees, foundedYear, location, description

#### `valuations`
- Bewertungen (alle Methoden)
- **Wichtige Felder:**
  - `method`: EBITDA | DCF | MARKET | SUBSTANCE | PRACTITIONERS | COMPREHENSIVE
  - `mode`: QUICK | DETAILED (NEU)
  - `inputData`: JSON mit Eingabedaten
  - `result`: JSON mit Berechnungsergebnissen

#### `detailed_balances` (NEU)
- Vollständige Bilanz-Daten für detaillierte Bewertungen
- **27 Spalten:**
  - AKTIVEN: cash, accountsReceivable, inventory, prepaidExpenses, otherCurrentAssets, financialInvestments, tangibleAssets, intangibleAssets
  - PASSIVEN: accountsPayable, shortTermDebt, accruedExpenses, socialSecurityPayables, otherCurrentLiabilities, longTermDebt, provisions, shareCapital, retainedEarnings, currentYearProfit
  - Metadata: year, source (manual|pdf|csv|excel|api), valuationId, userId

#### `forecasts`
- AI-generierte Prognosen
- Felder: id, valuationId, userId, forecast (JSON), risks, opportunities, marketTrends

#### `reports`
- PDF-Reports (S3-Referenzen)
- Felder: id, valuationId, userId, reportUrl, fileKey

---

## 🔌 API Routes (tRPC)

### `auth`
- `me`: Get current user
- `logout`: Logout user

### `valuations`
- `calculateEBITDA`: EBITDA-Methode
- `calculateDCF`: DCF-Methode
- `calculateMarket`: Marktwertmethode
- `calculateSubstance`: Substanzwertmethode
- `calculatePractitioners`: Praktikermethode
- `calculateComprehensive`: Alle 5 Methoden parallel (Schnelle Bewertung)
- `list`: User's Valuations
- `getById`: Single Valuation
- `getIndustries`: Available Industries

### `forecast`
- `generate`: AI-Prognose generieren
- `getByValuationId`: Gespeicherte Prognose laden

### `reports`
- `generate`: PDF-Report generieren
- `generateComprehensive`: Umfassender PDF-Report
- `list`: User's Reports

### `fileExtraction` (NEU)
- `extractFromFile`: PDF/Excel/CSV-Extraktion mit Bexio-Mapping

### Noch zu implementieren:
- `valuations.calculateDetailed`: Detaillierte Bewertung mit vollständiger Bilanz
- `detailedBalances.create`: Bilanz-Daten speichern
- `detailedBalances.getByValuationId`: Bilanz-Daten laden

---

## 🎨 Design-System

### Farben (OKLCH-Format für Tailwind 4)
- **Primary:** Blue (#3b82f6)
- **Chart-2:** Green (#10b981)
- **Chart-3:** Orange (#f59e0b)
- **Background:** Light (#ffffff)
- **Foreground:** Dark (#0a0a0a)

### Typography
- **Font:** Inter (Google Fonts)
- **Stil:** Modern, Professional

### UI-Patterns
- Glassmorphism-Effekte
- Weiche Schatten
- Gradient-Überschriften
- Card-basiertes Layout

---

## 🧪 Testing

### Vitest Tests
- **Location:** `/home/ubuntu/capvero/server/*.test.ts`
- **Status:** 22/22 Tests bestanden

**Test-Dateien:**
1. `server/auth.logout.test.ts` (1 Test)
2. `server/valuations.test.ts` (14 Tests)
3. `server/comprehensive.test.ts` (7 Tests)

**Test-Command:**
```bash
cd /home/ubuntu/capvero && pnpm test
```

---

## 🚀 Deployment-Status

### Aktuell
- **Lokal:** https://3000-i1156ud8dgcuzzdd6xnra-6cb2c1c3.manusvm.computer
- **Status:** Development Server läuft
- **Checkpoint:** 3388cd62 (MVP v2.0)

### Noch zu tun
1. **GitHub Push**
   - Repository: https://github.com/CapvDev99/CapveroZero
   - Branch: main

2. **Vercel Deployment**
   - Account: CapvDev99 (Vercel Pro Plan, 14-Tage Trial aktiv)
   - MCP Connector: Verfügbar

3. **Domain-Konfiguration**
   - Domain: capvero.ch (bei Hostpoint)
   - DNS-Einträge bei Hostpoint setzen:
     - A-Record: `@` → Vercel IP
     - CNAME: `www` → `cname.vercel-dns.com`

---

## 📋 Nächste Schritte (Priorisiert)

### Phase 11 (Fortsetzung): Bilanz-Integration
1. **PDF/Excel/CSV-Extraktion implementieren**
   - OCR für Bexio PDF (manus-speech-to-text oder externe OCR-API)
   - Excel/CSV Parsing (xlsx, papaparse)
   - Automatisches Mapping von Bexio-Konten
   - Validierung und Fehlerbehandlung

2. **Erweiterte Bewertungslogik**
   - Detaillierte Bewertungsmethoden mit vollständiger Bilanz
   - Liquiditätsanalyse, Verschuldungsgrad, Working Capital
   - Asset Quality Assessment

3. **Backend-Integration**
   - tRPC Router für `valuations.calculateDetailed`
   - DetailedBalance CRUD-Operationen
   - Erweiterte PDF-Report-Generierung mit Kennzahlen

4. **Testing**
   - Vitest Tests für neue Features
   - Integration Tests für Upload-Flow

5. **Deployment**
   - GitHub Push
   - Vercel Deployment
   - Domain-Konfiguration

### Zukünftige Features
- Bexio API-Integration (direkte Anbindung)
- AI-Prognose-UI mit Chart.js-Visualisierung
- Bewertungs-Vergleich (mehrere Szenarien)
- Excel-Export
- Payment-Integration (Stripe)
- Team-Funktionen
- White-Label Option

---

## 🔑 Wichtige Informationen

### Environment Variables (Vercel)
Folgende Env-Vars müssen in Vercel gesetzt werden:
- `DATABASE_URL`: Vercel Postgres Connection String
- `JWT_SECRET`: Generieren mit `openssl rand -base64 32`
- Alle anderen werden automatisch von Manus übernommen

### Bestehende Website
- **URL:** capvero.io (alte Version)
- **FTP:** sl2542.web.hostpoint.ch
- **Credentials:** web@capvero.io / SUMMERFEELINGS@2025!
- **Status:** Landing Page übernommen, Login-Bereich ersetzt

### Bexio-Bilanz Referenz
- **PDF:** `/home/ubuntu/upload/bilanz_digital-minds-gmbh_31-12-2023_1764508763.pdf`
- **Analyse:** `/home/ubuntu/capvero-project/bexio-bilanz-analyse.md`
- **Struktur:** Schweizer OR-Standard

---

## 📞 Kontakt & Support

### GitHub
- **Account:** CapvDev99
- **Repository:** https://github.com/CapvDev99/CapveroZero

### Vercel
- **Account:** CapvDev99
- **Plan:** Pro (14-Tage Trial)
- **MCP:** Verbunden

### Domain
- **Registrar:** Hostpoint
- **Domain:** capvero.ch

---

## 🔄 Task Continuity

### Bei Übertragung in neuen Manus Task:

1. **Projekt-Zugriff:**
   - Projekt-Pfad: `/home/ubuntu/capvero`
   - Checkpoint: `3388cd62` (oder neuester)
   - GitHub: https://github.com/CapvDev99/CapveroZero

2. **Wichtige Dateien:**
   - `/home/ubuntu/capvero/PROJECT_STATUS.md` (diese Datei)
   - `/home/ubuntu/capvero/todo.md` (Feature-Tracking)
   - `/home/ubuntu/capvero-project/bexio-bilanz-analyse.md`

3. **Nächster Schritt:**
   - Siehe "Nächste Schritte (Priorisiert)" oben
   - Beginne mit PDF/Excel/CSV-Extraktion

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
**Version:** v2.1
