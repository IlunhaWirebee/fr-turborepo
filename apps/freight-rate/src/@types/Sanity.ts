export interface SanityCarrier {
  _createdAt: string;
  _id: string;
  _rev: string;
  _type: string;
  additionalInsights: {
    _key: string;
    _ref: string;
    _type: string;
  }[];
  additionalInsightsImage: SanityImage;
  address: SanityRichText;
  carrierService: SanityCarrierServices[];
  carriersPageOrder: number;
  claimsConditionsDescription: SanityRichText;
  descriptionH2: string;
  email: string;
  howItWorksImage: SanityImage;
  howItWorksH2: string;
  howItWorksDescription: string;
  contactDescription: string;
  keyFeaturesString: string;
  logo: SanityImage;
  mainImage: SanityImage;
  overviewH3: string;
  whyChooseH3: string;
  carrierServiceH3: string;
  benefitsH3: string;
  lastBannerHeading: string;
  lastBannerDescription: string;
  overview: SanityRichText;
  phone: string;
  publishedAt: string;
  ratesInformationDescription: SanityRichText;
  recognitionsAndAwardsDescription: string;
  recognitionsAndAwards: {
    _key: string;
    _ref: string;
    _type: string;
  }[];
  shortName: string;
  slug: {
    _type: string;
    current: string;
  };
  title: string;
  website: string;
  websiteName: string;
  mainImageAlt: string;
  logoAlt: string;
  overviewImageAlt: string;
  whyChooseImageAlt: string;
  howItWorksImageAlt: string;
  addInsImageAlt: string;
  seoDesc: string;
  seoTitle: string;
  sitemapPriority: number;
  ogImage: SanityImage;
  customSchema?: string;
  isInTopCarriers: boolean;
  isReadyToPublishPage: boolean;
  whyChooseImage: SanityImage;
  overviewImage: SanityImage;
  whyChoose: {
    _key: string;
    _ref: string;
    _type: string;
  }[];
  _updatedAt: string;
}

export interface SanityCarrierServices {
  _type: string;
  icon: SanityImage;
  _id: string;
  shortName: string;
  _updatedAt: string;
  slug: {
    current: string;
    _type: string;
  };
  _rev: string;
  description: string;
  title: string;
  _createdAt: string;
}

export interface SanityCarrierTemplatePage
  extends Omit<
    SanityCarrier,
    'additionalInsights' | 'howItWorks' | 'whyChoose' | 'recognitionsAndAwards'
  > {
  additionalInsights: SanityTitleAndDescItemSchema[];
  howItWorks: [
    SanityTitleAndDescItemSchema,
    SanityTitleAndDescItemSchema,
    SanityTitleAndDescItemSchema,
  ];
  whyChoose: SanityTitleAndDescItemSchema[];
  recognitionsAndAwards: SanityRecognitionsAndAwards[];
  benefits: SanityTitleAndDescItemSchema[];
  faqs: SanityFAQSchema[];
}
interface SanityObject {
  _id: string;
  _updatedAt: string;
  slug: {
    current: string;
    _type: string;
  };
  _createdAt: string;
  _rev: string;
  _type: string;
}
interface SanityTitleAndDescItemSchema extends SanityObject {
  description: string;
  title: string;
}
interface SanityFAQSchema extends SanityObject {
  answer: string;
  question: string;
}
interface SanityTitleAndDescItemWithImageSchema extends SanityTitleAndDescItemSchema {
  image: SanityImage;
}

interface SanityImage {
  _type: string;
  asset: {
    _ref: string;
    _type: string;
  };
}
interface SanityRecognitionsAndAwards
  extends Omit<SanityTitleAndDescItemWithImageSchema, 'description'> {
  year: string;
  alt?: string;
}

export interface SanityRichText {
  _key: string;
  _type: string;
  children: {
    _key: string;
    _type: string;
    marks: any[];
    text: string;
  }[];
  markDefs: any[];
  style: string;
}
[];
