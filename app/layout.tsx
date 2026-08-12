import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AI Invoice Generator Agent — Professional Industry-Standard Invoices',
  description:
    'Generate professional, industry-standard A4 business invoices using natural language text or document uploads. Built for freelancers, agencies, consultants, and businesses.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full bg-slate-50 antialiased">
      <body className="min-h-full flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
