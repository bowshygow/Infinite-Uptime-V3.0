'use client';

import { useState } from 'react';
import { BillingCycle, Currency, SalesOrder, UAD, Invoice, ExplainMyAmountProduct } from '@/lib/types';
import { ZohoInvoice } from '@/lib/zoho-types';
import { UADCalculationEngine } from '@/lib/calculation-engine';
import SalesOrderForm from '@/components/SalesOrderForm';
import UADForm from '@/components/UADForm';
import InvoiceResults from '@/components/InvoiceResults';
import TestCases from '@/components/TestCases';
import ZohoIntegration from '@/components/ZohoIntegration';

export default function Home() {
  const [salesOrder, setSalesOrder] = useState<SalesOrder | null>(null);
  const [uad, setUAD] = useState<UAD | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [explanations, setExplanations] = useState<ExplainMyAmountProduct[][]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [isCalculating, setIsCalculating] = useState(false);
  const [activeTab, setActiveTab] = useState<'uad' | 'zoho'>('uad');
  const [zohoInvoices, setZohoInvoices] = useState<ZohoInvoice[]>([]);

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

  const handleZohoInvoicesGenerated = (invoices: ZohoInvoice[]) => {
    setZohoInvoices(invoices);
  };

  return (
    <div className="space-y-8">
      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('uad')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'uad'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            UAD Calculation System
          </button>
          <button
            onClick={() => setActiveTab('zoho')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'zoho'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Zoho Books Integration
          </button>
        </nav>
      </div>

      {activeTab === 'uad' ? (
        <>
          {/* Test Cases Section */}
          <div className="card">
            <h2 className="card-header">Test Cases</h2>
            <TestCases onLoadTestCase={loadTestCase} />
          </div>

          {/* Input Forms */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Sales Order Form */}
            <div className="card">
              <h2 className="card-header">Sales Order</h2>
              <SalesOrderForm 
                value={salesOrder} 
                onChange={setSalesOrder} 
              />
            </div>

            {/* UAD Form */}
            <div className="card">
              <h2 className="card-header">UAD (Usage and Deployment)</h2>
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
              className="btn-primary px-8 py-3"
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
            <div className="card">
              <h2 className="card-header">Invoice Results</h2>
              <InvoiceResults 
                invoices={invoices} 
                explanations={explanations}
                salesOrder={salesOrder!}
                uad={uad!}
              />
            </div>
          )}
        </>
      ) : (
        <>
          {/* Zoho Books Integration */}
          <div className="space-y-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="text-sm font-medium text-blue-900 mb-2">Zoho Books Integration</h3>
              <p className="text-sm text-blue-700">
                This integration allows you to fetch sales orders from Zoho Books and generate invoices with custom fields for Factory and UAD information.
              </p>
            </div>
            
            <ZohoIntegration onInvoicesGenerated={handleZohoInvoicesGenerated} />
          </div>
        </>
      )}
    </div>
  );
}

