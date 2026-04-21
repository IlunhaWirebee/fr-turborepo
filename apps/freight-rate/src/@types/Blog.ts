export type BlogPost = {
  slug: {
    current: string;
    _type: string;
  };
  publishedAt: string;
  _updatedAt: string;
  categories: {
    title: string;
  };
  seoTitle: string;
  seoDesc: string;
  shortDescription: string;
  title: string;
  timeToRead: string;
  body_1_h2: any;
  body_1: any;
  body_2_h2: any;
  body_2: any;
  body_3: any;
  body_3_h2: any;
  body_4: any;
  body_4_h2: any;
  body_5: any;
  body_5_h2: any;
  grayBoxContent: any;
  footerContent: any;
  mainImage: { asset: any };
  mainImageAlt: string;
  headingGrayBox: Array<{ h2: string }>;
  headingsBody: Array<any>;
  previousPost: { slug: string; linkShortName: string };
  nextPost: { slug: string; linkShortName: string };
  ogImage: { asset: string };
  customSchema?: string;
};
