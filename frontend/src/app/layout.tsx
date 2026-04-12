import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Navbar from "@/components/Navbar";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "VaultCast — AI Predictive Forecasting Studio",
  description:
    "Transform historical data into actionable forecasts with confidence intervals, anomaly detection, and scenario analysis. Powered by Prophet + Gemini AI.",
  keywords: "forecasting, AI, anomaly detection, predictive analytics, time series",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <Navbar />
        {children}
      </body>
    </html>
  );
}
