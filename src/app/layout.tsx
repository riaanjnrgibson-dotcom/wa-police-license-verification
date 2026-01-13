import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'WA Police Security License Verification',
  description: 'Verify security licenses issued by Western Australia Police Force',
  keywords: 'WA Police, security license, verification, Western Australia',
  authors: [{ name: 'WA Police License Verification' }],
  viewport: 'width=device-width, initial-scale=1',
  themeColor: '#1e40af',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
