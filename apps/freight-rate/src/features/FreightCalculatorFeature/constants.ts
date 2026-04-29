export const softwareApplicationLd = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'Freight Rate Calculator',
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web',
  description:
    'Free instant freight rate calculator. Compare LTL and FTL shipping costs from 29+ carriers.',
  url: 'https://freightrate.com/freight-calculator/',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
  },
  provider: {
    '@type': 'Organization',
    name: 'Freight Rate',
    url: 'https://freightrate.com/',
  },
};

export const howToSchemaLd = {
  '@context': 'https://schema.org',
  '@type': 'HowTo',
  name: 'How to Calculate Freight Shipping Costs',
  description: 'Get accurate LTL and FTL freight rates in 3 simple steps',
  step: [
    {
      '@type': 'HowToStep',
      name: 'Enter Shipment Details',
      text: 'Enter origin and destination ZIP codes, weight, dimensions, and freight class.',
      position: 1,
    },
    {
      '@type': 'HowToStep',
      name: 'Compare Carrier Rates',
      text: 'Review instant quotes from 29+ carriers including FedEx, UPS, and XPO.',
      position: 2,
    },
    {
      '@type': 'HowToStep',
      name: 'Book Your Shipment',
      text: 'Select the best rate and book your shipment directly through the platform.',
      position: 3,
    },
  ],
};
