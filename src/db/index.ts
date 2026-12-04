import { Pool } from "@neondatabase/serverless";
import { drizzle, type NeonDatabase } from "drizzle-orm/neon-serverless";
import * as schema from "./schema";

let pool: Pool | undefined;
let database: NeonDatabase<typeof schema> | undefined;

export function getDb() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured.");
  }

  if (!database) {
    pool = new Pool({ connectionString, max: 1 });
    database = drizzle(pool, { schema });
  }
  return database;
}

export { schema };
