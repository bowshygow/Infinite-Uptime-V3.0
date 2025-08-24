'use client';

import { useState, useEffect } from 'react';
import { UAD, UADLineItem, SalesOrder } from '@/lib/types';
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline';

interface UADFormProps {
  value: UAD | null;
  onChange: (uad: UAD | null) => void;
  salesOrder: SalesOrder | null;
}

export default function UADForm({ value, onChange, salesOrder }: UADFormProps) {
  const [formData, setFormData] = useState<UAD>({
    uadId: '',
    soId: '',
    factoryId: '',
    startDate: '',
    endDate: '',
    lineItems: []
  });

  useEffect(() => {
    if (value) {
      setFormData(value);
    } else if (salesOrder) {
      setFormData({
        uadId: '',
        soId: salesOrder.soId,
        factoryId: '',
        startDate: '',
        endDate: '',
        lineItems: []
      });
    }
  }, [value, salesOrder]);

  const updateFormData = (updates: Partial<UAD>) => {
    const newData = { ...formData, ...updates };
    setFormData(newData);
    onChange(newData);
  };

  const addLineItem = () => {
    const newLineItem: UADLineItem = {
      productId: '',
      qtyUAD: 0
    };
    updateFormData({
      lineItems: [...formData.lineItems, newLineItem]
    });
  };

  const updateLineItem = (index: number, updates: Partial<UADLineItem>) => {
    const newLineItems = [...formData.lineItems];
    newLineItems[index] = { ...newLineItems[index], ...updates };
    updateFormData({ lineItems: newLineItems });
  };

  const removeLineItem = (index: number) => {
    const newLineItems = formData.lineItems.filter((_, i) => i !== index);
    updateFormData({ lineItems: newLineItems });
  };

  const getAvailableProducts = () => {
    if (!salesOrder) return [];
    return salesOrder.lineItems.map(item => item.productId);
  };

  const getAvailableFactories = () => {
    if (!salesOrder?.factories) return [];
    return salesOrder.factories.map(factory => ({
      id: factory.factoryId,
      name: factory.name
    }));
  };

  const getMaxQuantity = (productId: string) => {
    if (!salesOrder) return 0;
    
    const soItem = salesOrder.lineItems.find(item => item.productId === productId);
    if (!soItem) return 0;

    if (formData.factoryId) {
      const factory = salesOrder.factories?.find(f => f.factoryId === formData.factoryId);
      const factoryItem = factory?.lineItems.find(item => item.productId === productId);
      return factoryItem ? factoryItem.qtyFactory : 0;
    }

    return soItem.qtySO;
  };

  const getRate = (productId: string) => {
    if (!salesOrder) return 0;
    const soItem = salesOrder.lineItems.find(item => item.productId === productId);
    return soItem?.ratePerUnitPerMonth || 0;
  };

  const getCurrency = (productId: string) => {
    if (!salesOrder) return 'INR';
    const soItem = salesOrder.lineItems.find(item => item.productId === productId);
    return soItem?.currency || 'INR';
  };

  return (
    <div className="space-y-6">
      {/* Basic Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">UAD ID</label>
          <input
            type="text"
            value={formData.uadId}
            onChange={(e) => updateFormData({ uadId: e.target.value })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">SO ID</label>
          <input
            type="text"
            value={formData.soId}
            disabled
            className="mt-1 block w-full rounded-md border-gray-300 bg-gray-100 shadow-sm"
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
            min={salesOrder?.startDate}
            max={salesOrder?.endDate}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">End Date</label>
          <input
            type="date"
            value={formData.endDate}
            onChange={(e) => updateFormData({ endDate: e.target.value })}
            min={salesOrder?.startDate}
            max={salesOrder?.endDate}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Factory Selection */}
      {salesOrder?.factories && salesOrder.factories.length > 0 && (
        <div>
          <label className="block text-sm font-medium text-gray-700">Factory (Optional)</label>
          <select
            value={formData.factoryId}
            onChange={(e) => updateFormData({ factoryId: e.target.value })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          >
            <option value="">No Factory</option>
            {getAvailableFactories().map(factory => (
              <option key={factory.id} value={factory.id}>
                {factory.name} ({factory.id})
              </option>
            ))}
          </select>
        </div>
      )}

      {/* UAD Line Items */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium text-gray-900">UAD Line Items</h3>
          <button
            type="button"
            onClick={addLineItem}
            disabled={!salesOrder}
            className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            <PlusIcon className="h-4 w-4 mr-2" />
            Add Item
          </button>
        </div>
        
        <div className="space-y-4">
          {formData.lineItems.map((item, index) => (
            <div key={index} className="border rounded-lg p-4 bg-blue-50">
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
                  <select
                    value={item.productId}
                    onChange={(e) => updateLineItem(index, { productId: e.target.value })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  >
                    <option value="">Select Product</option>
                    {getAvailableProducts().map(productId => (
                      <option key={productId} value={productId}>
                        {productId}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Quantity (Max: {getMaxQuantity(item.productId)})
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={getMaxQuantity(item.productId)}
                    value={item.qtyUAD}
                    onChange={(e) => updateLineItem(index, { qtyUAD: parseInt(e.target.value) })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Product Info Display */}
              {item.productId && (
                <div className="mt-3 p-3 bg-white rounded border">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-gray-700">Rate:</span>
                      <span className="ml-2 text-gray-900">
                        {getRate(item.productId).toLocaleString()} {getCurrency(item.productId)}/month
                      </span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Max Available:</span>
                      <span className="ml-2 text-gray-900">{getMaxQuantity(item.productId)}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="font-medium text-gray-700">Monthly Amount:</span>
                      <span className="ml-2 text-gray-900">
                        {(item.qtyUAD * getRate(item.productId)).toLocaleString()} {getCurrency(item.productId)}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Summary */}
      {formData.lineItems.length > 0 && (
        <div className="bg-gray-50 rounded-lg p-4">
          <h4 className="text-sm font-medium text-gray-900 mb-3">Summary</h4>
          <div className="space-y-2">
            {formData.lineItems.map((item, index) => (
              <div key={index} className="flex justify-between text-sm">
                <span className="text-gray-700">{item.productId}:</span>
                <span className="text-gray-900">
                  {item.qtyUAD} × {getRate(item.productId).toLocaleString()} = {(item.qtyUAD * getRate(item.productId)).toLocaleString()} {getCurrency(item.productId)}/month
                </span>
              </div>
            ))}
            <div className="border-t pt-2 mt-2">
              <div className="flex justify-between font-medium">
                <span className="text-gray-700">Total Monthly:</span>
                <span className="text-gray-900">
                  {formData.lineItems.reduce((sum, item) => sum + (item.qtyUAD * getRate(item.productId)), 0).toLocaleString()} {getCurrency(formData.lineItems[0]?.productId || 'INR')}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

