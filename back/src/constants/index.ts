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
  photoUrl: string;
}> = [
  { name: "Кобзар", author: "Тарас Шевченко", ownerEmail: "olena@example.test", photoUrl: "/covers/kobzar.webp" },
  { name: "Тигролови", author: "Іван Багряний", ownerEmail: "olena@example.test", photoUrl: "/covers/tigrolovy.webp" },
  { name: "Місто", author: "Валер'ян Підмогильний", ownerEmail: "olena@example.test", photoUrl: "/covers/misto.jpg" },
  { name: "Маленький принц", author: "Антуан де Сент-Екзюпері", ownerEmail: "taras@example.test", photoUrl: "/covers/malenkyi-prynts.jpg" },
  { name: "1984", author: "Джордж Орвелл", ownerEmail: "taras@example.test", photoUrl: "/covers/1984.jpg" },
];

export const SEED_EXCHANGE_REQUEST = {
  senderEmail: "taras@example.test",
  recipientEmail: "olena@example.test",
  requestedBookName: "Кобзар",
  offeredBookNames: ["Маленький принц", "1984"],
} as const;
