// import { drizzle } from "drizzle-orm/node-postgres";
// import { Pool } from "pg";

// import postgres from "postgres";
// //import * as schema from "./schema.js";


// import * as schema from "./schema.ts";

// const pool = new Pool({
//   connectionString: process.env.DATABASE_URL,
// });

// export const db = drizzle(pool, {
//   schema,
// });


// import "dotenv/config";
// import { drizzle } from "drizzle-orm/postgres-js";
// import postgres from "postgres";

// const client = postgres(process.env.DATABASE_URL!);

// export const db = drizzle(client);


export * from "./schema/users.ts";
export * from "./schema/organizations.ts";
export * from "./schema/product_items.ts";

import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "./schema.ts";

const client = postgres(process.env.DATABASE_URL);

export const db = drizzle(client, {
  schema,
});