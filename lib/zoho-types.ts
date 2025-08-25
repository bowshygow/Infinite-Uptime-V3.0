// Zoho Books API Types

export interface ZohoAuthResponse {
  access_token: string;
  scope: string;
  api_domain: string;
  token_type: string;
  expires_in: number;
}

export interface ZohoLineItem {
  line_item_id: string;
  item_id: string;
  name: string;
  description: string;
  quantity: number;
  rate: number;
  item_total: number;
  item_sub_total: number;
  tax_id: string;
  tax_name: string;
  tax_percentage: number;
  hsn_or_sac: string;
  product_type: string;
  line_item_type: string;
  quantity_invoiced: number;
  quantity_backordered: number;
  quantity_cancelled: number;
  is_invoiced: boolean;
  tags: ZohoTag[];
}

export interface ZohoTag {
  tag_id: string;
  tag_name: string;
  tag_option_id: string;
  tag_option_name: string;
  is_tag_mandatory: boolean;
}

export interface ZohoAddress {
  address: string;
  street2: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  country_code: string;
  county: string;
  state_code: string;
  fax: string;
  phone: string;
  attention: string;
}

export interface ZohoContactPerson {
  contact_person_id: string;
  contact_person_email: string;
  first_name: string;
  last_name: string;
  mobile: string;
  communication_preference: {
    is_email_enabled: boolean;
  };
}

export interface ZohoInvoice {
  invoice_id: string;
  invoice_number: string;
  reference_number: string;
  status: string;
  date: string;
  due_date: string;
  total: number;
  balance: number;
}

export interface ZohoSalesOrder {
  salesorder_id: string;
  salesorder_number: string;
  date: string;
  status: string;
  customer_id: string;
  customer_name: string;
  contact_persons: string[];
  contact_persons_associated: ZohoContactPerson[];
  billing_address: ZohoAddress;
  shipping_address: ZohoAddress;
  line_items: ZohoLineItem[];
  sub_total: number;
  tax_total: number;
  total: number;
  currency_code: string;
  currency_symbol: string;
  invoices: ZohoInvoice[];
  balance: number;
  place_of_supply: string;
  gst_no: string;
  gst_treatment: string;
  tax_treatment: string;
  is_taxable: boolean;
  created_time: string;
  last_modified_time: string;
}

export interface ZohoApiResponse<T> {
  code: number;
  message: string;
  salesorder?: T;
  invoice?: T;
}

export interface ZohoCreateInvoiceRequest {
  customer_id: string;
  custom_fields?: ZohoCustomField[];
  line_items: ZohoCreateLineItem[];
  reference_number?: string;
  date?: string;
  due_date?: string;
  notes?: string;
  terms?: string;
}

export interface ZohoCustomField {
  customfield_id: string;
  value: string;
}

export interface ZohoCreateLineItem {
  item_id: string;
  quantity?: number;
  rate?: number;
  description?: string;
}

export interface ZohoCreateInvoiceResponse {
  code: number;
  message: string;
  invoice: ZohoInvoice;
}

// Local types for the application
export interface ZohoIntegrationConfig {
  organizationId: string;
  clientId: string;
  clientSecret: string;
  refreshToken: string;
  redirectUri: string;
}

export interface ZohoWorkflowStep {
  id: string;
  name: string;
  description: string;
  status: 'pending' | 'completed' | 'error';
  data?: any;
  error?: string;
}

export interface ZohoWorkflowState {
  currentStep: number;
  steps: ZohoWorkflowStep[];
  salesOrderId: string;
  selectedSalesOrder: ZohoSalesOrder | null;
  factory: string;
  uad: string;
  generatedInvoices: ZohoInvoice[];
  isLoading: boolean;
  error: string | null;
}
