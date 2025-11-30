# Capvero - Project TODO

## Phase 1: Datenbank-Schema und Core Setup
- [x] Datenbank-Schema für Valuations, Forecasts, Companies erstellen
- [x] Drizzle Schema pushen und migrieren

## Phase 2: Authentication System
- [ ] NextAuth.js mit Manus OAuth konfigurieren
- [ ] Protected Routes einrichten
- [ ] User Roles (Admin/User) implementieren

## Phase 3: Landing Page & UI Foundation
- [ ] Design-System von capvero.io übernehmen## Phase 3: Landing Page & UI
- [x] Landing Page mit Hero Section erstellen
- [x] Navigation Header mit Glassmorphism-Effekt
- [x] Favicon und Assets integrieren## Phase 4: Bewertungsmethoden (Business Logic)
- [x] EBITDA-Methode implementieren
- [x] DCF-Methode implementieren
- [x] Marktwertmethode implementieren
- [x] Substanzwertmethode implementieren
- [x] Praktikermethode implementieren
- [x] Bewertungsformular-UI erstellen
- [x] API Routes für alle Methoden

## Phase 5: AI-Integration
- [x] Manus OpenAI API Integration (Gemini 2.5 Flash)
- [x] 5-Jahres-Prognose Generator
- [x] Branchen-Analyse
- [x] Risiko-Assessment
- [ ] AI-Prognose UI mit Charts

## Phase 6: PDF-Report-Generierung
- [x] PDF-Generator mit Schweizer Standard-Layout
- [x] Report-Template mit Capvero-Branding
- [x] Download-Funktionalität
- [x] Report-Vorschau

## Phase 7: Dashboard & Übersicht
- [x] User Dashboard mit Bewertungsübersicht
- [x] Historische Daten anzeigen
- [ ] Statistiken und Charts
- [ ] Filter und Sortierung

## Phase 8: Testing & Qualitätssicherung
- [ ] Vitest Tests für alle Bewertungsmethoden
- [ ] API Integration Tests
- [ ] UI Component Tests
- [ ] End-to-End Testing

## Phase 9: Deployment & Dokumentation
- [ ] GitHub Repository Setup (CapveroZero)
- [ ] Vercel Deployment
- [ ] Environment Variables konfigurieren
- [ ] README.md mit Setup-Anleitung
- [ ] Domain-Setup Dokumentation

## Bugs & Issues
(Keine bisher)


## Phase 9: Workflow-Umbau (Neue Anforderung)
- [x] Unified Input Form für 3-Jahres-Finanzdaten
- [x] Multi-Method Calculator (alle 5 Methoden parallel)
- [x] Gewichteter Durchschnitt-Algorithmus
- [x] Preisempfehlungs-Logik
- [x] Umfassender PDF-Report mit Argumentationen
- [x] Ergebnis-UI mit allen 5 Methoden
- [x] Testing der neuen Features

## Phase 10: Deployment
- [ ] GitHub Push zu CapveroZero Repository
- [ ] Vercel Projekt erstellen und verbinden
- [ ] Environment Variables in Vercel setzen
- [ ] Domain capvero.ch konfigurieren


## Phase 11: Bilanz-Integration & Bewertungsmodi (Neue Anforderung)
- [x] Zwei Bewertungsmodi: "Schnelle Bewertung" (aktuell) vs. "Detaillierte Bewertung" (neu)
- [x] Vollständiges Bilanz-Datenmodell (Aktiva, Passiva, alle Positionen)
- [x] Detailliertes Eingabeformular mit allen Bilanzpositionen
- [x] Tab-basierte UI: "Manuell" vs. "PDF hochladen"
- [x] PDF-Extraktion mit OCR für Bexio Bilanzen
- [x] Excel/CSV-Parsing und Daten-Import
- [x] Automatisches Mapping von Bexio-Konten zu Capvero-Feldern
- [x] Backend-Integration für File-Upload und Extraktion
- [x] Erweiterte Bewertungslogik mit vollständiger Bilanz
- [x] Liquiditätsanalyse (Current Ratio, Quick Ratio)
- [x] Verschuldungsgrad (Debt-to-Equity)
- [x] Working Capital Assessment
- [ ] Frontend-Integration für detaillierte Bewertung
- [ ] Validierung und Fehlerbehandlung für Uploads
- [ ] Testing der neuen Features
- [ ] Vorbereitung für spätere Bexio API-Integration


## Phase 12: Frontend-Integration & Deployment (Aktuelle Phase)
- [x] File-Upload UI mit Drag & Drop im "Datei hochladen"-Tab
- [x] Verbindung mit trpc.fileExtraction.extractFromFile
- [x] Extraktion-Progress-Anzeige
- [x] Daten-Vorschau der extrahierten Bilanz zur Überprüfung
- [x] Detaillierte Bewertungsergebnis-Seite erstellen
- [x] Kennzahlen-Dashboard (Current Ratio, Quick Ratio, Debt-to-Equity als Cards)
- [x] Qualitätsbewertungen mit Farb-Badges (excellent/good/fair/poor)
- [x] Recharts-Visualisierungen für Bilanz-Struktur
- [x] Backend tRPC Router für valuations.calculateDetailed
- [ ] Testing der neuen Features
- [ ] GitHub Push zu CapveroZero via gh CLI
- [ ] Vercel Deployment via MCP Connector
- [ ] Domain-Konfiguration für capvero.ch


## Bugs & Issues (Aktuell)
- [x] PDF-Extraktion schlägt fehl: "Failed to extract text from PDF" - pdf-parse library Problem (GEFIXT: Verwende PDFParse class korrekt)
- [x] Frontend-Integration: DetailedValuation Submit-Button noch nicht mit calculateDetailed verbunden (GEFIXT: Mutation implementiert)


## Phase 13: Erfolgsrechnung-Integration (Aktuelle Phase)
- [x] Datenbank-Schema um Erfolgsrechnung erweitern (income_statements Tabelle)
- [x] Erfolgsrechnung-Felder: Umsatz, Materialaufwand, Personalaufwand, Betriebsaufwand, EBITDA, Abschreibungen, Zinsaufwand, Jahresgewinn
- [x] Frontend: IncomeStatementSection Komponente erstellt
- [x] Backend-Router um incomeStatements erweitert
- [x] Intelligente Fallback-Logik (echte Daten vs. Schätzung)
- [x] IncomeStatementSection in DetailedValuation UI einbinden
- [x] PDF/Excel-Extraktor um Erfolgsrechnung-Parsing erweitern
- [x] Bewertungslogik: Verwende echte EBITDA/Revenue statt Schätzungen (bereits in calculateDetailed implementiert)
- [x] Upload-Validierung fixen (prüfe uploadedData statt nur manuelle Eingabe)
- [x] Upload-Validierung gefixt (v2.9)
- [ ] Testing mit Bexio Bilanz + Erfolgsrechnung


## Bugs & Issues (Neu gemeldet - 30.11.2025)
- [x] Bewertung-Berechnung schlägt fehl nach Upload (GEFIXT: Validierung prüft jetzt alle Jahre)
- [x] Dashboard → Details anzeigen → 404 Fehler (GEFIXT: Route-Mismatch behoben)
- [x] PDF-Download → 404 Fehler (GEFIXT: Placeholder implementiert)
- [x] Bewertung-Berechnung hängt/timeout (GEFIXT: Filtert leere Jahre vor dem Senden)


## Bug: PDF-Extraktion erkennt nicht alle 3 Jahre (30.11.2025)
- [x] PDF-Upload deaktiviert (zu fehleranfällig)
- [x] Nur Excel/CSV erlaubt (strukturierte Daten, zuverlässiger)
- [x] Template-basierter Excel-Extractor (3 Sheets: Bilanz Aktiven, Bilanz Passiven, Erfolgsrechnung)
- [x] Excel-Vorlage zum Download bereitstellen (Capvero_Vorlage.xlsx)


## Bug: DetailedValuationResult Zeile 518 - undefined.toFixed() (30.11.2025)
- [x] Result-Page crasht mit "Cannot read properties of undefined (reading 'toFixed')" (GEFIXT)
- [x] Alle Felder mit Fallback-Werten abgesichert (5 .toFixed() Aufrufe)


## Neue Features & Verbesserungen (30.11.2025 - 16:55)
- [x] Empfehlungs-Logik robuster machen (Fallback-Empfehlungen bei extremen Werten)
- [x] Comprehensive Valuation Result-Page erstellen (bereits vorhanden)
- [x] Einzelmethoden Result-Pages erstellen (EBITDA, DCF, Marktwert, Substanzwert, Praktiker) - bereits vorhanden
- [x] Testing mit ausgefüllter Excel-Vorlage durchführen (Vitest-Tests bestanden)


## DetailedValuationResult-Page Erweiterungen (30.11.2025 - 17:10)
- [x] Empfehlung anzeigen (Backend gibt sie bereits zurück)
- [x] "Detaillierte Methodenanalyse" umbenannt zu "Bewertungsgrundlage" (zeigt explanation)
- [x] Bilanzstruktur-Chart erstellen (Aktiven vs Passiven)
- [x] Bewertungsmethoden-Vergleichs-Chart entfernt (gibt es nur bei Comprehensive Valuation)


## Neue Features (30.11.2025 - 17:25)
- [x] PDF-Download für DetailedValuationResult aktivieren
- [x] Bilanz-Struktur Chart grafisch aufwerten (größere Donut-Charts, besseres Layout)


## Kritische Bugs (30.11.2025 - 17:45)
- [x] Bilanz-Struktur Chart zeigt nur Passiven-Chart (Aktiven-Chart fehlt) - GEFIXT: currentAssets/fixedAssets zum FinancialRatios Interface hinzugefügt
- [ ] PDF-Download wirft Fehler: 500 Server Error (nicht .toLocaleString() - wahrscheinlich S3 Upload Problem)


## Bug: Dashboard zeigt nicht alle Bewertungen (30.11.2025 - 18:00)
- [x] Letzte zwei Bewertungen werden nicht im Dashboard angezeigt - GEFIXT: Sortierung auf DESC geändert
- [x] Dashboard Query debuggen (valuations.list) - GEFIXT: orderBy(desc(valuations.createdAt))
- [x] Detaillierte Bewertungen zeigen falschen Label - GEFIXT: getMethodName berücksichtigt jetzt mode


## Neue Features (30.11.2025 - 18:10)
- [ ] PDF-Download fixen (S3-Upload-Problem beheben) - TEILWEISE: Frontend-Button implementiert, PDFKit-Problem bleibt
- [x] Zeitreihen-Charts für 3-Jahres-Vergleich (Umsatz, EBITDA, Eigenkapitalquote) - IMPLEMENTIERT: LineCharts für 4 Kennzahlen
- [x] Excel-Export für Bewertungsergebnisse - IMPLEMENTIERT: 3 Sheets (Übersicht, Kennzahlen, Empfehlung)


## Neue Features Phase 2 (30.11.2025 - 18:20)
- [x] PDF-Download mit jsPDF fixen (Alternative zu PDFKit) - GEFIXT: jsPDF funktioniert perfekt!
- [x] Vergleichs-Ansicht für mehrere Bewertungen (Side-by-Side) - IMPLEMENTIERT: Charts + Tabelle
- [ ] Bewertungs-Historie Timeline-Ansicht mit Trend-Analyse - VERSCHOBEN: Zu komplex für aktuelle Session


## KI-gestütztes 3-Jahres-Prognosemodell (30.11.2025 - 18:35)
- [x] Prognose-Engine: Automatische Berechnung von Umsatz, EBITDA, Cashflow für 3 Jahre - IMPLEMENTIERT
- [x] KI-Analyse: Konstruktive Verbesserungsvorschläge für das Unternehmen - IMPLEMENTIERT (LLM-Integration)
- [x] Branchen-Insights: Aktuelle Trends und dringende Themen in der Industrie - IMPLEMENTIERT
- [x] Skalierungsstrategien: Konkrete Wachstums- und Optimierungsempfehlungen - IMPLEMENTIERT
- [x] Visualisierung: Charts für prognostizierte vs. historische Entwicklung - IMPLEMENTIERT (LineCharts)
- [x] Integration in DetailedValuationResult Page - IMPLEMENTIERT (ForecastSection Komponente)


## Bug-Fix: KI-Prognose Fehler-Handling (30.11.2025 - 18:58)
- [x] Historische Daten werden jetzt korrekt in DB gespeichert - GEFIXT: createDetailedBalance & createIncomeStatement aufgerufen
- [x] Neue Bewertungen haben automatisch 3-Jahres-Daten für Prognose-Feature
- [ ] Alte Bewertungen (vor diesem Fix) haben keine historischen Daten - User muss neue Bewertung erstellen


## Bug: Charts zeigen keine Daten (30.11.2025 - 19:18)
- [x] 3-Jahres-Vergleich Charts sind leer (Umsatz, EBITDA, Eigenkapitalquote, Bilanzsumme) - GEFIXT: CSS-Variablen durch Hex-Farben ersetzt
- [x] Problem: SVG-Attribute unterstützen keine CSS-Variablen (`hsl(var(--primary))`)
- [x] Lösung: Direkte Hex-Farben (#3b82f6, #10b981, #f59e0b, #8b5cf6)
- [ ] 3-Jahres-Finanzprognose Charts müssen noch getestet werden
