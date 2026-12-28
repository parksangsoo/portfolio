import type { Metadata, Viewport } from "next";
import { Geist_Mono } from "next/font/google";
import MotionObserver from "@/components/ui/MotionObserver";
import SpotlightTracker from "@/components/ui/SpotlightTracker";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "박상수 | 프론트엔드 개발자 포트폴리오",
  description:
    "복잡한 실시간 데이터를 안정적으로 처리하고 확장 가능한 프론트엔드 구조를 설계하는 프론트엔드 개발자 박상수의 포트폴리오",
};

export const viewport: Viewport = {
  themeColor: "#f6f8fc",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <div className="page-bg" aria-hidden="true" />
        {children}
        <MotionObserver />
        <SpotlightTracker />
      </body>
    </html>
  );
}
