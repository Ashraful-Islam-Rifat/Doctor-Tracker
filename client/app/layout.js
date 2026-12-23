import { Figtree } from 'next/font/google';
import Shell from '@/components/Shell';
import './globals.css';

const font = Figtree({ subsets: ['latin'] });
export const metadata = { title: 'Doctor Tracker' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={font.className}><Shell>{children}</Shell></body>
    </html>
  );
}
