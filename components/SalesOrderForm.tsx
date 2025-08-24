'use client';

import { useState, useEffect } from 'react';
import { SalesOrder, SOLineItem, Factory, FactoryLineItem, BillingCycle, Currency } from '@/lib/types';
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline';

interface SalesOrderFormProps {
  value: SalesOrder | null;
  onChange: (so: SalesOrder | null) => void;
}

export default function SalesOrderForm({ value, onChange }: SalesOrderFormProps) {
  const [formData, setFormData] = useState<SalesOrder>({
    soId: '',
    customerId: '',
    startDate: '',
    endDate: '',
    billingCycle: BillingCycle.Monthly,
    billingDay: 1,
    lineItems: [],
    factories: []
  });

  useEffect(() => {
    if (value) {
      setFormData(value);
    }
  }, [value]);

  const updateFormData = (updates: Partial<SalesOrder>) => {
    const newData = { ...formData, ...updates };
    setFormData(newData);
    onChange(newData);
  };

  const addLineItem = () => {
    const newLineItem: SOLineItem = {
      productId: '',
      qtySO: 0,
      ratePerUnitPerMonth: 0,
      currency: Currency.INR
    };
    updateFormData({
      lineItems: [...formData.lineItems, newLineItem]
    });
  };

  const updateLineItem = (index: number, updates: Partial<SOLineItem>) => {
    const newLineItems = [...formData.lineItems];
    newLineItems[index] = { ...newLineItems[index], ...updates };
    updateFormData({ lineItems: newLineItems });
  };

  const removeLineItem = (index: number) => {
    const newLineItems = formData.lineItems.filter((_, i) => i !== index);
    updateFormData({ lineItems: newLineItems });
  };

  const addFactory = () => {
    const newFactory: Factory = {
      factoryId: '',
      soId: formData.soId,
      name: '',
      lineItems: []
    };
    updateFormData({
      factories: [...(formData.factories || []), newFactory]
    });
  };

  const updateFactory = (index: number, updates: Partial<Factory>) => {
    const newFactories = [...(formData.factories || [])];
    newFactories[index] = { ...newFactories[index], ...updates };
    updateFormData({ factories: newFactories });
  };

  const removeFactory = (index: number) => {
    const newFactories = (formData.factories || []).filter((_, i) => i !== index);
    updateFormData({ factories: newFactories });
  };

  const addFactoryLineItem = (factoryIndex: number) => {
    const newLineItem: FactoryLineItem = {
      productId: '',
      qtyFactory: 0
    };
    const newFactories = [...(formData.factories || [])];
    newFactories[factoryIndex].lineItems.push(newLineItem);
    updateFormData({ factories: newFactories });
  };

  const updateFactoryLineItem = (factoryIndex: number, itemIndex: number, updates: Partial<FactoryLineItem>) => {
    const newFactories = [...(formData.factories || [])];
    newFactories[factoryIndex].lineItems[itemIndex] = { 
      ...newFactories[factoryIndex].lineItems[itemIndex], 
      ...updates 
    };
    updateFormData({ factories: newFactories });
  };

  const removeFactoryLineItem = (factoryIndex: number, itemIndex: number) => {
    const newFactories = [...(formData.factories || [])];
    newFactories[factoryIndex].lineItems = newFactories[factoryIndex].lineItems.filter((_, i) => i !== itemIndex);
    updateFormData({ factories: newFactories });
  };

  return (
    <div className="space-y-6">
      {/* Basic Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">SO ID</label>
          <input
            type="text"
            value={formData.soId}
            onChange={(e) => updateFormData({ soId: e.target.value })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Customer ID</label>
          <input
            type="text"
            value={formData.customerId}
            onChange={(e) => updateFormData({ customerId: e.target.value })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Dates */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Start Date</label>
          <input
            type="date"
            value={formData.startDate}
            onChange={(e) => updateFormData({ startDate: e.target.value })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">End Date</label>
          <input
            type="date"
            value={formData.endDate}
            onChange={(e) => updateFormData({ endDate: e.target.value })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Billing Cycle */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Billing Cycle</label>
          <select
            value={formData.billingCycle}
            onChange={(e) => updateFormData({ billingCycle: e.target.value as BillingCycle })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          >
            {Object.values(BillingCycle).map(cycle => (
              <option key={cycle} value={cycle}>{cycle}</option>
            ))}
          </select>
        </div>
        {formData.billingCycle === BillingCycle.Monthly && (
          <div>
            <label className="block text-sm font-medium text-gray-700">Billing Day</label>
            <input
              type="number"
              min="1"
              max="31"
              value={formData.billingDay || 1}
              onChange={(e) => updateFormData({ billingDay: parseInt(e.target.value) })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
        )}
      </div>

      {/* SO Line Items */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium text-gray-900">SO Line Items</h3>
          <button
            type="button"
            onClick={addLineItem}
            className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
          >
            <PlusIcon className="h-4 w-4 mr-2" />
            Add Item
          </button>
        </div>
        
        <div className="space-y-4">
          {formData.lineItems.map((item, index) => (
            <div key={index} className="border rounded-lg p-4 bg-gray-50">
              <div className="flex justify-between items-start mb-3">
                <h4 className="text-sm font-medium text-gray-900">Item {index + 1}</h4>
                <button
                  type="button"
                  onClick={() => removeLineItem(index)}
                  className="text-red-600 hover:text-red-800"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Product ID</label>
                  <input
                    type="text"
                    value={item.productId}
                    onChange={(e) => updateLineItem(index, { productId: e.target.value })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Quantity</label>
                  <input
                    type="number"
                    min="0"
                    value={item.qtySO}
                    onChange={(e) => updateLineItem(index, { qtySO: parseInt(e.target.value) })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Rate per Unit per Month</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.ratePerUnitPerMonth}
                    onChange={(e) => updateLineItem(index, { ratePerUnitPerMonth: parseFloat(e.target.value) })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Currency</label>
                  <select
                    value={item.currency}
                    onChange={(e) => updateLineItem(index, { currency: e.target.value as Currency })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  >
                    {Object.values(Currency).map(currency => (
                      <option key={currency} value={currency}>{currency}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Factories */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium text-gray-900">Factories (Optional)</h3>
          <button
            type="button"
            onClick={addFactory}
            className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
          >
            <PlusIcon className="h-4 w-4 mr-2" />
            Add Factory
          </button>
        </div>
        
        <div className="space-y-6">
          {(formData.factories || []).map((factory, factoryIndex) => (
            <div key={factoryIndex} className="border rounded-lg p-4 bg-green-50">
              <div className="flex justify-between items-start mb-4">
                <h4 className="text-lg font-medium text-gray-900">Factory {factoryIndex + 1}</h4>
                <button
                  type="button"
                  onClick={() => removeFactory(factoryIndex)}
                  className="text-red-600 hover:text-red-800"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Factory ID</label>
                  <input
                    type="text"
                    value={factory.factoryId}
                    onChange={(e) => updateFactory(factoryIndex, { factoryId: e.target.value })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Name</label>
                  <input
                    type="text"
                    value={factory.name}
                    onChange={(e) => updateFactory(factoryIndex, { name: e.target.value })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>
              </div>
              
              {/* Factory Line Items */}
              <div>
                <div className="flex justify-between items-center mb-3">
                  <h5 className="text-sm font-medium text-gray-900">Factory Line Items</h5>
                  <button
                    type="button"
                    onClick={() => addFactoryLineItem(factoryIndex)}
                    className="inline-flex items-center px-2 py-1 border border-transparent text-xs font-medium rounded text-white bg-green-600 hover:bg-green-700"
                  >
                    <PlusIcon className="h-3 w-3 mr-1" />
                    Add Item
                  </button>
                </div>
                
                <div className="space-y-3">
                  {factory.lineItems.map((item, itemIndex) => (
                    <div key={itemIndex} className="border rounded p-3 bg-white">
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-sm font-medium text-gray-700">Item {itemIndex + 1}</span>
                        <button
                          type="button"
                          onClick={() => removeFactoryLineItem(factoryIndex, itemIndex)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <TrashIcon className="h-3 w-3" />
                        </button>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-700">Product ID</label>
                          <input
                            type="text"
                            value={item.productId}
                            onChange={(e) => updateFactoryLineItem(factoryIndex, itemIndex, { productId: e.target.value })}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-700">Quantity</label>
                          <input
                            type="number"
                            min="0"
                            value={item.qtyFactory}
                            onChange={(e) => updateFactoryLineItem(factoryIndex, itemIndex, { qtyFactory: parseInt(e.target.value) })}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

