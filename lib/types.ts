import { z } from 'zod';

// Enums
export enum BillingCycle {
  Monthly = 'Monthly',
  Quarterly = 'Quarterly',
  HalfYearly = 'HalfYearly',
  Yearly = 'Yearly'
}

export enum Currency {
  INR = 'INR',
  USD = 'USD',
  EUR = 'EUR'
}

// Base schemas
export const SOLineItemSchema = z.object({
  productId: z.string(),
  qtySO: z.number().positive(),
  ratePerUnitPerMonth: z.number().positive(),
  currency: z.nativeEnum(Currency)
});

export const FactoryLineItemSchema = z.object({
  productId: z.string(),
  qtyFactory: z.number().positive()
});

export const FactorySchema = z.object({
  factoryId: z.string(),
  soId: z.string(),
  name: z.string(),
  lineItems: z.array(FactoryLineItemSchema)
});

export const UADLineItemSchema = z.object({
  productId: z.string(),
  qtyUAD: z.number().positive()
});

export const UADSchema = z.object({
  uadId: z.string(),
  soId: z.string(),
  factoryId: z.string().optional(),
  startDate: z.string(), // ISO date string
  endDate: z.string(), // ISO date string
  lineItems: z.array(UADLineItemSchema)
});

export const SalesOrderSchema = z.object({
  soId: z.string(),
  customerId: z.string(),
  startDate: z.string(), // ISO date string
  endDate: z.string(), // ISO date string
  billingCycle: z.nativeEnum(BillingCycle),
  billingDay: z.number().min(1).max(31).optional(), // Only for Monthly
  lineItems: z.array(SOLineItemSchema),
  factories: z.array(FactorySchema).optional()
});

export const MonthBreakdownSchema = z.object({
  productId: z.string(),
  year: z.number(),
  month: z.number(),
  activeDays: z.number(),
  daysInMonth: z.number(),
  fraction: z.number(),
  amount: z.number()
});

export const InvoiceLineItemSchema = z.object({
  productId: z.string(),
  qty: z.number(),
  rate: z.number()
});

export const InvoiceSchema = z.object({
  invoiceId: z.string(),
  soId: z.string(),
  uadId: z.string(),
  factoryId: z.string().optional(),
  invoiceDate: z.string(), // ISO date string
  cycleStartDate: z.string(), // ISO date string
  cycleEndDate: z.string(), // ISO date string
  prorated: z.boolean(),
  lineItems: z.array(InvoiceLineItemSchema),
  monthBreakdown: z.array(MonthBreakdownSchema).optional(),
  amount: z.number()
});

// Type exports
export type SOLineItem = z.infer<typeof SOLineItemSchema>;
export type FactoryLineItem = z.infer<typeof FactoryLineItemSchema>;
export type Factory = z.infer<typeof FactorySchema>;
export type UADLineItem = z.infer<typeof UADLineItemSchema>;
export type UAD = z.infer<typeof UADSchema>;
export type SalesOrder = z.infer<typeof SalesOrderSchema>;
export type MonthBreakdown = z.infer<typeof MonthBreakdownSchema>;
export type InvoiceLineItem = z.infer<typeof InvoiceLineItemSchema>;
export type Invoice = z.infer<typeof InvoiceSchema>;

// UI Data Contracts
export interface ExplainMyAmountProduct {
  productId: string;
  cycle: {
    start: string;
    end: string;
    invoiceDate: string;
  };
  fullMonthAmount: number;
  months?: Array<{
    year: number;
    month: number;
    activeDays: number;
    daysInMonth: number;
    fraction: number;
    amount: number;
  }>;
  invoiceAmountRounded: number;
  full?: boolean;
  amount?: number;
}

export interface ValidationError {
  field: string;
  message: string;
}

// Calculation results
export interface InvoiceCalculationResult {
  invoice: Invoice;
  explanation: ExplainMyAmountProduct[];
  errors?: ValidationError[];
}

