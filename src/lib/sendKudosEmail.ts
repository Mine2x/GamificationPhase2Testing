import { ENV, getSystemConstants } from "./constants";
import { getMailer } from "./smtpTransporter";

export async function sendKudosEmail(recipient: string) {
  const smtpTransporter = await getMailer();
  const constants = await getSystemConstants();

  const mailOptions = {
    from: String(constants.SEND_EMAIL_FROM.value),
    to: recipient,
    bcc: String(constants["GLOBAL_BCC"].value) || "",
    subject: `(${ENV}) ${String(constants.SEND_KUDOS_EMAIL_SUBJECT.value)}`,
    text: String(constants.SEND_KUDOS_EMAIL_BODY.value),
  };

  await smtpTransporter.sendMail(mailOptions);
}
