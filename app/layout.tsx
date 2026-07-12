import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'TRACE | Technology for Reporting Abuse, Crisis, and Escape',
  description: 'A secure portal for AI-powered abuse detection, browser camouflage, local evidence vault encryption, emergency SOS broadcasting, and survivor safety planning.',
  keywords: 'crisis support, client-side encryption, cyber security, AI risk assessment, abuse reporting, survivor safety, emergency SOS',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#080810] text-[#f8fafc]">
        <main className="flex-grow flex flex-col">{children}</main>
      </body>
    </html>
  );
}
