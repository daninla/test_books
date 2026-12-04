import nodemailer from "nodemailer";

export interface ExchangeRequestEmailInput {
  recipientEmail: string;
  senderName: string;
  senderEmail: string;
  requestedBookName: string;
  offeredBooks: Array<{ name: string; author: string }>;
}

export interface PasswordResetEmailInput {
  recipientEmail: string;
  recipientName: string;
  resetUrl: string;
}

const createSmtpTransporter = () => {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const password = process.env.SMTP_PASSWORD;
  if (!host || !user || !password) return null;

  return nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: { user, pass: password },
  });
};

export const sendExchangeRequestEmail = async (
  input: ExchangeRequestEmailInput,
): Promise<boolean> => {
  const transporter = createSmtpTransporter();
  if (!transporter) {
    console.warn("SMTP не налаштовано: сповіщення про обмін не надіслано.");
    return false;
  }
  const user = process.env.SMTP_USER!;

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

export const sendPasswordResetEmail = async (
  input: PasswordResetEmailInput,
): Promise<boolean> => {
  const transporter = createSmtpTransporter();
  if (!transporter) {
    console.warn("SMTP не налаштовано: лист для відновлення пароля не надіслано.");
    return false;
  }

  const user = process.env.SMTP_USER!;
  await transporter.sendMail({
    from: process.env.SMTP_FROM || user,
    to: input.recipientEmail,
    subject: "Відновлення пароля — Книгообмін",
    text: [
      `Вітаємо, ${input.recipientName}!`,
      "",
      "Щоб встановити новий пароль, відкрийте посилання нижче:",
      input.resetUrl,
      "",
      "Посилання дійсне протягом однієї години. Якщо ви не запитували відновлення пароля, проігноруйте цей лист.",
    ].join("\n"),
  });

  return true;
};
