import type { UserRole } from "../db/models/User.js";

export const SEED_USERS: ReadonlyArray<{
  name: string;
  email: string;
  role: UserRole;
}> = [
  {
    name: "Олена Коваль",
    email: "olena@example.test",
    role: "user",
  },
  {
    name: "Тарас Петренко",
    email: "taras@example.test",
    role: "user",
  },
  {
    name: "Адміністратор",
    email: "admin@example.test",
    role: "admin",
  },
];

export const SEED_BOOKS: ReadonlyArray<{
  name: string;
  author: string;
  ownerEmail: string;
}> = [
  { name: "Кобзар", author: "Тарас Шевченко", ownerEmail: "olena@example.test" },
  { name: "Тигролови", author: "Іван Багряний", ownerEmail: "olena@example.test" },
  { name: "Місто", author: "Валер'ян Підмогильний", ownerEmail: "olena@example.test" },
  { name: "Маленький принц", author: "Антуан де Сент-Екзюпері", ownerEmail: "taras@example.test" },
  { name: "1984", author: "Джордж Орвелл", ownerEmail: "taras@example.test" },
];

export const SEED_EXCHANGE_REQUEST = {
  senderEmail: "taras@example.test",
  recipientEmail: "olena@example.test",
  requestedBookName: "Кобзар",
  offeredBookNames: ["Маленький принц", "1984"],
} as const;
