"use client";

import React, { Suspense } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { GameConfiguratorContent } from "@/app/games/page";
import {
  PanelShowcaseSection,
  FeaturesSection,
  LocationsSection,
  FaqSection,
} from "@/components/sections/SharedSections";

export default function MinecraftPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0b0f] transition-colors duration-300">
      <Navbar />
      <Suspense fallback={<div className="pt-40 text-center">Loading Minecraft Configurator...</div>}>
        <GameConfiguratorContent defaultGameId="minecraft" />
      </Suspense>
      <PanelShowcaseSection />
      <FeaturesSection />
      <LocationsSection />
      <FaqSection />
      <Footer />
    </div>
  );
}
