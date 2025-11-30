import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Companies table - stores company information for valuations
 */
export const companies = mysqlTable("companies", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  industry: varchar("industry", { length: 100 }).notNull(),
  description: text("description"),
  revenue: int("revenue"), // in CHF
  ebitda: int("ebitda"), // in CHF
  employees: int("employees"),
  foundedYear: int("foundedYear"),
  location: varchar("location", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Company = typeof companies.$inferSelect;
export type InsertCompany = typeof companies.$inferInsert;

/**
 * Valuations table - stores all company valuations
 */
export const valuations = mysqlTable("valuations", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  companyId: int("companyId"),
  companyName: varchar("companyName", { length: 255 }).notNull(),
  method: mysqlEnum("method", ["EBITDA", "DCF", "MARKET", "SUBSTANCE", "PRACTITIONERS", "COMPREHENSIVE"]).notNull(),
  mode: mysqlEnum("mode", ["QUICK", "DETAILED"]).default("QUICK").notNull(), // Quick or Detailed valuation
  
  // Input Data (stored as JSON for flexibility)
  inputData: text("inputData").notNull(), // JSON string
  
  // Results
  valuation: int("valuation").notNull(), // Main result in CHF
  valuationMin: int("valuationMin"), // Min value for range-based methods
  valuationMax: int("valuationMax"), // Max value for range-based methods
  
  // Detailed calculation results (JSON)
  details: text("details").notNull(), // JSON string with method-specific details
  
  // Metadata
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Valuation = typeof valuations.$inferSelect;
export type InsertValuation = typeof valuations.$inferInsert;

/**
 * Forecasts table - stores AI-generated forecasts
 */
export const forecasts = mysqlTable("forecasts", {
  id: int("id").autoincrement().primaryKey(),
  valuationId: int("valuationId").notNull().unique(),
  
  // Forecast data from AI (JSON)
  years: text("years").notNull(), // JSON array of yearly projections
  assumptions: text("assumptions").notNull(), // JSON array of assumptions
  risks: text("risks").notNull(), // JSON array of risks
  opportunities: text("opportunities").notNull(), // JSON array of opportunities
  marketTrends: text("marketTrends").notNull(), // JSON array of market trends
  
  // Metadata
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Forecast = typeof forecasts.$inferSelect;
export type InsertForecast = typeof forecasts.$inferInsert;

/**
 * Reports table - stores generated PDF reports
 */
export const reports = mysqlTable("reports", {
  id: int("id").autoincrement().primaryKey(),
  valuationId: int("valuationId").notNull(),
  userId: int("userId").notNull(),
  
  // Report file information
  fileKey: varchar("fileKey", { length: 500 }).notNull(), // S3 key
  fileUrl: varchar("fileUrl", { length: 1000 }).notNull(), // S3 URL
  fileName: varchar("fileName", { length: 255 }).notNull(),
  
  // Metadata
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Report = typeof reports.$inferSelect;
export type InsertReport = typeof reports.$inferInsert;

/**
 * Detailed Balance Sheet (Detaillierte Bilanz)
 * Stores complete balance sheet data for detailed valuations
 */
export const detailedBalances = mysqlTable("detailed_balances", {
  id: int("id").autoincrement().primaryKey(),
  valuationId: int("valuationId").notNull(),
  userId: int("userId").notNull(),
  year: int("year").notNull(), // e.g., 2023
  
  // AKTIVEN - Umlaufvermögen (Current Assets)
  cash: int("cash").default(0).notNull(), // Flüssige Mittel
  accountsReceivable: int("accountsReceivable").default(0).notNull(), // Forderungen
  inventory: int("inventory").default(0).notNull(), // Vorräte
  prepaidExpenses: int("prepaidExpenses").default(0).notNull(), // Aktive Rechnungsabgrenzungen
  otherCurrentAssets: int("otherCurrentAssets").default(0).notNull(), // Übrige kurzfristige Aktiven
  
  // AKTIVEN - Anlagevermögen (Fixed Assets)
  financialInvestments: int("financialInvestments").default(0).notNull(), // Finanzanlagen
  tangibleAssets: int("tangibleAssets").default(0).notNull(), // Sachanlagen
  intangibleAssets: int("intangibleAssets").default(0).notNull(), // Immaterielle Anlagen
  
  totalAssets: int("totalAssets").notNull(),
  
  // PASSIVEN - Kurzfristiges Fremdkapital (Current Liabilities)
  accountsPayable: int("accountsPayable").default(0).notNull(), // Verbindlichkeiten L+L
  shortTermDebt: int("shortTermDebt").default(0).notNull(), // Kurzfristige Verbindlichkeiten
  accruedExpenses: int("accruedExpenses").default(0).notNull(), // Passive Rechnungsabgrenzungen
  socialSecurityPayables: int("socialSecurityPayables").default(0).notNull(), // Sozialversicherungen
  otherCurrentLiabilities: int("otherCurrentLiabilities").default(0).notNull(),
  
  // PASSIVEN - Langfristiges Fremdkapital (Long-term Liabilities)
  longTermDebt: int("longTermDebt").default(0).notNull(),
  provisions: int("provisions").default(0).notNull(), // Rückstellungen
  
  // PASSIVEN - Eigenkapital (Equity)
  shareCapital: int("shareCapital").default(0).notNull(), // Kapital
  retainedEarnings: int("retainedEarnings").default(0).notNull(), // Reserven/Gewinnvortrag
  currentYearProfit: int("currentYearProfit").default(0).notNull(), // Jahresgewinn/-verlust
  
  totalLiabilitiesAndEquity: int("totalLiabilitiesAndEquity").notNull(),
  
  // Metadata
  source: varchar("source", { length: 50 }).default("manual").notNull(), // manual, pdf, csv, excel, api
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type DetailedBalance = typeof detailedBalances.$inferSelect;
export type InsertDetailedBalance = typeof detailedBalances.$inferInsert;

/**
 * Income Statement (Erfolgsrechnung) table
 * Stores profit & loss statement data for detailed valuations
 */
export const incomeStatements = mysqlTable("income_statements", {
  id: int("id").autoincrement().primaryKey(),
  valuationId: int("valuationId").notNull(),
  userId: int("userId").notNull(),
  year: int("year").notNull(),
  
  // Revenue & Expenses
  revenue: int("revenue").notNull().default(0), // Umsatz
  costOfGoodsSold: int("costOfGoodsSold").notNull().default(0), // Materialaufwand
  personnelExpenses: int("personnelExpenses").notNull().default(0), // Personalaufwand
  operatingExpenses: int("operatingExpenses").notNull().default(0), // Betriebsaufwand
  
  // Calculated fields
  ebitda: int("ebitda").notNull().default(0), // EBITDA
  depreciation: int("depreciation").notNull().default(0), // Abschreibungen
  ebit: int("ebit").notNull().default(0), // EBIT (EBITDA - Depreciation)
  interestExpense: int("interestExpense").notNull().default(0), // Zinsaufwand
  taxExpense: int("taxExpense").notNull().default(0), // Steueraufwand
  netProfit: int("netProfit").notNull().default(0), // Jahresgewinn/-verlust
  
  // Metadata
  source: mysqlEnum("source", ["manual", "pdf", "csv", "excel", "api"]).notNull().default("manual"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type IncomeStatement = typeof incomeStatements.$inferSelect;
export type InsertIncomeStatement = typeof incomeStatements.$inferInsert;