import { createTransport } from "nodemailer";

// Server only. The address that sends, and its app password, are set on the server and never kept in the code.
const user = process.env.MAIL_USER?.trim();
const pass = process.env.MAIL_PASSWORD?.replace(/\s/g, "");
const host = process.env.MAIL_HOST?.trim() || "smtp.gmail.com";
const port = Number(process.env.MAIL_PORT) || 587;

export type Mail = { to: string; subject: string; text: string; html: string };

/** Sends one email. Throws when it cannot, and also when no sending address is set. */
export async function sendMail(mail: Mail) {
  if (!user || !pass) throw new Error("MAIL_USER and MAIL_PASSWORD are not set");
  const local = host === "127.0.0.1";
  const transport = createTransport({
    host,
    port,
    secure: port === 465,
    // Never sends the password over an open line. Only a test on this machine may.
    requireTLS: !local,
    auth: { user, pass },
    connectionTimeout: 8_000,
    greetingTimeout: 8_000,
    socketTimeout: 12_000,
  });
  await transport.sendMail({ ...mail, from: { name: "البرامج التدريبية", address: user } });
}
