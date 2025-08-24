import { 
  BillingCycle, 
  SalesOrder, 
  UAD, 
  Invoice, 
  InvoiceLineItem, 
  MonthBreakdown,
  ValidationError,
  ExplainMyAmountProduct
} from './types';
import { 
  addDays, 
  addMonths, 
  addQuarters, 
  addYears, 
  endOfMonth, 
  startOfMonth, 
  endOfQuarter, 
  startOfQuarter, 
  endOfYear, 
  startOfYear,
  getDaysInMonth,
  isWithinInterval,
  parseISO,
  format,
  isAfter,
  isBefore,
  isEqual,
  differenceInDays,
  eachDayOfInterval,
  startOfDay,
  endOfDay
} from 'date-fns';

export class UADCalculationEngine {
  private static roundHalfUp(amount: number): number {
    return Math.round(amount * 100) / 100;
  }

  private static getDaysInMonth(date: Date): number {
    return getDaysInMonth(date);
  }

  private static validateUAD(uad: UAD, so: SalesOrder): ValidationError[] {
    const errors: ValidationError[] = [];
    const uadStart = parseISO(uad.startDate);
    const uadEnd = parseISO(uad.endDate);
    const soStart = parseISO(so.startDate);
    const soEnd = parseISO(so.endDate);

    // Date window validation
    if (isBefore(uadStart, soStart)) {
      errors.push({ field: 'startDate', message: 'UAD start date must be on or after SO start date' });
    }
    if (isAfter(uadEnd, soEnd)) {
      errors.push({ field: 'endDate', message: 'UAD end date must be on or before SO end date' });
    }
    if (isAfter(uadStart, uadEnd)) {
      errors.push({ field: 'startDate', message: 'UAD start date must be before end date' });
    }

    // Product subset validation
    const soProducts = new Set(so.lineItems.map(item => item.productId));
    for (const lineItem of uad.lineItems) {
      if (!soProducts.has(lineItem.productId)) {
        errors.push({ 
          field: 'lineItems', 
          message: `Product ${lineItem.productId} not found in Sales Order` 
        });
      }
    }

    // Factory subset validation
    if (uad.factoryId) {
      const factory = so.factories?.find(f => f.factoryId === uad.factoryId);
      if (!factory) {
        errors.push({ 
          field: 'factoryId', 
          message: `Factory ${uad.factoryId} not found in Sales Order` 
        });
      } else {
        const factoryProducts = new Set(factory.lineItems.map(item => item.productId));
        for (const lineItem of uad.lineItems) {
          if (!factoryProducts.has(lineItem.productId)) {
            errors.push({ 
              field: 'lineItems', 
              message: `Product ${lineItem.productId} not found in Factory ${uad.factoryId}` 
            });
          }
        }
      }
    }

    // Quantity validation
    for (const uadItem of uad.lineItems) {
      const soItem = so.lineItems.find(item => item.productId === uadItem.productId);
      if (soItem && uadItem.qtyUAD > soItem.qtySO) {
        errors.push({ 
          field: 'lineItems', 
          message: `UAD quantity for product ${uadItem.productId} exceeds SO quantity` 
        });
      }

      if (uad.factoryId) {
        const factory = so.factories?.find(f => f.factoryId === uad.factoryId);
        const factoryItem = factory?.lineItems.find(item => item.productId === uadItem.productId);
        if (factoryItem && uadItem.qtyUAD > factoryItem.qtyFactory) {
          errors.push({ 
            field: 'lineItems', 
            message: `UAD quantity for product ${uadItem.productId} exceeds Factory allocation` 
          });
        }
      }
    }

    return errors;
  }

  private static getCycleEnds(so: SalesOrder): Date[] {
    const cycleEnds: Date[] = [];
    const soStart = parseISO(so.startDate);
    const soEnd = parseISO(so.endDate);
    
    let currentCycleEnd = this.getFirstCycleEndOnOrAfter(soStart, so.billingCycle, so.billingDay || 1);
    
    while (isBefore(currentCycleEnd, soEnd) || isEqual(currentCycleEnd, soEnd)) {
      cycleEnds.push(currentCycleEnd);
      currentCycleEnd = this.getNextCycleEnd(currentCycleEnd, so.billingCycle, so.billingDay || 1);
    }
    
    return cycleEnds;
  }

  private static getFirstCycleEndOnOrAfter(date: Date, cycle: BillingCycle, billingDay: number): Date {
    switch (cycle) {
      case BillingCycle.Monthly:
        return this.getMonthlyCycleEnd(date, billingDay);
      case BillingCycle.Quarterly:
        return this.getQuarterlyCycleEnd(date);
      case BillingCycle.HalfYearly:
        return this.getHalfYearlyCycleEnd(date);
      case BillingCycle.Yearly:
        return this.getYearlyCycleEnd(date);
      default:
        throw new Error(`Unsupported billing cycle: ${cycle}`);
    }
  }

  private static getNextCycleEnd(currentEnd: Date, cycle: BillingCycle, billingDay: number): Date {
    switch (cycle) {
      case BillingCycle.Monthly:
        return this.getMonthlyCycleEnd(addMonths(currentEnd, 1), billingDay);
      case BillingCycle.Quarterly:
        return this.getQuarterlyCycleEnd(addQuarters(currentEnd, 1));
      case BillingCycle.HalfYearly:
        return this.getHalfYearlyCycleEnd(addMonths(currentEnd, 6));
      case BillingCycle.Yearly:
        return this.getYearlyCycleEnd(addYears(currentEnd, 1));
      default:
        throw new Error(`Unsupported billing cycle: ${cycle}`);
    }
  }

  private static getMonthlyCycleEnd(date: Date, billingDay: number): Date {
    const monthEnd = endOfMonth(date);
    const daysInMonth = this.getDaysInMonth(date);
    const targetDay = Math.min(billingDay, daysInMonth);
    
    return new Date(date.getFullYear(), date.getMonth(), targetDay);
  }

  private static getQuarterlyCycleEnd(date: Date): Date {
    const quarterEnd = endOfQuarter(date);
    return new Date(quarterEnd.getFullYear(), quarterEnd.getMonth(), 31);
  }

  private static getHalfYearlyCycleEnd(date: Date): Date {
    const month = date.getMonth();
    const year = date.getFullYear();
    
    if (month < 6) {
      return new Date(year, 5, 30); // June 30
    } else {
      return new Date(year, 11, 31); // December 31
    }
  }

  private static getYearlyCycleEnd(date: Date): Date {
    return new Date(date.getFullYear(), 11, 31); // December 31
  }

  private static getPreviousCycleEnd(cycleEnd: Date, cycle: BillingCycle, billingDay: number): Date {
    switch (cycle) {
      case BillingCycle.Monthly:
        return this.getMonthlyCycleEnd(addMonths(cycleEnd, -1), billingDay);
      case BillingCycle.Quarterly:
        return this.getQuarterlyCycleEnd(addQuarters(cycleEnd, -1));
      case BillingCycle.HalfYearly:
        return this.getHalfYearlyCycleEnd(addMonths(cycleEnd, -6));
      case BillingCycle.Yearly:
        return this.getYearlyCycleEnd(addYears(cycleEnd, -1));
      default:
        throw new Error(`Unsupported billing cycle: ${cycle}`);
    }
  }

  private static getOverlap(
    cycleStart: Date, 
    cycleEnd: Date, 
    uadStart: Date, 
    uadEnd: Date, 
    soStart: Date, 
    soEnd: Date
  ): { start: Date; end: Date } | null {
    const overlapStart = new Date(Math.max(cycleStart.getTime(), uadStart.getTime(), soStart.getTime()));
    const overlapEnd = new Date(Math.min(cycleEnd.getTime(), uadEnd.getTime(), soEnd.getTime()));
    
    if (isAfter(overlapStart, overlapEnd)) {
      return null;
    }
    
    return { start: overlapStart, end: overlapEnd };
  }

  private static isFullCoverage(
    cycleStart: Date, 
    cycleEnd: Date, 
    overlapStart: Date, 
    overlapEnd: Date
  ): boolean {
    return isEqual(cycleStart, overlapStart) && isEqual(cycleEnd, overlapEnd);
  }

  private static calculateFullCycleAmount(uad: UAD, so: SalesOrder): number {
    let amount = 0;
    for (const uadItem of uad.lineItems) {
      const soItem = so.lineItems.find(item => item.productId === uadItem.productId);
      if (soItem) {
        amount += uadItem.qtyUAD * soItem.ratePerUnitPerMonth;
      }
    }
    return this.roundHalfUp(amount);
  }

  private static calculateProratedAmount(
    uad: UAD, 
    so: SalesOrder, 
    overlapStart: Date, 
    overlapEnd: Date
  ): { amount: number; breakdown: MonthBreakdown[] } {
    let totalAmount = 0;
    const breakdown: MonthBreakdown[] = [];
    
    const months = this.getMonthsTouchedBy(overlapStart, overlapEnd);
    
    for (const month of months) {
      const monthStart = startOfMonth(month);
      const monthEnd = endOfMonth(month);
      
      const monthOverlapStart = new Date(Math.max(overlapStart.getTime(), monthStart.getTime()));
      const monthOverlapEnd = new Date(Math.min(overlapEnd.getTime(), monthEnd.getTime()));
      
      if (isAfter(monthOverlapStart, monthOverlapEnd)) continue;
      
      const activeDays = differenceInDays(monthOverlapEnd, monthOverlapStart) + 1; // Inclusive
      const daysInMonth = this.getDaysInMonth(month);
      const fraction = activeDays / daysInMonth;
      
      for (const uadItem of uad.lineItems) {
        const soItem = so.lineItems.find(item => item.productId === uadItem.productId);
        if (soItem) {
          const monthAmount = (uadItem.qtyUAD * soItem.ratePerUnitPerMonth) * fraction;
          totalAmount += monthAmount;
          
          breakdown.push({
            productId: uadItem.productId,
            year: month.getFullYear(),
            month: month.getMonth() + 1,
            activeDays,
            daysInMonth,
            fraction,
            amount: this.roundHalfUp(monthAmount)
          });
        }
      }
    }
    
    return { amount: this.roundHalfUp(totalAmount), breakdown };
  }

  private static getMonthsTouchedBy(start: Date, end: Date): Date[] {
    const months: Date[] = [];
    let current = startOfMonth(start);
    const endMonth = startOfMonth(end);
    
    while (isBefore(current, endMonth) || isEqual(current, endMonth)) {
      months.push(current);
      current = addMonths(current, 1);
    }
    
    return months;
  }

  private static generateInvoiceLineItems(uad: UAD, so: SalesOrder): InvoiceLineItem[] {
    return uad.lineItems.map(uadItem => {
      const soItem = so.lineItems.find(item => item.productId === uadItem.productId);
      return {
        productId: uadItem.productId,
        qty: uadItem.qtyUAD,
        rate: soItem?.ratePerUnitPerMonth || 0
      };
    });
  }

  private static generateExplanation(
    uad: UAD,
    so: SalesOrder,
    cycleStart: Date,
    cycleEnd: Date,
    invoiceDate: Date,
    isProrated: boolean,
    breakdown: MonthBreakdown[]
  ): ExplainMyAmountProduct[] {
    return uad.lineItems.map(uadItem => {
      const soItem = so.lineItems.find(item => item.productId === uadItem.productId);
      const fullMonthAmount = (uadItem.qtyUAD * (soItem?.ratePerUnitPerMonth || 0));
      
      if (isProrated) {
        const productBreakdown = breakdown.filter(b => b.productId === uadItem.productId);
        const months = productBreakdown.map(b => ({
          year: b.year,
          month: b.month,
          activeDays: b.activeDays,
          daysInMonth: b.daysInMonth,
          fraction: b.fraction,
          amount: b.amount
        }));
        
        const invoiceAmountRounded = this.roundHalfUp(
          productBreakdown.reduce((sum, b) => sum + b.amount, 0)
        );
        
        return {
          productId: uadItem.productId,
          cycle: {
            start: format(cycleStart, 'yyyy-MM-dd'),
            end: format(cycleEnd, 'yyyy-MM-dd'),
            invoiceDate: format(invoiceDate, 'yyyy-MM-dd')
          },
          fullMonthAmount,
          months,
          invoiceAmountRounded
        };
      } else {
        return {
          productId: uadItem.productId,
          cycle: {
            start: format(cycleStart, 'yyyy-MM-dd'),
            end: format(cycleEnd, 'yyyy-MM-dd'),
            invoiceDate: format(invoiceDate, 'yyyy-MM-dd')
          },
          fullMonthAmount,
          invoiceAmountRounded: fullMonthAmount,
          full: true,
          amount: fullMonthAmount
        };
      }
    });
  }

  public static calculateInvoices(uad: UAD, so: SalesOrder): {
    invoices: Invoice[];
    explanations: ExplainMyAmountProduct[][];
    errors: ValidationError[];
  } {
    const errors = this.validateUAD(uad, so);
    if (errors.length > 0) {
      return { invoices: [], explanations: [], errors };
    }

    const invoices: Invoice[] = [];
    const explanations: ExplainMyAmountProduct[][] = [];
    const cycleEnds = this.getCycleEnds(so);
    const uadStart = parseISO(uad.startDate);
    const uadEnd = parseISO(uad.endDate);
    const soStart = parseISO(so.startDate);
    const soEnd = parseISO(so.endDate);

    for (const cycleEnd of cycleEnds) {
      const cycleStart = addDays(this.getPreviousCycleEnd(cycleEnd, so.billingCycle, so.billingDay || 1), 1);
      
      const overlap = this.getOverlap(cycleStart, cycleEnd, uadStart, uadEnd, soStart, soEnd);
      if (!overlap) {
        if (isAfter(cycleStart, uadEnd)) break;
        continue;
      }

      const isFullCoverage = this.isFullCoverage(cycleStart, cycleEnd, overlap.start, overlap.end);
      let amount: number;
      let prorated: boolean;
      let breakdown: MonthBreakdown[] = [];

      if (isFullCoverage) {
        amount = this.calculateFullCycleAmount(uad, so);
        prorated = false;
      } else {
        const proratedResult = this.calculateProratedAmount(uad, so, overlap.start, overlap.end);
        amount = proratedResult.amount;
        breakdown = proratedResult.breakdown;
        prorated = true;
      }

      const invoice: Invoice = {
        invoiceId: `${uad.uadId}-${format(cycleEnd, 'yyyyMMdd')}`,
        soId: uad.soId,
        uadId: uad.uadId,
        factoryId: uad.factoryId,
        invoiceDate: format(cycleEnd, 'yyyy-MM-dd'),
        cycleStartDate: format(cycleStart, 'yyyy-MM-dd'),
        cycleEndDate: format(cycleEnd, 'yyyy-MM-dd'),
        prorated,
        lineItems: this.generateInvoiceLineItems(uad, so),
        monthBreakdown: prorated ? breakdown : undefined,
        amount
      };

      const explanation = this.generateExplanation(
        uad, so, cycleStart, cycleEnd, cycleEnd, prorated, breakdown
      );

      invoices.push(invoice);
      explanations.push(explanation);

      if (isAfter(cycleStart, uadEnd)) break;
    }

    return { invoices, explanations, errors: [] };
  }
}

