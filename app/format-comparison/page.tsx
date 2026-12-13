import type { Metadata } from 'next';
import { AUTHOR_REF } from '../../lib/author';
import { OG_BASE, TWITTER_BASE } from '../../lib/seo';
import FormatComparisonPageClient from './page-client';

const description = 'Compare token counts for plain text, TOON, JSON, compact JSON, YAML, XML, and CSV. See how formatting changes the input cost of your prompt.';

const pageJsonLd = {
  '@context': 'https://schema.org',
  '@id': 'https://prompt-info.helloworldfirm.com/format-comparison/#webpage',
  '@type': 'WebPage',
  name: 'Prompt Format Comparison Tool',
  url: 'https://prompt-info.helloworldfirm.com/format-comparison/',
  isPartOf: { '@id': 'https://prompt-info.helloworldfirm.com/#website' },
  datePublished: '2026-04-21',
  dateModified: '2026-12-13',
  description,
  author: AUTHOR_REF,
  publisher: {
    '@type': 'Organization',
    name: 'Hello.World Consulting',
    url: 'https://helloworldfirm.com/',
    logo: {
      '@type': 'ImageObject',
      url: 'https://prompt-info.helloworldfirm.com/prompt_info_assets/prompt-info-logo-normal-1200w.png',
    },
  },
  image: 'https://prompt-info.helloworldfirm.com/prompt_info_assets/prompt-info-social-card-1200x630.png',
};

export const metadata: Metadata = {
  title: 'Prompt Format Comparison Tool',
  description,
  alternates: {
    canonical: 'https://prompt-info.helloworldfirm.com/format-comparison/',
  },
  openGraph: {
    ...OG_BASE,
    url: 'https://prompt-info.helloworldfirm.com/format-comparison/',
    title: 'Prompt Format Comparison Tool',
    description,
  },
  twitter: {
    ...TWITTER_BASE,
    title: 'Prompt Format Comparison Tool',
    description,
  },
};

export default function FormatComparisonPage() {
  return (
    <main id="main-content" className="w-full max-w-full overflow-x-hidden">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageJsonLd) }} />
      <section className="pi-shell pi-hero grid">
        <div className="pi-hero-copy">
          <h1 className="macro-heading">
            What does formatting add?
          </h1>
          <p className="mt-2 max-w-3xl text-base leading-7 text-rose-subtle sm:text-lg">
            See how many tokens the same prompt uses as plain text and in six other formats.
          </p>
        </div>

      </section>

      <FormatComparisonPageClient />
      <p className="pi-shell mt-6 text-xs font-medium text-rose-muted">
        <time dateTime="2026-04-21">Published April 21, 2026</time>.{' '}
        <time dateTime="2026-12-13">Updated December 13, 2026</time>.
      </p>
    </main>
  );
}
