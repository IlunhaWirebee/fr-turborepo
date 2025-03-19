export interface ResetPasswordBody {
  currentPassword: string;
  newPassword: string;
}
export interface ContactDataValues {
  companyName: string;
  officeNumber: string;
  email: string;
  invoiceAddress: {
    address?: {
      country: number;
      state?: string;
      city?: string;
      streetAddress?: string;
      streetAddressTwo?: string;
      zipCode?: string;
    };
    companyName?: string;
    contactName: string;
    email: string;
  };
  mobileNumber: string;
  fax: string;
  website: string;
  avatar: string;
  companyId: string;
  address1?: string;
  address2?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  cityStateZipCode?: string;
}

export type ManageUserFormValues = {
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  staffId?: string;
  auth0UserId?: string;
};

export type ManageUserModalProps = {
  modalState: boolean;
  setModalState: (value: boolean) => void;
  userData?: ManageUserFormValues | null;
  handleSubmit?: any;
  isLoading?: boolean;
  isUpdate?: boolean;
};
export interface SyncPage {
  name: string;
  loadingState: 'waiting' | 'loading' | 'success';
}
