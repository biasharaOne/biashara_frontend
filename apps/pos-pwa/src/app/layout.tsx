import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Biashara POS — OfflineBox Terminal',
  description: 'Minimalist, autonomous offline-first point-of-sale for retail shops.',
  applicationName: 'Biashara POS',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Biashara POS',
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: '#FAF7F2',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full bg-background">
      <body className="h-full antialiased font-sans select-none overflow-hidden">
        {children}
      </body>
    </html>
  );
}
