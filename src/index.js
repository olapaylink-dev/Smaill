import express from 'express';
import http from "http";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "../routes/authRoutes.js";
import updUserHomeArea from "../routes/updUserRoute.js";

import { db } from "./db/index.js";
import { professions, users } from "./db/schema.js";

import { eq, sql } from "drizzle-orm";

dotenv.config();

const app = express();

app.use(cors());

app.use(express.json());

app.use(
  express.urlencoded({
    extended: true,
  })
);

app.use("/api/auth", authRoutes);
app.use("/api/users", updUserHomeArea);

const PORT = 3000;

app.get("/", (req, res) => {
    res.send("Hello, Express!");
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});