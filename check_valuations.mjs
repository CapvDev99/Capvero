import { drizzle } from "drizzle-orm/mysql2";
import { valuations } from "./drizzle/schema.ts";
import { desc } from "drizzle-orm";

const db = drizzle(process.env.DATABASE_URL);

const results = await db.select({
  id: valuations.id,
  companyName: valuations.companyName,
  method: valuations.method,
  mode: valuations.mode,
  createdAt: valuations.createdAt
}).from(valuations).orderBy(desc(valuations.createdAt)).limit(12);

console.log(`Total found: ${results.length}\n`);
results.forEach((v, i) => {
  console.log(`${i+1}. ID:${v.id} | ${v.companyName} | ${v.mode} | ${v.createdAt.toISOString()}`);
});
