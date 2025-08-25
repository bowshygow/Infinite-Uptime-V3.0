import { 
  ZohoAuthResponse, 
  ZohoSalesOrder, 
  ZohoApiResponse, 
  ZohoCreateInvoiceRequest, 
  ZohoCreateInvoiceResponse,
  ZohoIntegrationConfig 
} from './zoho-types';

export class ZohoApiService {
  private config: ZohoIntegrationConfig;
  private accessToken: string | null = null;
  private tokenExpiry: number | null = null;

  constructor(config: ZohoIntegrationConfig) {
    this.config = config;
  }

  private async refreshAccessToken(): Promise<string> {
    try {
      const response = await fetch('/api/zoho/auth', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          refreshToken: this.config.refreshToken
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Failed to refresh token: ${response.statusText}`);
      }

      const data = await response.json();
      this.accessToken = data.access_token;
      this.tokenExpiry = Date.now() + (data.expires_in * 1000);
      
      return data.access_token;
    } catch (error) {
      console.error('Error refreshing access token:', error);
      throw new Error('Failed to authenticate with Zoho Books');
    }
  }

  private async getAccessToken(): Promise<string> {
    // Check if we have a valid token
    if (this.accessToken && this.tokenExpiry && Date.now() < this.tokenExpiry) {
      return this.accessToken;
    }

    // Refresh the token
    return await this.refreshAccessToken();
  }

  async getSalesOrder(salesOrderId: string): Promise<ZohoSalesOrder> {
    const accessToken = await this.getAccessToken();

    try {
      const response = await fetch(`/api/zoho/salesorder/${salesOrderId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Failed to fetch sales order: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching sales order:', error);
      throw error;
    }
  }

  async createInvoice(invoiceData: ZohoCreateInvoiceRequest): Promise<ZohoCreateInvoiceResponse> {
    const accessToken = await this.getAccessToken();

    try {
      const response = await fetch('/api/zoho/invoice', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(invoiceData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Failed to create invoice: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error creating invoice:', error);
      throw error;
    }
  }

  // Helper method to create invoice from sales order line items
  async createInvoiceFromSalesOrder(
    salesOrder: ZohoSalesOrder,
    factory: string,
    uad: string,
    lineItemIds: string[]
  ): Promise<ZohoCreateInvoiceResponse> {
    const customFields = [
      {
        customfield_id: process.env.ZOHO_FACTORY_CUSTOM_FIELD_ID || "2031676000008612118", // Factory field ID
        value: factory
      },
      {
        customfield_id: process.env.ZOHO_UAD_CUSTOM_FIELD_ID || "2031676000008612122", // UAD field ID
        value: uad
      }
    ];

    const lineItems = salesOrder.line_items
      .filter(item => lineItemIds.includes(item.line_item_id))
      .map(item => ({
        item_id: item.item_id,
        quantity: item.quantity - item.quantity_invoiced,
        rate: item.rate,
        description: item.description
      }))
      .filter(item => item.quantity > 0); // Only include items with remaining quantity

    if (lineItems.length === 0) {
      throw new Error('No line items available for invoicing');
    }

    const invoiceData: ZohoCreateInvoiceRequest = {
      customer_id: salesOrder.customer_id,
      custom_fields: customFields,
      line_items: lineItems,
      reference_number: salesOrder.salesorder_number,
      date: new Date().toISOString().split('T')[0], // Today's date
      due_date: new Date().toISOString().split('T')[0], // Today's date
      notes: `Generated from Sales Order ${salesOrder.salesorder_number}`,
      terms: 'Payment due on receipt'
    };

    return await this.createInvoice(invoiceData);
  }
}

// Default configuration from environment variables
export const defaultZohoConfig: ZohoIntegrationConfig = {
  organizationId: process.env.ZOHO_ORG_ID || "60032587417",
  clientId: process.env.ZOHO_CLIENT_ID || "1000.6CANX0P5GEWCVSHT1KCU1D9ABM88ZG",
  clientSecret: process.env.ZOHO_CLIENT_SECRET || "0789a711cd2701da17b9f2e10a40fccd0c2b1cc607",
  refreshToken: process.env.ZOHO_REFRESH_TOKEN || "1000.dca71c92e9f68fa0c65fd9569dd5e808.f009a2e9f97523a0912456957f6e4660",
  redirectUri: process.env.ZOHO_REDIRECT_URI || "http://www.zoho.com/books"
};

export const zohoApiService = new ZohoApiService(defaultZohoConfig);
