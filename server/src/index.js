import express from "express";
import { neon } from "@neondatabase/serverless";
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";

dotenv.config({ path: fileURLToPath(new URL("../.env", import.meta.url)) });

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL is missing from server/.env");
}

const sql = neon(databaseUrl);

const app = express();

app.get("/", (_req, res) => {
  res.send("Hello World!");
});

app.get("/health/db", async (_req, res) => {
  try {
    await sql`SELECT 1`;
    res.json({ status: "ok", database: "connected" });
  } catch (error) {
    const errorName =
      typeof error === "object" && error !== null && "name" in error
        ? String(error.name)
        : "UnknownError";
    console.error(`Neon database health check failed (${errorName})`);
    res.status(503).json({ status: "error", database: "unavailable" });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
