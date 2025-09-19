import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Providers from "./providers/providers";
import { Toaster } from "sonner";
import { Indicator } from "@/components/Indicator";
import { ENV, getSystemConstants } from "@/lib/constants";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "4PL Gamification",
  description: "For Hellmann 4PL Gamification",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const constants = await getSystemConstants();
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[--background]`}
      >
        <Providers>
          <main>{children}</main>
          <Indicator
            environment={ENV}
            notification={
              constants.SYSTEM_NOTIFICATION_STRING_IS_ACTIVE
                ? constants.SYSTEM_NOTIFICATION_STRING_IS_ACTIVE.value
                  ? String(constants.SYSTEM_NOTIFICATION_STRING.value)
                  : ""
                : ""
            }
          />
          <Toaster richColors position="bottom-center" />
        </Providers>
      </body>
    </html>
  );
}
