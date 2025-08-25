'use client';

import { useState, useEffect } from 'react';
import { 
  ZohoSalesOrder, 
  ZohoWorkflowState, 
  ZohoWorkflowStep,
  ZohoInvoice 
} from '@/lib/zoho-types';
import { zohoApiService } from '@/lib/zoho-api';
import { 
  CheckCircleIcon, 
  ExclamationCircleIcon, 
  ClockIcon,
  ArrowRightIcon,
  DocumentTextIcon,
  BuildingOfficeIcon,
  UserGroupIcon,
  CurrencyDollarIcon
} from '@heroicons/react/24/outline';

interface ZohoIntegrationProps {
  onInvoicesGenerated?: (invoices: ZohoInvoice[]) => void;
}

export default function ZohoIntegration({ onInvoicesGenerated }: ZohoIntegrationProps) {
  const [workflowState, setWorkflowState] = useState<ZohoWorkflowState>({
    currentStep: 0,
    steps: [
      {
        id: 'enter-so-id',
        name: 'Enter Sales Order ID',
        description: 'Enter the Zoho Books Sales Order ID',
        status: 'pending'
      },
      {
        id: 'fetch-so',
        name: 'Fetch Sales Order',
        description: 'Retrieve sales order details from Zoho Books',
        status: 'pending'
      },
      {
        id: 'select-items',
        name: 'Select Line Items',
        description: 'Choose which line items to invoice',
        status: 'pending'
      },
      {
        id: 'enter-factory',
        name: 'Enter Factory',
        description: 'Specify the factory information',
        status: 'pending'
      },
      {
        id: 'enter-uad',
        name: 'Enter UAD',
        description: 'Specify the UAD (Usage and Deployment)',
        status: 'pending'
      },
      {
        id: 'generate-invoices',
        name: 'Generate Invoices',
        description: 'Create invoices in Zoho Books',
        status: 'pending'
      }
    ],
    salesOrderId: '',
    selectedSalesOrder: null,
    factory: '',
    uad: '',
    generatedInvoices: [],
    isLoading: false,
    error: null
  });

  const [selectedLineItems, setSelectedLineItems] = useState<string[]>([]);

  const updateStepStatus = (stepId: string, status: ZohoWorkflowStep['status'], data?: any, error?: string) => {
    setWorkflowState(prev => ({
      ...prev,
      steps: prev.steps.map(step => 
        step.id === stepId 
          ? { ...step, status, data, error }
          : step
      )
    }));
  };

  const handleSalesOrderIdSubmit = async () => {
    if (!workflowState.salesOrderId.trim()) {
      setWorkflowState(prev => ({ ...prev, error: 'Please enter a Sales Order ID' }));
      return;
    }

    setWorkflowState(prev => ({ ...prev, isLoading: true, error: null }));
    updateStepStatus('enter-so-id', 'completed');
    updateStepStatus('fetch-so', 'pending');

    try {
      const salesOrder = await zohoApiService.getSalesOrder(workflowState.salesOrderId);
      setWorkflowState(prev => ({ 
        ...prev, 
        selectedSalesOrder: salesOrder,
        currentStep: 2
      }));
      updateStepStatus('fetch-so', 'completed', salesOrder);
      updateStepStatus('select-items', 'pending');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch sales order';
      setWorkflowState(prev => ({ ...prev, error: errorMessage }));
      updateStepStatus('fetch-so', 'error', null, errorMessage);
    } finally {
      setWorkflowState(prev => ({ ...prev, isLoading: false }));
    }
  };

  const handleLineItemSelection = () => {
    if (selectedLineItems.length === 0) {
      setWorkflowState(prev => ({ ...prev, error: 'Please select at least one line item' }));
      return;
    }

    updateStepStatus('select-items', 'completed', selectedLineItems);
    updateStepStatus('enter-factory', 'pending');
    setWorkflowState(prev => ({ ...prev, currentStep: 3, error: null }));
  };

  const handleFactorySubmit = () => {
    if (!workflowState.factory.trim()) {
      setWorkflowState(prev => ({ ...prev, error: 'Please enter factory information' }));
      return;
    }

    updateStepStatus('enter-factory', 'completed', workflowState.factory);
    updateStepStatus('enter-uad', 'pending');
    setWorkflowState(prev => ({ ...prev, currentStep: 4, error: null }));
  };

  const handleUADSubmit = () => {
    if (!workflowState.uad.trim()) {
      setWorkflowState(prev => ({ ...prev, error: 'Please enter UAD information' }));
      return;
    }

    updateStepStatus('enter-uad', 'completed', workflowState.uad);
    updateStepStatus('generate-invoices', 'pending');
    setWorkflowState(prev => ({ ...prev, currentStep: 5, error: null }));
  };

  const handleGenerateInvoices = async () => {
    if (!workflowState.selectedSalesOrder) {
      setWorkflowState(prev => ({ ...prev, error: 'No sales order selected' }));
      return;
    }

    setWorkflowState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const result = await zohoApiService.createInvoiceFromSalesOrder(
        workflowState.selectedSalesOrder,
        workflowState.factory,
        workflowState.uad,
        selectedLineItems
      );

      const newInvoice = result.invoice;
      setWorkflowState(prev => ({ 
        ...prev, 
        generatedInvoices: [...prev.generatedInvoices, newInvoice]
      }));

      updateStepStatus('generate-invoices', 'completed', newInvoice);
      
      if (onInvoicesGenerated) {
        onInvoicesGenerated([...workflowState.generatedInvoices, newInvoice]);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to generate invoice';
      setWorkflowState(prev => ({ ...prev, error: errorMessage }));
      updateStepStatus('generate-invoices', 'error', null, errorMessage);
    } finally {
      setWorkflowState(prev => ({ ...prev, isLoading: false }));
    }
  };

  const getStepIcon = (step: ZohoWorkflowStep) => {
    switch (step.status) {
      case 'completed':
        return <CheckCircleIcon className="h-6 w-6 text-green-500" />;
      case 'error':
        return <ExclamationCircleIcon className="h-6 w-6 text-red-500" />;
      default:
        return <ClockIcon className="h-6 w-6 text-gray-400" />;
    }
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency || 'INR'
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Workflow Progress */}
      <div className="card">
        <h2 className="card-header">Zoho Books Integration Workflow</h2>
        <div className="space-y-4">
          {workflowState.steps.map((step, index) => (
            <div key={step.id} className="flex items-center space-x-4">
              <div className="flex-shrink-0">
                {getStepIcon(step)}
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-medium text-gray-900">{step.name}</h3>
                <p className="text-sm text-gray-500">{step.description}</p>
                {step.error && (
                  <p className="text-sm text-red-600 mt-1">{step.error}</p>
                )}
              </div>
              {index < workflowState.steps.length - 1 && (
                <ArrowRightIcon className="h-5 w-5 text-gray-300" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Step 1: Enter Sales Order ID */}
      {workflowState.currentStep === 0 && (
        <div className="card">
          <h3 className="card-header">Step 1: Enter Sales Order ID</h3>
          <div className="space-y-4">
            <div>
              <label className="form-label">Zoho Books Sales Order ID</label>
              <input
                type="text"
                value={workflowState.salesOrderId}
                onChange={(e) => setWorkflowState(prev => ({ ...prev, salesOrderId: e.target.value }))}
                placeholder="e.g., 2031676000000083902"
                className="form-input"
              />
            </div>
            <button
              onClick={handleSalesOrderIdSubmit}
              disabled={workflowState.isLoading}
              className="btn-primary"
            >
              {workflowState.isLoading ? 'Fetching...' : 'Fetch Sales Order'}
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Sales Order Details */}
      {workflowState.selectedSalesOrder && (
        <div className="card">
          <h3 className="card-header">Sales Order Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-3">Basic Information</h4>
              <dl className="space-y-2">
                <div>
                  <dt className="text-sm text-gray-500">Sales Order Number</dt>
                  <dd className="text-sm font-medium text-gray-900">{workflowState.selectedSalesOrder.salesorder_number}</dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-500">Customer</dt>
                  <dd className="text-sm font-medium text-gray-900">{workflowState.selectedSalesOrder.customer_name}</dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-500">Date</dt>
                  <dd className="text-sm font-medium text-gray-900">{workflowState.selectedSalesOrder.date}</dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-500">Status</dt>
                  <dd className="text-sm font-medium text-gray-900">{workflowState.selectedSalesOrder.status}</dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-500">Total Amount</dt>
                  <dd className="text-sm font-medium text-gray-900">
                    {formatCurrency(workflowState.selectedSalesOrder.total, workflowState.selectedSalesOrder.currency_code)}
                  </dd>
                </div>
              </dl>
            </div>
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-3">Line Items</h4>
              <div className="space-y-3">
                {workflowState.selectedSalesOrder.line_items.map((item) => (
                  <div key={item.line_item_id} className="border rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <h5 className="text-sm font-medium text-gray-900">{item.name}</h5>
                      <span className="text-sm text-gray-500">
                        {item.quantity_invoiced}/{item.quantity} invoiced
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs text-gray-500">
                      <div>Rate: {formatCurrency(item.rate, workflowState.selectedSalesOrder.currency_code)}</div>
                      <div>Total: {formatCurrency(item.item_total, workflowState.selectedSalesOrder.currency_code)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Select Line Items */}
      {workflowState.currentStep >= 2 && workflowState.selectedSalesOrder && (
        <div className="card">
          <h3 className="card-header">Step 3: Select Line Items to Invoice</h3>
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3">
              {workflowState.selectedSalesOrder.line_items
                .filter(item => item.quantity - item.quantity_invoiced > 0)
                .map((item) => (
                  <label key={item.line_item_id} className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50">
                    <input
                      type="checkbox"
                      checked={selectedLineItems.includes(item.line_item_id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedLineItems(prev => [...prev, item.line_item_id]);
                        } else {
                          setSelectedLineItems(prev => prev.filter(id => id !== item.line_item_id));
                        }
                      }}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-900">{item.name}</div>
                      <div className="text-sm text-gray-500">
                        Available: {item.quantity - item.quantity_invoiced} × {formatCurrency(item.rate, workflowState.selectedSalesOrder.currency_code)}
                      </div>
                    </div>
                  </label>
                ))}
            </div>
            <button
              onClick={handleLineItemSelection}
              disabled={selectedLineItems.length === 0}
              className="btn-primary"
            >
              Continue
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Enter Factory */}
      {workflowState.currentStep >= 3 && (
        <div className="card">
          <h3 className="card-header">Step 4: Enter Factory Information</h3>
          <div className="space-y-4">
            <div>
              <label className="form-label">Factory</label>
              <input
                type="text"
                value={workflowState.factory}
                onChange={(e) => setWorkflowState(prev => ({ ...prev, factory: e.target.value }))}
                placeholder="e.g., Factory - A"
                className="form-input"
              />
            </div>
            <button
              onClick={handleFactorySubmit}
              disabled={!workflowState.factory.trim()}
              className="btn-primary"
            >
              Continue
            </button>
          </div>
        </div>
      )}

      {/* Step 5: Enter UAD */}
      {workflowState.currentStep >= 4 && (
        <div className="card">
          <h3 className="card-header">Step 5: Enter UAD (Usage and Deployment)</h3>
          <div className="space-y-4">
            <div>
              <label className="form-label">UAD</label>
              <input
                type="text"
                value={workflowState.uad}
                onChange={(e) => setWorkflowState(prev => ({ ...prev, uad: e.target.value }))}
                placeholder="e.g., UAD - A"
                className="form-input"
              />
            </div>
            <button
              onClick={handleUADSubmit}
              disabled={!workflowState.uad.trim()}
              className="btn-primary"
            >
              Continue
            </button>
          </div>
        </div>
      )}

      {/* Step 6: Generate Invoices */}
      {workflowState.currentStep >= 5 && (
        <div className="card">
          <h3 className="card-header">Step 6: Generate Invoices</h3>
          <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="text-sm font-medium text-blue-900 mb-2">Invoice Summary</h4>
              <dl className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <dt className="text-blue-700">Sales Order:</dt>
                  <dd className="text-blue-900">{workflowState.selectedSalesOrder?.salesorder_number}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-blue-700">Factory:</dt>
                  <dd className="text-blue-900">{workflowState.factory}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-blue-700">UAD:</dt>
                  <dd className="text-blue-900">{workflowState.uad}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-blue-700">Line Items:</dt>
                  <dd className="text-blue-900">{selectedLineItems.length} selected</dd>
                </div>
              </dl>
            </div>
            <button
              onClick={handleGenerateInvoices}
              disabled={workflowState.isLoading}
              className="btn-success"
            >
              {workflowState.isLoading ? 'Generating Invoice...' : 'Generate Invoice in Zoho Books'}
            </button>
          </div>
        </div>
      )}

      {/* Generated Invoices */}
      {workflowState.generatedInvoices.length > 0 && (
        <div className="card">
          <h3 className="card-header">Generated Invoices</h3>
          <div className="space-y-4">
            {workflowState.generatedInvoices.map((invoice, index) => (
              <div key={invoice.invoice_id} className="border rounded-lg p-4 bg-green-50">
                <div className="flex items-center space-x-3">
                  <DocumentTextIcon className="h-6 w-6 text-green-500" />
                  <div className="flex-1">
                    <h4 className="text-sm font-medium text-green-900">Invoice {invoice.invoice_number}</h4>
                    <p className="text-sm text-green-700">Status: {invoice.status}</p>
                    <p className="text-sm text-green-700">
                      Amount: {formatCurrency(invoice.total, workflowState.selectedSalesOrder?.currency_code || 'INR')}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Error Display */}
      {workflowState.error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <ExclamationCircleIcon className="h-6 w-6 text-red-500" />
            <div>
              <h3 className="text-sm font-medium text-red-800">Error</h3>
              <p className="text-sm text-red-700">{workflowState.error}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
