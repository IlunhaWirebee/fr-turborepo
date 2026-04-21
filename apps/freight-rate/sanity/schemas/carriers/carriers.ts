export const carriersSchema = {
  name: 'carriers',
  title: 'Carrier',
  type: 'document',
  groups: [
    {
      name: 'seo',
      title: 'SEO',
    },
  ],
  fields: [
    {
      name: 'title',
      title: 'Title',
      type: 'string',
      description: 'required',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'title',
        maxLength: 96,
      },
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'shortName',
      title: 'Short name',
      type: 'string',
      description: 'required',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'carriersPageOrder',
      title: 'Carriers top page order',
      type: 'number',
      description: 'required',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'isInTopCarriers',
      title: 'Is in top carriers',
      type: 'boolean',
      description: 'required',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'isReadyToPublishPage',
      title: 'Is ready to publish page',
      type: 'boolean',
      description: 'required',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'descriptionH2',
      title: 'Description H2',
      type: 'string',
      description: 'required',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'mainImage',
      title: 'Main image',
      type: 'image',
      options: {
        hotspot: true,
      },
      description: 'required',
      validation: (Rule: any) => Rule.required(),
    },
    { name: 'mainImageAlt', title: 'Main image alt text', type: 'string', group: 'seo' },
    {
      name: 'logo',
      title: 'Logo',
      type: 'image',
      options: {
        hotspot: true,
      },
      description: 'required',
      validation: (Rule: any) => Rule.required(),
    },
    { name: 'logoAlt', title: 'Logo image alt text', type: 'string', group: 'seo' },

    {
      name: 'publishedAt',
      title: 'Published at',
      type: 'datetime',
      initialValue: new Date().toISOString(),
    },
    {
      name: 'keyFeaturesString',
      title: 'Key features string',
      type: 'string',
      description: 'required',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'overviewH3',
      title: 'Overview H3',
      type: 'string',
      description: 'required',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'overview',
      title: 'Overview',
      type: 'richText',
      description: 'required',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'overviewImage',
      title: 'Overview image',
      type: 'image',
      options: {
        hotspot: true,
      },
      description: 'required',
      validation: (Rule: any) => Rule.required(),
    },
    { name: 'overviewImageAlt', title: 'Overview image alt text', type: 'string', group: 'seo' },
    {
      name: 'whyChooseH3',
      title: 'Why choose H3',
      type: 'string',
      description: 'required',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'whyChooseImage',
      title: 'Why choose image',
      type: 'image',
      options: {
        hotspot: true,
      },
      description: 'required',
      validation: (Rule: any) => Rule.required(),
    },
    { name: 'whyChooseImageAlt', title: 'Why choose image alt text', type: 'string', group: 'seo' },
    {
      name: 'whyChoose',
      title: 'Why choose items',
      type: 'array',
      of: [{ type: 'reference', to: { type: 'whyChoose' } }],
      description: 'required',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'carrierServiceH3',
      title: 'Carrier Service H3',
      type: 'string',
      description: 'required',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'carrierService',
      title: 'Carrier Service',
      type: 'array',
      of: [{ type: 'reference', to: { type: 'carrierService' } }],
      description: 'required',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'howItWorksH2',
      title: 'How it works H2',
      type: 'string',
      description: 'required',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'howItWorksDescription',
      title: 'How it works description',
      type: 'string',
      description: 'required',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'howItWorks',
      title: 'How it works',
      type: 'array',
      of: [{ type: 'reference', to: { type: 'howItWorks' } }],
      description: 'required',
      validation: (Rule: any) =>
        Rule.custom(async (props) => {
          const referenceCount = props.length;

          return referenceCount === 3
            ? true
            : 'Document must have exactly 3 How it works items references';
        }),
    },
    {
      name: 'howItWorksImage',
      title: 'How it works image',
      type: 'image',
      options: {
        hotspot: true,
      },
      description: 'required',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'howItWorksImageAlt',
      title: 'How it works image alt text',
      type: 'string',
      group: 'seo',
    },
    {
      name: 'benefitsH3',
      title: 'Benefits items H3',
      type: 'string',
      description: 'required',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'benefits',
      title: 'Benefits items',
      type: 'array',
      of: [{ type: 'reference', to: { type: 'benefits' } }],
      description: 'required',
      validation: (Rule: any) =>
        Rule.custom(async (props) => {
          const referenceCount = props.length;

          return referenceCount === 4
            ? true
            : 'Document must have exactly 4 Benefits items references';
        }),
    },
    {
      name: 'additionalInsightsImage',
      title: 'Additional Insights image',
      type: 'image',
      options: {
        hotspot: true,
      },
      description: 'required',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'addInsImageAlt',
      title: 'Additional Insights image image alt text',
      type: 'string',
      group: 'seo',
    },
    {
      name: 'additionalInsights',
      title: 'Additional Insights',
      type: 'array',
      of: [{ type: 'reference', to: { type: 'additionalInsights' } }],
      description: 'required',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'claimsConditionsDescription',
      title: 'Claims conditions description',
      type: 'richText',
      description: 'required',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'ratesInformationDescription',
      title: 'Rates Information description',
      type: 'richText',
      description: 'required',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'contactDescription',
      title: 'Contact description',
      type: 'string',
      description: 'required',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'email',
      title: 'Email',
      type: 'string',
      description: 'required',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'address',
      title: 'Address',
      type: 'richText',
      description: 'required',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'phone',
      title: 'Phone',
      type: 'string',
      description: 'required',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'website',
      title: 'Website',
      type: 'url',
      description: 'required',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'websiteName',
      title: 'Website name',
      type: 'string',
      description: 'required',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'recognitionsAndAwardsDescription',
      title: 'Recognitions and Awards description',
      type: 'string',
      description: 'required',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'recognitionsAndAwards',
      title: 'Recognitions and Awards',
      type: 'array',
      of: [{ type: 'reference', to: { type: 'recognitionsAndAwards' } }],
      description: 'required',
      validation: (Rule: any) => Rule.required(),
    },

    {
      name: 'lastBannerHeading',
      title: 'Last banner heading',
      type: 'string',
      description: 'required',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'lastBannerDescription',
      title: 'Last banner description',
      type: 'string',
      description: 'required',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'faqs',
      title: 'FAQs',
      type: 'array',
      of: [{ type: 'reference', to: { type: 'carrierFaqs' } }],
      description: 'required',
    },

    { name: 'seoTitle', title: 'SEO title', type: 'string', group: 'seo' },
    { name: 'seoDesc', title: 'SEO Description', type: 'string', group: 'seo' },
    { name: 'sitemapPriority', title: 'Sitemap priority', type: 'number', group: 'seo' },
    {
      name: 'ogImage',
      title: 'Open Graph image',
      type: 'image',
      options: {
        hotspot: true,
      },
      group: 'seo',
    },
    {
      name: 'customSchema',
      title: 'Custom JSON-LD Schema',
      type: 'text',
      group: 'seo',
      description:
        'Optional. Paste a valid JSON-LD object (e.g. FAQPage, Product, Article). Must be valid JSON. It will be injected as-is into a <script type="application/ld+json"> tag.',
      rows: 10,
    },
  ],
};
