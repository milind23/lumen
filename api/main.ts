import nodemailer from "nodemailer";
import { createApp, type NotifySales } from "./app";
import { localSource } from "./catalogue";
const smtp = nodemailer.createTransport({
  host: process.env.SMTP_HOST ?? "localhost",
  port: 1025,
  connectionTimeout: 5000,
  greetingTimeout: 5000,
  socketTimeout: 10000,
});
const notify: NotifySales = async (contact, item) => {
  await smtp.sendMail({
    from: "catalogue@lumen.test",
    to: process.env.SALES_EMAIL ?? "sales@lumen.test",
    replyTo: contact.email,
    subject: "Product enquiry #" + item.id,
    text: [item.title, contact.name, contact.email, contact.message].join("\n"),
  });
};
createApp(localSource, notify).listen(3000, () =>
  console.log("Lumen ready on port 3000"),
);
