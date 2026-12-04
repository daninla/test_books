import type { ReactNode } from "react";

export const metadata = {
  title: "Book Exchange",
  description: "Сервіс обміну книгами",
};

type RootLayoutProps = Readonly<{
  children: ReactNode;
}>;

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="uk">
      <body>{children}</body>
    </html>
  );
}
