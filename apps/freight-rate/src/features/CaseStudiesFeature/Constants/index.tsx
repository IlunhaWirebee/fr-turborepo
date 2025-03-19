import Cs_section_1 from '../../../../public/assets/images/case-study-page/cs_section_1.webp';
import Cs_section_2 from '../../../../public/assets/images/case-study-page/cs_section_2.webp';
import Cs_section_3 from '../../../../public/assets/images/case-study-page/cs_section_3.webp';
import Cs_section_4 from '../../../../public/assets/images/case-study-page/cs_section_4.webp';
import Cs_section_5 from '../../../../public/assets/images/case-study-page/cs_section_5.webp';
import Cs_section_6 from '../../../../public/assets/images/case-study-page/cs_section_6.webp';
import Cs_section_7 from '../../../../public/assets/images/case-study-page/cs_section_7.webp';
import Cs_section_8 from '../../../../public/assets/images/case-study-page/cs_section_8.webp';
import Cs_section_9 from '../../../../public/assets/images/case-study-page/cs_section_9.webp';
import Cs_section_10 from '../../../../public/assets/images/case-study-page/cs_section_10.webp';

import { HowItWorksItemProps } from '@/@types/main';
import { HowItWorksListItem } from '@/components/Shared/HowItWorksListItem';
export const caseStudiesContent: HowItWorksItemProps[] = [
  {
    imageUrl: Cs_section_1,
    imageAlt: 'Small Business Expansion',
    textWithCheckClassName: 'items-start',
    textWithCheckIconClassName: 'w-6 h-6 min-w-[24px]',
    reverse: false,
    content: {
      heading: 'Small Business Expansion',
      listItems: [
        <HowItWorksListItem
          type="Challenge:"
          mainText="A small e-commerce business struggling with high shipping costs."
        />,
        <HowItWorksListItem
          type="Solution:"
          mainText="Utilizing our platform's competitive LTL freight quotes to reduce expenses."
        />,
        <HowItWorksListItem
          type="Result:"
          mainText="Reduced shipping costs by 30%, enabling business expansion and increased profitability."
        />,
      ],
    },
  },
  {
    imageUrl: Cs_section_2,
    imageAlt: 'Efficient Global Shipping',
    textWithCheckClassName: 'items-start',
    textWithCheckIconClassName: 'w-6 h-6 min-w-[24px]',
    reverse: true,
    content: {
      heading: 'Efficient Global Shipping',
      listItems: [
        <HowItWorksListItem
          type="Challenge:"
          mainText="A manufacturer needing to streamline international shipping processes."
        />,
        <HowItWorksListItem
          type="Solution:"
          mainText="Leveraging our platform's global freight quote services for efficient and cost-effective international logistics."
        />,
        <HowItWorksListItem
          type="Result:"
          mainText="Streamlined global shipping, saving time and reducing paperwork complexities."
        />,
      ],
    },
  },
  {
    imageUrl: Cs_section_3,
    imageAlt: 'Urgent Delivery Needs',
    textWithCheckClassName: 'items-start',
    textWithCheckIconClassName: 'w-6 h-6 min-w-[24px]',
    reverse: false,
    content: {
      heading: 'Urgent Delivery Needs',
      listItems: [
        <HowItWorksListItem
          type="Challenge:"
          mainText="A healthcare provider requiring urgent delivery of medical supplies."
        />,
        <HowItWorksListItem
          type="Solution:"
          mainText="Utilizing our expedited shipping options for time-sensitive freight."
        />,
        <HowItWorksListItem
          type="Result:"
          mainText="Reliable and timely delivery of critical supplies, ensuring uninterrupted healthcare services."
        />,
      ],
    },
  },
  {
    imageUrl: Cs_section_4,
    imageAlt: 'Eco-Friendly Shipping Options',
    textWithCheckClassName: 'items-start',
    textWithCheckIconClassName: 'w-6 h-6 min-w-[24px]',
    reverse: true,
    content: {
      heading: 'Eco-Friendly Shipping Options',
      listItems: [
        <HowItWorksListItem
          type="Challenge:"
          mainText="An environmentally-conscious retailer looking for sustainable shipping methods."
        />,
        <HowItWorksListItem
          type="Solution:"
          mainText="Providing eco-friendly freight quote options via our platform."
        />,
        <HowItWorksListItem
          type="Result:"
          mainText="Successfully adopting sustainable shipping practices, aligning with the retailer's environmental commitment."
        />,
      ],
    },
  },
  {
    imageUrl: Cs_section_5,
    imageAlt: 'Heavy Machinery Transportation',
    textWithCheckClassName: 'items-start',
    textWithCheckIconClassName: 'w-6 h-6 min-w-[24px]',
    reverse: false,
    content: {
      heading: 'Heavy Machinery Transportation',
      listItems: [
        <HowItWorksListItem
          type="Challenge:"
          mainText="An industrial company needing to transport heavy machinery."
        />,
        <HowItWorksListItem
          type="Solution:"
          mainText="Offering tailored FTL freight quotes for oversized and heavy loads."
        />,
        <HowItWorksListItem
          type="Result:"
          mainText="Safe and cost-effective transportation of heavy equipment, ensuring operational continuity."
        />,
      ],
    },
  },
  {
    imageUrl: Cs_section_6,
    imageAlt: 'Seasonal Shipping Fluctuations',
    textWithCheckClassName: 'items-start',
    textWithCheckIconClassName: 'w-6 h-6 min-w-[24px]',
    reverse: true,
    content: {
      heading: 'Seasonal Shipping Fluctuations',
      listItems: [
        <HowItWorksListItem
          type="Challenge:"
          mainText="A retail business facing challenges with seasonal shipping volume changes."
        />,
        <HowItWorksListItem
          type="Solution:"
          mainText="Flexible freight quote options to adapt to varying shipping volumes."
        />,
        <HowItWorksListItem
          type="Result:"
          mainText="Efficiently managed peak season demands without overpaying during off-peak times."
        />,
      ],
    },
  },
  {
    imageUrl: Cs_section_7,
    imageAlt: 'Customized Freight Solutions',
    textWithCheckClassName: 'items-start',
    textWithCheckIconClassName: 'w-6 h-6 min-w-[24px]',
    reverse: false,
    content: {
      heading: 'Customized Freight Solutions',
      listItems: [
        <HowItWorksListItem
          type="Challenge:"
          mainText="A specialized goods manufacturer requiring custom shipping conditions."
        />,
        <HowItWorksListItem
          type="Solution:"
          mainText="Customized freight quotes accommodating specific handling and temperature requirements."
        />,
        <HowItWorksListItem
          type="Result:"
          mainText="Damage-free delivery of specialized goods, leading to increased customer satisfaction."
        />,
      ],
    },
  },
  {
    imageUrl: Cs_section_8,
    imageAlt: 'Streamlining Logistics for Startups',
    textWithCheckClassName: 'items-start',
    textWithCheckIconClassName: 'w-6 h-6 min-w-[24px]',
    reverse: true,
    content: {
      heading: (
        <>
          Streamlining Logistics <span className="block">for Startups</span>
        </>
      ),
      listItems: [
        <HowItWorksListItem
          type="Challenge:"
          mainText="A startup struggling with complex logistics and limited resources."
        />,
        <HowItWorksListItem
          type="Solution:"
          mainText="Easy-to-use platform providing instant freight quotes and simplified logistics management."
        />,
        <HowItWorksListItem
          type="Result:"
          mainText="Empowered the startup to focus on growth, reducing logistical hassles and costs."
        />,
      ],
    },
  },
  {
    imageUrl: Cs_section_9,
    imageAlt: 'Enhanced Tracking for High-Value Cargo',
    textWithCheckClassName: 'items-start',
    textWithCheckIconClassName: 'w-6 h-6 min-w-[24px]',
    reverse: false,
    content: {
      heading: (
        <>
          Enhanced Tracking <span className="block">for High-Value Cargo</span>
        </>
      ),
      listItems: [
        <HowItWorksListItem
          type="Challenge:"
          mainText="A luxury goods company needing enhanced tracking for high-value shipments."
        />,
        <HowItWorksListItem
          type="Solution:"
          mainText="Advanced real-time tracking features through our platform."
        />,
        <HowItWorksListItem
          type="Result:"
          mainText="Increased security and peace of mind for high-value shipments, enhancing brand trust."
        />,
      ],
    },
  },
  {
    imageUrl: Cs_section_10,
    imageAlt: 'Reliable Transportation for Seasonal Agricultural Products',
    textWithCheckClassName: 'items-start',
    textWithCheckIconClassName: 'w-6 h-6 min-w-[24px]',
    reverse: true,

    content: {
      heading: (
        <>
          Reliable Transportation <span className="block">for Seasonal Agricultural Products</span>
        </>
      ),
      listItems: [
        <HowItWorksListItem
          type="Challenge:"
          mainText="An agricultural business needing reliable transportation for perishable goods."
        />,
        <HowItWorksListItem
          type="Solution:"
          mainText="Timely and reliable freight quotes for temperature-controlled transportation."
        />,
        <HowItWorksListItem
          type="Result:"
          mainText="Fresh produce delivered on time, reducing spoilage and loss."
        />,
      ],
    },
  },
];
