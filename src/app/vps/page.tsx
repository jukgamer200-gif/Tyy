import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { VpsConfigurator } from "@/components/sections/VpsConfigurator";
import {
  OsSelectionSection,
  PanelShowcaseSection,
  FeaturesSection,
  LocationsSection,
  FaqSection,
} from "@/components/sections/SharedSections";

export default function VpsPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0b0f] transition-colors duration-300">
      <Navbar />
      <VpsConfigurator mode="vps" />
      <OsSelectionSection />
      <PanelShowcaseSection />
      <FeaturesSection />
      <LocationsSection />
      <FaqSection />
      <Footer />
    </div>
  );
}
