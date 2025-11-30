# Capvero - Task Handover & Continuity Dokumentation

**Datum:** 30. November 2025  
**Version:** v2.9 - Upload-Validierung gefixt, bereit für Testing & Deployment  
**GitHub Repository:** https://github.com/CapvDev99/CapveroZero  
**Vercel Account:** CapvDev99 (Pro Plan, 14-Tage Trial aktiv)  
**Domain:** capvero.ch (bei Hostpoint registriert)

---

## 🎯 Projekt-Übersicht

**Capvero** ist eine SaaS-Plattform für professionelle Unternehmensbewertungen und Nachfolgeplanung in der Schweiz. Das System bietet zwei Bewertungsmodi:

1. **Schnelle Bewertung** (5 Min): Einfache Eingabe von 5 Kennzahlen für schnelle Schätzung
2. **Detaillierte Bewertung** (15-20 Min): Vollständige Bilanz + Erfolgsrechnung für präzise Bewertung

### Kernfunktionen
- ✅ **5 Bewertungsmethoden:** EBITDA, DCF, Marktwert, Substanzwert, Praktikermethode
- ✅ **AI-Prognosen:** 5-Jahres-Finanzprognose mit Manus OpenAI API (Gemini 2.5 Flash)
- ✅ **PDF-Reports:** Professionelle Bewertungsberichte mit Schweizer Standard-Layout
- ✅ **File-Upload:** Automatische Extraktion von Bexio-Bilanzen (PDF/Excel/CSV)
- ✅ **Erfolgsrechnung:** Vollständige Integration für präzise EBITDA/Revenue-Daten

---

## ✅ Was bisher erledigt wurde

### Phase 1-2: Grundlagen & Datenbank (v1.0 - v2.0)
- ✅ Next.js 14 Projekt mit TypeScript, tRPC, Drizzle ORM, Tailwind CSS 4
- ✅ Manus OAuth Authentication (Admin/User Rollen)
- ✅ Vercel Postgres Integration
- ✅ Datenbank-Schema: `users`, `companies`, `valuations`, `forecasts`, `reports`

### Phase 3-4: Business Logic (v2.0 - v2.1)
- ✅ Alle 5 Bewertungsmethoden implementiert (EBITDA, DCF, Market, Substance, Practitioners)
- ✅ Gewichteter Durchschnitt-Algorithmus
- ✅ Preisempfehlungs-Logik (Min/Target/Max)
- ✅ 22 Vitest Tests (alle bestanden)

### Phase 5-6: AI & PDF (v2.1 - v2.2)
- ✅ Manus OpenAI API Integration (Gemini 2.5 Flash)
- ✅ 5-Jahres-Finanzprognose Generator
- ✅ Branchen-Analyse, Risiko-Assessment, Chancen-Identifikation
- ✅ PDF-Report-Generator mit pdfkit
- ✅ Umfassender PDF-Report mit allen 5 Methoden und Argumentationen

### Phase 7-8: Frontend & UI (v2.2 - v2.4)
- ✅ Landing Page mit Capvero-Branding (Blue/Green/Orange Gradient)
- ✅ Dashboard mit Bewertungsübersicht
- ✅ Mode-Selection (Schnell vs. Detailliert)
- ✅ Comprehensive Valuation Form (3-Jahres-Eingabe)
- ✅ Comprehensive Result Page mit Kennzahlen und Charts (Recharts)

### Phase 9-11: Bilanz-Integration (v2.4 - v2.7)
- ✅ `detailed_balances` Tabelle mit 27 Spalten (vollständige Bilanz)
- ✅ DetailedValuation Form mit 19 Bilanz-Feldern
- ✅ PDF/Excel/CSV-Extraktion mit Bexio-Pattern-Matching
- ✅ Automatisches Mapping (Schweizer Kontenrahmen 1000-2999)
- ✅ Drag & Drop File-Upload UI
- ✅ Daten-Vorschau mit Bilanz-Validierung

### Phase 12-13: Erfolgsrechnung-Integration (v2.7 - v2.9)
- ✅ `income_statements` Tabelle mit 17 Feldern
- ✅ IncomeStatementSection Komponente (10 Felder)
- ✅ Automatische EBITDA/EBIT/Net Profit-Berechnung
- ✅ PDF/Excel-Extraktor um Erfolgsrechnung erweitert (Konten 3000-8999)
- ✅ Backend extrahiert automatisch Bilanz + Erfolgsrechnung
- ✅ Intelligente Fallback-Logik (echte Daten vs. Schätzung)
- ✅ **Upload-Validierung gefixt** (prüft Upload ODER manuelle Eingabe)

### Phase 14: Erweiterte Bewertungslogik (v2.5 - v2.6)
- ✅ Finanzielle Kennzahlen (Current Ratio, Quick Ratio, Debt-to-Equity)
- ✅ Qualitätsbewertungen (Asset Quality, Liquidity, Solvency)
- ✅ Intelligente Bewertungsanpassungen (+10% bei hervorragender Liquidität/Solvenz)
- ✅ DetailedValuationResult Page mit Kennzahlen-Dashboard

---

## 🚧 Was noch offen ist

### Kritisch (Vor Deployment)
1. **Testing mit echten Bexio-Dokumenten**
   - PDF-Upload testen mit echten Bilanzen + Erfolgsrechnungen
   - Validierung der Extraktion (Konten 1000-8999)
   - End-to-End Test: Upload → Extraktion → Bewertung → Result

2. **Bug-Fixes (falls nötig)**
   - PDF-Extraktion mit komplexen Bexio-Layouts testen
   - Edge Cases behandeln (fehlende Konten, unvollständige Daten)

### Deployment (Nächster Schritt)
3. **GitHub Push**
   ```bash
   cd /home/ubuntu/capvero
   gh auth login  # Falls nötig
   git init
   git add .
   git commit -m "Capvero v2.9 - Production Ready"
   git branch -M main
   git remote add origin https://github.com/CapvDev99/CapveroZero.git
   git push -u origin main
   ```

4. **Vercel Deployment via MCP**
   - Nutze `manus-mcp-cli` mit Vercel MCP Connector
   - Erstelle Vercel-Projekt und verbinde mit GitHub
   - Setze Environment Variables:
     - `DATABASE_URL` (Vercel Postgres)
     - `JWT_SECRET` (generiere mit `openssl rand -base64 32`)
     - Alle anderen Env-Vars werden automatisch von Manus übernommen

5. **Domain-Konfiguration**
   - Bei Hostpoint DNS-Einträge setzen:
     - A-Record: `@` → Vercel IP
     - CNAME: `www` → `cname.vercel-dns.com`

### Nice-to-Have (Nach Deployment)
6. **PDF-Download-Button aktivieren**
   - Implementiere "PDF herunterladen" in DetailedValuationResult
   - Verbinde mit `trpc.reports.generateComprehensive`

7. **Excel-Export**
   - Zusätzlich zum PDF einen Excel-Export mit allen Berechnungsdetails

8. **Bexio API-Integration**
   - Direkte Anbindung an Bexio API (statt File-Upload)
   - OAuth-Flow für Bexio-Login

---

## 📁 Projekt-Struktur

```
/home/ubuntu/capvero/
├── client/                          # Frontend (React 19 + Vite)
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.tsx            # Landing Page
│   │   │   └── dashboard/
│   │   │       ├── Dashboard.tsx   # Bewertungsübersicht
│   │   │       ├── ValuationModeSelection.tsx  # Schnell vs. Detailliert
│   │   │       ├── ComprehensiveValuation.tsx  # Schnelle Bewertung
│   │   │       ├── ComprehensiveResult.tsx     # Schnelle Ergebnis-Seite
│   │   │       ├── DetailedValuation.tsx       # Detaillierte Bewertung
│   │   │       └── DetailedValuationResult.tsx # Detaillierte Ergebnis-Seite
│   │   ├── components/
│   │   │   ├── FileUploadSection.tsx          # Drag & Drop Upload
│   │   │   └── IncomeStatementSection.tsx     # Erfolgsrechnung-Eingabe
│   │   └── lib/trpc.ts             # tRPC Client
│   └── public/                      # Static Assets (Favicon, etc.)
├── server/
│   ├── routers.ts                   # tRPC API Routes
│   ├── db.ts                        # Datenbank-Helper
│   ├── lib/
│   │   ├── valuations/
│   │   │   ├── ebitda.ts           # EBITDA-Methode
│   │   │   ├── dcf.ts              # DCF-Methode
│   │   │   ├── market.ts           # Marktwertmethode
│   │   │   ├── substance.ts        # Substanzwertmethode
│   │   │   ├── practitioners.ts    # Praktikermethode
│   │   │   ├── comprehensive.ts    # Multi-Method Calculator
│   │   │   └── detailed/
│   │   │       └── detailedValuation.ts  # Erweiterte Bewertungslogik
│   │   ├── ai/
│   │   │   └── forecast.ts         # AI-Prognose Generator
│   │   ├── pdf/
│   │   │   ├── generator.ts        # Einfacher PDF-Report
│   │   │   └── comprehensiveReport.ts  # Umfassender PDF-Report
│   │   └── extractors/
│   │       ├── pdfExtractor.ts     # PDF-Extraktion (Bilanz + Erfolgsrechnung)
│   │       └── excelCsvExtractor.ts # Excel/CSV-Extraktion
│   └── _core/                       # Framework-Plumbing (OAuth, Context, etc.)
├── drizzle/
│   └── schema.ts                    # Datenbank-Schema
├── todo.md                          # Feature-Tracking
├── PROJECT_STATUS.md                # Projekt-Status
└── TASK_HANDOVER.md                 # Dieses Dokument

```

---

## 🔑 Wichtige API Routes

### Valuations
- `valuations.calculateComprehensive` - Schnelle Bewertung (alle 5 Methoden)
- `valuations.calculateDetailed` - Detaillierte Bewertung (mit vollständiger Bilanz + Erfolgsrechnung)
- `valuations.list` - User's Bewertungen
- `valuations.getById` - Einzelne Bewertung

### File Extraction
- `fileExtraction.extractFromFile` - Extrahiert Bilanz + Erfolgsrechnung aus PDF/Excel/CSV

### AI Forecast
- `forecast.generate` - Generiert 5-Jahres-Prognose
- `forecast.getByValuationId` - Lädt gespeicherte Prognose

### Reports
- `reports.generate` - Generiert einfachen PDF-Report
- `reports.generateComprehensive` - Generiert umfassenden PDF-Report (alle Methoden)

---

## 🗄️ Datenbank-Schema

### Tabellen
1. **users** - Benutzer (Manus OAuth)
2. **companies** - Firmeninformationen
3. **valuations** - Bewertungen (mode: QUICK | COMPREHENSIVE | DETAILED)
4. **detailed_balances** - Vollständige Bilanz (27 Felder)
5. **income_statements** - Erfolgsrechnung (17 Felder)
6. **forecasts** - AI-Prognosen
7. **reports** - PDF-Reports (S3-Referenzen)

---

## 🧪 Testing

### Vitest Tests
```bash
cd /home/ubuntu/capvero
pnpm test
```

**Aktueller Status:** 22/22 Tests bestanden ✅

**Test-Dateien:**
- `server/valuations.test.ts` - Alle 5 Bewertungsmethoden
- `server/comprehensive.test.ts` - Multi-Method Calculator
- `server/auth.logout.test.ts` - Auth-Flow

---

## 🚀 Deployment-Anleitung

### 1. GitHub Push (via gh CLI)
```bash
cd /home/ubuntu/capvero

# Falls noch nicht eingeloggt
gh auth login

# Repository initialisieren
git init
git add .
git commit -m "Capvero v2.9 - Production Ready with Balance Sheet + Income Statement"
git branch -M main

# Remote hinzufügen und pushen
git remote add origin https://github.com/CapvDev99/CapveroZero.git
git push -u origin main
```

### 2. Vercel Deployment (via MCP)
```bash
# Vercel MCP Connector nutzen
manus-mcp-cli tool list --server vercel

# Projekt erstellen
manus-mcp-cli tool call create-project --server vercel --input '{
  "name": "capvero",
  "gitUrl": "https://github.com/CapvDev99/CapveroZero",
  "framework": "nextjs"
}'

# Environment Variables setzen
manus-mcp-cli tool call set-env-vars --server vercel --input '{
  "projectId": "<project_id>",
  "env": {
    "DATABASE_URL": "<vercel_postgres_url>",
    "JWT_SECRET": "<generated_secret>"
  }
}'
```

### 3. Vercel Postgres einrichten
1. Gehe zu Vercel Dashboard → Storage → Create Database → Postgres
2. Kopiere `DATABASE_URL` und setze als Environment Variable
3. Führe Migration aus: `pnpm db:push` (lokal mit Vercel Postgres URL)

### 4. Domain-Konfiguration (capvero.ch)
Bei Hostpoint DNS-Einträge setzen:
```
Type    Name    Value
A       @       76.76.21.21  (Vercel IP)
CNAME   www     cname.vercel-dns.com
```

In Vercel Dashboard:
- Settings → Domains → Add Domain → `capvero.ch`
- Vercel verifiziert automatisch DNS

---

## 🐛 Bekannte Issues & Workarounds

### 1. PDF-Extraktion kann bei komplexen Layouts fehlschlagen
**Workaround:** User soll manuell eingeben oder Excel/CSV verwenden

### 2. Bilanz-Validierung zu strikt
**Status:** ✅ Gefixt in v2.9 (prüft Upload ODER manuelle Eingabe)

### 3. Erfolgsrechnung-Felder nicht vorausgefüllt nach Upload
**Status:** ✅ Gefixt in v2.9 (handleDataExtracted füllt beide aus)

---

## 📞 Wichtige Kontakte & Zugänge

### GitHub
- **Account:** CapvDev99
- **Repository:** https://github.com/CapvDev99/CapveroZero
- **Zugang:** Via gh CLI (bereits konfiguriert)

### Vercel
- **Account:** CapvDev99
- **Plan:** Pro (€20/Monat, 14-Tage Trial aktiv)
- **Zugang:** Via MCP Connector

### Domain
- **Registrar:** Hostpoint
- **Domain:** capvero.ch
- **DNS-Zugang:** Hostpoint Control Panel

### Manus
- **OpenAI API:** Bereits konfiguriert (Gemini 2.5 Flash)
- **OAuth:** Bereits konfiguriert
- **S3 Storage:** Bereits konfiguriert

---

## 🎯 Nächste Schritte für neuen Task

1. **Sofort:**
   - Testing mit echten Bexio-Dokumenten
   - Bug-Fixes falls nötig

2. **Deployment:**
   - GitHub Push via gh CLI
   - Vercel Deployment via MCP
   - Domain-Konfiguration

3. **Nach Deployment:**
   - PDF-Download-Button aktivieren
   - Excel-Export implementieren
   - Bexio API-Integration

---

## 📝 Wichtige Notizen

- **Keine OpenAI-Kosten:** Läuft über Manus OpenAI API
- **Schweizer Standards:** Kontenrahmen 1000-8999, Praktikermethode
- **Checkpoint-System:** Regelmäßige Checkpoints für Task-Continuity
- **Testing:** Vitest für Backend, manuelle Tests für Frontend
- **Deployment:** Vercel Pro Plan erforderlich für Production

---

**Letzter Checkpoint:** v2.9 - Upload-Validierung gefixt  
**Nächster Meilenstein:** Testing & Deployment  
**Geschätzter Aufwand:** 2-3 Stunden
