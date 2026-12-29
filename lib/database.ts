import { rootCertificates } from "node:tls";
import { Pool, type PoolClient, type QueryResultRow } from "pg";
import { supabaseCa } from "./supabase-ca";

// Server only. The address holds the database password, so it is never shown or logged.

function connect() {
  // Vercel's Supabase connection calls it POSTGRES_URL.
  const text = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!text) throw new Error("DATABASE_URL is missing");
  let address: URL;
  try {
    address = new URL(text);
  } catch {
    throw new Error("DATABASE_URL is not a valid address");
  }
  const local = ["localhost", "127.0.0.1"].includes(address.hostname);
  // Set below instead, in a way that also checks who is answering.
  address.searchParams.delete("sslmode");

  const pool = new Pool({
    connectionString: address.href,
    ssl: local ? false : { ca: [...rootCertificates, supabaseCa] },
    max: 3,
    idleTimeoutMillis: 5_000,
    connectionTimeoutMillis: 10_000,
  });
  // A dropped idle connection is replaced on the next request, so it must not stop the server.
  pool.on("error", (error) => console.error("Database connection dropped", error.message));
  return pool;
}

let pool: Pool | undefined;
const getPool = () => (pool ??= connect());

export const query = <Row extends QueryResultRow>(text: string, values: unknown[] = []) =>
  getPool().query<Row>(text, values);

export async function transaction<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await getPool().connect();
  let broken = false;
  try {
    await client.query("begin");
    const result = await work(client);
    await client.query("commit");
    return result;
  } catch (error) {
    await client.query("rollback").catch(() => (broken = true));
    throw error;
  } finally {
    client.release(broken);
  }
}
