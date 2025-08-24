# UAD-Based Invoicing System

A fullstack application implementing the UAD (Usage and Deployment) based invoicing system for Sales Orders, built with Next.js, TypeScript, and Tailwind CSS.

## Features

- **Complete UAD Invoicing Engine**: Implements the full specification from Calculation Spec v1.0
- **Multiple Billing Cycles**: Supports Monthly, Quarterly, Half-Yearly, and Yearly billing
- **Factory Support**: Optional factory allocation with quantity validation
- **Prorated Calculations**: Calendar-aware proration for partial cycles
- **Validation**: Comprehensive validation of dates, quantities, and relationships
- **Test Cases**: Pre-built test cases matching the specification examples
- **Modern UI**: Beautiful, responsive interface with detailed explanations

## Core Functionality

### Billing Cycles
- **Monthly**: Configurable billing day (1-31), auto-adjusts for month end
- **Quarterly**: Ends on Mar 31, Jun 30, Sep 30, Dec 31
- **Half-Yearly**: Ends on Jun 30 and Dec 31
- **Yearly**: 12-month periods from SO start date

### Calculation Features
- **Full Cycle**: 100% of monthly rate for complete cycle coverage
- **Prorated**: Calendar-aware calculation by month/day for partial cycles
- **Inclusive Days**: Proper day counting including start and end dates
- **Rounding**: Financial half-up to 2 decimal places
- **Validation**: Comprehensive error checking and validation

### Entity Relationships
- **Sales Order**: Master contract with line items and optional factories
- **Factory**: Optional allocation with subset of SO products
- **UAD**: Usage deployment with date range and product quantities
- **Invoice**: Generated per UAD per cycle with detailed breakdown

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd uad-invoicing-system
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checking

## Usage

### 1. Load Test Cases
Start by loading one of the predefined test cases to see the system in action:

- **Example 7.1**: Monthly D=15 with multiple factories
- **Example 7.2**: Monthly D=28 across February-March
- **Example 7.3**: Quarterly billing with partial coverage
- **Example 7.4**: Half-yearly billing with partial coverage
- **Simple Monthly**: Full cycle example

### 2. Create Sales Order
Fill in the Sales Order form with:
- Basic information (SO ID, Customer ID)
- Date range (Start Date, End Date)
- Billing cycle and day
- Line items with quantities and rates
- Optional factories with allocations

### 3. Create UAD
Fill in the UAD form with:
- UAD ID and reference to SO
- Date range (must be within SO window)
- Optional factory selection
- Product quantities (validated against SO/factory limits)

### 4. Calculate Invoices
Click "Calculate Invoices" to generate:
- Multiple invoices per billing cycle
- Detailed breakdowns for prorated amounts
- Validation errors if any issues found
- Complete calculation explanations

## API Endpoints

### POST /api/calculate
Calculate invoices for a UAD and Sales Order.

**Request Body:**
```json
{
  "uad": {
    "uadId": "string",
    "soId": "string",
    "factoryId": "string?",
    "startDate": "YYYY-MM-DD",
    "endDate": "YYYY-MM-DD",
    "lineItems": [
      {
        "productId": "string",
        "qtyUAD": "number"
      }
    ]
  },
  "salesOrder": {
    "soId": "string",
    "customerId": "string",
    "startDate": "YYYY-MM-DD",
    "endDate": "YYYY-MM-DD",
    "billingCycle": "Monthly|Quarterly|HalfYearly|Yearly",
    "billingDay": "number?",
    "lineItems": [
      {
        "productId": "string",
        "qtySO": "number",
        "ratePerUnitPerMonth": "number",
        "currency": "INR|USD|EUR"
      }
    ],
    "factories": [
      {
        "factoryId": "string",
        "soId": "string",
        "name": "string",
        "lineItems": [
          {
            "productId": "string",
            "qtyFactory": "number"
          }
        ]
      }
    ]
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "invoices": [...],
    "explanations": [...],
    "errors": [...]
  }
}
```

## Architecture

### Core Components

- **`lib/types.ts`**: TypeScript types and Zod schemas
- **`lib/calculation-engine.ts`**: Core calculation logic
- **`components/SalesOrderForm.tsx`**: Sales Order input form
- **`components/UADForm.tsx`**: UAD input form with validation
- **`components/InvoiceResults.tsx`**: Results display with explanations
- **`components/TestCases.tsx`**: Pre-built test cases

### Key Algorithms

1. **Cycle Generation**: Determines billing cycle end dates
2. **Overlap Calculation**: Finds intersection of UAD, SO, and cycle periods
3. **Proration**: Calendar-aware month-by-month calculation
4. **Validation**: Comprehensive business rule checking

## Validation Rules

- UAD dates must be within SO date window
- UAD products must exist in SO (and factory if specified)
- UAD quantities cannot exceed SO/factory allocations
- Start date must be before end date
- All required fields must be provided

## Test Cases

The application includes test cases that match the specification examples:

- **Example 7.1**: Should generate ₹68,010.75 for UAD-X1
- **Example 7.2**: Should handle February-March transition correctly
- **Example 7.3**: Should generate ₹52,309.90 for quarterly partial
- **Example 7.4**: Should generate ₹143,333.33 for half-yearly partial

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For questions or issues, please refer to the Calculation Spec v1.0 document or create an issue in the repository.

