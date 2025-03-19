import { ReactNode } from 'react';

export type ContactInfoItemProps = {
  icon: React.FC<React.SVGProps<SVGSVGElement>>;
  name: string;
  description: ReactNode;
  link: ReactNode;
};
export type IconWithNameAndTextInfoProps = {
  icon: React.FC<React.SVGProps<SVGSVGElement>>;
  name: string | ReactNode;
  description: ReactNode;
};
export type ContactUsBannerProps = {
  heading: string | ReactNode;
  description: string | ReactNode;
  btnText: string;
  link?: string;
  btnClassName?: string;
};
export type ContactUsFormData = {
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  message: string;
};
