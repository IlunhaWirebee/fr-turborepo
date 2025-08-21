import { blogSchema } from './blog/blog';
import { blogCategory } from './blog/blogCategory';
import { youtube } from './youtube';
import { richText } from './richText';
import { carriersSchema } from './carriers/carriers';
import { carrierServices } from './carriers/services';
import { recognitionsAndAwards } from './carriers/recognitionsAndAwards';
import { additionalInsights } from './carriers/additionalInsights';
import { whyChoose } from './carriers/whyChoose';
import { howItWorks } from './carriers/howItWorks';
import { benefits } from './carriers/benefits';
import { carrierFAQSchema } from './carriers/carrierFAQSchema';

const schemas = [
  blogSchema,
  blogCategory,
  richText,
  youtube,
  carriersSchema,
  carrierServices,
  recognitionsAndAwards,
  additionalInsights,
  whyChoose,
  howItWorks,
  benefits,
  carrierFAQSchema,
];

export default schemas;
