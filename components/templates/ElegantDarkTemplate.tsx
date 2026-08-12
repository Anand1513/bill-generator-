import React from 'react';
import { InvoiceData } from '@/lib/types';

interface TemplateProps {
  data: InvoiceData;
  primaryColor?: string;
  secondaryColor?: string;
}

export const ElegantDarkTemplate: React.FC<TemplateProps> = ({
  data,
  primaryColor = '#0f172a',
}) => {
  const { seller, client, invoice, items, taxes, totals, payment, notes, terms, branding } = data;
  const currSym = invoice.currencySymbol || '₹';

  return (
    <div className="text-slate-800 text-xs font-sans leading-relaxed">
      {/* Dark Top Banner */}
      <div className="bg-slate-900 text-white p-6 rounded-t-lg mb-6 flex justify-between items-center">
        <div>
          {branding.logoUrl && (
            <img src={branding.logoUrl} alt="Logo" className="max-h-12 max-w-[160px] object-contain mb-2 brightness-200" />
          )}
          <h1 className="text-2xl font-bold tracking-tight text-white">
            {seller.businessName || seller.name || 'Company Name'}
          </h1>
          <p className="text-slate-400 text-xs mt-0.5">
            {seller.address}{seller.city ? `, ${seller.city}` : ''}{seller.pincode ? ` - ${seller.pincode}` : ''}
          </p>
        </div>

        <div className="text-right">
          <span className="text-xs uppercase tracking-widest text-slate-400 font-semibold block">INVOICE</span>
          <p className="text-xl font-mono font-bold text-white mt-0.5">#{invoice.invoiceNumber || 'INV-2026-001'}</p>
          <p className="text-xs text-slate-400 mt-1">Date: {invoice.invoiceDate}</p>
        </div>
      </div>

      {/* Bill To & Meta Grid */}
      <div className="grid grid-cols-3 gap-4 mb-6 bg-slate-50 p-4 rounded-lg border border-slate-200">
        <div className="col-span-2">
          <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block mb-1">INVOICED TO</span>
          <h2 className="text-sm font-bold text-slate-900">{client.companyName || client.name}</h2>
          <p className="text-xs text-slate-600 mt-0.5 whitespace-pre-line">{client.address}</p>
          <div className="text-[11px] text-slate-500 mt-1.5 space-x-2">
            {client.gstin && <span>GSTIN: <strong>{client.gstin}</strong></span>}
            {client.email && <span>Email: {client.email}</span>}
          </div>
        </div>

        <div className="text-right text-xs space-y-1 text-slate-600 border-l border-slate-200 pl-4">
          {invoice.dueDate && <p><span className="text-slate-400">Due Date:</span> <strong className="text-slate-800">{invoice.dueDate}</strong></p>}
          {invoice.poNumber && <p><span className="text-slate-400">PO #:</span> <strong className="text-slate-800">{invoice.poNumber}</strong></p>}
          <p><span className="text-slate-400">Currency:</span> <strong className="text-slate-800">{invoice.currency}</strong></p>
        </div>
      </div>

      {/* Items Table */}
      <div className="mb-6 rounded-lg overflow-hidden border border-slate-200">
        <table className="w-full text-xs text-left">
          <thead>
            <tr className="bg-slate-900 text-white">
              <th className="py-2.5 px-3 w-10 text-center font-medium">#</th>
              <th className="py-2.5 px-3 font-medium">Description</th>
              <th className="py-2.5 px-3 text-center w-16 font-medium">Qty</th>
              <th className="py-2.5 px-3 text-right w-24 font-medium">Rate ({currSym})</th>
              <th className="py-2.5 px-3 text-right w-28 font-medium">Total ({currSym})</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {items.map((item, idx) => (
              <tr key={item.id || idx}>
                <td className="py-3 px-3 text-center text-slate-400 font-mono">{idx + 1}</td>
                <td className="py-3 px-3 font-medium text-slate-900">{item.description}</td>
                <td className="py-3 px-3 text-center text-slate-700">{item.quantity} {item.unit}</td>
                <td className="py-3 px-3 text-right font-mono text-slate-700">
                  {Number(item.rate).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </td>
                <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                  {Number(item.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals & Payment */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        <div>
          <div className="bg-slate-50 border border-slate-200 rounded p-2.5 mb-3">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-0.5">Amount in words</span>
            <p className="text-xs font-semibold italic text-slate-800">{totals.amountInWords}</p>
          </div>

          {(payment.bankName || payment.upiId) && (
            <div className="border border-slate-200 rounded p-3 text-[11px] text-slate-600 bg-white">
              <span className="font-bold text-slate-900 uppercase tracking-wider text-[10px] block mb-1">Direct Deposit Details</span>
              {payment.accountName && <p>Name: {payment.accountName}</p>}
              {payment.bankName && <p>Bank: {payment.bankName}</p>}
              {payment.accountNumber && <p>A/C: <span className="font-mono font-bold">{payment.accountNumber}</span></p>}
              {payment.ifsc && <p>IFSC: <span className="font-mono font-bold">{payment.ifsc}</span></p>}
              {payment.upiId && <p className="text-indigo-600 font-bold mt-0.5">UPI: {payment.upiId}</p>}
            </div>
          )}
        </div>

        <div className="bg-slate-900 text-white rounded-lg p-4 space-y-2 text-xs flex flex-col justify-between">
          <div className="space-y-1.5 border-b border-slate-800 pb-3">
            <div className="flex justify-between text-slate-400">
              <span>Subtotal:</span>
              <span className="font-mono text-white">{currSym} {totals.subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
            </div>
            {taxes.taxType === 'gst' && (
              <div className="flex justify-between text-slate-400">
                <span>GST:</span>
                <span className="font-mono text-white">{currSym} {totals.totalTax.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
            )}
          </div>
          <div className="flex justify-between items-center text-sm font-bold pt-1">
            <span>Total Payable</span>
            <span className="font-mono text-lg text-emerald-400">{currSym} {totals.grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
          </div>
        </div>
      </div>

      {/* Footer & Signature */}
      <div className="flex justify-between items-end pt-4 border-t border-slate-200 text-xs">
        <div className="text-slate-500 text-[11px] max-w-sm">
          {notes && <p className="mb-1">{notes}</p>}
          {terms && <p className="text-[10px]">{terms}</p>}
        </div>
        {branding.showSignature && (
          <div className="text-right">
            {branding.signatureUrl && <img src={branding.signatureUrl} alt="Signature" className="max-h-10 ml-auto mb-1" />}
            <p className="font-bold text-slate-900 text-xs">{branding.signatureName || seller.name}</p>
            <p className="text-[10px] text-slate-400">Authorized Signatory</p>
          </div>
        )}
      </div>
    </div>
  );
};
