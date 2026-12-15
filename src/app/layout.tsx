import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import PageBackground from "@/components/PageBackground";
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
  title: "박상수 포트폴리오",
  description: "프론트엔드 개발자 박상수의 포트폴리오",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <PageBackground />
        {children}
      </body>
    </html>
  );
}
