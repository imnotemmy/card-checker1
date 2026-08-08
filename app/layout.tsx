import type {Metadata} from 'next';
import { Hanken_Grotesk, Manrope, JetBrains_Mono } from 'next/font/google';
import './globals.css'; // Global styles

const hanken = Hanken_Grotesk({
  subsets: ['latin'],
  variable: '--font-hanken',
});

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
});

export const metadata: Metadata = {
  icons: {
    icon: '/images/logo.png',
  },
  title: 'Card Express | Verify Gift Cards with Confidence',
  description: 'Card Express is software that is used to verify, track and test the integrity of gift card or credit card information. Secure, fast, and reliable.',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body suppressHydrationWarning className={`${hanken.variable} ${manrope.variable} ${jetbrains.variable} bg-surface-deep text-on-surface font-body-md selection:bg-primary selection:text-on-primary antialiased`}>
        {children}
      </body>
    </html>
  );
}
