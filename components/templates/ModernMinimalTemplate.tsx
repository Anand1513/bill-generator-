import React from 'react';
import { InvoiceData } from '@/lib/types';

interface TemplateProps {
  data: InvoiceData;
  primaryColor?: string;
  secondaryColor?: string;
}

export const ModernMinimalTemplate: React.FC<TemplateProps> = ({
  data,
  primaryColor = '#0f172a',
}) => {
  const { seller, client, invoice, items, taxes, totals, payment, notes, terms, branding } = data;
  const currSym = invoice.currencySymbol || '₹';

  return (
    <div className="text-slate-900 text-xs font-sans leading-relaxed tracking-tight">
      {/* Header */}
      <div className="flex justify-between items-start mb-8 pb-6 border-b border-slate-100">
        <div>
          {branding.logoUrl && (
            <img src={branding.logoUrl} alt="Logo" className="max-h-12 max-w-[160px] object-contain mb-3" />
          )}
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            {seller.businessName || seller.name || 'Company'}
          </h1>
          <p className="text-slate-500 text-xs mt-0.5 whitespace-pre-line max-w-xs">
            {seller.address}
            {seller.city ? `, ${seller.city}` : ''}
            {seller.state ? `, ${seller.state}` : ''}
            {seller.pincode ? ` - ${seller.pincode}` : ''}
          </p>
          <div className="text-[11px] text-slate-400 mt-2 space-y-0.5">
            {seller.email && <p>{seller.email}</p>}
            {seller.phone && <p>{seller.phone}</p>}
            {seller.gstin && <p>GSTIN: <span className="text-slate-700 font-medium">{seller.gstin}</span></p>}
          </div>
        </div>

        <div className="text-right">
          <span className="text-xs uppercase tracking-widest text-slate-400 font-semibold block mb-1">
            Invoice
          </span>
          <p className="text-lg font-mono font-bold text-slate-900">
            #{invoice.invoiceNumber || 'INV-2026-001'}
          </p>
          <div className="text-xs text-slate-500 mt-2 space-y-0.5">
            <p>Issued: <span className="text-slate-800 font-medium">{invoice.invoiceDate}</span></p>
            {invoice.dueDate && <p>Due: <span className="text-slate-800 font-medium">{invoice.dueDate}</span></p>}
            {invoice.poNumber && <p>PO: <span className="text-slate-800 font-medium">{invoice.poNumber}</span></p>}
          </div>
        </div>
      </div>

      {/* Client Section */}
      <div className="mb-8">
        <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-1">
          Billed To
        </span>
        <h2 className="text-sm font-bold text-slate-900">
          {client.companyName || client.name || 'Client Name'}
        </h2>
        {client.address && (
          <p className="text-xs text-slate-500 mt-0.5 whitespace-pre-line max-w-sm">
            {client.address}
            {client.city ? `, ${client.city}` : ''}
            {client.state ? `, ${client.state}` : ''}
            {client.pincode ? ` - ${client.pincode}` : ''}
          </p>
        )}
        {client.gstin && <p className="text-xs text-slate-500 mt-1">GSTIN: <span className="font-semibold text-slate-700">{client.gstin}</span></p>}
      </div>

      {/* Table */}
      <table className="w-full text-xs text-left mb-8">
        <thead>
          <tr className="border-b border-slate-200 text-slate-400 text-[11px] uppercase tracking-wider">
            <th className="py-2.5 pr-4">Description</th>
            <th className="py-2.5 px-3 text-center w-16">Qty</th>
            <th className="py-2.5 px-3 text-right w-24">Rate</th>
            <th className="py-2.5 pl-4 text-right w-28">Amount</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {items.map((item, idx) => (
            <tr key={item.id || idx}>
              <td className="py-3.5 pr-4">
                <p className="font-medium text-slate-900">{item.description}</p>
              </td>
              <td className="py-3.5 px-3 text-center text-slate-600 font-medium">
                {item.quantity} {item.unit}
              </td>
              <td className="py-3.5 px-3 text-right text-slate-700 font-mono">
                {currSym} {Number(item.rate).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </td>
              <td className="py-3.5 pl-4 text-right font-mono font-bold text-slate-900">
                {currSym} {Number(item.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Bottom Summary */}
      <div className="flex justify-between items-start gap-8 pt-4 border-t border-slate-100 mb-8">
        <div className="flex-1 text-xs">
          <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">
            Amount In Words
          </p>
          <p className="text-slate-700 font-medium italic mb-4">
            {totals.amountInWords}
          </p>

          {(payment.bankName || payment.upiId) && (
            <div className="bg-slate-50/70 p-3 rounded-lg border border-slate-100 space-y-1 text-[11px] text-slate-600">
              <span className="font-bold text-slate-800 block text-xs mb-1">Payment Method:</span>
              {payment.bankName && <p>Bank: {payment.bankName} (A/C: {payment.accountNumber})</p>}
              {payment.ifsc && <p>IFSC: {payment.ifsc}</p>}
              {payment.upiId && <p>UPI: <span className="font-bold text-slate-900">{payment.upiId}</span></p>}
            </div>
          )}
        </div>

        <div className="w-60 text-xs space-y-1.5">
          <div className="flex justify-between text-slate-500">
            <span>Subtotal</span>
            <span className="font-mono text-slate-800">{currSym} {totals.subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
          </div>
          {taxes.taxType === 'gst' && (
            <div className="flex justify-between text-slate-500">
              <span>GST</span>
              <span className="font-mono text-slate-800">{currSym} {totals.totalTax.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
            </div>
          )}
          <div className="flex justify-between pt-2 border-t border-slate-200 text-sm font-bold text-slate-900">
            <span>Total</span>
            <span className="font-mono">{currSym} {totals.grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex justify-between items-end text-slate-400 text-[11px] pt-4 border-t border-slate-100">
        <div>
          {notes && <p className="text-slate-600 mb-1">{notes}</p>}
          <p>Thank you for your business.</p>
        </div>
        {branding.showSignature && (
          <div className="text-right">
            {branding.signatureUrl && (
              <img src={branding.signatureUrl} alt="Signature" className="max-h-10 ml-auto mb-1" />
            )}
            <p className="font-bold text-slate-800 text-xs">{branding.signatureName || seller.name}</p>
          </div>
        )}
      </div>
    </div>
  );
};
