import { HowItWorksItemProps } from '@/@types/main';
import { HowItWorksListItem } from '@/components/Shared/HowItWorksListItem';
import FTLService_1_Img from '../../../../public/assets/images/ftl-service-1.webp';
import FTLService_2_Img from '../../../../public/assets/images/ftl-service-2.webp';
import FTLService_3_Img from '../../../../public/assets/images/ltl-page/ltl_section_6.webp';
import FTLService_4_Img from '../../../../public/assets/images/ftl-service-4.webp';
import FTLService_5_Img from '../../../../public/assets/images/ftl-service-5.webp';

export const servicesItemsContent: HowItWorksItemProps[] = [
  {
    imageUrl: FTLService_1_Img,
    imageAlt: 'Truckload Freight Options',
    textWithCheckClassName: 'items-start',
    textWithCheckIconClassName: 'w-6 h-6 min-w-[24px]',
    reverse: true,
    content: {
      heading: (
        <>
          Comprehensive <span className="sm:block">Truckload Freight Options</span>
        </>
      ),

      listItems: [
        <HowItWorksListItem
          type="Adaptable Equipment and Services: "
          mainText="Whether requiring dry van, flatbed, or temperature-controlled units, our platform accommodates all types of truckload shipments."
        />,
        <HowItWorksListItem
          type="Specialized Freight Solutions:"
          mainText="Catering to unique and oversized cargo with specialized equipment and handling expertise."
        />,
      ],
    },
  },
  {
    imageUrl: FTLService_2_Img,
    imageAlt: 'Strategic Truckload Freight Management',
    textWithCheckClassName: 'items-start',
    textWithCheckIconClassName: 'w-6 h-6 min-w-[24px]',
    reverse: false,
    content: {
      heading: (
        <>
          Strategic Truckload Freight
          <span className="sm:block">Management</span>
        </>
      ),

      listItems: [
        <HowItWorksListItem
          type="Optimized Carrier Selection:"
          mainText="Our advanced system matches your freight with the ideal carrier, considering factors like route efficiency, cost, and carrier performance."
        />,
        <HowItWorksListItem
          type="Seamless Booking and Operation: "
          mainText="Streamline your truckload freight operations with our user-friendly platform, designed for maximum efficiency and ease of use."
        />,
      ],
    },
  },
  {
    imageUrl: FTLService_3_Img,
    imageAlt: 'Precision in Truckload Freight Rate CalculationE',
    textWithCheckClassName: 'items-start',
    textWithCheckIconClassName: 'w-6 h-6 min-w-[24px]',
    reverse: true,
    content: {
      heading: 'Precision in Truckload Freight Rate Calculation',

      listItems: [
        <HowItWorksListItem
          type="Transparent Pricing:"
          mainText="Our platform ensures clarity and competitiveness in pricing, offering detailed breakdowns and no hidden fees."
        />,
        <HowItWorksListItem
          type="Advanced Rate Comparison Tools:"
          mainText="Compare carriers and rates efficiently, gaining insights into transit times and overall service quality."
        />,
      ],
    },
  },
  {
    imageUrl: FTLService_4_Img,
    imageAlt: 'Robust Tracking and Reporting for Truckload Shipments',
    textWithCheckClassName: 'items-start',
    textWithCheckIconClassName: 'w-6 h-6 min-w-[24px]',
    reverse: false,
    content: {
      heading: 'Robust Tracking and Reporting for Truckload Shipments',

      listItems: [
        <HowItWorksListItem
          type="Real-Time Visibility:"
          mainText="Track your FTL shipments with precision, utilizing our cutting-edge technology for up-to-the-minute updates."
        />,
        <HowItWorksListItem
          type="Comprehensive Reporting:"
          mainText="Access detailed analytics and reports for your truckload shipments, enabling informed logistical decisions and performance evaluation."
        />,
      ],
    },
  },
  {
    imageUrl: FTLService_5_Img,
    imageAlt: 'Why Our Truckload Freight Service Stands Out',
    textWithCheckClassName: 'items-start',
    textWithCheckIconClassName: 'w-6 h-6 min-w-[24px]',
    reverse: true,
    content: {
      heading: 'Why Our Truckload Freight Service Stands Out',

      listItems: [
        <HowItWorksListItem
          type="Customer-Centric Approach:"
          mainText="Our commitment to customer satisfaction is evident in every interaction, offering personalized support and expert guidance."
        />,
        <HowItWorksListItem
          type="Proven Reliability and Scalability:"
          mainText="Our proven track record in handling truckload freight ensures reliable, scalable solutions for businesses of all sizes."
        />,
      ],
    },
  },
];
