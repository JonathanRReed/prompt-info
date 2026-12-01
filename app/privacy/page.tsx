import type { Metadata } from 'next';
import { AUTHOR_REF } from '../../lib/author';
import { OG_BASE, TWITTER_BASE } from '../../lib/seo';

const pageJsonLd = {
  '@context': 'https://schema.org',
  '@id': 'https://prompt-info.helloworldfirm.com/privacy/#webpage',
  '@type': 'WebPage',
  name: 'Prompt Info Privacy Policy',
  url: 'https://prompt-info.helloworldfirm.com/privacy/',
  isPartOf: { '@id': 'https://prompt-info.helloworldfirm.com/#website' },
  datePublished: '2026-04-21',
  dateModified: '2026-11-30',
  author: AUTHOR_REF,
  publisher: {
    '@type': 'Organization',
    name: 'Hello.World Consulting',
    url: 'https://helloworldfirm.com/',
  },
};

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'Privacy notes for Prompt Info, covering prompt handling, browser processing, model pricing data, analytics, and support requests.',
  alternates: {
    canonical: 'https://prompt-info.helloworldfirm.com/privacy/',
  },
  openGraph: {
    ...OG_BASE,
    url: 'https://prompt-info.helloworldfirm.com/privacy/',
    title: 'Prompt Info Privacy Policy',
    description:
      'Privacy notes for Prompt Info, covering prompt handling, browser processing, model pricing data, analytics, and support requests.',
  },
  twitter: {
    ...TWITTER_BASE,
    title: 'Prompt Info Privacy Policy',
    description:
      'Privacy notes for Prompt Info, covering prompt handling, browser processing, and model pricing data.',
  },
};

export default function PrivacyPage() {
  return (
    <main id="main-content" className="w-full max-w-full overflow-x-hidden">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageJsonLd) }} />
      <section className="mx-auto w-full max-w-[1500px] border-b border-rose-highlightMed px-4 py-8 sm:px-6 md:px-12 md:py-10">
        <p className="data-label text-signal-text">Privacy policy</p>
        <h1 className="macro-heading mt-6 max-w-6xl text-[clamp(2.2rem,4vw,4rem)]">
          Privacy
        </h1>
        <p className="mt-8 max-w-3xl text-base leading-8 text-rose-subtle sm:text-lg">
          This page explains the practical data boundaries for Prompt Info. The utility is designed for browser-based estimation, public model metadata, and support conversations.
        </p>
        <p className="mt-6 text-xs font-medium text-rose-muted">
          <time dateTime="2026-11-30">Updated November 30, 2026</time>.
        </p>
        <div className="mt-10 grid gap-px bg-rose-highlightMed md:grid-cols-3">
          {[
            ['Prompt text', 'Prompt text is processed in the browser for token counting and format comparison. The app does not require an account.'],
            ['Pricing data', 'Model pricing and limits may be loaded through a same-origin pricing API or static fallback catalog.'],
            ['Contact', 'Privacy questions can be sent to hello [at] helloworldfirm [dot] com.'],
            ['Sensitive material', 'Avoid entering private credentials, confidential customer data, or unreleased product material into any public planning utility.'],
          ].map(([title, body]) => (
            <article key={title} className="bg-rose-base p-5 sm:p-7">
              <h2 className="text-sm font-semibold text-rose-text">{title}</h2>
              <p className="mt-6 text-sm leading-7 text-rose-subtle">{body}</p>
            </article>
          ))}
        </div>
        <div className="mt-px grid gap-px bg-rose-highlightMed md:grid-cols-2">
          {[
            ['No account profile', 'Prompt Info does not ask visitors to create an account, submit payment details, or store private model credentials.'],
            ['Operational data', 'Basic site delivery may involve normal hosting logs, browser requests, and pricing or model metadata requests. These records are used to operate the site and evaluate issues. They are not used to build visitor accounts. The site also loads Cloudflare Web Analytics, a cookieless script that reports page views and load timings to Cloudflare. Prompt text is not part of that.'],
            ['Support requests', 'When you contact Hello.World Consulting, include only the details needed to reproduce the issue or discuss the workflow. Synthetic examples are preferred for troubleshooting.'],
            ['Third-party references', 'External documentation links and provider references are included for review context. Those destinations are governed by their own policies and availability.'],
          ].map(([title, body]) => (
            <article key={title} className="bg-rose-base p-5 sm:p-7">
              <h2 className="text-sm font-semibold text-rose-text">{title}</h2>
              <p className="mt-6 text-sm leading-7 text-rose-subtle">{body}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
