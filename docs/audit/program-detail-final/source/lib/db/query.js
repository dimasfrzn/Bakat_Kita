import "server-only";
import pool from "./connection";

export async function query(sql, params = []) {
  const [rows] = await pool.execute(sql, params);
  return rows;
}