import Link from 'next/link';
import { SearchX } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center px-margin-edge py-section-gap">
      <div className="max-w-xl w-full text-center">
        <div className="inline-block p-4 bg-surface-container rounded-3xl mb-8 border border-glass">
          <SearchX className="w-10 h-10 text-primary" />
        </div>
        <span className="font-label-caps text-label-caps text-primary tracking-widest mb-4 block">
          ERROR 404
        </span>
        <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface mb-6 leading-tight">
          Page{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-tertiary">
            not found
          </span>
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant mb-10 max-w-md mx-auto">
          The page you&apos;re looking for doesn&apos;t exist or may have been moved.
          Let&apos;s get you back on track.
        </p>
        <Link
          className="inline-block px-8 py-4 bg-gradient-to-r from-primary to-primary-container text-on-primary rounded-xl font-headline-md text-headline-md primary-glow hover:scale-105 transition-all"
          href="/"
        >
          Back to home
        </Link>
      </div>
    </main>
  );
}
