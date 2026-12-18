import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Haptics } from "./components/Haptics";
import MotionPageWrapper from "@/app/components/MotionPageWrapper";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Learn Some",
  description: "Learn Some – deine Lernplattform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="de"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,400&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,500;0,8..60,600;1,8..60,400&display=swap" />
      </head>
      <body className="min-h-full flex flex-col okto-skin">
        <Haptics />
        <MotionPageWrapper>{children}</MotionPageWrapper>
      </body>
    </html>
  );
}
