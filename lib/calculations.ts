import { InvoiceData, InvoiceTotals, LineItem, TaxSettings, ValidationIssue } from './types';
import { convertAmountToWords } from './numberToWords';

/**
 * Calculates a single line item's amount
 */
export function calculateLineItemAmount(item: LineItem): number {
  const qty = Number(item.quantity) || 0;
  const rate = Number(item.rate) || 0;
  const rawTotal = qty * rate;

  let discountVal = 0;
  if (item.discountType === 'percentage') {
    discountVal = (rawTotal * (Number(item.discount) || 0)) / 100;
  } else {
    discountVal = Number(item.discount) || 0;
  }

  const net = Math.max(0, rawTotal - discountVal);
  return Math.round(net * 100) / 100;
}

/**
 * Calculates all invoice totals strictly and programmatically
 */
export function calculateInvoiceTotals(
  items: LineItem[],
  taxes: TaxSettings,
  extraDiscount: number = 0,
  extraDiscountType: 'percentage' | 'fixed' = 'fixed',
  shippingCharges: number = 0,
  currency: string = 'INR'
): InvoiceTotals {
  let subtotal = 0;
  let itemDiscounts = 0;

  items.forEach((item) => {
    const qty = Number(item.quantity) || 0;
    const rate = Number(item.rate) || 0;
    const rawTotal = qty * rate;
    let disc = 0;
    if (item.discountType === 'percentage') {
      disc = (rawTotal * (Number(item.discount) || 0)) / 100;
    } else {
      disc = Number(item.discount) || 0;
    }
    itemDiscounts += disc;
    subtotal += Math.max(0, rawTotal - disc);
  });

  subtotal = Math.round(subtotal * 100) / 100;

  // Extra invoice-level discount
  let extraDiscountAmount = 0;
  if (extraDiscountType === 'percentage') {
    extraDiscountAmount = (subtotal * (Number(extraDiscount) || 0)) / 100;
  } else {
    extraDiscountAmount = Number(extraDiscount) || 0;
  }
  extraDiscountAmount = Math.min(subtotal, Math.round(extraDiscountAmount * 100) / 100);

  const taxableAmount = Math.max(0, Math.round((subtotal - extraDiscountAmount) * 100) / 100);

  let cgstAmount = 0;
  let sgstAmount = 0;
  let igstAmount = 0;
  let vatAmount = 0;
  let customTaxAmount = 0;
  let totalTax = 0;

  if (taxes.taxType === 'gst') {
    if (taxes.gstType === 'intra') {
      const cgstRate = Number(taxes.cgstRate) || 0;
      const sgstRate = Number(taxes.sgstRate) || 0;
      cgstAmount = Math.round(((taxableAmount * cgstRate) / 100) * 100) / 100;
      sgstAmount = Math.round(((taxableAmount * sgstRate) / 100) * 100) / 100;
      totalTax = cgstAmount + sgstAmount;
    } else {
      const igstRate = Number(taxes.igstRate) || 0;
      igstAmount = Math.round(((taxableAmount * igstRate) / 100) * 100) / 100;
      totalTax = igstAmount;
    }
  } else if (taxes.taxType === 'igst') {
    const igstRate = Number(taxes.igstRate) || 0;
    igstAmount = Math.round(((taxableAmount * igstRate) / 100) * 100) / 100;
    totalTax = igstAmount;
  } else if (taxes.taxType === 'vat') {
    const vatRate = Number(taxes.vatRate) || 0;
    vatAmount = Math.round(((taxableAmount * vatRate) / 100) * 100) / 100;
    totalTax = vatAmount;
  } else if (taxes.taxType === 'custom') {
    const customRate = Number(taxes.customTaxRate) || 0;
    customTaxAmount = Math.round(((taxableAmount * customRate) / 100) * 100) / 100;
    totalTax = customTaxAmount;
  }

  const shipping = Number(shippingCharges) || 0;
  const rawGrandTotal = taxableAmount + totalTax + shipping;
  const grandTotal = Math.round(rawGrandTotal * 100) / 100;
  const roundOff = Math.round((Math.round(grandTotal) - grandTotal) * 100) / 100;

  const words = convertAmountToWords(grandTotal, currency);

  return {
    subtotal,
    itemDiscounts: Math.round(itemDiscounts * 100) / 100,
    extraDiscount,
    extraDiscountType,
    extraDiscountAmount,
    taxableAmount,
    cgstAmount,
    sgstAmount,
    igstAmount,
    vatAmount,
    customTaxAmount,
    totalTax: Math.round(totalTax * 100) / 100,
    shippingCharges: shipping,
    roundOff,
    grandTotal,
    amountInWords: words,
  };
}

/**
 * Validates invoice data without inventing missing fields
 */
export function validateInvoice(data: InvoiceData): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (!data.seller.name?.trim() && !data.seller.businessName?.trim()) {
    issues.push({
      field: 'seller.name',
      message: 'Seller / Vendor Name is missing.',
      severity: 'error',
    });
  }

  if (!data.client.name?.trim() && !data.client.companyName?.trim()) {
    issues.push({
      field: 'client.name',
      message: 'Client / Company Name is missing.',
      severity: 'error',
    });
  }

  if (!data.invoice.invoiceNumber?.trim()) {
    issues.push({
      field: 'invoice.invoiceNumber',
      message: 'Invoice number is missing.',
      severity: 'error',
    });
  }

  if (!data.invoice.invoiceDate?.trim()) {
    issues.push({
      field: 'invoice.invoiceDate',
      message: 'Invoice date is missing.',
      severity: 'error',
    });
  }

  if (!data.items || data.items.length === 0) {
    issues.push({
      field: 'items',
      message: 'At least one line item is required.',
      severity: 'error',
    });
  } else {
    data.items.forEach((item, index) => {
      if (!item.description?.trim()) {
        issues.push({
          field: `items[${index}].description`,
          message: `Item #${index + 1} has no description.`,
          severity: 'warning',
        });
      }
      if (item.quantity <= 0) {
        issues.push({
          field: `items[${index}].quantity`,
          message: `Item #${index + 1} quantity must be greater than zero.`,
          severity: 'error',
        });
      }
      if (item.rate < 0) {
        issues.push({
          field: `items[${index}].rate`,
          message: `Item #${index + 1} rate cannot be negative.`,
          severity: 'error',
        });
      }
    });
  }

  if (data.totals.grandTotal <= 0) {
    issues.push({
      field: 'totals.grandTotal',
      message: 'Grand total amount must be greater than zero.',
      severity: 'warning',
    });
  }

  // Non-intrusive warnings for optional items (without inventing)
  if (!data.seller.address?.trim()) {
    issues.push({
      field: 'seller.address',
      message: 'Seller address not provided (will be omitted on invoice).',
      severity: 'warning',
    });
  }

  if (!data.payment.bankName && !data.payment.upiId && !data.payment.accountNumber) {
    issues.push({
      field: 'payment',
      message: 'No payment or bank details provided.',
      severity: 'warning',
    });
  }

  return issues;
}
