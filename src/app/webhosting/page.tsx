"use client";

import React from "react";
import { motion } from "framer-motion";
import { Check, ArrowRight, Globe, Shield, HardDrive, Database } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import {
  FeaturesSection,
  LocationsSection,
  FaqSection,
} from "@/components/sections/SharedSections";
import { WEBHOSTING_PLANS } from "@/lib/rexacloud-data";
import { useRexa } from "@/components/providers/RexaProvider";
import { BrushUnderlineSvg, CurrencySelector } from "@/components/ui/CurrencySelector";

export default function WebHostingPage() {
  const { convertPrice, openOrderModal } = useRexa();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0b0f] transition-colors duration-300">
      <Navbar />

      <div className="bg-gray-50 dark:bg-[#0a0b0f] relative pt-32 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-12">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-tl-2xl rounded-br-2xl mb-4 button-primary">
                <span className="text-sm font-medium">Web Hosting Solutions</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4 orbitron-font">
                Premium Web{" "}
                <span className="icon-text-primary relative inline-block">
                  Hosting
                  <BrushUnderlineSvg />
                </span>
              </h1>
              <p className="text-sm sm:text-base text-gray-600 max-w-2xl dark:text-gray-300">
                Fast, reliable, and secure LiteSpeed NVMe web hosting solutions with 99.99% uptime guarantee, free SSL certificates, and daily JetBackup snapshots.
              </p>
            </div>
            <CurrencySelector className="w-full sm:w-64" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {WEBHOSTING_PLANS.map((plan, idx) => (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.1 * idx }}
                className={`relative rounded-2xl border p-6 backdrop-blur-sm transition-all duration-300 flex flex-col ${
                  plan.recommended
                    ? "border-secondary hover-gradient shadow-xl"
                    : "border-primary bg-white/20 dark:bg-white/[0.03] hover:border-secondary"
                }`}
              >
                {plan.recommended && (
                  <div className="absolute top-0 right-0 z-20 h-[90px] w-[90px] overflow-hidden pointer-events-none">
                    <span className="absolute top-[16px] right-[-32px] w-[130px] rotate-45 button-primary text-white text-[9px] font-bold uppercase text-center py-1 shadow-md">
                      Recommended
                    </span>
                  </div>
                )}

                <span className="text-xs font-semibold uppercase tracking-wider icon-text-primary mb-1">
                  {plan.tier}
                </span>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white orbitron-font mb-4">
                  {plan.name}
                </h3>

                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-3xl sm:text-4xl font-bold orbitron-font text-gray-900 dark:text-white">
                    {convertPrice(plan.price)}
                  </span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">/mo</span>
                </div>

                <ul className="space-y-3 mb-8 flex-1 text-sm text-gray-600 dark:text-gray-300">
                  <li className="flex items-center gap-2.5">
                    <HardDrive className="w-4 h-4 icon-primary flex-shrink-0" />
                    <span>{plan.storage}</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Globe className="w-4 h-4 icon-primary flex-shrink-0" />
                    <span>{plan.domains}</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Database className="w-4 h-4 icon-primary flex-shrink-0" />
                    <span>{plan.databases}</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Shield className="w-4 h-4 icon-primary flex-shrink-0" />
                    <span>{plan.ssl}</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 icon-primary flex-shrink-0" />
                    <span>{plan.backups}</span>
                  </li>
                </ul>

                <button
                  type="button"
                  onClick={() =>
                    openOrderModal({
                      planCode: plan.id,
                      planName: plan.name,
                      category: "web",
                      priceNum: plan.price,
                      cpu: plan.tier,
                      ram: "LiteSpeed PHP 8.4",
                      storage: plan.storage,
                      bandwidth: plan.bandwidth,
                      osOrSoftware: "cPanel + LiteSpeed Enterprise",
                    })
                  }
                  className="orbitron-font w-full button-primary text-button-primary py-3 px-5 rounded-xl font-medium text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Order Now</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      <FeaturesSection />
      <LocationsSection />
      <FaqSection />
      <Footer />
    </div>
  );
}
