import type { Metadata } from 'next';
import { AUTHOR_REF } from '../../lib/author';
import Link from 'next/link';
import { OG_BASE, TWITTER_BASE } from '../../lib/seo';
import TokenEfficiencyPageClient from './page-client';

const description = 'Compare the cost of the same task across LLMs. Adjust answer length and thinking tokens to see when a lower price per token costs more per task.';

const pageJsonLd = {
  '@context': 'https://schema.org',
  '@id': 'https://prompt-info.helloworldfirm.com/token-efficiency/#webpage',
  '@type': 'WebPage',
  name: 'LLM Token Efficiency Comparison',
  url: 'https://prompt-info.helloworldfirm.com/token-efficiency/',
  isPartOf: { '@id': 'https://prompt-info.helloworldfirm.com/#website' },
  datePublished: '2026-08-29',
  dateModified: '2026-12-13',
  description,
  author: AUTHOR_REF,
  publisher: {
    '@type': 'Organization',
    name: 'Hello.World Consulting',
    url: 'https://helloworldfirm.com/',
  },
};

export const metadata: Metadata = {
  title: 'LLM Token Efficiency Comparison',
  description,
  alternates: {
    canonical: 'https://prompt-info.helloworldfirm.com/token-efficiency/',
  },
  openGraph: {
    ...OG_BASE,
    url: 'https://prompt-info.helloworldfirm.com/token-efficiency/',
    title: 'LLM Token Efficiency Comparison',
    description,
  },
  twitter: {
    ...TWITTER_BASE,
    title: 'LLM Token Efficiency Comparison',
    description,
  },
};

export default function TokenEfficiencyPage() {
  return (
    <main id="main-content" className="w-full max-w-full overflow-x-hidden">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageJsonLd) }} />

      <section className="pi-shell pi-hero flex">
        <div className="pi-hero-copy flex w-full flex-col justify-end">
          <h1 className="macro-heading">
            Output length changes the bill.
          </h1>
          <p className="mt-2 max-w-3xl text-base leading-7 text-rose-subtle sm:text-lg">
            A model can charge less per token and still cost more if it writes a longer answer.
          </p>
        </div>
      </section>

      <TokenEfficiencyPageClient />

      <section className="pi-shell pi-tile pi-tile-lg pi-notes">
        <h2 className="pi-section-title">Using this comparison</h2>
        <ul className="mt-4 space-y-3 text-sm leading-7 text-rose-subtle">
          <li>For engineers: enter token measurements from comparable tasks. Equal token counts compare rates; they do not prove equivalent quality or efficiency.</li>
          <li>For educators: double the output count while holding the rates fixed, then change the output rate. The bars show how both quantities affect the bill.</li>
          <li>Thinking can be billed as output even when it is not visible in the answer. A reasoning effort setting does not promise a particular token count.</li>
          <li>For multi-request work, use the <Link href="/" className="underline">cost calculator</Link>. It accounts for repeated context, caching, summaries and independent agents.</li>
        </ul>
      </section>
    </main>
  );
}
