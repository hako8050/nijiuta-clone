import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
export const metadata: Metadata = {
title: "NIJIUTA - ■■■■■■■■■■■",
description: "■■■■■■■■■■■■■■■■■■■",
};
export default function RootLayout({
children,
}: {
children: React.ReactNode;
}) {
return (
<html lang="ja">
<body className="bg-gray-50 min-h-screen">
<Header />
<main className="max-w-4xl mx-auto px-4 py-8">
{children}
</main>
</body>
</html>
);
}