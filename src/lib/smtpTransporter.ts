import nodemailer from "nodemailer";
import { getSystemConstants } from "./constants";

let _transporter: nodemailer.Transporter | null = null;

export async function getMailer(): Promise<nodemailer.Transporter> {
  if (_transporter) {
    return _transporter;
  }

  const constants = await getSystemConstants();
  _transporter = nodemailer.createTransport({
    host: String(constants.SMTP_HOST_NAME.value),
    port: 25,
    secure: false, // plain SMTP
    // no auth: mimic UseDefaultCredentials=false, Credentials=null
    tls: { rejectUnauthorized: false },
  });

  return _transporter;
}

/**
 * Replaces placeholders ('?') in a string with provided arguments in order.
 * @param template The string template with placeholders.
 * @param args The values to insert into the placeholders.
 * @returns The formatted string.
 */
export function formatString(template: string, ...args: string[]): string {
  let formattedString = template;
  for (const arg of args) {
    // Sequentially replace each '?' with the next argument
    formattedString = formattedString.replace("?", arg);
  }
  return formattedString;
}
