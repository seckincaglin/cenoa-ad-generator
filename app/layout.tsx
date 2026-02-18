import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cenoa Ad Generator",
  description: "Generate static ad variations for Cenoa marketing campaigns",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
