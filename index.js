import express from 'express';
import http from "http";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./src/routes/authRoutes.js";
import updUserHomeArea from "./src/routes/updUserRoute.js";
import verify from "./src/routes/verifyRoute.js";

import { db } from "./src/db/index.js";
import {users } from "./src/db/schema.ts";

import { eq, sql } from "drizzle-orm";
import productItemRoutes from "./src/routes/productItemRoutes.js";
import productCatalogRoutes from "./src/routes/productCatalogRoutes.js";
import uploadRoute from "./src/routes/uploadRoute.js";
import organizationRoute from "./src/routes/organizationRoutes.js";
import employeeRoutes from "./src/routes/employeeRoutes.js";
import invitationRoutes from "./src/routes/invitationRoute.js";
import productTransferRoutes from "./src/routes/productTransferRoutes.js";
import path from "path";
import express from "express";
import path from "path";

const app = express();

// app.use(express.static("public"));

dotenv.config();

const app = express();

app.use(cors());

app.use(express.json());

app.use(
  express.urlencoded({
    extended: true,
  })
);





// app.use(
//   "/.well-known",
//   express.static(path.join(process.cwd(), "public/.well-known"))
// );
app.use("/api/auth", authRoutes);
app.use("/api/users", updUserHomeArea);
app.use('/api/product',verify)
app.use("/api/product-items", productItemRoutes);
app.use("/api/products", productCatalogRoutes);
app.use("/api", uploadRoute);
app.use("/api/organizations", organizationRoute);
app.use("/api/employees", employeeRoutes);
app.use("/api/invitations", invitationRoutes);
app.use(
    "/api/transfers",
    productTransferRoutes,
);

const PORT = 3000;

app.get("/", (req, res) => {
    res.send("Hello, Express!");
});

app.get(
    "/accept-invitation",
    (req, res) => {

        res.sendFile(
            path.join(
                process.cwd(),
                "public",
                "accept-invitation.html",
            ),
        );

    },
);

app.get("/.well-known/assetlinks.json", (req, res) => {
    res.sendFile(
        path.join(process.cwd(), "assetlinks.json")
    );
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});