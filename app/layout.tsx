import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Spellen',
  description: 'Quizzen, puzzels en gespreksspellen om samen te spelen',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl">
      <body>{children}</body>
    </html>
  );
}
