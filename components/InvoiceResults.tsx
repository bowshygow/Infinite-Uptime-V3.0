'use client';

import { useState } from 'react';
import { Invoice, ExplainMyAmountProduct, SalesOrder, UAD } from '@/lib/types';
import { ChevronDownIcon, ChevronRightIcon, DocumentTextIcon, CalculatorIcon } from '@heroicons/react/24/outline';

interface InvoiceResultsProps {
  invoices: Invoice[];
  explanations: ExplainMyAmountProduct[][];
  salesOrder: SalesOrder;
  uad: UAD;
}

export default function InvoiceResults({ invoices, explanations, salesOrder, uad }: InvoiceResultsProps) {
  const [expandedInvoices, setExpandedInvoices] = useState<Set<number>>(new Set());

  const toggleInvoice = (index: number) => {
    const newExpanded = new Set(expandedInvoices);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedInvoices(newExpanded);
  };

  const formatCurrency = (amount: number, currency: string = 'INR') => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  const getCurrency = () => {
    return salesOrder.lineItems[0]?.currency || 'INR';
  };

  const totalAmount = invoices.reduce((sum, invoice) => sum + invoice.amount, 0);

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="text-lg font-medium text-blue-900 mb-2">Calculation Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <span className="font-medium text-blue-700">Total Invoices:</span>
            <span className="ml-2 text-blue-900">{invoices.length}</span>
          </div>
          <div>
            <span className="font-medium text-blue-700">Total Amount:</span>
            <span className="ml-2 text-blue-900">{formatCurrency(totalAmount, getCurrency())}</span>
          </div>
          <div>
            <span className="font-medium text-blue-700">UAD Period:</span>
            <span className="ml-2 text-blue-900">{uad.startDate} to {uad.endDate}</span>
          </div>
        </div>
      </div>

      {/* Invoices List */}
      <div className="space-y-4">
        {invoices.map((invoice, index) => (
          <div key={invoice.invoiceId} className="border rounded-lg overflow-hidden">
            {/* Invoice Header */}
            <div 
              className="bg-gray-50 px-4 py-3 cursor-pointer hover:bg-gray-100 transition-colors"
              onClick={() => toggleInvoice(index)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  {expandedInvoices.has(index) ? (
                    <ChevronDownIcon className="h-5 w-5 text-gray-500" />
                  ) : (
                    <ChevronRightIcon className="h-5 w-5 text-gray-500" />
                  )}
                  <DocumentTextIcon className="h-5 w-5 text-blue-600" />
                  <div>
                    <h4 className="font-medium text-gray-900">{invoice.invoiceId}</h4>
                    <p className="text-sm text-gray-600">
                      {invoice.cycleStartDate} to {invoice.cycleEndDate}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-medium text-gray-900">
                    {formatCurrency(invoice.amount, getCurrency())}
                  </div>
                  <div className="text-sm text-gray-600">
                    {invoice.prorated ? 'Prorated' : 'Full Cycle'}
                  </div>
                </div>
              </div>
            </div>

            {/* Invoice Details */}
            {expandedInvoices.has(index) && (
              <div className="border-t bg-white">
                <div className="p-4 space-y-4">
                  {/* Invoice Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-gray-700">Invoice Date:</span>
                      <span className="ml-2 text-gray-900">{invoice.invoiceDate}</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Cycle Period:</span>
                      <span className="ml-2 text-gray-900">{invoice.cycleStartDate} - {invoice.cycleEndDate}</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Prorated:</span>
                      <span className="ml-2 text-gray-900">{invoice.prorated ? 'Yes' : 'No'}</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Factory:</span>
                      <span className="ml-2 text-gray-900">{invoice.factoryId || 'None'}</span>
                    </div>
                  </div>

                  {/* Line Items */}
                  <div>
                    <h5 className="font-medium text-gray-900 mb-2">Line Items</h5>
                    <div className="border rounded-lg overflow-hidden">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Product
                            </th>
                            <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Quantity
                            </th>
                            <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Rate
                            </th>
                            <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Amount
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {invoice.lineItems.map((item, itemIndex) => (
                            <tr key={itemIndex}>
                              <td className="px-4 py-2 text-sm text-gray-900">{item.productId}</td>
                              <td className="px-4 py-2 text-sm text-gray-900 text-right">{item.qty}</td>
                              <td className="px-4 py-2 text-sm text-gray-900 text-right">
                                {formatCurrency(item.rate, getCurrency())}
                              </td>
                              <td className="px-4 py-2 text-sm text-gray-900 text-right">
                                {formatCurrency(item.qty * item.rate, getCurrency())}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Month Breakdown for Prorated Invoices */}
                  {invoice.prorated && invoice.monthBreakdown && (
                    <div>
                      <h5 className="font-medium text-gray-900 mb-2 flex items-center">
                        <CalculatorIcon className="h-4 w-4 mr-2 text-blue-600" />
                        Month Breakdown
                      </h5>
                      <div className="border rounded-lg overflow-hidden">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Product
                              </th>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Month
                              </th>
                              <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Active Days
                              </th>
                              <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Days in Month
                              </th>
                              <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Fraction
                              </th>
                              <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Amount
                              </th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {invoice.monthBreakdown.map((breakdown, breakdownIndex) => (
                              <tr key={breakdownIndex}>
                                <td className="px-4 py-2 text-sm text-gray-900">{breakdown.productId}</td>
                                <td className="px-4 py-2 text-sm text-gray-900">
                                  {breakdown.month}/{breakdown.year}
                                </td>
                                <td className="px-4 py-2 text-sm text-gray-900 text-right">{breakdown.activeDays}</td>
                                <td className="px-4 py-2 text-sm text-gray-900 text-right">{breakdown.daysInMonth}</td>
                                <td className="px-4 py-2 text-sm text-gray-900 text-right">
                                  {(breakdown.fraction * 100).toFixed(1)}%
                                </td>
                                <td className="px-4 py-2 text-sm text-gray-900 text-right">
                                  {formatCurrency(breakdown.amount, getCurrency())}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Explanation */}
                  <div>
                    <h5 className="font-medium text-gray-900 mb-2">Calculation Explanation</h5>
                    <div className="space-y-3">
                      {explanations[index]?.map((explanation, expIndex) => (
                        <div key={expIndex} className="border rounded-lg p-3 bg-gray-50">
                          <div className="flex justify-between items-start mb-2">
                            <span className="font-medium text-gray-900">{explanation.productId}</span>
                            <span className="text-sm text-gray-600">
                              {explanation.full ? 'Full Cycle' : 'Prorated'}
                            </span>
                          </div>
                          
                          <div className="text-sm text-gray-700 space-y-1">
                            <div>
                              <span className="font-medium">Full Month Amount:</span>
                              <span className="ml-2">{formatCurrency(explanation.fullMonthAmount, getCurrency())}</span>
                            </div>
                            
                            {explanation.full ? (
                              <div>
                                <span className="font-medium">Final Amount:</span>
                                <span className="ml-2">{formatCurrency(explanation.invoiceAmountRounded, getCurrency())}</span>
                              </div>
                            ) : (
                              <div>
                                <span className="font-medium">Final Amount:</span>
                                <span className="ml-2">{formatCurrency(explanation.invoiceAmountRounded, getCurrency())}</span>
                              </div>
                            )}
                          </div>

                          {explanation.months && explanation.months.length > 0 && (
                            <div className="mt-3">
                              <div className="text-xs font-medium text-gray-600 mb-2">Monthly Breakdown:</div>
                              <div className="space-y-1">
                                {explanation.months.map((month, monthIndex) => (
                                  <div key={monthIndex} className="text-xs text-gray-600 flex justify-between">
                                    <span>{month.month}/{month.year}: {month.activeDays}/{month.daysInMonth} days ({(month.fraction * 100).toFixed(1)}%)</span>
                                    <span>{formatCurrency(month.amount, getCurrency())}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

