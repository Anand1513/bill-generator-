import React from 'react';
import { InvoiceData } from '@/lib/types';
import { formatLongDate } from '@/lib/dateUtils';

interface TemplateProps {
  data: InvoiceData;
  primaryColor?: string;
  secondaryColor?: string;
}

export const ProfessionalBlueTemplate: React.FC<TemplateProps> = ({
  data,
  primaryColor = '#16325c',
}) => {
  const { seller, client, invoice, items, taxes, totals, payment, notes, branding } = data;
  const currSym = invoice.currencySymbol || '₹';

  const formattedInvoiceDate = formatLongDate(invoice.invoiceDate);
  const formattedDueDate = invoice.dueDate ? formatLongDate(invoice.dueDate) : '';
  const formattedPoDate = invoice.poDate ? formatLongDate(invoice.poDate) : '';

  return (
    <div className="flex flex-col w-full text-slate-900 text-[13px] font-sans leading-normal select-text box-border bg-white">
      {/* Content */}
      <div className="space-y-4">
        {/* 1. Top Header */}
        <div className="flex justify-between items-start pt-1 pb-1">
          <div>
            {branding.logoUrl && (
              <img
                src={branding.logoUrl}
                alt="Logo"
                className="max-h-14 max-w-[180px] object-contain mb-2"
              />
            )}
            <h1 className="text-base font-black uppercase tracking-wider text-slate-900">
              {seller.businessName || seller.name || 'ANAND KUMAR MISHRA'}
            </h1>
            <p className="text-slate-700 text-xs mt-1 leading-relaxed max-w-sm whitespace-pre-line">
              {seller.address || 'House No. 177, B Block, Street No. 3,\nVinay Nagar, Agwanpur, Faridabad,\nHaryana - 121013'}
            </p>
            {(seller.email || seller.phone || seller.pan || seller.gstin) && (
              <div className="text-xs text-slate-600 mt-1 space-y-0.5">
                {seller.email && <p>Email: <span className="text-slate-800">{seller.email}</span></p>}
                {seller.phone && <p>Phone: <span className="text-slate-800">{seller.phone}</span></p>}
                {seller.pan && <p>PAN: <span className="font-bold text-slate-900">{seller.pan}</span></p>}
                {seller.gstin && <p>GSTIN: <span className="font-bold text-slate-900">{seller.gstin}</span></p>}
              </div>
            )}
          </div>

          <div className="text-right">
            <h2 className="text-3xl font-black tracking-tight text-slate-900 uppercase">
              INVOICE
            </h2>
            <div className="text-xs text-slate-800 mt-2 space-y-1">
              <p>
                <span className="font-bold">Invoice No.:</span>{' '}
                <span className="font-mono font-bold text-slate-900">{invoice.invoiceNumber || 'INV-2026-0812-001'}</span>
              </p>
              <p>
                <span className="font-bold">Invoice Date:</span>{' '}
                <span>{formattedInvoiceDate || '12 August 2026'}</span>
              </p>
              {formattedDueDate && (
                <p>
                  <span className="font-bold">Due Date:</span>{' '}
                  <span>{formattedDueDate}</span>
                </p>
              )}
            </div>
          </div>
        </div>

        {/* 2. Bill To & Reference 2-Column Banner */}
        <div className="rounded-xs overflow-hidden border border-slate-300">
          <div className="grid grid-cols-2 text-white font-bold text-xs uppercase tracking-wider" style={{ backgroundColor: primaryColor }}>
            <div className="py-2 px-3 border-r border-slate-400/40">BILL TO</div>
            <div className="py-2 px-3">REFERENCE</div>
          </div>

          <div className="grid grid-cols-2 text-xs bg-white">
            {/* Left: Bill To */}
            <div className="p-3 border-r border-slate-300 space-y-1">
              <p className="font-bold text-slate-900 uppercase text-[13px]">
                {client.companyName || client.name || 'LAULS PRIVATE LIMITED'}
              </p>
              <p className="text-slate-700 text-xs whitespace-pre-line leading-relaxed">
                {client.address || '33-B, Bata Hardware Road\nNIT, Faridabad, Haryana - 121001'}
              </p>
              {client.gstin && (
                <p className="text-xs text-slate-800 pt-0.5">
                  <span className="font-bold">GSTIN:</span> {client.gstin}
                </p>
              )}
              {client.pan && (
                <p className="text-xs text-slate-800">
                  <span className="font-bold">PAN:</span> {client.pan}
                </p>
              )}
            </div>

            {/* Right: Reference */}
            <div className="p-3 space-y-1 text-xs">
              <p>
                <span className="font-bold text-slate-800">Purchase Order:</span>{' '}
                <span className="font-mono">{invoice.poNumber || 'PO/26-27/0002'}</span>
              </p>
              <p>
                <span className="font-bold text-slate-800">PO Date:</span>{' '}
                <span>{formattedPoDate || '09 April 2026'}</span>
              </p>
              <p className="leading-relaxed">
                <span className="font-bold text-slate-800">Service:</span>{' '}
                <span className="text-slate-800">
                  {items[0]?.description || 'Search Engine Optimization of Website (Yearly)'}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* 3. Items Table */}
        <div className="border border-slate-300 rounded-xs overflow-hidden">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="text-white text-xs font-bold" style={{ backgroundColor: primaryColor }}>
                <th className="py-2.5 px-3 w-12 text-center border-r border-slate-400/40">#</th>
                <th className="py-2.5 px-3.5 border-r border-slate-400/40">Description</th>
                <th className="py-2.5 px-3 w-16 text-center border-r border-slate-400/40">Qty</th>
                <th className="py-2.5 px-3.5 w-32 text-right border-r border-slate-400/40">Rate ({currSym})</th>
                <th className="py-2.5 px-3.5 w-32 text-right">Amount ({currSym})</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {items.map((item, idx) => (
                <tr key={item.id || idx}>
                  <td className="py-3 px-3 text-center text-slate-700 font-mono border-r border-slate-200">
                    {idx + 1}
                  </td>
                  <td className="py-3 px-3.5 font-medium text-slate-900 border-r border-slate-200 leading-relaxed">
                    {item.description}
                  </td>
                  <td className="py-3 px-3 text-center text-slate-800 font-medium border-r border-slate-200">
                    {item.quantity}
                  </td>
                  <td className="py-3 px-3.5 text-right font-mono text-slate-800 border-r border-slate-200">
                    {Number(item.rate).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-3 px-3.5 text-right font-mono font-bold text-slate-900">
                    {Number(item.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 4. Totals Breakdown */}
        <div className="flex justify-end pr-1">
          <div className="w-80 text-xs space-y-1">
            <div className="flex justify-between py-0.5 text-slate-700">
              <span className="font-semibold text-xs">Subtotal</span>
              <span className="font-mono font-medium text-xs">
                {currSym} {totals.subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>

            {totals.extraDiscountAmount > 0 && (
              <div className="flex justify-between py-0.5 text-emerald-700">
                <span className="font-semibold">Discount</span>
                <span className="font-mono font-medium">
                  - {currSym} {totals.extraDiscountAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>
            )}

            {taxes.taxType === 'gst' ? (
              taxes.gstType === 'intra' ? (
                <>
                  <div className="flex justify-between py-0.5 text-slate-700">
                    <span>CGST ({taxes.cgstRate}%):</span>
                    <span className="font-mono">
                      {currSym} {totals.cgstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div className="flex justify-between py-0.5 text-slate-700">
                    <span>SGST ({taxes.sgstRate}%):</span>
                    <span className="font-mono">
                      {currSym} {totals.sgstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </>
              ) : (
                <div className="flex justify-between py-0.5 text-slate-700">
                  <span className="font-semibold">IGST ({taxes.igstRate}%):</span>
                  <span className="font-mono">
                    {currSym} {totals.igstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              )
            ) : (
              <div className="flex justify-between py-0.5 text-slate-700">
                <span className="font-semibold text-xs">GST</span>
                <span className="font-mono font-medium text-xs">{currSym} 0.00</span>
              </div>
            )}

            {totals.shippingCharges > 0 && (
              <div className="flex justify-between py-0.5 text-slate-700">
                <span className="font-semibold">Shipping:</span>
                <span className="font-mono">
                  {currSym} {totals.shippingCharges.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>
            )}

            {/* Total Amount Due */}
            <div className="flex justify-between pt-2 border-t-2 border-slate-900 text-xs font-black text-slate-900">
              <span className="text-[13px] font-bold">Total Amount Due</span>
              <span className="font-mono text-sm font-bold">
                {currSym} {totals.grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </div>

        {/* 5. Amount in Words */}
        <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-0.5">
            AMOUNT IN WORDS
          </span>
          <p className="text-xs font-bold text-slate-900">
            {totals.amountInWords || 'Rupees Fifteen Thousand Only'}
          </p>
        </div>

        {/* 6. Payment Details */}
        <div className="border border-slate-300 rounded-xs overflow-hidden">
          <div className="py-2 px-3 text-white font-bold text-xs uppercase tracking-wider" style={{ backgroundColor: primaryColor }}>
            PAYMENT DETAILS
          </div>
          <div className="p-3 bg-white space-y-1 text-xs">
            <p>
              <span className="font-bold text-slate-800">Account Name:</span>{' '}
              <span className="text-slate-900">{payment.accountName || seller.name || 'Anand Kumar Mishra'}</span>
            </p>
            <p>
              <span className="font-bold text-slate-800">Bank:</span>{' '}
              <span className="text-slate-900">{payment.bankName || 'Kotak Mahindra Bank'}</span>
            </p>
            <p>
              <span className="font-bold text-slate-800">A/c No.:</span>{' '}
              <span className="font-mono font-bold text-slate-900">{payment.accountNumber || '2348822993'}</span>
            </p>
            <p>
              <span className="font-bold text-slate-800">IFSC:</span>{' '}
              <span className="font-mono font-bold text-slate-900">{payment.ifsc || 'KKBK0004587'}</span>
            </p>
            {payment.branch && (
              <p>
                <span className="font-bold text-slate-800">Branch:</span>{' '}
                <span className="text-slate-900">{payment.branch}</span>
              </p>
            )}
            {payment.upiId && (
              <p>
                <span className="font-bold text-slate-800">UPI ID:</span>{' '}
                <span className="font-mono font-bold text-slate-900">{payment.upiId}</span>
              </p>
            )}
          </div>
        </div>

        {/* 7. Notes Box */}
        <div className="bg-slate-50 border border-slate-200 p-3 rounded-xs">
          <span className="text-xs font-bold text-slate-900 block mb-1">
            Notes
          </span>
          <div className="text-xs text-slate-700 space-y-0.5 whitespace-pre-line leading-relaxed">
            {notes || (
              <>
                <p>1. This invoice is for the pending SEO payment of ₹15,000 under the referenced purchase order.</p>
                <p>2. GST has not been charged on this invoice, as instructed by the vendor.</p>
                <p>3. Payment may be made using the bank/UPI details provided above.</p>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 8. Sign-off / Signature Footer (Anchored to the bottom of the page) */}
      {branding.showSignature && (
        <div className="pt-6 pb-2">
          <p className="font-bold text-xs text-slate-900 mb-8">
            For {seller.businessName || seller.name || 'ANAND KUMAR MISHRA'}
          </p>
          {branding.signatureUrl && (
            <img src={branding.signatureUrl} alt="Signature" className="max-h-10 mb-1" />
          )}
          <p className="text-xs text-slate-700 font-semibold">
            {branding.signatureDesignation || 'Authorized Signature'}
          </p>
        </div>
      )}
    </div>
  );
};
