import type { Metadata } from 'next';
import Link from 'next/link';
import { XApp } from './x/XApp';
import { buildFeed, THEME_JS } from './x/feed';
import { BLOG_POSTS } from './data/blog';
import { siteConfig } from '@/lib/site-config';
import { getDemand, demandHref } from '@/lib/port-requests';

// The home page is the PortServiceFinder app (X-style feed). Same URL, title, description,
// canonical and structured data as before; the home page text and links stay in the page (section below the feed).
export const revalidate = 120;

export const metadata: Metadata = {
  title: { absolute: 'PortServiceFinder: Ship Agents, Shipchandlers & Marine Services at 1,200+ Ports' },
  description:
    'Find ship agents, shipchandlers and marine service companies port by port and contact them directly. Free for vessel operators, no commission. Providers list free.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'PortServiceFinder: ship agents, shipchandlers and marine services worldwide',
    description: 'Search providers port by port and contact them directly. Free for vessel operators, no commission.',
    url: '/',
    type: 'website',
  },
};

const TOOLS: [string, string, string][] = [
  ['laytime', 'Laytime & demurrage', 'Statement of facts to demurrage or despatch in minutes.'],
  ['cii', 'CII rating', 'Attained vs required CII and the A to E rating.'],
  ['distance', 'Port distance', 'Sea routes and distances between ports.'],
  ['bunker', 'Bunker calculator', 'Consumption, ROB and bunker cost for a passage.'],
  ['tce', 'TCE calculator', 'Time charter equivalent from voyage revenue and costs.'],
  ['psc', 'PSC checklist', 'Prepare for port state control inspections.'],
];

const FAQ = [
  {
    q: 'Is PortServiceFinder free for ship operators?',
    a: 'Yes. Searching providers and contacting them is free for vessel operators, charterers and ship managers. You contact companies directly by phone, email or WhatsApp, and PortServiceFinder takes no commission on any job.',
  },
  {
    q: 'Which services can I find?',
    a: 'Ship agents, shipchandlers and 34 categories of marine services, including bunker supply, engine and electrical repair, hull cleaning and diving, surveys, crew change logistics, waste disposal and safety equipment service.',
  },
  {
    q: 'How do companies get listed?',
    a: 'Any ship agent, shipchandler or marine service company can create a listing for the ports it serves. Listing is free.',
  },
  {
    q: 'Do you check the companies?',
    a: 'Most listings are created by the company itself with its contact details and the ports it serves; some are added from publicly available business information, and those companies can update or remove their page at any time. Operators should still check references and certificates before appointing any provider, as with any new supplier.',
  },
];

const POPULAR: [string, string][] = [
  ['/ports/singapore/bunker-supply', 'Singapore bunkers'],
  ['/ports/rotterdam/ship-agent', 'Rotterdam agents'],
  ['/ports/istanbul/shipchandler', 'Istanbul chandlers'],
  ['/ports/houston/main-engine-service', 'Houston engine service'],
  ['/ports/fujairah', 'Fujairah'],
  ['/ports/santos', 'Santos'],
  ['/ports/cape-town', 'Cape Town'],
  ['/ports', 'All ports →'],
];

const LINKS: [string, string][] = [
  ['/providers', 'All providers'], ['/ports', 'Ports'], ['/request-quote', 'Request a quote'], ['/requests', 'Port requests'],
  ['/voyage', 'Voyage tools'], ['/psc-detentions', 'PSC detentions'], ['/for-providers', 'Why list with us'],
  ['/for-providers/signup', 'List your company free'], ['/for-providers/login', 'Provider login'], ['/listing-rules', 'Listing rules'],
  ['/pricing', 'Pricing'], ['/about', 'About'], ['/blog', 'Guides'], ['/faq', 'FAQ'], ['/contact', 'Contact'],
  ['/terms', 'Terms'], ['/privacy', 'Privacy'], ['/refund-policy', 'Refund policy'],
];

export default async function Home() {
  const [f, demand] = await Promise.all([buildFeed(), getDemand().catch(() => [])]);
  const newest = f.all.filter((p) => p.claimed).slice(0, 6);
  const guides = [...BLOG_POSTS].sort((a, b) => String(b.publishedDate).localeCompare(String(a.publishedDate))).slice(0, 6);
  const live = demand.slice(0, 4);

  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQ.map((q) => ({ '@type': 'Question', name: q.q, acceptedAnswer: { '@type': 'Answer', text: q.a } })),
    },
    newest.length > 0 && {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Companies that joined PortServiceFinder recently',
      itemListElement: newest.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.name, url: `${siteConfig.url}/providers/${p.slug}` })),
    },
  ].filter(Boolean);

  const seo = (
    <section className="x-seo" aria-labelledby="home-h1">
      <h1 id="home-h1">Ship agents, chandlers and marine services, port by port.</h1>
      <p>Find providers at 1,200+ ports in 150+ countries and contact them directly. Free for ship operators, no commission on any job.</p>
      <p className="x-seo-st"><b>{f.listed.toLocaleString('en-US')}</b> companies listed · <b>1,200+</b> ports · <b>150+</b> countries · <b>34</b> service categories</p>

      <h2>Popular searches</h2>
      <div className="x-seo-tags">{POPULAR.map(([h, l]) => <Link key={h} href={h}>{l}</Link>)}</div>

      {live.length > 0 && (<>
        <h2>Operators are looking for</h2>
        <ul>{live.map((d) => <li key={d.id}><Link href={d.kind === 'request' ? '/requests' : demandHref(d)}>{d.service}</Link> <span>· {d.portName}</span></li>)}</ul>
      </>)}

      {newest.length > 0 && (<>
        <h2>New on PortServiceFinder</h2>
        <ul>{newest.map((p) => <li key={p.id}><Link href={`/providers/${p.slug}`}>{p.name}</Link> <span>· {p.typeLabel}, {p.country}</span></li>)}</ul>
        <p><Link href="/providers">See all {f.listed.toLocaleString('en-US')} companies →</Link></p>
      </>)}

      <h2>How it works</h2>
      <ol>
        <li><b>Pick a port and a service.</b> Ship agency, chandlery, bunkers, repairs, surveys and 30 more categories.</li>
        <li><b>Compare the companies there.</b> See what each provider does, which ports they cover and how to reach them.</li>
        <li><b>Contact them directly.</b> Call, email or WhatsApp. No middleman, no commission, no signup needed.</li>
      </ol>

      <h2>Your competitors are listing here. Are you?</h2>
      <p>Ship agents, shipchandlers and marine service companies list free. <Link href="/for-providers/signup">List your company free</Link> · <Link href="/for-providers">Why list with us</Link></p>

      <h2>Free voyage tools</h2>
      <ul>{TOOLS.map(([s, t, d]) => <li key={s}><Link href={`/voyage/${s}`}>{t}</Link> <span>· {d}</span></li>)}</ul>
      <p><Link href="/voyage">All 41 tools →</Link></p>

      <h2>Latest guides</h2>
      <ul>{guides.map((g) => <li key={g.slug}><Link href={`/blog/${g.slug}`}>{g.title}</Link></li>)}</ul>
      <p><Link href="/blog">All guides →</Link></p>

      <h2>Questions</h2>
      <div className="x-seo-faq">{FAQ.map((q) => <details key={q.q}><summary>{q.q}</summary><p>{q.a}</p></details>)}</div>

      <nav className="x-seo-links" aria-label="Site">{LINKS.map(([h, l]) => <Link key={h} href={h}>{l}</Link>)}</nav>
      <p className="x-seo-copy">© {new Date().getFullYear()} PortServiceFinder · <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a></p>
    </section>
  );

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: THEME_JS }} />
      {ld.map((o, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(o).replace(/</g, '\\u003c') }} />
      ))}
      <XApp items={f.items} providers={f.providers} trending={f.trending} listed={f.listed} joined={f.joined} seo={seo} />
    </>
  );
}
