import { randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from "node:crypto";

// Server only. Passwords are never saved, only a slow one-way result of them.
const options: ScryptOptions = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };

const derive = (password: string, salt: Buffer) =>
  new Promise<Buffer>((done, fail) =>
    scrypt(password.normalize("NFKC"), salt, 32, options, (error, key) => (error ? fail(error) : done(key))),
  );

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  return `${salt.toString("base64")}.${(await derive(password, salt)).toString("base64")}`;
}

/** Takes the same time when there is no account, so the time does not show whether one exists. */
export async function checkPassword(password: string, saved: string | undefined) {
  const [salt, key] = (saved ?? "").split(".").map((part) => Buffer.from(part, "base64"));
  const result = await derive(password, saved ? salt : randomBytes(16));
  return Boolean(saved) && timingSafeEqual(result, key);
}
