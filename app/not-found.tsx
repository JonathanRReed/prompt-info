import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Page not found',
  description: 'That Prompt Info URL does not exist. Use the links here to reach the cost calculator, format comparison, about, privacy, or contact pages.',
  alternates: {
    canonical: null,
  },
  openGraph: null,
  twitter: null,
};

const destinations: [string, string, string][] = [
  ['Cost calculator', '/', 'Estimate request, session, monthly, and annual AI costs.'],
  ['Format comparison', '/format-comparison/', 'Compare TOON, JSON, YAML, XML, and CSV payload shapes.'],
  ['About Prompt Info', '/about/', 'Product scope, methodology, and references.'],
  ['Privacy policy', '/privacy/', 'Data-boundary notes for prompt handling.'],
  ['Contact', '/contact/', 'Questions, bug reports, and pricing corrections.'],
];

export default function NotFound() {
  return (
    <main id="main-content" className="w-full max-w-full overflow-x-hidden">
      <section className="pi-shell pi-hero pi-hero-stack min-h-[54dvh]">
        <p className="data-label text-signal-text">Error 404</p>
        <h1 className="macro-heading mt-6 max-w-6xl text-[clamp(3rem,7vw,6.6rem)]">
          That page is not here.
        </h1>
        <p className="mt-8 max-w-3xl text-base leading-8 text-rose-subtle sm:text-lg">
          The URL you followed does not match a Prompt Info page. The links below cover everything the site publishes.
        </p>
        <div className="pi-tiles mt-10 grid md:grid-cols-3">
          {destinations.map(([label, href, blurb]) => (
            <Link
              key={href}
              href={href}
              className="pi-tile pi-tile-link"
            >
              <span className="pi-tile-link-label">
                {label}
              </span>
              <span className="mt-3 block text-sm leading-7 text-rose-subtle">{blurb}</span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
