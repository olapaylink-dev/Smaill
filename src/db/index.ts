// import { drizzle } from "drizzle-orm/node-postgres";
// import { Pool } from "pg";

// import * as schema from "./schema.js";

// const pool = new Pool({
//   connectionString: process.env.DATABASE_URL,
// });

// export const db = drizzle(pool, {
//   schema,
// });


import "dotenv/config";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

const client = postgres(process.env.DATABASE_URL!);

export const db = drizzle(client);