import type { Enquiry, Product } from "../shared/contracts";

export function salesMessage(
  contact: Enquiry,
  item: Product,
  recipient: string,
) {
  return {
    from: "catalogue@lumen.test",
    to: recipient,
    replyTo: contact.email,
    subject: "Product enquiry #" + item.id + " — " + item.title,
    text: [
      item.title + " " + item.category + " Lamp (#" + item.id + ")",
      contact.name + " <" + contact.email + ">",
      "",
      contact.message || "No additional message.",
    ].join("\n"),
  };
}
