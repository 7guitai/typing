// src/app/layout.tsx
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import Link from "next/link"
import "./globals.css"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "タイピング練習アプリ",
  description: "タイピングスキルを向上させるための練習アプリです",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ja">
      <body className={inter.className}>
        <nav className="bg-white border-b border-gray-200 px-8 py-3">
          <div className="max-w-2xl mx-auto flex gap-4">
            <Link
              href="/"
              className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors"
            >
              ⌨ タイピング練習
            </Link>
            <Link
              href="/todo"
              className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors"
            >
              ✓ Todoリスト
            </Link>
          </div>
        </nav>
        {children}
      </body>
    </html>
  )
}