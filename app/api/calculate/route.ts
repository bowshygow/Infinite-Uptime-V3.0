import { NextRequest, NextResponse } from 'next/server';
import { UADCalculationEngine } from '@/lib/calculation-engine';
import { UADSchema, SalesOrderSchema } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate input
    const uad = UADSchema.parse(body.uad);
    const so = SalesOrderSchema.parse(body.salesOrder);
    
    // Calculate invoices
    const result = UADCalculationEngine.calculateInvoices(uad, so);
    
    return NextResponse.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Calculation error:', error);
    
    if (error instanceof Error) {
      return NextResponse.json({
        success: false,
        error: error.message
      }, { status: 400 });
    }
    
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 });
  }
}

