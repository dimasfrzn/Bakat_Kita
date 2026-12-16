
import mysql from "mysql2/promise";

const globalForMySQL = globalThis;

function buildSslConfig() {
  const mode = String(process.env.DB_SSL || "").trim().toLowerCase();
  if (!mode || mode === "false" || mode === "0" || mode === "off" || mode === "disabled") {
    return undefined;
  }

  const rejectUnauthorized =
    String(process.env.DB_SSL_REJECT_UNAUTHORIZED || "true")
      .trim()
      .toLowerCase() !== "false";

  const ssl = {
    minVersion: "TLSv1.2",
    rejectUnauthorized,
  };

  const rawCa = process.env.DB_SSL_CA?.trim();
  if (rawCa) {
    ssl.ca = rawCa.includes("BEGIN CERTIFICATE")
      ? rawCa.replace(/\\n/g, "\n")
      : Buffer.from(rawCa, "base64").toString("utf8");
  }

  return ssl;
}

const defaultLimit = process.env.VERCEL ? 5 : 10;
const parsedLimit = Number(process.env.DB_CONNECTION_LIMIT || defaultLimit);
const connectionLimit =
  Number.isFinite(parsedLimit) && parsedLimit >= 1 ? Math.floor(parsedLimit) : defaultLimit;

const sslConfig = buildSslConfig();

const pool =
  globalForMySQL.mysqlPool ??
  mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit,
    queueLimit: 0,
    connectTimeout: 10_000,
    enableKeepAlive: true,
    charset: "utf8mb4",
    ...(sslConfig ? { ssl: sslConfig } : {}),
  });

globalForMySQL.mysqlPool = pool;

export default pool;