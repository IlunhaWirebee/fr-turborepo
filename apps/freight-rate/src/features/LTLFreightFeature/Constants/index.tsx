import { HowItWorksItemProps } from '@/@types/main';
import { HowItWorksListItem } from '@/components/Shared/HowItWorksListItem';
import Ltl_section_3 from '../../../../public/assets/images/ltl-page/ltl_section_3.webp';
import Ltl_section_4 from '../../../../public/assets/images/ltl-page/ltl_section_4.webp';
import Ltl_section_5 from '../../../../public/assets/images/ltl-page/ltl_section_5.webp';
import Ltl_section_6 from '../../../../public/assets/images/ltl-page/ltl_section_6.webp';
import Ltl_section_7 from '../../../../public/assets/images/ltl-page/ltl_section_7.webp';

export const servicesItemsContent: HowItWorksItemProps[] = [
  {
    imageUrl: Ltl_section_3,
    imageAlt: 'Tailored LTL Freight Services',
    textWithCheckClassName: 'items-start',
    textWithCheckIconClassName: 'w-6 h-6 min-w-[24px]',
    reverse: false,
    content: {
      heading: 'Tailored LTL Freight Services',
      textContent: (
        <>
          Customizable Shipping Options: Our platform stands out by offering customizable LTL
          shipping solutions, tailored to the specific needs of each shipment, from expedited
          services to specialized handling. <br />
          <br />
          Industry-Leading Expertise: Benefit from our deep expertise in LTL freight, guiding you to
          make informed decisions that save time and reduce costs.
        </>
      ),
      listItemsSubheading:
        'Our LTL Freight services include a range of options to cater to different shipping needs:',
      listItems: [
        <HowItWorksListItem
          type="Timely Delivery Options:"
          mainText="Same or next-day shipping for urgent requirements."
        />,
        <HowItWorksListItem
          type="Expedited and Guaranteed Services:"
          mainText="For time-sensitive shipments."
        />,
        <HowItWorksListItem
          type="Special Services:"
          mainText="Including liftgate services, non-commercial shipping, notifications, and inside pickup and delivery."
        />,
      ],
    },
  },
  {
    imageUrl: Ltl_section_4,
    imageAlt: 'Carrier Selection and Network',
    textWithCheckClassName: 'items-start',
    textWithCheckIconClassName: 'w-6 h-6 min-w-[24px]',
    reverse: true,
    content: {
      heading: 'Carrier Selection and Network',
      listItemsSubheading: 'Our service provides access to a wide range of carriers:',
      listItems: [
        <HowItWorksListItem
          type="Expansive Network:"
          mainText="Includes national, regional, and local carriers."
        />,
        <HowItWorksListItem
          type="Selection Criteria:"
          mainText="Choose based on the best rates, transit times, and reliability."
        />,
        <HowItWorksListItem
          type="Diverse Options:"
          mainText="Suitable for various types of LTL shipments."
        />,
      ],
    },
  },
  {
    imageUrl: Ltl_section_6,
    imageAlt: 'Efficient LTL Freight Rate Calculation',
    textWithCheckClassName: 'items-start',
    textWithCheckIconClassName: 'w-6 h-6 min-w-[24px]',
    reverse: false,
    content: {
      heading: 'Efficient LTL Freight Rate Calculation',
      textContent: (
        <>
          Transparent and Competitive Pricing: Learn how our platform ensures transparent and highly
          competitive pricing, with no hidden fees – a clear advantage over competitor offerings.
          <br />
          <br />
          Dynamic Rate Comparison: Unique to our platform, utilize dynamic comparison tools that not
          only provide rates but also offer insights into transit times and carrier performance.
        </>
      ),
      listItemsHeading: 'Getting an Accurate LTL Freight Quote',

      listItemsSubheading: 'To ensure an accurate LTL freight quote:',
      listItems: [
        <HowItWorksListItem
          type="Provide Precise Information:"
          mainText="Accurately measure and weigh your freight, including packaging."
        />,
        <HowItWorksListItem
          type="Details on Pickup and Delivery:"
          mainText="Confirm locations and ensure they are accessible for trucks."
        />,
        <HowItWorksListItem
          type="Documentation:"
          mainText="Ensure all necessary shipping documents are accurate and readily available."
        />,
      ],
    },
  },
  {
    imageUrl: Ltl_section_5,
    imageAlt: 'Advanced Tracking and Management for LTL Shipments',
    textWithCheckClassName: 'items-start',
    textWithCheckIconClassName: 'w-6 h-6 min-w-[24px]',
    reverse: true,
    content: {
      heading: (
        <>
          <span className="block">Advanced Tracking</span> and Management for LTL Shipments
        </>
      ),
      textContent: (
        <>
          State-of-the-Art Tracking Technology: Our platform's advanced tracking capabilities allow
          for real-time monitoring of LTL shipments, a feature that sets us apart from other
          services. <br /> <br />
          Seamless Shipment Management: Experience the ease of managing your LTL shipments with our
          user-friendly interface, designed for efficiency and simplicity.
        </>
      ),
      listItemsSubheading:
        'We offer sophisticated tracking and management tools for your LTL shipments:',
      listItems: [
        <HowItWorksListItem
          type="Real-Time Tracking:"
          mainText="Keep tabs on your shipment throughout its journey."
        />,
        <HowItWorksListItem
          type="Planning and Execution Tools: "
          mainText="Online resources to help plan, execute, and track your shipments effectively."
        />,
      ],
    },
  },
  {
    imageUrl: Ltl_section_7,
    imageAlt: 'Why Choose Us for Your LTL Freight Needs',
    textWithCheckClassName: 'items-start',
    textWithCheckIconClassName: 'w-6 h-6 min-w-[24px]',
    reverse: false,
    content: {
      heading: (
        <>
          <span className="block">Why Choose Us</span> for Your LTL Freight Needs
        </>
      ),
      textContent: (
        <>
          Customer-First Approach: Read testimonials highlighting our dedication to customer
          satisfaction, showcasing how we exceed expectations in service and support.
          <br />
          <br /> Reliability and Versatility: Emphasize our track record of reliable and versatile
          LTL freight solutions, adaptable to various business sizes and needs.
        </>
      ),

      listItemsSubheading: 'Our LTL Freight services stand out due to:',
      listItems: [
        <HowItWorksListItem
          type="Competitive Rates:"
          mainText="Access to a wide range of carriers ensures cost-effective options."
        />,
        <HowItWorksListItem
          type="Customized Solutions:"
          mainText="Tailored services to meet unique shipping requirements."
        />,
        <HowItWorksListItem
          type="Expert Support:"
          mainText="Our team of specialists is always ready to provide guidance and assistance."
        />,
      ],
    },
  },
];
