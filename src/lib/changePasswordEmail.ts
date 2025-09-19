import { ENV, getSystemConstants } from "./constants";
import { formatString, getMailer } from "./smtpTransporter";

// send a simple OTP email
export async function sendOtpEmail(to: string, otp: string) {
  const smtpTransporter = await getMailer();
  const constants = await getSystemConstants();
  const mailOptions = {
    from: String(constants.SEND_EMAIL_FROM.value),
    to,
    bcc: String(constants["GLOBAL_BCC"].value) || "",
    subject: `(${ENV}) ${String(
      constants.FORGET_PASSWORD_OTP_EMAIL_SUBJECT.value
    )}`,
    text: formatString(
      String(constants.FORGET_PASSWORD_OTP_EMAIL_BODY.value),
      otp
    ),
  };

  await smtpTransporter.sendMail(mailOptions);
}
