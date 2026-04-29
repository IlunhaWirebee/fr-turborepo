import { FAQSectionProps } from '@/@types/FAQ';

export const faqSections: FAQSectionProps[] = [
  {
    heading: 'Getting to Know Freight Rate',
    id: 'getting-to-know-freight-rate',
    faqList: [
      {
        question: 'What exactly is a freight quote from your platform?',
        answer:
          'A freight quote from us is an estimated cost for shipping your goods. We provide quick, competitive quotes from a vast network of carriers, tailored to your unique shipping requirements.',
      },
      {
        question: 'How accurate are your freight quotes?',
        answer:
          'Our freight quotes are pretty spot-on! They reflect the latest market rates and carrier availability to give you the most reliable estimate possible.',
      },
      {
        question: 'Can I compare different freight rates on your platform?',
        answer:
          'Absolutely! Our platform lets you easily compare rates for both LTL and FTL shipments to find the most cost-effective choice for your cargo.',
      },
      {
        question: 'Do you handle international freight quotes as well?',
        answer:
          'Yes, we do! We offer extensive international freight quotes to cover a variety of shipping methods and destinations worldwide.',
      },
      {
        question: 'Can I get a quote for something unique, like oversized or fragile items?',
        answer:
          'Of course! We specialize in customized quotes for oversized, fragile, or temperature-sensitive items, ensuring your unique shipping needs are met.',
      },
      {
        question: 'How do I make sure I’m getting the best freight rate?',
        answer:
          'Just use our platform to compare rates and services from multiple carriers. This way, you can be confident in finding the most competitive and appropriate freight quote for your needs.',
      },
    ],
  },
  {
    heading: 'Shipping, Tracking, and Handling',
    id: 'shipping-tracking-and-handling',
    faqList: [
      {
        question: 'Is it possible to track my shipment in real-time?',
        answer:
          'Yes, you can track your shipment in real-time on our platform, giving you complete visibility from pickup to delivery.',
      },
      {
        question: 'How do you ensure my shipment is safe?',
        answer:
          'We prioritize the safety of your shipment by partnering with reliable carriers and providing comprehensive tracking to secure your cargo throughout its journey.',
      },
      {
        question: 'What if I need to ship something urgently?',
        answer:
          'We’ve got you covered! We offer expedited shipping options for urgent deliveries, providing quick and dependable freight quotes for your time-sensitive needs.',
      },
      {
        question: 'Can your platform handle big, bulk shipments?',
        answer:
          'Definitely! Our platform is well-equipped to handle high-volume freight efficiently, offering scalable solutions for businesses of all sizes.',
      },
      {
        question: 'Do you offer any eco-friendly shipping options?',
        answer:
          "Yes, we're committed to sustainability and provide eco-friendly shipping options to lessen the environmental impact of your freight.",
      },
    ],
  },
  {
    heading: 'Booking and Managing Your Shipments',
    id: 'booking-and-managing-your-shipments',
    faqList: [
      {
        question: 'Is booking a shipment through your platform easy?',
        answer:
          'Absolutely! Our platform is super user-friendly, making booking and managing your shipments a breeze.',
      },
      {
        question: 'How can I manage my shipping costs better?',
        answer:
          'You can manage your shipping costs effectively with our transparent pricing and our feature that lets you compare different freight quotes easily.',
      },
      {
        question: 'Can I use your services on my phone?',
        answer:
          'Sure thing! Our platform is mobile-friendly, so you can access freight quotes and manage your shipments right from your phone.',
      },
      {
        question: 'What makes your platform stand out?',
        answer:
          'What sets us apart is our instant quote generation, extensive carrier network, customizable options, and outstanding customer support.',
      },
    ],
  },
  {
    heading: 'Custom Solutions and Support',
    id: 'custom-solutions-and-support',
    faqList: [
      {
        question: 'Can I get quotes for shipments that need temperature control?',
        answer:
          'Yes, we provide quotes for temperature-controlled shipments, ensuring your sensitive cargo is transported under the best conditions.',
      },
      {
        question: 'How do I choose the right freight class for my shipment?',
        answer:
          "Don't worry, our platform will guide you in selecting the appropriate freight class, helping you get accurate quotes and avoid any reclassification issues.",
      },
      {
        question: 'Can you help with customs and compliance for international shipping?',
        answer:
          'Yes, our international freight services include comprehensive support for customs clearance and compliance to ensure smooth global shipping.',
      },
    ],
  },
  {
    heading: 'Payment and Policies',
    id: 'payment-and-policies',
    faqList: [
      {
        question: 'What payment options do you offer?',
        answer:
          'We offer a range of payment options, including credit cards, bank transfers, and online payment systems, for your convenience.',
      },
    ],
  },
  {
    heading: 'Why Freight Rate is Your Best Choice',
    id: 'why-freight-rate-is-your-best-choice',
    faqList: [
      {
        question: 'Why should I choose Freight Rate for my shipping needs?',
        answer:
          "Choosing us means you're opting for a platform that combines advanced technology with a customer-focused approach to provide top-notch logistics and shipping solutions.",
      },
    ],
  },
];
export const faqPageSchemaLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': 'https://freightrate.com/#organization',
      name: 'FreightRate',
      url: 'https://freightrate.com/',
      logo: {
        '@type': 'ImageObject',
        url: 'https://freightrate.com/_next/static/media/FreightRate_logo_black.881ceea3.svg',
      },
      sameAs: ['https://www.linkedin.com/company/freightratecom/'],
    },
    {
      '@type': 'WebSite',
      '@id': 'https://freightrate.com/#website',
      url: 'https://freightrate.com/',
      name: 'FreightRate',
      publisher: { '@id': 'https://freightrate.com/#organization' },
      inLanguage: 'en-US',
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: 'https://freightrate.com/search?q={search_term_string}',
        },
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': 'https://freightrate.com/faq/#breadcrumb',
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
          name: 'FAQ',
          item: 'https://freightrate.com/faq/',
        },
      ],
    },
    {
      '@type': 'WebPage',
      '@id': 'https://freightrate.com/faq/#webpage',
      url: 'https://freightrate.com/faq/',
      name: 'Freight Rate FAQs: Answers to Your Common Questions',
      description:
        'Answers to common questions about LTL and FTL freight quoting, carrier comparison, shipment tracking, freight class, customs, and payment on the FreightRate platform.',
      isPartOf: { '@id': 'https://freightrate.com/#website' },
      about: { '@id': 'https://freightrate.com/#organization' },
      breadcrumb: { '@id': 'https://freightrate.com/faq/#breadcrumb' },
      primaryImageOfPage: {
        '@type': 'ImageObject',
        url: '/assets/images/ogimage.webp',
      },
      inLanguage: 'en-US',
      datePublished: '2024-03-25',
      dateModified: '2026-04-20',
      mainEntity: { '@id': 'https://freightrate.com/faq/#faq' },
    },
    {
      '@type': 'FAQPage',
      '@id': 'https://freightrate.com/faq/#faq',
      url: 'https://freightrate.com/faq/',
      name: 'FreightRate — Frequently Asked Questions',
      inLanguage: 'en-US',
      isPartOf: { '@id': 'https://freightrate.com/#website' },
      publisher: { '@id': 'https://freightrate.com/#organization' },
      about: {
        '@type': 'Thing',
        name: 'Freight shipping, LTL and FTL freight quoting, carrier comparison',
      },
      mainEntity: [
        {
          '@type': 'Question',
          name: 'What exactly is a freight quote from your platform?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'A freight quote from us is an estimated cost for shipping your goods. We provide quick, competitive quotes from a vast network of carriers, tailored to your unique shipping requirements.',
          },
        },
        {
          '@type': 'Question',
          name: 'How accurate are your freight quotes?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Our freight quotes are pretty spot-on. They reflect the latest market rates and carrier availability to give you the most reliable estimate possible.',
          },
        },
        {
          '@type': 'Question',
          name: 'Can I compare different freight rates on your platform?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Absolutely. Our platform lets you easily compare rates for both LTL and FTL shipments to find the most cost-effective choice for your cargo.',
          },
        },
        {
          '@type': 'Question',
          name: 'Do you handle international freight quotes as well?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. We offer extensive international freight quotes to cover a variety of shipping methods and destinations worldwide.',
          },
        },
        {
          '@type': 'Question',
          name: 'Can I get a quote for something unique, like oversized or fragile items?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Of course. We specialize in customized quotes for oversized, fragile, or temperature-sensitive items, ensuring your unique shipping needs are met.',
          },
        },
        {
          '@type': 'Question',
          name: "How do I make sure I'm getting the best freight rate?",
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Use our platform to compare rates and services from multiple carriers. This way, you can be confident in finding the most competitive and appropriate freight quote for your needs.',
          },
        },
        {
          '@type': 'Question',
          name: 'Is it possible to track my shipment in real-time?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes, you can track your shipment in real-time on our platform, giving you complete visibility from pickup to delivery.',
          },
        },
        {
          '@type': 'Question',
          name: 'How do you ensure my shipment is safe?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'We prioritize the safety of your shipment by partnering with reliable carriers and providing comprehensive tracking to secure your cargo throughout its journey.',
          },
        },
        {
          '@type': 'Question',
          name: 'What if I need to ship something urgently?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: "We've got you covered. We offer expedited shipping options for urgent deliveries, providing quick and dependable freight quotes for your time-sensitive needs.",
          },
        },
        {
          '@type': 'Question',
          name: 'Can your platform handle big, bulk shipments?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Definitely. Our platform is well-equipped to handle high-volume freight efficiently, offering scalable solutions for businesses of all sizes.',
          },
        },
        {
          '@type': 'Question',
          name: 'Do you offer any eco-friendly shipping options?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: "Yes, we're committed to sustainability and provide eco-friendly shipping options to lessen the environmental impact of your freight.",
          },
        },
        {
          '@type': 'Question',
          name: 'Is booking a shipment through your platform easy?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Absolutely. Our platform is user-friendly, making booking and managing your shipments a breeze.',
          },
        },
        {
          '@type': 'Question',
          name: 'How can I manage my shipping costs better?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'You can manage your shipping costs effectively with our transparent pricing and our feature that lets you compare different freight quotes easily.',
          },
        },
        {
          '@type': 'Question',
          name: 'Can I use your services on my phone?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. Our platform is mobile-friendly, so you can access freight quotes and manage your shipments right from your phone.',
          },
        },
        {
          '@type': 'Question',
          name: 'What makes your platform stand out?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'What sets us apart is our instant quote generation, extensive carrier network, customizable options, and outstanding customer support.',
          },
        },
        {
          '@type': 'Question',
          name: 'Can I get quotes for shipments that need temperature control?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes, we provide quotes for temperature-controlled shipments, ensuring your sensitive cargo is transported under the best conditions.',
          },
        },
        {
          '@type': 'Question',
          name: 'How do I choose the right freight class for my shipment?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Our platform will guide you in selecting the appropriate freight class, helping you get accurate quotes and avoid any reclassification issues.',
          },
        },
        {
          '@type': 'Question',
          name: 'Can you help with customs and compliance for international shipping?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes, our international freight services include comprehensive support for customs clearance and compliance to ensure smooth global shipping.',
          },
        },
        {
          '@type': 'Question',
          name: 'What payment options do you offer?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'We offer a range of payment options, including credit cards, bank transfers, and online payment systems, for your convenience.',
          },
        },
        {
          '@type': 'Question',
          name: 'Why should I choose Freight Rate for my shipping needs?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Choosing FreightRate means opting for a platform that combines advanced technology with a customer-focused approach to provide top-notch logistics and shipping services.',
          },
        },
      ],
    },
  ],
};
