import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export function sanitizeFilename(name: string): string {
  if (!name) return 'Invoice';
  return name
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '');
}

export function getInvoiceFilename(clientName?: string, invoiceNumber?: string): string {
  const safeClient = sanitizeFilename(clientName || 'Client');
  const safeInv = sanitizeFilename(invoiceNumber || 'INV-001');
  return `Invoice_${safeClient}_${safeInv}.pdf`;
}

export interface PdfResult {
  success: boolean;
  blobUrl?: string;
  pdfBase64?: string;
  pdfInstance?: jsPDF;
  filename?: string;
  error?: string;
}

export async function generateInvoicePdf({
  elementId = 'invoice-render-target',
  filename = 'Invoice.pdf',
  onProgress,
}: {
  elementId?: string;
  filename?: string;
  onProgress?: (progress: number) => void;
}): Promise<PdfResult> {
  try {
    const element = document.getElementById(elementId);
    if (!element) {
      throw new Error(`Element #${elementId} not found.`);
    }

    onProgress?.(20);

    // Render high resolution canvas (scale 2.5 for crisp 300dpi output)
    const canvas = await html2canvas(element, {
      scale: 2.5,
      useCORS: true,
      allowTaint: true,
      logging: false,
      backgroundColor: '#ffffff',
      windowWidth: element.scrollWidth,
      windowHeight: element.scrollHeight,
    });

    onProgress?.(60);

    const imgData = canvas.toDataURL('image/jpeg', 0.98);
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    const pdfWidth = 210; // A4 width in mm
    const pdfHeight = 297; // A4 height in mm
    const imgWidth = pdfWidth;
    const imgHeight = (canvas.height * pdfWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
    heightLeft -= pdfHeight;

    while (heightLeft > 8) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
      heightLeft -= pdfHeight;
    }

    onProgress?.(80);

    const safeFilename = filename.endsWith('.pdf') ? filename : `${filename}.pdf`;

    // Generate Data URI and ArrayBuffer
    const pdfBase64 = pdf.output('datauristring');
    const arrayBuffer = pdf.output('arraybuffer');
    const pdfBlob = new Blob([arrayBuffer], { type: 'application/pdf' });
    const blobUrl = URL.createObjectURL(pdfBlob);

    onProgress?.(100);

    return {
      success: true,
      blobUrl,
      pdfBase64,
      pdfInstance: pdf,
      filename: safeFilename,
    };
  } catch (error: any) {
    console.error('PDF Generation failed:', error);
    return {
      success: false,
      error: error.message || 'Failed to generate PDF',
    };
  }
}

/**
 * Downloads the PDF with strict filename guarantee (.pdf)
 */
export async function downloadPdfFile(
  pdfInstance: jsPDF | null,
  pdfBase64?: string,
  blobUrl?: string,
  filename: string = 'Invoice.pdf'
): Promise<void> {
  const safeFilename = filename.endsWith('.pdf') ? filename : `${filename}.pdf`;

  // Method 1: Client jsPDF save (Most reliable)
  if (pdfInstance) {
    try {
      pdfInstance.save(safeFilename);
      return;
    } catch (e) {
      console.warn('jsPDF save failed, falling back to blobUrl', e);
    }
  }

  // Method 2: Blob download fallback
  if (blobUrl) {
    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = blobUrl;
    a.download = safeFilename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
    }, 1000);
    return;
  }

  // Method 3: Base64 data URI fallback
  if (pdfBase64) {
    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = pdfBase64;
    a.download = safeFilename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
    }, 1000);
  }
}

export function triggerPrintInvoice(): void {
  if (typeof window !== 'undefined') {
    window.print();
  }
}
