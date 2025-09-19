import { ENV, getSystemConstants } from "./constants";
import { formatString, getMailer } from "./smtpTransporter";
import { Product } from "@/app/marketplace/PurchaseButton";

export async function sendPurchaseEmail(
  employeeinfo: { [key: string]: string },
  product: Product
) {
  const smtpTransporter = await getMailer();
  const data = await getSystemConstants();

  let email_body = formatString(
    String(data.SEND_PURCHASE_EMAIL_BODY.value),
    employeeinfo.name,
    employeeinfo.name,
    product.ITEM_MARKET_VALUE,
    product.ITEM_DESCRIPTION
  );

  let email_from = String(data['SEND_EMAIL_FROM'].value);

  let email_subject = formatString(
    String(data.SEND_PURCHASE_EMAIL_SUBJECT.value),
    employeeinfo.name,
    product.ITEM_MARKET_VALUE
  );

  let email_to: string[] = [];

  if (ENV === "development" || ENV === "UAT") {
    email_to = String(data["MARKETPLACE_EMAIL_ADMIN_DEV"].value).split(",");
  } else if (ENV === "production") {
    email_to = String(data["MARKETPLACE_EMAIL_ADMIN_PROD"].value).split(",");
  }

  const mailOptions = {
    from: email_from,
    to: email_to,
    bcc: String(data["GLOBAL_BCC"].value) || "",
    subject: email_subject,
    html: email_body,
  };

  await smtpTransporter.sendMail(mailOptions);
}
