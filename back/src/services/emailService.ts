import nodemailer from "nodemailer";

export interface ExchangeRequestEmailInput {
  recipientEmail: string;
  senderName: string;
  senderEmail: string;
  requestedBookName: string;
  offeredBooks: Array<{ name: string; author: string }>;
}

export const sendExchangeRequestEmail = async (
  input: ExchangeRequestEmailInput,
): Promise<boolean> => {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const password = process.env.SMTP_PASSWORD;

  if (!host || !user || !password) {
    console.warn("SMTP не налаштовано: сповіщення про обмін не надіслано.");
    return false;
  }

  const port = Number(process.env.SMTP_PORT ?? 587);
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: process.env.SMTP_SECURE === "true",
    auth: { user, pass: password },
  });

  const offeredBooks = input.offeredBooks
    .map(({ name, author }) => `- ${name} — ${author}`)
    .join("\n");

  await transporter.sendMail({
    from: process.env.SMTP_FROM || user,
    to: input.recipientEmail,
    subject: `Обмін книжками: запит на книгу «${input.requestedBookName}»`,
    text: [
      `Новий запит на обмін книги «${input.requestedBookName}».`,
      "",
      `Відправник: ${input.senderName}`,
      `Електронна адреса відправника: ${input.senderEmail}`,
      "",
      "Книги, запропоновані для обміну:",
      offeredBooks,
    ].join("\n"),
  });

  return true;
};
