import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import ThemeToggle from "../components/ThemeToggle";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Drop AI - Smart Email Processing",
  description: "AI-powered email processing and automation",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
          <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container flex h-16 items-center pl-6 pr-2 justify-between">
              <div className="mr-4 flex items-center">
                <a className="mr-6 flex items-center space-x-2" href="/">
                  <span className="font-bold text-xl text-gray-900 dark:text-gray-100">Drop AI</span>
                </a>
                <nav className="flex items-center space-x-6 text-sm font-medium">
                  <a href="/" className="transition-colors hover:text-gray-900 text-gray-700 dark:hover:text-gray-100 dark:text-gray-300">
                    Dashboard
                  </a>
                  <a href="/history" className="transition-colors hover:text-gray-900 text-gray-700 dark:hover:text-gray-100 dark:text-gray-300">
                    History
                  </a>
                  <a href="/settings" className="transition-colors hover:text-gray-900 text-gray-700 dark:hover:text-gray-100 dark:text-gray-300">
                    Settings
                  </a>
                </nav>
              </div>
              <ThemeToggle />
            </div>
          </header>
          <main className="container py-6">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
