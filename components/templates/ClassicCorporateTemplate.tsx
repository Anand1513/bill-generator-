import React from 'react';
import { InvoiceData } from '@/lib/types';

interface TemplateProps {
  data: InvoiceData;
  primaryColor?: string;
  secondaryColor?: string;
}

export const ClassicCorporateTemplate: React.FC<TemplateProps> = ({
  data,
  primaryColor = '#1e293b',
}) => {
  const { seller, client, invoice, items, taxes, totals, payment, notes, terms, branding } = data;
  const currSym = invoice.currencySymbol || '₹';

  return (
    <div className="text-slate-900 text-xs font-serif leading-relaxed">
      {/* Top Header */}
      <div className="border-b-2 border-slate-900 pb-4 mb-5">
        <div className="flex justify-between items-start">
          <div>
            {branding.logoUrl && (
              <img
                src={branding.logoUrl}
                alt="Logo"
                className="max-h-14 max-w-[180px] object-contain mb-2"
              />
            )}
            <h1 className="text-2xl font-bold uppercase tracking-tight text-slate-900 font-sans">
              {seller.businessName || seller.name || 'Company Name'}
            </h1>
            <p className="text-slate-600 text-xs mt-0.5 whitespace-pre-line font-sans">
              {seller.address}
              {seller.city ? `, ${seller.city}` : ''}
              {seller.state ? `, ${seller.state}` : ''}
              {seller.pincode ? ` - ${seller.pincode}` : ''}
            </p>
            <div className="text-[11px] text-slate-600 mt-1 font-sans space-x-3">
              {seller.phone && <span>Tel: {seller.phone}</span>}
              {seller.email && <span>Email: {seller.email}</span>}
              {seller.gstin && <span>GSTIN: <strong>{seller.gstin}</strong></span>}
            </div>
          </div>

          <div className="text-right">
            <h2 className="text-3xl font-extrabold uppercase tracking-widest text-slate-900 font-sans">
              INVOICE
            </h2>
            <p className="font-mono text-sm font-bold text-slate-800 mt-1">
              #{invoice.invoiceNumber || 'INV-2026-001'}
            </p>
            <div className="text-xs text-slate-600 mt-2 font-sans space-y-0.5">
              <p>Date: <span className="font-semibold text-slate-800">{invoice.invoiceDate}</span></p>
              {invoice.dueDate && <p>Due: <span className="font-semibold text-slate-800">{invoice.dueDate}</span></p>}
              {invoice.poNumber && <p>PO #: <span className="font-semibold text-slate-800">{invoice.poNumber}</span></p>}
            </div>
          </div>
        </div>
      </div>

      {/* Bill To Info */}
      <div className="grid grid-cols-2 gap-4 border border-slate-300 p-3 mb-5 bg-slate-50/40">
        <div>
          <span className="font-sans font-bold text-[10px] text-slate-500 uppercase tracking-wider block mb-1">
            INVOICE TO:
          </span>
          <h3 className="font-sans font-bold text-sm text-slate-900">
            {client.companyName || client.name || 'Client Name'}
          </h3>
          <p className="text-slate-600 text-xs mt-0.5 whitespace-pre-line font-sans">
            {client.address}
            {client.city ? `, ${client.city}` : ''}
            {client.state ? `, ${client.state}` : ''}
            {client.pincode ? ` - ${client.pincode}` : ''}
          </p>
          <div className="text-[11px] text-slate-600 mt-1 font-sans space-y-0.5">
            {client.gstin && <p>GSTIN: <strong>{client.gstin}</strong></p>}
            {client.email && <p>Email: {client.email}</p>}
          </div>
        </div>

        {client.shippingAddress && (
          <div>
            <span className="font-sans font-bold text-[10px] text-slate-500 uppercase tracking-wider block mb-1">
              SHIP TO:
            </span>
            <p className="text-slate-600 text-xs font-sans whitespace-pre-line">{client.shippingAddress}</p>
          </div>
        )}
      </div>

      {/* Table */}
      <table className="w-full border-collapse border border-slate-400 text-xs mb-5 font-sans">
        <thead>
          <tr className="bg-slate-800 text-white">
            <th className="border border-slate-400 py-2 px-2 text-center w-8">#</th>
            <th className="border border-slate-400 py-2 px-3 text-left">ITEM & DESCRIPTION</th>
            <th className="border border-slate-400 py-2 px-2 text-center w-14">QTY</th>
            <th className="border border-slate-400 py-2 px-3 text-right w-24">RATE ({currSym})</th>
            <th className="border border-slate-400 py-2 px-3 text-right w-28">AMOUNT ({currSym})</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, idx) => (
            <tr key={item.id || idx} className="border-b border-slate-300">
              <td className="border-r border-slate-300 py-2 px-2 text-center text-slate-500 font-mono">{idx + 1}</td>
              <td className="border-r border-slate-300 py-2 px-3 font-medium text-slate-800">{item.description}</td>
              <td className="border-r border-slate-300 py-2 px-2 text-center text-slate-700">{item.quantity} {item.unit}</td>
              <td className="border-r border-slate-300 py-2 px-3 text-right font-mono text-slate-800">
                {Number(item.rate).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </td>
              <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                {Number(item.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals and Bank */}
      <div className="grid grid-cols-2 gap-6 mb-5 font-sans">
        <div className="border border-slate-300 p-3 rounded bg-slate-50/50 text-xs">
          <p className="font-bold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
            Amount In Words:
          </p>
          <p className="font-serif italic font-semibold text-slate-800 mb-3">
            {totals.amountInWords}
          </p>

          {(payment.bankName || payment.upiId) && (
            <div className="border-t border-slate-200 pt-2 mt-2 space-y-0.5 text-slate-600 text-[11px]">
              <p className="font-bold text-slate-800 text-xs">Bank Transfer Details:</p>
              {payment.bankName && <p>Bank: {payment.bankName}</p>}
              {payment.accountNumber && <p>A/C: <span className="font-mono font-bold">{payment.accountNumber}</span></p>}
              {payment.ifsc && <p>IFSC: <span className="font-mono font-bold">{payment.ifsc}</span></p>}
              {payment.upiId && <p>UPI: <span className="font-mono font-bold">{payment.upiId}</span></p>}
            </div>
          )}
        </div>

        <div className="border border-slate-400 p-3 bg-white text-xs">
          <div className="space-y-1">
            <div className="flex justify-between text-slate-700">
              <span>Subtotal:</span>
              <span className="font-mono font-medium">{currSym} {totals.subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
            </div>
            {taxes.taxType === 'gst' && (
              <div className="flex justify-between text-slate-700">
                <span>GST:</span>
                <span className="font-mono font-medium">{currSym} {totals.totalTax.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
            )}
            <div className="border-t-2 border-slate-900 pt-2 mt-2 flex justify-between font-bold text-slate-900 text-sm">
              <span>TOTAL DUE:</span>
              <span className="font-mono">{currSym} {totals.grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer / Signature */}
      <div className="flex justify-between items-end pt-4 border-t border-slate-300 text-xs font-sans">
        <div className="text-slate-500 text-[11px] max-w-sm">
          {notes && <p className="italic mb-1">{notes}</p>}
          {terms && <p>{terms}</p>}
        </div>
        {branding.showSignature && (
          <div className="text-center">
            {branding.signatureUrl ? (
              <img src={branding.signatureUrl} alt="Signature" className="max-h-12 mx-auto mb-1" />
            ) : (
              <div className="w-36 border-b border-slate-400 mb-1" />
            )}
            <p className="font-bold text-slate-800">{branding.signatureName || seller.name || 'Authorized Signatory'}</p>
          </div>
        )}
      </div>
    </div>
  );
};
