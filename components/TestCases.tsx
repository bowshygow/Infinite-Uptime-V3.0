'use client';

import { SalesOrder, UAD, BillingCycle, Currency } from '@/lib/types';

interface TestCasesProps {
  onLoadTestCase: (testCase: { salesOrder: SalesOrder; uad: UAD }) => void;
}

export default function TestCases({ onLoadTestCase }: TestCasesProps) {
  const testCases = [
    {
      name: "Example 7.1 - Monthly D=15 (Orbit Steel)",
      description: "Monthly billing with D=15, multiple factories, partial cycles",
      salesOrder: {
        soId: "SO-900",
        customerId: "Orbit Steel",
        startDate: "2025-05-01",
        endDate: "2025-08-31",
        billingCycle: BillingCycle.Monthly,
        billingDay: 15,
        lineItems: [
          { productId: "P1", qtySO: 80, ratePerUnitPerMonth: 1000, currency: Currency.INR },
          { productId: "P2", qtySO: 20, ratePerUnitPerMonth: 500, currency: Currency.INR }
        ],
        factories: [
          {
            factoryId: "X",
            soId: "SO-900",
            name: "Factory X",
            lineItems: [
              { productId: "P1", qtyFactory: 50 },
              { productId: "P2", qtyFactory: 10 }
            ]
          },
          {
            factoryId: "Y",
            soId: "SO-900",
            name: "Factory Y",
            lineItems: [
              { productId: "P1", qtyFactory: 30 },
              { productId: "P2", qtyFactory: 10 }
            ]
          }
        ]
      } as SalesOrder,
      uad: {
        uadId: "UAD-X1",
        soId: "SO-900",
        factoryId: "X",
        startDate: "2025-05-10",
        endDate: "2025-06-20",
        lineItems: [
          { productId: "P1", qtyUAD: 50 }
        ]
      } as UAD
    },
    {
      name: "Example 7.2 - Monthly D=28 (Feb-Mar)",
      description: "Monthly billing with D=28, February to March transition",
      salesOrder: {
        soId: "SO-901",
        customerId: "Test Customer",
        startDate: "2025-02-01",
        endDate: "2025-03-31",
        billingCycle: BillingCycle.Monthly,
        billingDay: 28,
        lineItems: [
          { productId: "P1", qtySO: 100, ratePerUnitPerMonth: 800, currency: Currency.INR }
        ],
        factories: []
      } as SalesOrder,
      uad: {
        uadId: "UAD-901",
        soId: "SO-901",
        startDate: "2025-02-20",
        endDate: "2025-03-10",
        lineItems: [
          { productId: "P1", qtyUAD: 100 }
        ]
      } as UAD
    },
    {
      name: "Example 7.3 - Quarterly (Feb-Mar)",
      description: "Quarterly billing with partial quarter coverage",
      salesOrder: {
        soId: "SO-902",
        customerId: "Quarterly Test",
        startDate: "2025-01-01",
        endDate: "2025-06-30",
        billingCycle: BillingCycle.Quarterly,
        lineItems: [
          { productId: "P1", qtySO: 50, ratePerUnitPerMonth: 900, currency: Currency.INR }
        ],
        factories: []
      } as SalesOrder,
      uad: {
        uadId: "UAD-902",
        soId: "SO-902",
        startDate: "2025-02-10",
        endDate: "2025-03-15",
        lineItems: [
          { productId: "P1", qtyUAD: 50 }
        ]
      } as UAD
    },
    {
      name: "Example 7.4 - Half-Yearly (Apr-Jun)",
      description: "Half-yearly billing with partial half-year coverage",
      salesOrder: {
        soId: "SO-903",
        customerId: "Half-Yearly Test",
        startDate: "2025-01-01",
        endDate: "2025-12-31",
        billingCycle: BillingCycle.HalfYearly,
        lineItems: [
          { productId: "P1", qtySO: 75, ratePerUnitPerMonth: 667, currency: Currency.INR }
        ],
        factories: []
      } as SalesOrder,
      uad: {
        uadId: "UAD-903",
        soId: "SO-903",
        startDate: "2025-04-05",
        endDate: "2025-06-30",
        lineItems: [
          { productId: "P1", qtyUAD: 75 }
        ]
      } as UAD
    },
    {
      name: "Simple Monthly - Full Cycle",
      description: "Simple monthly billing with full cycle coverage",
      salesOrder: {
        soId: "SO-904",
        customerId: "Simple Test",
        startDate: "2025-01-01",
        endDate: "2025-12-31",
        billingCycle: BillingCycle.Monthly,
        billingDay: 15,
        lineItems: [
          { productId: "P1", qtySO: 100, ratePerUnitPerMonth: 1000, currency: Currency.INR }
        ],
        factories: []
      } as SalesOrder,
      uad: {
        uadId: "UAD-904",
        soId: "SO-904",
        startDate: "2025-02-01",
        endDate: "2025-02-28",
        lineItems: [
          { productId: "P1", qtyUAD: 100 }
        ]
      } as UAD
    }
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {testCases.map((testCase, index) => (
          <div key={index} className="border rounded-lg p-4 bg-gray-50 hover:bg-gray-100 transition-colors">
            <h3 className="font-medium text-gray-900 mb-2">{testCase.name}</h3>
            <p className="text-sm text-gray-600 mb-3">{testCase.description}</p>
            <button
              onClick={() => onLoadTestCase({ salesOrder: testCase.salesOrder, uad: testCase.uad })}
              className="w-full px-3 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors"
            >
              Load Test Case
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

