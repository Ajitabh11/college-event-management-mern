
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: {
    default: "GEC Arwal Campus",
    template: "%s | GEC Arwal Campus",
  },
  description:
    "Official College Event Management System for Government Engineering College, Arwal.",
  applicationName: "GEC Arwal Campus",
  keywords: [
    "GEC Arwal",
    "Campus Portal",
    "College Event Management",
    "Student Dashboard",
    "Event Registration",
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
