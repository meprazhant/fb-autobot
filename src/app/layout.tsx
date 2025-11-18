import type { Metadata } from "next";
import "./globals.css";
import { MainLayout } from "@/components/main-layout";
import { Toaster } from "@/components/ui/toaster";
import { Inter } from "next/font/google";
import { cn } from "@/lib/utils";
import NextTopLoader from "nextjs-toploader";
import ClientAuthWrapper from "@/components/ClientAuthWrapper"; // adjust path

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "Social Insights Hub",
  description:
    "Your central hub for social media analytics and content strategy.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={cn(
          "min-h-screen bg-background font-sans antialiased",
          inter.variable
        )}
      >
        <ClientAuthWrapper>
          <MainLayout>
            <NextTopLoader />
            {children}
          </MainLayout>
        </ClientAuthWrapper>
        <Toaster />
      </body>
    </html>
  );
}
