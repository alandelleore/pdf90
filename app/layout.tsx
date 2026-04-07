import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PDF Generator 90s",
  description: "Genera PDFs desde texto e imágenes",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
