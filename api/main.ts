import nodemailer from "nodemailer";
import { createApp, type NotifySales } from "./app";
import { localSource } from "./local-source";
import { salesMessage } from "./mail";
const smtp = nodemailer.createTransport({
  host: process.env.SMTP_HOST ?? "localhost",
  port: 1025,
  connectionTimeout: 5000,
  greetingTimeout: 5000,
  socketTimeout: 10000,
});
const notify: NotifySales = async (contact, item) => {
  await smtp.sendMail(
    salesMessage(contact, item, process.env.SALES_EMAIL ?? "sales@lumen.test"),
  );
};
createApp(localSource, notify).listen(3000, () =>
  console.log("Lumen ready on port 3000"),
);
