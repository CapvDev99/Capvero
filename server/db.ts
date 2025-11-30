import { eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, companies, InsertCompany, valuations, InsertValuation, forecasts, InsertForecast, reports, InsertReport, detailedBalances, InsertDetailedBalance, incomeStatements, InsertIncomeStatement } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Valuation queries
export async function createValuation(data: InsertValuation) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  try {
    console.log("[createValuation] Inserting valuation...", { companyName: data.companyName, method: data.method });
    const result = await db.insert(valuations).values(data);
    console.log("[createValuation] Insert result:", result);
    
    // Extract insertId from result
    const insertId = (result as any)[0]?.insertId || (result as any).insertId;
    console.log("[createValuation] Extracted insertId:", insertId);
    
    if (!insertId) {
      console.error("[createValuation] No insertId in result!", result);
      throw new Error("Failed to get insertId from database");
    }
    
    return Number(insertId);
  } catch (error) {
    console.error("[createValuation] Error:", error);
    throw error;
  }
}

export async function getValuationById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(valuations).where(eq(valuations.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserValuations(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(valuations).where(eq(valuations.userId, userId)).orderBy(desc(valuations.createdAt));
}

// Company queries
export async function createCompany(data: InsertCompany) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(companies).values(data);
  return result;
}

export async function getUserCompanies(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(companies).where(eq(companies.userId, userId)).orderBy(companies.createdAt);
}

// Forecast queries
export async function createForecast(data: InsertForecast) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(forecasts).values(data);
  return result;
}

export async function getForecastByValuationId(valuationId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(forecasts).where(eq(forecasts.valuationId, valuationId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Report queries
export async function createReport(data: InsertReport) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(reports).values(data);
  return result;
}

export async function getReportsByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(reports).where(eq(reports.userId, userId)).orderBy(reports.createdAt);
}

// Detailed Balance queries
export async function createDetailedBalance(data: InsertDetailedBalance) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(detailedBalances).values(data);
  return { id: Number((result as any).insertId) };
}

export async function getDetailedBalancesByValuationId(valuationId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(detailedBalances).where(eq(detailedBalances.valuationId, valuationId)).orderBy(detailedBalances.year);
}

export async function getDetailedBalanceById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(detailedBalances).where(eq(detailedBalances.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}


// ===== Income Statement Helpers =====

export async function createIncomeStatement(data: InsertIncomeStatement): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(incomeStatements).values(data);
  return Number(result[0].insertId);
}

export async function getIncomeStatementsByValuationId(valuationId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(incomeStatements).where(eq(incomeStatements.valuationId, valuationId));
}

export async function getIncomeStatementsByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(incomeStatements).where(eq(incomeStatements.userId, userId));
}
