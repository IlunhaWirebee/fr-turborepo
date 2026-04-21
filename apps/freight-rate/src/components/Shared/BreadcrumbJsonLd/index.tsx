const BASE_URL = 'https://freightrate.com';

export type BreadcrumbItem = {
  name: string;
  /** Absolute URL or a path segment (without leading slash). */
  item: string;
};

type BreadcrumbJsonLdProps = {
  items: BreadcrumbItem[];
};

/**
 * Renders an invisible <script type="application/ld+json"> tag with a
 * Schema.org BreadcrumbList.  Must be rendered inside <PageMetaHead> (or
 * any next/head <Head>) so that it lands in <head>.
 *
 * Usage:
 *   <PageMetaHead ...>
 *     <BreadcrumbJsonLd
 *       items={[
 *         { name: 'Home',     item: 'https://freightrate.com/' },
 *         { name: 'Carriers', item: 'https://freightrate.com/carriers/' },
 *         { name: 'FedEx Freight', item: 'https://freightrate.com/carriers/fedex-freight-quote/' },
 *       ]}
 *     />
 *   </PageMetaHead>
 */
export const BreadcrumbJsonLd = ({ items }: BreadcrumbJsonLdProps) => {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: crumb.item.startsWith('http') ? crumb.item : `${BASE_URL}/${crumb.item}/`,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
};
