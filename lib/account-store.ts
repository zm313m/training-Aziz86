import { query } from "./database";
import type { Employee } from "./nomination";

/**
 * Sign-in needs two more tables, "accounts" and "sessions", which the database does not have yet.
 * Until they are added, this stays false and the site does not offer accounts.
 */
export const accountsReady: boolean = false;

/** After this many wrong passwords in a row, the account rests for a while. */
const maxWrongPasswords = 5;
const lockMinutes = 15;

/** False if this civil ID already has an account. */
export async function addAccount(employee: Employee, passwordHash: string) {
  const { rowCount } = await query(
    "insert into accounts (civil_id, employee, password_hash) values ($1, $2, $3) on conflict do nothing",
    [employee.civilId, JSON.stringify(employee), passwordHash],
  );
  return rowCount === 1;
}

export async function updateAccount(employee: Employee) {
  await query("update accounts set employee = $2 where civil_id = $1", [
    employee.civilId,
    JSON.stringify(employee),
  ]);
}

export async function findLogin(civilId: string) {
  const { rows } = await query<{ password_hash: string; locked_until: Date | null }>(
    "select password_hash, locked_until from accounts where civil_id = $1",
    [civilId],
  );
  return rows[0] && { passwordHash: rows[0].password_hash, lockedUntil: rows[0].locked_until?.toISOString() };
}

/** Counts wrong passwords, and starts again after a right one. */
export async function recordLogin(civilId: string, right: boolean) {
  if (right) {
    await query("update accounts set wrong_passwords = 0 where civil_id = $1", [civilId]);
    return;
  }
  await query(
    `update accounts set
       locked_until = case when wrong_passwords + 1 >= $2 then now() + make_interval(mins => $3) else locked_until end,
       wrong_passwords = case when wrong_passwords + 1 >= $2 then 0 else wrong_passwords + 1 end
     where civil_id = $1`,
    [civilId, maxWrongPasswords, lockMinutes],
  );
}

export async function addSession(id: string, civilId: string, expiresAt: Date) {
  await query("delete from sessions where expires_at < now()");
  await query("insert into sessions (id, civil_id, expires_at) values ($1, $2, $3)", [id, civilId, expiresAt]);
}

export async function findSession(id: string) {
  const { rows } = await query<{ employee: Employee }>(
    "select a.employee from sessions s join accounts a using (civil_id) where s.id = $1 and s.expires_at > now()",
    [id],
  );
  return rows[0]?.employee;
}

export async function removeSession(id: string) {
  await query("delete from sessions where id = $1", [id]);
}
