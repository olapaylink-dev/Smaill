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
import * as fs from "fs";
import usersRouter from "./src/routes/usersRoutes.js";

dotenv.config();

const app = express();

// app.use((req, res, next) => {
//     console.log("eeeeeeeeeeeeeeeeee")
//   console.log(req.method, req.url);
//   next();
// });


app.use(cors());

app.use(express.json());

app.use(
  express.urlencoded({
    extended: true,
  })
);


// app.use(express.static(path.join(process.cwd(), "public")));
app.use(
  express.static(path.join(process.cwd(), "public"), {
    dotfiles: "allow",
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

app.use("/api/users", usersRouter);

// app.use(express.static(path.join(process.cwd(), "public")));







// console.log("Current working directory:", process.cwd());

// const publicPath = path.join(process.cwd(), "public");
// const assetLinksPath = path.join(
//   process.cwd(),
//   "public",
//   ".well-known",
//   "assetlinks.json"
// );

// console.log("Public exists:", fs.existsSync(publicPath));
// console.log("AssetLinks exists:", fs.existsSync(assetLinksPath));
// console.log("AssetLinks path:", assetLinksPath);

// console.log("---------------")
// console.log(fs.readdirSync(path.join(process.cwd(), "public")));
// console.log(fs.readdirSync(path.join(process.cwd(), "public", ".well-known")));





const PORT = process.env.PORT || 3000;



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

app.get("/test", (req, res) => {
  console.log("TEST ROUTE");
  res.send("OK");
});

// app.get("/.well-known/assetlinks.json", (req, res) => {
//   res.sendFile(
//     path.join(
//       process.cwd(),
//       "public",
//       ".well-known",
//       "assetlinks.json"
//     )
//   );
// });

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});