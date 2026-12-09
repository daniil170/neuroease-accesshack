import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "cyrillic"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin", "cyrillic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "NeuroEase — Когнитивная доступность и спокойный фокус",
  description:
    "Индустриальное рабочее пространство когнитивной доступности для людей с СДВГ, РАС, дислексией и сенсорной чувствительностью. Hack4Service: AccessHack.",
};

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ru"
      className={`${inter.variable} ${jetbrainsMono.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-black text-white selection:bg-white selection:text-black">
        <a
          href="#main-content"
          className="visually-hidden fixed left-4 top-4 z-[100] rounded-lg border border-[#262626] bg-[#0A0A0A] px-4 py-2.5 text-sm font-medium text-white"
        >
          Перейти к основному содержимому
        </a>
        {children}
      </body>
    </html>
  );
}
