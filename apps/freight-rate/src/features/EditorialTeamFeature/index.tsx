import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { HeroSection } from '@/components/HeroSection';
import { Container } from '@/components/Shared/Container';
import { Section } from '@/components/Shared/Section';
import { PageMetaHead } from '@/components/Shared/PageMetaHead';
import { HeadingH2 } from '@/components/Typography/HeadingH2';
import { Paragraph } from '@/components/Typography/Paragraph';
import EditorialTeamHeroBg from '../../../public/assets/images/editorial-team-og.webp';
import Link from 'next/link';

const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': 'https://freightrate.com/#editorial-team',
  name: 'FreightRate Editorial Team',
  alternateName: 'FreightRate.com Editorial',
  url: 'https://freightrate.com/about/editorial-team/',
  logo: 'https://freightrate.com/_next/static/media/FreightRate_logo_black.881ceea3.svg',
  description:
    'The FreightRate editorial team covers LTL, FTL, and freight quoting for U.S. shippers. Industry research, carrier data, and shipping guides.',
  sameAs: ['https://www.linkedin.com/company/freightratecom/'],
  parentOrganization: {
    '@type': 'Organization',
    name: 'FreightRate',
    url: 'https://freightrate.com/',
  },
  knowsAbout: [
    'Less-than-truckload freight',
    'Full-truckload freight',
    'Freight class and NMFC codes',
    'Accessorial fees',
    'Cross-border freight shipping',
    'USMCA freight compliance',
    'LTL carrier operations',
    'Freight quoting and rate analysis',
  ],
};

const breadcrumbJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Home',
      item: 'https://freightrate.com/',
    },
    {
      '@type': 'ListItem',
      position: 2,
      name: 'About',
      item: 'https://freightrate.com/about-us/',
    },
    {
      '@type': 'ListItem',
      position: 3,
      name: 'Editorial Team',
      item: 'https://freightrate.com/about-us/editorial-team/',
    },
  ],
};

export function EditorialTeamFeature() {
  return (
    <>
      <PageMetaHead
        title="FreightRate Editorial Team — Freight Shipping Experts"
        description="The FreightRate editorial team covers LTL, FTL, and freight quoting for U.S. shippers. Industry research, carrier data, and shipping guides."
        pagePath="about/editorial-team"
        ogImage="/assets/images/editorial-team-og.webp"
      >
        <meta key="og:title" property="og:title" content="FreightRate Editorial Team" />
        <meta
          key="og:description"
          property="og:description"
          content="Meet the team behind FreightRate's freight shipping guides, carrier comparisons, and LTL/FTL pricing research."
        />
        <meta key="og:type" property="og:type" content="profile" />
        <meta key="twitter:card" name="twitter:card" content="summary_large_image" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
        />
      </PageMetaHead>

      <Header isFixed />

      <HeroSection
        withBgOverlay
        heroBgImage={EditorialTeamHeroBg}
        imageClassName="object-cover w-full"
        headingText={
          <>
            FreightRate <span className="text-yellow-400">Editorial Team</span>
          </>
        }
        description="The FreightRate editorial team is a group of logistics analysts, former freight brokers, and technical writers who publish practical shipping guides for U.S. businesses. We cover less-than-truckload (LTL) and full-truckload (FTL) freight, carrier operations, accessorial fees, pricing benchmarks, and cross-border shipping between the U.S., Canada, and Mexico."
        showFeatures={false}
      />

      {/* What we cover */}
      <Section className="bg-white">
        <Container>
          <div>
            <HeadingH2 className="text-left sm:text-3xl mb-4">What we cover</HeadingH2>
            <Paragraph className="text-gray-600 mb-8">
              Our work focuses on the operational side of freight — the decisions shippers actually
              make when booking a load.
            </Paragraph>
            <ul className="space-y-4">
              {[
                {
                  label: 'Carrier deep dives',
                  text: 'service maps, transit times, equipment, and pricing models for regional and national LTL/FTL carriers.',
                },
                {
                  label: 'Freight quoting mechanics',
                  text: 'freight class (NMFC), density calculations, weight brackets, and accessorial fees.',
                },
                {
                  label: 'Shipping documentation',
                  text: 'Bill of Lading (BOL), Proof of Delivery (POD), PRO numbers, commercial invoices.',
                },
                {
                  label: 'Cross-border freight',
                  text: 'USMCA compliance, customs brokerage, and dual-country freight.',
                },
                {
                  label: 'Pricing benchmarks',
                  text: 'cost-per-mile, cost-per-pound, cost-per-pallet, General Rate Increases (GRI).',
                },
                {
                  label: 'Equipment types',
                  text: 'reefer, flatbed, step deck, removable gooseneck (RGN), drayage.',
                },
              ].map((item, i) => (
                <li key={i} className="flex gap-3">
                  <span className="mt-2 w-2 h-2 min-w-[8px] rounded-full bg-yellow-400 block"></span>
                  <Paragraph className="text-gray-700">
                    <strong>{item.label}:</strong> {item.text}
                  </Paragraph>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </Section>

      {/* Editorial standards */}
      <Section className="bg-gray-50">
        <Container>
          <div>
            <HeadingH2 className="text-left sm:text-3xl mb-4">Our editorial standards</HeadingH2>
            <Paragraph className="text-gray-600 mb-8">
              Every article is written or reviewed by someone with direct freight industry
              experience. We apply the following standards to every piece of published content:
            </Paragraph>
            <div className="space-y-6">
              {[
                {
                  label: 'Primary-source first',
                  text: "Carrier rate information, transit times, and service maps are sourced from the carrier's published tariffs, terminals list, or service guide — not aggregated blog commentary.",
                },
                {
                  label: 'Dated figures',
                  text: 'Any pricing, volume, or market data includes the year it was collected and the source. We flag anything older than 24 months for review.',
                },
                {
                  label: 'Named references',
                  text: 'Regulatory guidance cites FMCSA, DOT, CBP, or NMFTA rulebooks by document name.',
                },
                {
                  label: 'Independent viewpoint',
                  text: 'We do not accept sponsored placements inside editorial content. Paid placements, when they exist, are labeled as such and kept separate from the guides.',
                },
                {
                  label: 'Correction policy',
                  text: 'Factual errors are corrected inline with a dated note at the bottom of the article.',
                },
              ].map((item, i) => (
                <div key={i} className="border-l-4 border-yellow-400 pl-5">
                  <p className="font-semibold text-gray-900 mb-1">{item.label}</p>
                  <Paragraph className="text-gray-600">{item.text}</Paragraph>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </Section>

      {/* Why we publish */}
      <Section className="bg-white">
        <Container>
          <div>
            <HeadingH2 className="text-left sm:text-3xl mb-4">
              Why we publish these guides
            </HeadingH2>
            <Paragraph className="text-gray-700">
              FreightRate operates an LTL and FTL freight quoting marketplace. Shippers who
              understand freight class, accessorial fees, and carrier service profiles get better
              rates and fewer surprise charges than shippers who don&apos;t. The editorial content
              is built to close that knowledge gap — whether the reader ultimately books with
              FreightRate or not.
            </Paragraph>
          </div>
        </Container>
      </Section>

      {/* Connect with the team */}
      <Section className="bg-gray-50">
        <Container>
          <div>
            <HeadingH2 className="text-left sm:text-3xl mb-4">Connect with the team</HeadingH2>
            <Paragraph className="text-gray-600 mb-6">
              For corrections, source requests, press inquiries, or to pitch a topic, the editorial
              team is reachable through the company channels below.
            </Paragraph>
            <ul className="space-y-4">
              <li>
                <Paragraph className="text-gray-700">
                  <strong>LinkedIn:</strong>{' '}
                  <a
                    href="https://www.linkedin.com/company/freightratecom/"
                    target="_blank"
                    rel="noopener external"
                    aria-label="FreightRate on LinkedIn (opens in a new tab)"
                    className="text-blue-600 hover:underline"
                  >
                    LinkedIn: FreightRate
                  </a>{' '}
                  — primary professional channel — follow for new guide announcements and industry
                  commentary
                </Paragraph>
              </li>
              <li>
                <Paragraph className="text-gray-700">
                  <strong>Email:</strong>{' '}
                  <a
                    href="mailto:editorial@freightrate.com"
                    className="text-blue-600 hover:underline"
                  >
                    editorial@freightrate.com
                  </a>
                </Paragraph>
              </li>
              <li>
                <Paragraph className="text-gray-700">
                  <strong>General contact:</strong>{' '}
                  <Link href="/contact" className="text-blue-600 hover:underline">
                    freightrate.com/contact/
                  </Link>
                </Paragraph>
              </li>
            </ul>
          </div>
        </Container>
      </Section>

      {/* LinkedIn CTA callout box */}
      <Section className="bg-white">
        <Container>
          <div className="bg-gray-900 rounded-2xl p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <p className="text-yellow-400 font-semibold text-sm mb-2 uppercase tracking-wide">
                Stay connected
              </p>
              <h3 className="text-white text-xl font-bold mb-2">Follow FreightRate on LinkedIn</h3>
              <p className="text-gray-300 text-base">
                Get new carrier guides, freight pricing updates, and LTL/FTL industry commentary in
                your feed.
              </p>
            </div>
            <a
              href="https://www.linkedin.com/company/freightratecom/"
              className="btn btn-primary inline-flex items-center gap-2 bg-yellow-400 hover:bg-yellow-300 text-gray-900 font-semibold px-6 py-3 rounded-lg transition-colors whitespace-nowrap"
              target="_blank"
              rel="noopener external"
              aria-label="Follow FreightRate on LinkedIn (opens in a new tab)"
            >
              <span>Follow on LinkedIn</span>
            </a>
          </div>
        </Container>
      </Section>

      <Footer />
    </>
  );
}
