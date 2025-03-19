import { SidebarPages } from '@/@types/main';
import {
  BookOpen,
  CreditCard,
  CheckDone,
  File_06,
  ReceiptCheck,
  User_02,
  Building,
} from '@/components/Shared/Icons';
import { MarkerPin_04 } from '@/components/Shared/Icons/MarkerPin_04';

export const sidebarPages: SidebarPages[] = [
  { name: 'Profile', route: '/dashboard/profile', icon: User_02 },
  { name: 'Company', route: '/dashboard/company', icon: Building },
  { name: 'Address book', route: '/dashboard/address-book', icon: BookOpen },
  { name: 'Item catalog', route: '/dashboard/item-catalog', icon: CheckDone },
  { name: 'Payment methods', route: '/dashboard/payments', icon: CreditCard },
];
export const shipmentPages: SidebarPages[] = [
  { name: 'My quotes', route: '/dashboard/my-quotes', icon: File_06 },
  { name: 'All shipments', route: '/dashboard/all-shipments', icon: MarkerPin_04 },
  { name: 'Invoices', route: '/dashboard/invoices', icon: ReceiptCheck },
];

export const adminPortalPages: SidebarPages[] = [
  { name: 'Customers', route: '/admin-portal/customers', icon: User_02 },
  { name: 'Payments', route: '/admin-portal/all-payments', icon: CreditCard },
  //{ name: 'Quotes', route: '/admin-portal/all-quotes', icon: File_06 },
  { name: 'Shipments', route: '/admin-portal/all-shipments', icon: MarkerPin_04 },
];
