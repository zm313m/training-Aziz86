import { Pool, type PoolClient } from "pg";
import type { Employee } from "../nomination";
import { lockMinutes, maxWrongPasswords } from "./types";
import type { SavedNomination, SignedCopy, Store } from "./types";

// Used on the published site, where files cannot be kept.

const tables = `
  create table if not exists nominations (
    reference text primary key,
    token text not null unique,
    manager_token text not null unique,
    civil_id text not null,
    submitted_at timestamptz not null,
    programs jsonb not null,
    details jsonb not null
  );
  create index if not exists nominations_civil_id on nominations (civil_id);
  create table if not exists approvals (
    reference text primary key references nominations on delete cascade,
    approved jsonb not null,
    decided_at timestamptz not null
  );
  create table if not exists signed_copies (
    reference text primary key references nominations on delete cascade,
    type text not null,
    received_at timestamptz not null,
    file bytea not null
  );
  create table if not exists accounts (
    civil_id text primary key,
    employee jsonb not null,
    password_hash text not null,
    wrong_passwords integer not null default 0,
    locked_until timestamptz,
    created_at timestamptz not null default now()
  );
  create table if not exists sessions (
    id text primary key,
    civil_id text not null references accounts on delete cascade,
    expires_at timestamptz not null
  );
`;

type Row = {
  reference: string;
  token: string;
  manager_token: string;
  civil_id: string;
  submitted_at: Date;
  programs: string[];
  details: Omit<SavedNomination, "reference" | "token" | "managerToken" | "civilId" | "submittedAt" | "programs">;
  approved: string[] | null;
  decided_at: Date | null;
  type: SignedCopy["type"] | null;
  received_at: Date | null;
};

const columns = { token: "token", managerToken: "manager_token" } as const;

export function postgresStore(url: string): Store {
  const pool = new Pool({
    // Also checks that the server really is the one we asked for.
    connectionString: url.replace("sslmode=require", "sslmode=verify-full"),
    max: 3,
    idleTimeoutMillis: 5_000,
    connectionTimeoutMillis: 10_000,
  });
  // A dropped idle connection is replaced on the next request, so it must not stop the server.
  pool.on("error", (error) => console.error("Database connection dropped", error.message));

  async function transaction<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await pool.connect();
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

  // Makes the tables the first time they are needed. A failure is tried again on the next request.
  let ready: Promise<void> | undefined;
  const prepare = () =>
    (ready ??= transaction(async (client) => {
      await client.query("select pg_advisory_xact_lock(hashtext('training-tables'))");
      await client.query(tables);
    }).catch((error) => {
      ready = undefined;
      throw error;
    }));

  return {
    async addNomination(nomination, check) {
      await prepare();
      const { reference, token, managerToken, civilId, submittedAt, programs, ...details } = nomination;
      return transaction(async (client) => {
        // Two requests for the same person wait for each other, so neither can slip past the limit.
        await client.query("select pg_advisory_xact_lock(hashtext($1))", [civilId]);
        const { rows } = await client.query<{ programs: string[] }>(
          "select programs from nominations where civil_id = $1",
          [civilId],
        );
        const problem = check(rows.flatMap((row) => row.programs));
        if (problem) return problem;
        await client.query(
          `insert into nominations (reference, token, manager_token, civil_id, submitted_at, programs, details)
           values ($1, $2, $3, $4, $5, $6, $7)`,
          [reference, token, managerToken, civilId, submittedAt, JSON.stringify(programs), JSON.stringify(details)],
        );
      });
    },

    async find(field, value) {
      await prepare();
      const { rows } = await pool.query<Row>(
        `select n.*, a.approved, a.decided_at, s.type, s.received_at
         from nominations n
         left join approvals a using (reference)
         left join signed_copies s using (reference)
         where n.${columns[field]} = $1`,
        [value],
      );
      const row = rows[0];
      if (!row) return undefined;
      const { reference } = row;
      return {
        nomination: {
          ...row.details,
          reference,
          token: row.token,
          managerToken: row.manager_token,
          civilId: row.civil_id,
          submittedAt: row.submitted_at.toISOString(),
          programs: row.programs,
        },
        approval:
          row.approved && row.decided_at
            ? { reference, approved: row.approved, decidedAt: row.decided_at.toISOString() }
            : undefined,
        signed:
          row.type && row.received_at
            ? { reference, type: row.type, receivedAt: row.received_at.toISOString() }
            : undefined,
      };
    },

    async addApproval({ reference, approved, decidedAt }) {
      await prepare();
      await pool.query(
        "insert into approvals (reference, approved, decided_at) values ($1, $2, $3) on conflict do nothing",
        [reference, JSON.stringify(approved), decidedAt],
      );
    },

    async saveSigned({ reference, type, receivedAt }, bytes) {
      await prepare();
      await pool.query(
        `insert into signed_copies (reference, type, received_at, file) values ($1, $2, $3, $4)
         on conflict (reference) do update
         set type = excluded.type, received_at = excluded.received_at, file = excluded.file`,
        [reference, type, receivedAt, Buffer.from(bytes)],
      );
    },

    async readSigned({ reference }) {
      await prepare();
      const { rows } = await pool.query<{ file: Buffer }>("select file from signed_copies where reference = $1", [
        reference,
      ]);
      if (!rows[0]) throw new Error("Signed copy not found");
      return rows[0].file;
    },

    async addAccount(employee, passwordHash) {
      await prepare();
      const { rowCount } = await pool.query(
        "insert into accounts (civil_id, employee, password_hash) values ($1, $2, $3) on conflict do nothing",
        [employee.civilId, JSON.stringify(employee), passwordHash],
      );
      return rowCount === 1;
    },

    async updateAccount(employee) {
      await prepare();
      await pool.query("update accounts set employee = $2 where civil_id = $1", [
        employee.civilId,
        JSON.stringify(employee),
      ]);
    },

    async findLogin(civilId) {
      await prepare();
      const { rows } = await pool.query<{ password_hash: string; locked_until: Date | null }>(
        "select password_hash, locked_until from accounts where civil_id = $1",
        [civilId],
      );
      return rows[0] && { passwordHash: rows[0].password_hash, lockedUntil: rows[0].locked_until?.toISOString() };
    },

    async recordLogin(civilId, right) {
      await prepare();
      if (right) {
        await pool.query("update accounts set wrong_passwords = 0 where civil_id = $1", [civilId]);
        return;
      }
      await pool.query(
        `update accounts set
           locked_until = case when wrong_passwords + 1 >= $2 then now() + make_interval(mins => $3) else locked_until end,
           wrong_passwords = case when wrong_passwords + 1 >= $2 then 0 else wrong_passwords + 1 end
         where civil_id = $1`,
        [civilId, maxWrongPasswords, lockMinutes],
      );
    },

    async addSession({ id, civilId, expiresAt }) {
      await prepare();
      await pool.query("delete from sessions where expires_at < now()");
      await pool.query("insert into sessions (id, civil_id, expires_at) values ($1, $2, $3)", [id, civilId, expiresAt]);
    },

    async findSession(id) {
      await prepare();
      const { rows } = await pool.query<{ employee: Employee }>(
        "select a.employee from sessions s join accounts a using (civil_id) where s.id = $1 and s.expires_at > now()",
        [id],
      );
      return rows[0]?.employee;
    },

    async removeSession(id) {
      await prepare();
      await pool.query("delete from sessions where id = $1", [id]);
    },
  };
}
