'use client';

import { useState } from 'react';
import { BillingCycle, Currency, SalesOrder, UAD, Invoice, ExplainMyAmountProduct } from '@/lib/types';
import { UADCalculationEngine } from '@/lib/calculation-engine';
import SalesOrderForm from '@/components/SalesOrderForm';
import UADForm from '@/components/UADForm';
import InvoiceResults from '@/components/InvoiceResults';
import TestCases from '@/components/TestCases';

export default function Home() {
  const [salesOrder, setSalesOrder] = useState<SalesOrder | null>(null);
  const [uad, setUAD] = useState<UAD | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [explanations, setExplanations] = useState<ExplainMyAmountProduct[][]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [isCalculating, setIsCalculating] = useState(false);

  const handleCalculate = async () => {
    if (!salesOrder || !uad) {
      setErrors(['Please fill in both Sales Order and UAD data']);
      return;
    }

    setIsCalculating(true);
    setErrors([]);

    try {
      const result = UADCalculationEngine.calculateInvoices(uad, salesOrder);
      
      if (result.errors.length > 0) {
        setErrors(result.errors.map(e => `${e.field}: ${e.message}`));
        setInvoices([]);
        setExplanations([]);
      } else {
        setInvoices(result.invoices);
        setExplanations(result.explanations);
        setErrors([]);
      }
    } catch (error) {
      setErrors([error instanceof Error ? error.message : 'Calculation failed']);
      setInvoices([]);
      setExplanations([]);
    } finally {
      setIsCalculating(false);
    }
  };

  const loadTestCase = (testCase: { salesOrder: SalesOrder; uad: UAD }) => {
    setSalesOrder(testCase.salesOrder);
    setUAD(testCase.uad);
    setInvoices([]);
    setExplanations([]);
    setErrors([]);
  };

  return (
    <div className="space-y-8">
      {/* Test Cases Section */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Test Cases</h2>
        <TestCases onLoadTestCase={loadTestCase} />
      </div>

      {/* Input Forms */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Sales Order Form */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Sales Order</h2>
          <SalesOrderForm 
            value={salesOrder} 
            onChange={setSalesOrder} 
          />
        </div>

        {/* UAD Form */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">UAD (Usage and Deployment)</h2>
          <UADForm 
            value={uad} 
            onChange={setUAD}
            salesOrder={salesOrder}
          />
        </div>
      </div>

      {/* Calculate Button */}
      <div className="flex justify-center">
        <button
          onClick={handleCalculate}
          disabled={!salesOrder || !uad || isCalculating}
          className="px-8 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          {isCalculating ? 'Calculating...' : 'Calculate Invoices'}
        </button>
      </div>

      {/* Error Messages */}
      {errors.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h3 className="text-sm font-medium text-red-800 mb-2">Validation Errors:</h3>
          <ul className="text-sm text-red-700 space-y-1">
            {errors.map((error, index) => (
              <li key={index}>• {error}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Results */}
      {invoices.length > 0 && (
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Invoice Results</h2>
          <InvoiceResults 
            invoices={invoices} 
            explanations={explanations}
            salesOrder={salesOrder!}
            uad={uad!}
          />
        </div>
      )}
    </div>
  );
}

