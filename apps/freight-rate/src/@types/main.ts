import { StaticImageData } from 'next/image';
import { ReactNode } from 'react';

export interface HeadingProps {
  children?: string | ReactNode;
  className?: string;
  id?: string;
  itemProp?: string;
}
export interface ParagraphProps extends HeadingProps {}

export type HowItWorksItemProps = {
  imageUrl: StaticImageData;
  imageAlt: string;
  content: {
    numberValue?: string;
    heading: string | ReactNode;
    headingClassName?: string;
    textContent?: string | ReactNode;
    textContentClassName?: string;
    listItemsHeading?: string;
    listItemsSubheading?: string;
    listItems?: ReactNode[];
  };
  reverse?: boolean;
  textWithCheckIconClassName?: string;
  textWithCheckClassName?: string;
  headingWrapperClassName?: string;
  imageAbsoluteIcon?: ReactNode;
};
export type InfoCardProps = {
  title: string;
  heading: string;
  description: string | ReactNode;
};
export interface User {
  picture: string;
  email: string;
  firstName: string;
  lastName: string;
  companyName: string;
  officeNumber: string;
  mobileNumber: string;
  customerId: string;
  staffId: string;
  isAdminUser: string;
  exp: number;
  avatarUrl?: string;
  sub?: string;
  isUserSynchronizedWithFrontOffice: string;
  redirectAfterFirstLoginUrl: string;
  isGodUser?: string;
  isIndividualUser?: string;
  isMainUser?: string;
}

export type SidebarPages = {
  name: string;
  route: string;
  icon: React.FC<React.SVGProps<SVGSVGElement>>;
  itemsCount?: number;
};

export interface AuthResponse {
  success: boolean;
  error?: string;
  fieldName?: string;
}
export interface Auth0_TokenUserData {
  customerId: string;
  staffId: string;
  isAdminUser: string;
  nickname: string;
  name: string;
  picture: string;
  updated_at: string;
  email: string;
  email_verified: boolean;
  iss: string;
  aud: string;
  iat: number;
  exp: number;
  sub: string;
  isUserSynchronizedWithFrontOffice: string;
  firstName: string;
  lastName: string;
  affiliateId?: string;
  companyName: string;
  isGodUser?: string;
  isMainUser?: string;
}

export type Auth0_UserProfileType = {
  created_at: string;
  nickname: string;
  email: string;
  email_verified: boolean;
  identities: {
    user_id: string;
    provider: string;
    connection: string;
    isSocial: boolean;
  }[];
  user_id: string;
  user_metadata: {
    firstName: string;
    lastName: string;
    companyName: string;
    officeNumber: string;
    mobileNumber: string;
    hubspotContactId: string;
    hubspotCompanyId: string;
    isAdminUser: string;
    isMainUser: string;
    customerId: string;
    staffId: string;
    avatar: string;
    affiliateId?: string;
    isGodUser?: string;
    isIndividualUser?: string;
    zohoSalesIqId?: string;
  };
  last_password_reset: string;
  last_ip: string;
  last_login: string;
  logins_count: number;
};

export interface AllUsers {
  length: number;
  limit: number;
  start: number;
  total: number;
  users: Auth0_UserProfileType[];
}
