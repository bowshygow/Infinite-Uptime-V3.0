# Infinite Uptime V3.0

A comprehensive invoicing system that combines UAD (Usage and Deployment) calculations with Zoho Books integration for seamless invoice generation.

## Features

### 1. UAD Calculation System
- **Sales Order Management**: Create and manage sales orders with line items, billing cycles, and factory information
- **UAD Processing**: Handle Usage and Deployment data with flexible date ranges
- **Invoice Generation**: Automatically calculate invoices based on UAD data and sales order specifications
- **Test Cases**: Pre-configured test scenarios for validation and testing

### 2. Zoho Books Integration
- **Sales Order Fetching**: Retrieve sales orders directly from Zoho Books using their API
- **Line Item Selection**: Choose specific line items from sales orders for invoicing
- **Custom Fields**: Add Factory and UAD information as custom fields to generated invoices
- **Direct Invoice Creation**: Generate invoices directly in Zoho Books with proper formatting

## Workflow

### UAD Calculation Workflow
1. **Load Test Case** or create new Sales Order and UAD data
2. **Configure Sales Order** with line items, billing cycles, and factory information
3. **Set UAD Parameters** including date ranges and usage data
4. **Calculate Invoices** to generate detailed invoice breakdowns
5. **Review Results** with comprehensive explanations and calculations

### Zoho Books Integration Workflow
1. **Enter Sales Order ID** from Zoho Books
2. **Fetch Sales Order** details automatically from Zoho Books API
3. **Select Line Items** to include in the invoice
4. **Enter Factory Information** as a custom field
5. **Enter UAD Information** as a custom field
6. **Generate Invoice** directly in Zoho Books

## API Integration

### Zoho Books API Configuration
The system integrates with Zoho Books using the following endpoints:

- **Authentication**: OAuth 2.0 with refresh token flow
- **Sales Order Retrieval**: `GET /books/v3/salesorders/{id}`
- **Invoice Creation**: `POST /books/v3/invoices`

### Custom Fields
The integration automatically adds two custom fields to generated invoices:
- **Factory**: Custom field ID `2031676000008612118`
- **UAD**: Custom field ID `2031676000008612122`

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables:
   ```bash
   # Option 1: Use the setup script (recommended)
   npm run setup
   
   # Option 2: Manual setup
   cp env.example .env.local
   # Edit .env.local with your Zoho Books credentials
   ```
4. Run the development server:
   ```bash
   npm run dev
   ```

## Configuration

### Environment Variables Setup

The application uses environment variables for secure configuration. Create a `.env.local` file in the root directory:

```bash
# Copy the example file
cp env.example .env.local
```

#### Required Environment Variables

```env
# Zoho Books API Configuration
ZOHO_ORG_ID=your_organization_id
ZOHO_CLIENT_ID=your_client_id
ZOHO_CLIENT_SECRET=your_client_secret
ZOHO_REFRESH_TOKEN=your_refresh_token
ZOHO_REDIRECT_URI=http://www.zoho.com/books

# Custom Field IDs for Factory and UAD
ZOHO_FACTORY_CUSTOM_FIELD_ID=your_factory_field_id
ZOHO_UAD_CUSTOM_FIELD_ID=your_uad_field_id

# Application Configuration
NEXT_PUBLIC_APP_NAME="Infinite Uptime V3.0"
NEXT_PUBLIC_APP_VERSION="3.0.0"
```

#### Getting Zoho Books API Credentials

1. **Organization ID**: Found in your Zoho Books account settings
2. **Client ID & Secret**: Create a self-client in Zoho Developer Console
3. **Refresh Token**: Generate using OAuth 2.0 flow
4. **Custom Field IDs**: Create custom fields in Zoho Books and note their IDs

## Usage

### UAD Calculation
1. Navigate to the "UAD Calculation System" tab
2. Load a test case or create new data
3. Fill in Sales Order and UAD information
4. Click "Calculate Invoices" to generate results

### Zoho Books Integration
1. Navigate to the "Zoho Books Integration" tab
2. Enter a valid Zoho Books Sales Order ID
3. Follow the step-by-step workflow
4. Review and confirm invoice generation

## Technical Details

### Architecture
- **Frontend**: Next.js 14 with TypeScript and Tailwind CSS
- **State Management**: React hooks with local state
- **API Integration**: Fetch API with proper error handling
- **UI Components**: Custom components with consistent styling

### Key Components
- `ZohoIntegration.tsx`: Main integration component with workflow management
- `zoho-api.ts`: API service for Zoho Books integration
- `zoho-types.ts`: TypeScript definitions for Zoho API responses
- `UADCalculationEngine`: Core calculation logic for UAD-based invoicing

### Styling
- **Form Inputs**: Custom CSS classes ensure proper text visibility
- **Responsive Design**: Mobile-friendly layout with grid systems
- **Visual Feedback**: Progress indicators and status icons
- **Error Handling**: Clear error messages and validation

## Security Considerations

1. **API Credentials**: Store sensitive credentials in environment variables
2. **Token Management**: Automatic token refresh with proper expiry handling
3. **Input Validation**: Client-side validation for all user inputs
4. **Error Handling**: Graceful error handling without exposing sensitive information

## Troubleshooting

### Common Issues
1. **Text Visibility**: All form inputs use custom CSS classes for proper contrast
2. **API Errors**: Check Zoho Books API credentials and network connectivity
3. **Token Expiry**: The system automatically refreshes access tokens
4. **Line Item Selection**: Ensure selected items have available quantity for invoicing

### Debug Mode
Enable browser developer tools to view API requests and responses for debugging.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is proprietary software for Infinite Uptime V3.0.

