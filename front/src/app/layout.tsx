import type { ReactNode } from "react";
import Providers from "./providers";

export const metadata = {
  title: "Обмін книжками",
  description: "Сервіс обміну книгами",
};

type RootLayoutProps = Readonly<{
  children: ReactNode;
}>;

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="uk">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
