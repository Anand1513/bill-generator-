import React from 'react';
import { InvoiceData } from '@/lib/types';

interface TemplateProps {
  data: InvoiceData;
  primaryColor?: string;
  secondaryColor?: string;
}

export const SimpleFreelancerTemplate: React.FC<TemplateProps> = ({
  data,
  primaryColor = '#4f46e5',
}) => {
  const { seller, client, invoice, items, taxes, totals, payment, notes, terms, branding } = data;
  const currSym = invoice.currencySymbol || '₹';

  return (
    <div className="text-slate-800 text-xs font-sans leading-relaxed">
      {/* Header */}
      <div className="flex justify-between items-start pb-6 border-b border-indigo-100 mb-6">
        <div>
          {branding.logoUrl && (
            <img src={branding.logoUrl} alt="Logo" className="max-h-12 max-w-[150px] object-contain mb-2" />
          )}
          <h1 className="text-xl font-bold text-slate-900">{seller.name || seller.businessName}</h1>
          <p className="text-indigo-600 font-medium text-xs">Freelance Specialist / Consultant</p>
          <p className="text-slate-500 text-[11px] mt-1 whitespace-pre-line max-w-xs">{seller.address}</p>
          {seller.phone && <p className="text-slate-500 text-[11px]">Phone: {seller.phone}</p>}
        </div>

        <div className="text-right">
          <span className="inline-block px-3 py-1 bg-indigo-50 text-indigo-700 font-bold text-xs rounded mb-2">
            INVOICE
          </span>
          <p className="font-mono font-bold text-slate-900">#{invoice.invoiceNumber || 'INV-2026-001'}</p>
          <p className="text-slate-500 text-[11px] mt-1">Date: {invoice.invoiceDate}</p>
          {invoice.dueDate && <p className="text-slate-500 text-[11px]">Due: {invoice.dueDate}</p>}
        </div>
      </div>

      {/* Client */}
      <div className="bg-indigo-50/40 p-3.5 rounded-lg border border-indigo-50 mb-6">
        <span className="text-[10px] font-bold uppercase text-indigo-700 tracking-wider block mb-1">Invoice For</span>
        <h2 className="text-sm font-bold text-slate-900">{client.companyName || client.name}</h2>
        {client.address && <p className="text-xs text-slate-600 mt-0.5 whitespace-pre-line">{client.address}</p>}
      </div>

      {/* Services Table */}
      <table className="w-full text-xs text-left mb-6 border-collapse">
        <thead>
          <tr className="border-b border-slate-200 text-slate-500 font-semibold">
            <th className="py-2 pr-3">Service / Task</th>
            <th className="py-2 px-3 text-center w-16">Qty</th>
            <th className="py-2 px-3 text-right w-24">Rate ({currSym})</th>
            <th className="py-2 pl-3 text-right w-28">Amount ({currSym})</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {items.map((item, idx) => (
            <tr key={item.id || idx}>
              <td className="py-3 pr-3 font-medium text-slate-900">{item.description}</td>
              <td className="py-3 px-3 text-center text-slate-600">{item.quantity} {item.unit}</td>
              <td className="py-3 px-3 text-right font-mono text-slate-700">
                {Number(item.rate).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </td>
              <td className="py-3 pl-3 text-right font-mono font-bold text-slate-900">
                {Number(item.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Calculations & Quick Pay */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        <div className="bg-white border border-indigo-100 rounded-lg p-3 text-xs">
          <span className="font-bold text-indigo-700 text-[11px] block mb-1.5">Easy Payment Methods:</span>
          {payment.upiId && (
            <div className="mb-2 p-2 bg-indigo-50/60 rounded border border-indigo-100">
              <span className="text-[10px] text-indigo-600 font-semibold block">Instant UPI:</span>
              <p className="font-mono font-bold text-indigo-900">{payment.upiId}</p>
            </div>
          )}
          {payment.bankName && (
            <div className="space-y-0.5 text-[11px] text-slate-600">
              <p>Bank: {payment.bankName}</p>
              {payment.accountNumber && <p>A/C: <span className="font-mono">{payment.accountNumber}</span></p>}
              {payment.ifsc && <p>IFSC: <span className="font-mono">{payment.ifsc}</span></p>}
            </div>
          )}
        </div>

        <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs space-y-2">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal:</span>
            <span className="font-mono">{currSym} {totals.subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
          </div>
          {taxes.taxType === 'gst' && (
            <div className="flex justify-between text-slate-600">
              <span>GST ({taxes.igstRate || 18}%):</span>
              <span className="font-mono">{currSym} {totals.totalTax.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-slate-900 pt-2 border-t border-slate-200 text-sm">
            <span>Total:</span>
            <span className="font-mono text-indigo-700">{currSym} {totals.grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
          </div>
          <p className="text-[10px] italic text-slate-500 pt-1">{totals.amountInWords}</p>
        </div>
      </div>

      {/* Footer */}
      <div className="pt-4 border-t border-slate-100 flex justify-between items-end text-xs text-slate-500">
        <div>
          {notes && <p className="mb-0.5">{notes}</p>}
          <p className="text-[11px] text-slate-400">Thank you for your partnership!</p>
        </div>
        {branding.showSignature && (
          <div className="text-right">
            {branding.signatureUrl && <img src={branding.signatureUrl} alt="Signature" className="max-h-8 ml-auto mb-1" />}
            <p className="font-bold text-slate-800 text-xs">{branding.signatureName || seller.name}</p>
          </div>
        )}
      </div>
    </div>
  );
};
