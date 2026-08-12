import React from 'react';
import { InvoiceData } from '@/lib/types';
import { ProfessionalBlueTemplate } from './templates/ProfessionalBlueTemplate';
import { ClassicCorporateTemplate } from './templates/ClassicCorporateTemplate';
import { ModernMinimalTemplate } from './templates/ModernMinimalTemplate';
import { ElegantDarkTemplate } from './templates/ElegantDarkTemplate';
import { SimpleFreelancerTemplate } from './templates/SimpleFreelancerTemplate';

interface InvoicePreviewProps {
  data: InvoiceData;
  scale?: number;
}

export const InvoicePreview: React.FC<InvoicePreviewProps> = ({ data, scale = 1 }) => {
  const templateId = data.branding?.template || 'professional-blue';
  const primaryColor = data.branding?.primaryColor || '#1e3a8a';
  const secondaryColor = data.branding?.secondaryColor || '#3b82f6';
  const fontFamily = data.branding?.fontFamily || 'sans';

  const renderTemplate = () => {
    switch (templateId) {
      case 'classic-corporate':
        return <ClassicCorporateTemplate data={data} primaryColor={primaryColor} secondaryColor={secondaryColor} />;
      case 'modern-minimal':
        return <ModernMinimalTemplate data={data} primaryColor={primaryColor} secondaryColor={secondaryColor} />;
      case 'elegant-dark':
        return <ElegantDarkTemplate data={data} primaryColor={primaryColor} secondaryColor={secondaryColor} />;
      case 'simple-freelancer':
        return <SimpleFreelancerTemplate data={data} primaryColor={primaryColor} secondaryColor={secondaryColor} />;
      case 'professional-blue':
      default:
        return <ProfessionalBlueTemplate data={data} primaryColor={primaryColor} secondaryColor={secondaryColor} />;
    }
  };

  const fontClass =
    fontFamily === 'serif'
      ? 'font-serif'
      : fontFamily === 'mono'
      ? 'font-mono'
      : fontFamily === 'display'
      ? 'font-display'
      : 'font-sans';

  return (
    <div className="flex justify-center w-full overflow-x-auto py-4">
      <div
        id="invoice-render-target"
        className={`a4-sheet ${fontClass} transition-all duration-200`}
        style={{
          transformOrigin: 'top center',
        }}
      >
        {renderTemplate()}
      </div>
    </div>
  );
};
