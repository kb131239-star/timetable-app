import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "야, 너두 J가 될 수 있어!",
  description: "생활습관을 입력하면 24시간 원형 타임테이블로 하루를 계획해드립니다.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
