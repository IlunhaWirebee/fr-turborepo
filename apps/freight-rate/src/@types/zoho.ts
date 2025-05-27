export enum ZohoTAIEnum {
  Process = 'Process',
  Synced = 'Synced',
  Error = 'Error',
}
export interface ZohoAccount {
  id?: string;
  Account_Name: string;
  Phone: string;
  Email: string;
  Fax?: string;
  TAI_Customer_Id?: number;
}
export interface ZohoContact {
  id?: string;
  First_Name: string;
  Last_Name: string;
  Account_Name: string;
  Phone: string;
  Email: string;
  Fax?: string;
  TAI_Sync_message?: string;
  TAI_Staff_Id?: number;
  TAI?: string;
  Record_Origin: string;
  Owner?: string;
}
export interface CreateZohoRecordResponse {
  code: string;
  details: {
    Modified_Time: string;
    Modified_By: { name: string; id: string };
    Created_Time: string;
    id: string;
    Created_By: { name: string; id: string };
    $approval_state: string;
  };
  message: string;
  status: string;
}

export interface ZohoConvertLeadToContactResponse {
  code: string;
  details: {
    Contacts: { name: string; id: string };
    Deals: string | null;
    Accounts: { name: string; id: string };
  };
  message: string;
  status: string;
}

export interface CreateZohoContactAndAccount {
  companyName: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  officeNumber: string;
  recordOrigin: ZohoEnrichedFrom;
}

export interface ZohoLeadResponse {
  Owner: {
    name: string;
    id: string;
    email: string;
  };
  Company: string;
  Email: string;
  $currency_symbol: string;
  Visitor_Score: string;
  $field_states: any;
  Unique_Sales_Iq: string;
  $sharing_permission: string;
  Last_Activity_Time: string;
  Industry: string | null;
  Unsubscribed_Mode: string | null;
  $process_flow: boolean;
  Street: string | null;
  $locked_for_me: boolean;
  Zip_Code: string | null;
  id: string;
  $approval: {
    delegate: boolean;
    takeover: boolean;
    approve: boolean;
    reject: boolean;
    resubmit: boolean;
  };
  First_Visited_URL: string;
  Days_Visited: number;
  Created_Time: string;
  $wizard_connection_path: any;
  $editable: boolean;
  City: string;
  No_of_Employees: number | null;
  Converted_Account: any;
  State: string;
  Country: string;
  Last_Visited_Time: string;
  Created_By: {
    name: string;
    id: string;
    email: string;
  };
  $zia_owner_assignment: string;
  Annual_Revenue: number | null;
  Secondary_Email: string | null;
  Description: string | null;
  Number_Of_Chats: number;
  Rating: string | null;
  $review_process: { approve: boolean; reject: boolean; resubmit: boolean };
  Website: string | null;
  Twitter: string | null;
  Average_Time_Spent_Minutes: number;
  $layout_id: { name: string; id: string };
  Salutation: string | null;
  First_Name: string;
  Lead_Status: string | null;
  Full_Name: string;
  Record_Image: string | null;
  Modified_By: {
    name: string;
    id: string;
    email: string;
  };
  Converted_Deal: any;
  $review: any;
  Lead_Conversion_Time: string | null;
  Skype_ID: string | null;
  Phone: string | null;
  Email_Opt_Out: boolean;
  $zia_visions: any;
  Designation: string | null;
  Modified_Time: string;
  $converted_detail: any;
  Unsubscribed_Time: string | null;
  Converted_Contact: any;
  Mobile: string | null;
  Record_Status__s: string;
  $orchestration: boolean;
  Contact: any;
  First_Visited_Time: string;
  Last_Name: string;
  $in_merge: boolean;
  Shipment_ID: string | null;
  Referrer: string | null;
  Locked__s: boolean;
  Lead_Source: string;
  Tag: any[];
  Fax: string | null;
  $approval_state: string;
  $pathfinder: boolean;
}

export interface ZohoContactResponse {
  Owner: {
    name: string;
    id: string;
    email: string;
  };
  Email: string;
  $currency_symbol: string;
  Visitor_Score: string | null;
  $field_states: any;
  Other_Phone: string | null;
  Mailing_State: string | null;
  Unique_Sales_Iq: string | null;
  Other_State: string | null;
  $sharing_permission: string;
  Other_Country: string | null;
  Last_Activity_Time: string;
  Department: string | null;
  Last_Aircall_call_timestamp: string | null;
  Unsubscribed_Mode: string | null;
  $process_flow: boolean;
  Assistant: string | null;
  Mailing_Country: string | null;
  $locked_for_me: boolean;
  id: string;
  Last_used_Aircall_tags: string | null;
  Reporting_To: string | null;
  $approval: {
    delegate: boolean;
    takeover: boolean;
    approve: boolean;
    reject: boolean;
    resubmit: boolean;
  };
  First_Visited_URL: string | null;
  Days_Visited: number | null;
  Other_City: string | null;
  Created_Time: string;
  Linkedin_Bio: string | null;
  $wizard_connection_path: any;
  $editable: boolean;
  Last_Aircall_SMS_timestamp: string | null;
  Home_Phone: string | null;
  Last_Aircall_call_outcome: string | null;
  Last_Visited_Time: string | null;
  Created_By: {
    name: string;
    id: string;
    email: string;
  };
  $zia_owner_assignment: string;
  Secondary_Email: string | null;
  $is_duplicate: boolean;
  Shipper_Intent: string | null;
  Description: string | null;
  Vendor_Name: string | null;
  Mailing_Zip: string | null;
  Last_used_Aircall_phone_number: string | null;
  Number_Of_Chats: number | null;
  TAI_Sync_message: string;
  $review_process: {
    approve: boolean;
    reject: boolean;
    resubmit: boolean;
  };
  Other_Zip: string | null;
  Twitter: string | null;
  Lifecycle_stage: string | null;
  Mailing_Street: string | null;
  Average_Time_Spent_Minutes: number | null;
  $layout_id: {
    name: string;
    id: string;
  };
  Salutation: string | null;
  Linkedin_Url: string | null;
  First_Name: string;
  Asst_Phone: string | null;
  Full_Name: string;
  Record_Image: string | null;
  Lead_Status: string | null;
  Modified_By: {
    name: string;
    id: string;
    email: string;
  };
  $review: any;
  Skype_ID: string | null;
  Phone: string;
  Lead: any;
  Account_Name: {
    name: string;
    id: string;
  };
  Email_Opt_Out: boolean;
  $zia_visions: any;
  Modified_Time: string;
  Date_of_Birth: string | null;
  Mailing_City: string | null;
  Unsubscribed_Time: string | null;
  Title: string | null;
  Other_Street: string | null;
  Mobile: string | null;
  Record_Status__s: string;
  $orchestration: boolean;
  Last_Aircall_SMS_direction: string | null;
  First_Visited_Time: string | null;
  Last_Name: string;
  $in_merge: boolean;
  Referrer: string | null;
  Locked__s: boolean;
  Lead_Source: string | null;
  Tag: any[];
  Fax: string | null;
  $approval_state: string;
  $pathfinder: boolean;
  TAI: string;
}

export interface ZohoAccountResponse {
  Owner: {
    name: string;
    id: string;
    email: string;
  };
  $currency_symbol: string;
  $field_states: any;
  Account_Type: string | null;
  SIC_Code: string | null;
  $sharing_permission: string;
  Last_Activity_Time: string;
  Industry: string | null;
  Account_Site: string | null;
  $process_flow: boolean;
  Billing_Country: string | null;
  $locked_for_me: boolean;
  id: string;
  $approval: {
    delegate: boolean;
    takeover: boolean;
    approve: boolean;
    reject: boolean;
    resubmit: boolean;
  };
  Billing_Street: string | null;
  Created_Time: string;
  $wizard_connection_path: any;
  $editable: boolean;
  Billing_Code: string | null;
  Last_Aircall_SMS_timestamp: string | null;
  Shipping_City: string | null;
  Shipping_Country: string | null;
  Shipping_Code: string | null;
  Billing_City: string | null;
  Created_By: {
    name: string;
    id: string;
    email: string;
  };
  $zia_owner_assignment: string;
  Annual_Revenue: number | null;
  $is_duplicate: boolean;
  Shipping_Street: string | null;
  Ownership: string | null;
  Description: string | null;
  Rating: string | null;
  Shipping_State: string | null;
  $review_process: {
    approve: boolean;
    reject: boolean;
    resubmit: boolean;
  };
  Website: string | null;
  Employees: number | null;
  $layout_id: {
    name: string;
    id: string;
  };
  Record_Image: string | null;
  Modified_By: {
    name: string;
    id: string;
    email: string;
  };
  $review: any;
  Phone: string | null;
  Account_Name: string;
  $zia_visions: any;
  Account_Number: string;
  Ticker_Symbol: string | null;
  Modified_Time: string;
  Record_Status__s: string;
  $orchestration: boolean;
  Parent_Account: string | null;
  Last_Aircall_SMS_direction: string | null;
  $in_merge: boolean;
  Locked__s: boolean;
  Billing_State: string | null;
  Tag: any[];
  Fax: string | null;
  $approval_state: string;
  $pathfinder: boolean;
}
export enum ZohoEnrichedFrom {
  Login = 'login',
  SignUp = 'signUp',
}
