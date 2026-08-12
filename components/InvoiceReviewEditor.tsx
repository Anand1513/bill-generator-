import React from 'react';
import {
  User,
  Building,
  Calendar,
  DollarSign,
  Plus,
  Trash2,
  AlertCircle,
  CreditCard,
  FileText,
  Percent,
  CheckCircle2,
  Sparkles,
  Eye,
  Download,
  AlertTriangle,
} from 'lucide-react';
import { InvoiceData, LineItem, TaxType, GstType } from '@/lib/types';
import { calculateInvoiceTotals, calculateLineItemAmount } from '@/lib/calculations';

interface InvoiceReviewEditorProps {
  invoice: InvoiceData;
  onChange: (updated: InvoiceData) => void;
  onPreview: () => void;
  onGeneratePdf: () => void;
  isGeneratingPdf: boolean;
  validationErrors: { field: string; message: string; severity: 'error' | 'warning' }[];
}

export const InvoiceReviewEditor: React.FC<InvoiceReviewEditorProps> = ({
  invoice,
  onChange,
  onPreview,
  onGeneratePdf,
  isGeneratingPdf,
  validationErrors,
}) => {
  // Update nested fields
  const handleSellerChange = (field: string, value: string) => {
    const updated = {
      ...invoice,
      seller: { ...invoice.seller, [field]: value },
    };
    onChange(updated);
  };

  const handleClientChange = (field: string, value: string) => {
    const updated = {
      ...invoice,
      client: { ...invoice.client, [field]: value },
    };
    onChange(updated);
  };

  const handleInvoiceMetaChange = (field: string, value: string) => {
    let sym = invoice.invoice.currencySymbol;
    if (field === 'currency') {
      if (value === 'INR') sym = '₹';
      else if (value === 'USD') sym = '$';
      else if (value === 'EUR') sym = '€';
      else if (value === 'GBP') sym = '£';
      else if (value === 'AED') sym = 'AED';
    }
    const updatedInvoiceMeta = { ...invoice.invoice, [field]: value, currencySymbol: sym };
    const updatedTotals = calculateInvoiceTotals(
      invoice.items,
      invoice.taxes,
      invoice.totals.extraDiscount,
      invoice.totals.extraDiscountType,
      invoice.totals.shippingCharges,
      value === 'currency' ? value : invoice.invoice.currency
    );
    onChange({
      ...invoice,
      invoice: updatedInvoiceMeta,
      totals: updatedTotals,
    });
  };

  const handlePaymentChange = (field: string, value: string) => {
    onChange({
      ...invoice,
      payment: { ...invoice.payment, [field]: value },
    });
  };

  // Line Items operations
  const handleItemChange = (index: number, field: keyof LineItem, val: any) => {
    const newItems = [...invoice.items];
    const current = { ...newItems[index], [field]: val };
    current.amount = calculateLineItemAmount(current);
    newItems[index] = current;

    const newTotals = calculateInvoiceTotals(
      newItems,
      invoice.taxes,
      invoice.totals.extraDiscount,
      invoice.totals.extraDiscountType,
      invoice.totals.shippingCharges,
      invoice.invoice.currency
    );

    onChange({
      ...invoice,
      items: newItems,
      totals: newTotals,
    });
  };

  const handleAddItem = () => {
    const newItem: LineItem = {
      id: `item-${Date.now()}`,
      description: 'New Service / Product',
      quantity: 1,
      unit: 'Nos',
      rate: 1000,
      discount: 0,
      discountType: 'fixed',
      taxRate: 0,
      amount: 1000,
    };
    const newItems = [...invoice.items, newItem];
    const newTotals = calculateInvoiceTotals(
      newItems,
      invoice.taxes,
      invoice.totals.extraDiscount,
      invoice.totals.extraDiscountType,
      invoice.totals.shippingCharges,
      invoice.invoice.currency
    );
    onChange({ ...invoice, items: newItems, totals: newTotals });
  };

  const handleRemoveItem = (index: number) => {
    const newItems = invoice.items.filter((_, i) => i !== index);
    const newTotals = calculateInvoiceTotals(
      newItems,
      invoice.taxes,
      invoice.totals.extraDiscount,
      invoice.totals.extraDiscountType,
      invoice.totals.shippingCharges,
      invoice.invoice.currency
    );
    onChange({ ...invoice, items: newItems, totals: newTotals });
  };

  // Taxes
  const handleTaxTypeChange = (type: TaxType) => {
    const newTaxes = { ...invoice.taxes, taxType: type };
    const newTotals = calculateInvoiceTotals(
      invoice.items,
      newTaxes,
      invoice.totals.extraDiscount,
      invoice.totals.extraDiscountType,
      invoice.totals.shippingCharges,
      invoice.invoice.currency
    );
    onChange({ ...invoice, taxes: newTaxes, totals: newTotals });
  };

  const handleGstTypeChange = (gstType: GstType) => {
    const newTaxes = { ...invoice.taxes, gstType };
    const newTotals = calculateInvoiceTotals(
      invoice.items,
      newTaxes,
      invoice.totals.extraDiscount,
      invoice.totals.extraDiscountType,
      invoice.totals.shippingCharges,
      invoice.invoice.currency
    );
    onChange({ ...invoice, taxes: newTaxes, totals: newTotals });
  };

  const handleTaxRateChange = (field: string, val: number) => {
    const newTaxes = { ...invoice.taxes, [field]: Number(val) || 0 };
    const newTotals = calculateInvoiceTotals(
      invoice.items,
      newTaxes,
      invoice.totals.extraDiscount,
      invoice.totals.extraDiscountType,
      invoice.totals.shippingCharges,
      invoice.invoice.currency
    );
    onChange({ ...invoice, taxes: newTaxes, totals: newTotals });
  };

  const handleExtraDiscountChange = (val: number, type: 'percentage' | 'fixed') => {
    const newTotals = calculateInvoiceTotals(
      invoice.items,
      invoice.taxes,
      val,
      type,
      invoice.totals.shippingCharges,
      invoice.invoice.currency
    );
    onChange({ ...invoice, totals: newTotals });
  };

  const handleShippingChange = (val: number) => {
    const newTotals = calculateInvoiceTotals(
      invoice.items,
      invoice.taxes,
      invoice.totals.extraDiscount,
      invoice.totals.extraDiscountType,
      val,
      invoice.invoice.currency
    );
    onChange({ ...invoice, totals: newTotals });
  };

  const hasErrors = validationErrors.some((v) => v.severity === 'error');

  return (
    <div className="space-y-6">
      {/* Top Review Header with Quick Action Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <h2 className="text-lg font-bold text-slate-900">Review & Edit Invoice Information</h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Verify all extracted details. Every field is editable and totals calculate instantly.
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={onPreview}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-all cursor-pointer"
          >
            <Eye className="w-4 h-4 text-slate-500" />
            <span>Live A4 Preview</span>
          </button>

          <button
            type="button"
            onClick={onGeneratePdf}
            disabled={isGeneratingPdf || hasErrors}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-indigo-200 transition-all cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{isGeneratingPdf ? 'Generating PDF...' : 'Generate PDF'}</span>
          </button>
        </div>
      </div>

      {/* Validation Warnings / Error Banner */}
      {validationErrors.length > 0 && (
        <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900 space-y-1.5">
          <div className="flex items-center gap-2 font-bold text-amber-800">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span>Please review these fields:</span>
          </div>
          <ul className="list-disc pl-5 space-y-0.5 text-[11px] text-amber-800">
            {validationErrors.map((v, i) => (
              <li key={i} className={v.severity === 'error' ? 'font-semibold text-rose-700' : ''}>
                {v.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 1. Seller & Client Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Seller Info Card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
              <User className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">Seller / Vendor Information</h3>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Seller / Vendor Name *</label>
              <input
                type="text"
                value={invoice.seller.name}
                onChange={(e) => handleSellerChange('name', e.target.value)}
                placeholder="e.g. Anand Kumar Mishra"
                className="w-full p-2.5 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-indigo-100 focus:outline-none"
              />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Business / Company Name</label>
              <input
                type="text"
                value={invoice.seller.businessName}
                onChange={(e) => handleSellerChange('businessName', e.target.value)}
                placeholder="e.g. Anand Kumar Mishra"
                className="w-full p-2.5 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-indigo-100 focus:outline-none"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Street Address</label>
              <input
                type="text"
                value={invoice.seller.address}
                onChange={(e) => handleSellerChange('address', e.target.value)}
                placeholder="House No. 177, B Block, Street No. 3, Vinay Nagar, Agwanpur"
                className="w-full p-2.5 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-indigo-100 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">City</label>
              <input
                type="text"
                value={invoice.seller.city}
                onChange={(e) => handleSellerChange('city', e.target.value)}
                placeholder="Faridabad"
                className="w-full p-2.5 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-indigo-100 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">State & Pincode</label>
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="text"
                  value={invoice.seller.state}
                  onChange={(e) => handleSellerChange('state', e.target.value)}
                  placeholder="Haryana"
                  className="w-full p-2.5 rounded-lg border border-slate-200 text-xs"
                />
                <input
                  type="text"
                  value={invoice.seller.pincode}
                  onChange={(e) => handleSellerChange('pincode', e.target.value)}
                  placeholder="121013"
                  className="w-full p-2.5 rounded-lg border border-slate-200 text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">GSTIN (Optional)</label>
              <input
                type="text"
                value={invoice.seller.gstin}
                onChange={(e) => handleSellerChange('gstin', e.target.value.toUpperCase())}
                placeholder="06ABCDE1234F1Z5 or blank"
                className="w-full p-2.5 rounded-lg border border-slate-200 text-xs uppercase"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">PAN (Optional)</label>
              <input
                type="text"
                value={invoice.seller.pan}
                onChange={(e) => handleSellerChange('pan', e.target.value.toUpperCase())}
                placeholder="ABCDE1234F or blank"
                className="w-full p-2.5 rounded-lg border border-slate-200 text-xs uppercase"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Email</label>
              <input
                type="email"
                value={invoice.seller.email}
                onChange={(e) => handleSellerChange('email', e.target.value)}
                placeholder="seller@domain.com"
                className="w-full p-2.5 rounded-lg border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Phone</label>
              <input
                type="text"
                value={invoice.seller.phone}
                onChange={(e) => handleSellerChange('phone', e.target.value)}
                placeholder="+91 9876543210"
                className="w-full p-2.5 rounded-lg border border-slate-200 text-xs"
              />
            </div>
          </div>
        </div>

        {/* Client Info Card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
              <Building className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">Client / Customer Information</h3>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="col-span-2">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Client / Company Name *</label>
              <input
                type="text"
                value={invoice.client.companyName}
                onChange={(e) => handleClientChange('companyName', e.target.value)}
                placeholder="e.g. LAULS PRIVATE LIMITED"
                className="w-full p-2.5 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-indigo-100 focus:outline-none"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Client Address</label>
              <input
                type="text"
                value={invoice.client.address}
                onChange={(e) => handleClientChange('address', e.target.value)}
                placeholder="33-B, Bata Hardware Road, NIT, Faridabad"
                className="w-full p-2.5 rounded-lg border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">City</label>
              <input
                type="text"
                value={invoice.client.city}
                onChange={(e) => handleClientChange('city', e.target.value)}
                placeholder="Faridabad"
                className="w-full p-2.5 rounded-lg border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">State & Pincode</label>
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="text"
                  value={invoice.client.state}
                  onChange={(e) => handleClientChange('state', e.target.value)}
                  placeholder="Haryana"
                  className="w-full p-2.5 rounded-lg border border-slate-200 text-xs"
                />
                <input
                  type="text"
                  value={invoice.client.pincode}
                  onChange={(e) => handleClientChange('pincode', e.target.value)}
                  placeholder="121001"
                  className="w-full p-2.5 rounded-lg border border-slate-200 text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Client GSTIN (Optional)</label>
              <input
                type="text"
                value={invoice.client.gstin}
                onChange={(e) => handleClientChange('gstin', e.target.value.toUpperCase())}
                placeholder="06XYZPA9876Q1Z2 or blank"
                className="w-full p-2.5 rounded-lg border border-slate-200 text-xs uppercase"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Client PAN (Optional)</label>
              <input
                type="text"
                value={invoice.client.pan}
                onChange={(e) => handleClientChange('pan', e.target.value.toUpperCase())}
                placeholder="XYZPA9876Q or blank"
                className="w-full p-2.5 rounded-lg border border-slate-200 text-xs uppercase"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Client Email</label>
              <input
                type="email"
                value={invoice.client.email}
                onChange={(e) => handleClientChange('email', e.target.value)}
                placeholder="client@company.com"
                className="w-full p-2.5 rounded-lg border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Client Phone</label>
              <input
                type="text"
                value={invoice.client.phone}
                onChange={(e) => handleClientChange('phone', e.target.value)}
                placeholder="Phone number"
                className="w-full p-2.5 rounded-lg border border-slate-200 text-xs"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 2. Invoice Meta Details Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100 mb-4">
          <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
            <Calendar className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">Invoice Information & Terms</h3>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Invoice Number *</label>
            <input
              type="text"
              value={invoice.invoice.invoiceNumber}
              onChange={(e) => handleInvoiceMetaChange('invoiceNumber', e.target.value)}
              placeholder="INV-2026-001"
              className="w-full p-2.5 rounded-lg border border-slate-200 text-xs font-mono font-bold text-slate-800"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Invoice Date *</label>
            <input
              type="date"
              value={invoice.invoice.invoiceDate}
              onChange={(e) => handleInvoiceMetaChange('invoiceDate', e.target.value)}
              className="w-full p-2.5 rounded-lg border border-slate-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Due Date</label>
            <input
              type="date"
              value={invoice.invoice.dueDate}
              onChange={(e) => handleInvoiceMetaChange('dueDate', e.target.value)}
              className="w-full p-2.5 rounded-lg border border-slate-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Currency</label>
            <select
              value={invoice.invoice.currency}
              onChange={(e) => handleInvoiceMetaChange('currency', e.target.value)}
              className="w-full p-2.5 rounded-lg border border-slate-200 text-xs font-semibold bg-white"
            >
              <option value="INR">INR (₹ - Indian Rupee)</option>
              <option value="USD">USD ($ - US Dollar)</option>
              <option value="EUR">EUR (€ - Euro)</option>
              <option value="GBP">GBP (£ - British Pound)</option>
              <option value="AED">AED (Dirham)</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">PO Number (Optional)</label>
            <input
              type="text"
              value={invoice.invoice.poNumber}
              onChange={(e) => handleInvoiceMetaChange('poNumber', e.target.value)}
              placeholder="PO-2026-99"
              className="w-full p-2.5 rounded-lg border border-slate-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Payment Terms</label>
            <input
              type="text"
              value={invoice.invoice.paymentTerms}
              onChange={(e) => handleInvoiceMetaChange('paymentTerms', e.target.value)}
              placeholder="Due on receipt / Net 15"
              className="w-full p-2.5 rounded-lg border border-slate-200 text-xs"
            />
          </div>
        </div>
      </div>

      {/* 3. Line Items Table Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
              <FileText className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">Line Items & Services</h3>
          </div>
          <button
            type="button"
            onClick={handleAddItem}
            className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Item</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                <th className="py-2.5 px-3">Description *</th>
                <th className="py-2.5 px-3 w-20 text-center">Qty *</th>
                <th className="py-2.5 px-3 w-24">Unit</th>
                <th className="py-2.5 px-3 w-28 text-right">Rate ({invoice.invoice.currencySymbol}) *</th>
                <th className="py-2.5 px-3 w-24 text-right">Disc</th>
                <th className="py-2.5 px-3 w-28 text-right">Amount</th>
                <th className="py-2.5 px-2 w-10 text-center"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invoice.items.map((item, idx) => (
                <tr key={item.id || idx} className="hover:bg-slate-50/50">
                  <td className="py-2.5 px-3">
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                      placeholder="e.g. Website Development"
                      className="w-full p-2 rounded-lg border border-slate-200 text-xs font-medium focus:ring-1 focus:ring-indigo-200"
                    />
                  </td>
                  <td className="py-2.5 px-3">
                    <input
                      type="number"
                      min="0.01"
                      step="any"
                      value={item.quantity}
                      onChange={(e) => handleItemChange(idx, 'quantity', parseFloat(e.target.value) || 0)}
                      className="w-full p-2 text-center rounded-lg border border-slate-200 text-xs"
                    />
                  </td>
                  <td className="py-2.5 px-3">
                    <input
                      type="text"
                      value={item.unit}
                      onChange={(e) => handleItemChange(idx, 'unit', e.target.value)}
                      placeholder="Nos"
                      className="w-full p-2 rounded-lg border border-slate-200 text-xs"
                    />
                  </td>
                  <td className="py-2.5 px-3">
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={item.rate}
                      onChange={(e) => handleItemChange(idx, 'rate', parseFloat(e.target.value) || 0)}
                      className="w-full p-2 text-right rounded-lg border border-slate-200 text-xs font-mono font-medium"
                    />
                  </td>
                  <td className="py-2.5 px-3">
                    <input
                      type="number"
                      min="0"
                      value={item.discount}
                      onChange={(e) => handleItemChange(idx, 'discount', parseFloat(e.target.value) || 0)}
                      placeholder="0"
                      className="w-full p-2 text-right rounded-lg border border-slate-200 text-xs font-mono"
                    />
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                    {invoice.invoice.currencySymbol} {item.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-2.5 px-2 text-center">
                    {invoice.items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(idx)}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50"
                        title="Delete line item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. Taxes & Totals Calculation Card */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tax Settings */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
              <Percent className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">Tax Settings & Additional Charges</h3>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">Tax Mode</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleTaxTypeChange('none')}
                  className={`p-2 rounded-lg border text-xs font-medium transition-all ${
                    invoice.taxes.taxType === 'none'
                      ? 'bg-indigo-600 text-white border-indigo-600 font-semibold'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  No Tax (0%)
                </button>
                <button
                  type="button"
                  onClick={() => handleTaxTypeChange('gst')}
                  className={`p-2 rounded-lg border text-xs font-medium transition-all ${
                    invoice.taxes.taxType === 'gst'
                      ? 'bg-indigo-600 text-white border-indigo-600 font-semibold'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  GST (CGST+SGST/IGST)
                </button>
                <button
                  type="button"
                  onClick={() => handleTaxTypeChange('vat')}
                  className={`p-2 rounded-lg border text-xs font-medium transition-all ${
                    invoice.taxes.taxType === 'vat'
                      ? 'bg-indigo-600 text-white border-indigo-600 font-semibold'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  VAT / Custom
                </button>
              </div>
            </div>

            {invoice.taxes.taxType === 'gst' && (
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-3">
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-800">
                    <input
                      type="radio"
                      name="gstType"
                      checked={invoice.taxes.gstType === 'intra'}
                      onChange={() => handleGstTypeChange('intra')}
                    />
                    <span>Intra-state (CGST + SGST)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-800">
                    <input
                      type="radio"
                      name="gstType"
                      checked={invoice.taxes.gstType === 'inter'}
                      onChange={() => handleGstTypeChange('inter')}
                    />
                    <span>Inter-state (IGST)</span>
                  </label>
                </div>

                {invoice.taxes.gstType === 'intra' ? (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-1">CGST Rate (%)</label>
                      <input
                        type="number"
                        value={invoice.taxes.cgstRate}
                        onChange={(e) => handleTaxRateChange('cgstRate', parseFloat(e.target.value) || 0)}
                        className="w-full p-2 rounded-lg border border-slate-200 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-1">SGST Rate (%)</label>
                      <input
                        type="number"
                        value={invoice.taxes.sgstRate}
                        onChange={(e) => handleTaxRateChange('sgstRate', parseFloat(e.target.value) || 0)}
                        className="w-full p-2 rounded-lg border border-slate-200 text-xs font-mono"
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="block text-[11px] text-slate-500 mb-1">IGST Rate (%)</label>
                    <input
                      type="number"
                      value={invoice.taxes.igstRate}
                      onChange={(e) => handleTaxRateChange('igstRate', parseFloat(e.target.value) || 0)}
                      className="w-full p-2 rounded-lg border border-slate-200 text-xs font-mono"
                    />
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Extra Discount ({invoice.invoice.currencySymbol})</label>
                <input
                  type="number"
                  min="0"
                  value={invoice.totals.extraDiscount}
                  onChange={(e) => handleExtraDiscountChange(parseFloat(e.target.value) || 0, 'fixed')}
                  placeholder="0"
                  className="w-full p-2.5 rounded-lg border border-slate-200 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Shipping / Extra Charges</label>
                <input
                  type="number"
                  min="0"
                  value={invoice.totals.shippingCharges}
                  onChange={(e) => handleShippingChange(parseFloat(e.target.value) || 0)}
                  placeholder="0"
                  className="w-full p-2.5 rounded-lg border border-slate-200 text-xs font-mono"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Calculated Totals Breakdown Card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between">
          <div className="space-y-2 text-xs">
            <h3 className="text-sm font-bold text-slate-900 pb-3 border-b border-slate-100">
              Strict Mathematical Summary
            </h3>
            <div className="flex justify-between py-1 text-slate-600">
              <span>Subtotal:</span>
              <span className="font-mono font-medium">
                {invoice.invoice.currencySymbol} {invoice.totals.subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>

            {invoice.totals.extraDiscountAmount > 0 && (
              <div className="flex justify-between py-1 text-emerald-600">
                <span>Extra Discount:</span>
                <span className="font-mono">
                  - {invoice.invoice.currencySymbol} {invoice.totals.extraDiscountAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>
            )}

            <div className="flex justify-between py-1 text-slate-600">
              <span>Taxable Base:</span>
              <span className="font-mono font-medium">
                {invoice.invoice.currencySymbol} {invoice.totals.taxableAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>

            {invoice.taxes.taxType === 'gst' && invoice.taxes.gstType === 'intra' && (
              <>
                <div className="flex justify-between py-1 text-slate-600">
                  <span>CGST ({invoice.taxes.cgstRate}%):</span>
                  <span className="font-mono">
                    {invoice.invoice.currencySymbol} {invoice.totals.cgstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between py-1 text-slate-600">
                  <span>SGST ({invoice.taxes.sgstRate}%):</span>
                  <span className="font-mono">
                    {invoice.invoice.currencySymbol} {invoice.totals.sgstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </>
            )}

            {(invoice.taxes.taxType === 'igst' || (invoice.taxes.taxType === 'gst' && invoice.taxes.gstType === 'inter')) && (
              <div className="flex justify-between py-1 text-slate-600">
                <span>IGST ({invoice.taxes.igstRate}%):</span>
                <span className="font-mono">
                  {invoice.invoice.currencySymbol} {invoice.totals.igstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>
            )}

            {invoice.totals.shippingCharges > 0 && (
              <div className="flex justify-between py-1 text-slate-600">
                <span>Shipping:</span>
                <span className="font-mono">
                  {invoice.invoice.currencySymbol} {invoice.totals.shippingCharges.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>
            )}

            {invoice.totals.roundOff !== 0 && (
              <div className="flex justify-between py-1 text-slate-400 text-[11px]">
                <span>Round off:</span>
                <span className="font-mono">{invoice.totals.roundOff}</span>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100">
            <div className="bg-slate-900 text-white p-3.5 rounded-xl flex justify-between items-center">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-slate-300 font-semibold block">Grand Total</span>
                <span className="text-xl font-bold font-mono text-emerald-400">
                  {invoice.invoice.currencySymbol} {invoice.totals.grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <CheckCircle2 className="w-6 h-6 text-emerald-400" />
            </div>
            <p className="text-[11px] italic text-slate-500 mt-2">
              <strong>Words:</strong> {invoice.totals.amountInWords}
            </p>
          </div>
        </div>
      </div>

      {/* 5. Payment & Bank Details Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
            <CreditCard className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">Payment & Bank Details</h3>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Account Holder Name</label>
            <input
              type="text"
              value={invoice.payment.accountName}
              onChange={(e) => handlePaymentChange('accountName', e.target.value)}
              placeholder="e.g. Anand Kumar Mishra"
              className="w-full p-2.5 rounded-lg border border-slate-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Bank Name</label>
            <input
              type="text"
              value={invoice.payment.bankName}
              onChange={(e) => handlePaymentChange('bankName', e.target.value)}
              placeholder="Kotak Mahindra Bank"
              className="w-full p-2.5 rounded-lg border border-slate-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Account Number</label>
            <input
              type="text"
              value={invoice.payment.accountNumber}
              onChange={(e) => handlePaymentChange('accountNumber', e.target.value)}
              placeholder="2348822993"
              className="w-full p-2.5 rounded-lg border border-slate-200 text-xs font-mono font-bold"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">IFSC Code</label>
            <input
              type="text"
              value={invoice.payment.ifsc}
              onChange={(e) => handlePaymentChange('ifsc', e.target.value.toUpperCase())}
              placeholder="KKBK0004587"
              className="w-full p-2.5 rounded-lg border border-slate-200 text-xs font-mono uppercase"
            />
          </div>
          <div className="col-span-2">
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">UPI ID (Instant Pay)</label>
            <input
              type="text"
              value={invoice.payment.upiId}
              onChange={(e) => handlePaymentChange('upiId', e.target.value)}
              placeholder="7703976645@kotakbank"
              className="w-full p-2.5 rounded-lg border border-slate-200 text-xs font-mono font-semibold text-indigo-700"
            />
          </div>
          <div className="col-span-2">
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Payment Link / SWIFT</label>
            <input
              type="text"
              value={invoice.payment.paymentLink}
              onChange={(e) => handlePaymentChange('paymentLink', e.target.value)}
              placeholder="https://pay.link/example or SWIFT"
              className="w-full p-2.5 rounded-lg border border-slate-200 text-xs"
            />
          </div>
        </div>
      </div>

      {/* 6. Notes & Terms */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <label className="block text-xs font-bold text-slate-900 mb-2">Customer Notes:</label>
          <textarea
            value={invoice.notes}
            onChange={(e) => onChange({ ...invoice, notes: e.target.value })}
            rows={3}
            placeholder="Thank you for your business..."
            className="w-full p-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-100"
          />
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <label className="block text-xs font-bold text-slate-900 mb-2">Terms & Conditions:</label>
          <textarea
            value={invoice.terms}
            onChange={(e) => onChange({ ...invoice, terms: e.target.value })}
            rows={3}
            placeholder="1. Payment is required within 7 days..."
            className="w-full p-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-100"
          />
        </div>
      </div>
    </div>
  );
};
