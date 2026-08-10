import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NRK CRM - Management System",
  description: "NRK Infotech Lead Management System CRM",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-screen bg-gray-100 font-sans">
        {children}
      </body>
    </html>
  );
}
