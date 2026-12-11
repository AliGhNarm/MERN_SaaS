import React from 'react';
import { HeroSection } from '@/components/landing/HeroSection';
import { PackagesBento } from '@/components/landing/PackagesBento';
import { CatalogSection } from '@/components/landing/CatalogSection';
import { TrackerPreview } from '@/components/landing/TrackerPreview';
import { TestimonialsFaq } from '@/components/landing/TestimonialsFaq';

export const HomePage: React.FC = () => {
  return (
    <main>
      <HeroSection />
      <PackagesBento />
      <CatalogSection />
      <TrackerPreview />
      <TestimonialsFaq />
    </main>
  );
};
