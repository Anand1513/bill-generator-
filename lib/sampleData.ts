export interface SamplePrompt {
  id: string;
  title: string;
  badge: string;
  description: string;
  prompt: string;
}

export const SAMPLE_PROMPTS: SamplePrompt[] = [
  {
    id: 'seo-freelance',
    title: 'SEO Services (LAULS Pvt Ltd)',
    badge: 'Standard Example',
    description: 'Anand Kumar Mishra to LAULS Private Limited for ₹15,000 (No GST)',
    prompt: `ANAND KUMAR MISHRA
House No. 177, B Block, Street No. 3,
Vinay Nagar, Agwanpur, Faridabad,
Haryana - 121013

Client: LAULS PRIVATE LIMITED
33-B, Bata Hardware Road, NIT, Faridabad, Haryana - 121001
GSTIN: 06AAACL3118P1ZF

Purchase Order: PO/26-27/0002
PO Date: 09 April 2026

Service: Search Engine Optimization of Website (Yearly)
Amount: 15000
GST: No GST

Invoice No: INV-2026-0812-001
Invoice date: 12 August 2026

Payment:
Account Name: Anand Kumar Mishra
Bank: Kotak Mahindra Bank
Account Number: 2348822993
IFSC: KKBK0004587
Branch: NEW DELHI - EAST OF KAILASH II
UPI: 7703976645@kotakbank

Notes:
1. This invoice is for the pending SEO payment of ₹15,000 under the referenced purchase order.
2. GST has not been charged on this invoice, as instructed by the vendor.
3. Payment may be made using the bank/UPI details provided above.`,
  },
  {
    id: 'web-agency-gst',
    title: 'Web Dev & UI/UX (18% GST)',
    badge: 'Agency / GST',
    description: 'Multiple line items with 18% GST (CGST + SGST)',
    prompt: `Apex Digital Solutions
Plot 45, Cyber City, Sector 24, Gurugram, Haryana - 122002
GSTIN: 06ABCDE1234F1Z5
Email: billing@apexdigital.in

Bill To:
TechVentures Global Private Limited
Tower B, 14th Floor, Electronic City, Bengaluru, Karnataka - 560100
GSTIN: 29XYZPA9876Q1Z2

Items:
1. Next.js Web Application Development — Qty 1 — ₹65,000
2. Mobile App UI/UX Design System — Qty 1 — ₹35,000
3. Cloud Infrastructure & AWS Setup — Qty 1 — ₹20,000

GST: 18% GST (CGST 9% + SGST 9%)
Invoice date: 12 August 2026
Due date: 27 August 2026

Bank Details:
Account Name: Apex Digital Solutions
Bank: HDFC Bank
Account Number: 50200088991234
IFSC: HDFC0001234
UPI: apex@hdfcbank`,
  },
  {
    id: 'hinglish-prompt',
    title: 'Hinglish Quick Prompt',
    badge: 'Natural Hinglish',
    description: 'Casual conversational Hindi-English input',
    prompt: `LAULS ko 15k ka SEO bill bana do, GST nahi hai, payment Anand ke Kotak account mein karna.
Client: LAULS PRIVATE LIMITED, 33-B Bata Hardware Road NIT Faridabad. GSTIN: 06AAACL3118P1ZF
Service: Search Engine Optimization of Website (Yearly)
Amount: 15000
Bank: Kotak Mahindra Bank, A/C 2348822993, IFSC KKBK0004587, UPI 7703976645@kotakbank.`,
  },
  {
    id: 'hourly-consultant',
    title: 'DevOps & Cloud Consultant',
    badge: 'Hourly Rate',
    description: '40 Hours of Cloud Architecture with IGST',
    prompt: `CloudScale Consulting
B-204, Silver Oak Towers, Pune, Maharashtra - 411045
GSTIN: 27AABCC8899K1Z4

Client: Nexus Enterprises
G-12, Okhla Phase 3, New Delhi - 110020
GSTIN: 07AAACN5566M1Z8

Work: Senior Cloud Architecture & Kubernetes Migration
Quantity: 40
Unit: Hours
Rate: 2500
GST: 18% IGST
Payment Terms: Net 30

Bank: ICICI Bank
A/C: 002105012345
IFSC: ICIC0000021
UPI: cloudscale@icici`,
  },
  {
    id: 'international-usd',
    title: 'International Client ($ USD)',
    badge: 'USD Currency',
    description: 'SaaS Design & Prototype for US Client',
    prompt: `Pixel Craft Studio
Bangalore, India

Client: Starlight Interactive LLC
540 Market Street, Suite 300, San Francisco, CA 94104, USA

Items:
- SaaS Dashboard UI Design (Qty 1, $1,800)
- Interactive Figma Prototype (Qty 1, $700)

Currency: USD ($)
Tax: No Tax
Payment:
Bank: Wise / Wire Transfer
SWIFT: WISESG22
Account: 9948210344
Payment Link: https://wise.com/pay/pixelcraft`,
  },
];
