"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, Cpu, HardDrive, Shield, Bot } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import {
  PanelShowcaseSection,
  FeaturesSection,
  FaqSection,
} from "@/components/sections/SharedSections";
import { DISCORD_BOT_PLANS } from "@/lib/rexacloud-data";
import { useRexa } from "@/components/providers/RexaProvider";
import { BrushUnderlineSvg, CurrencySelector } from "@/components/ui/CurrencySelector";

export default function DiscordBotPage() {
  const { convertPrice, openOrderModal } = useRexa();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0b0f] transition-colors duration-300">
      <Navbar />

      <div className="bg-gray-50 dark:bg-[#0a0b0f] relative pt-32 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-12">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-tl-2xl rounded-br-2xl mb-4 button-primary">
                <span className="text-sm font-medium">Discord Bot Hosting</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4 orbitron-font">
                Discord Bot{" "}
                <span className="icon-text-primary relative inline-block">
                  Hosting
                  <BrushUnderlineSvg />
                </span>
              </h1>
              <p className="text-sm sm:text-base text-gray-600 max-w-2xl dark:text-gray-300">
                Reliable and affordable Discord bot hosting with 24/7 uptime, Node.js 22, Python 3.12, Java, and Lavalink support, and instant Git auto-deployment.
              </p>
            </div>
            <CurrencySelector className="w-full sm:w-64" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {DISCORD_BOT_PLANS.map((plan, idx) => (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.08 * idx }}
                className={`relative rounded-2xl border p-6 backdrop-blur-sm transition-all duration-300 flex flex-col ${
                  plan.recommended
                    ? "border-secondary hover-gradient shadow-xl"
                    : "border-primary bg-white/20 dark:bg-white/[0.03] hover:border-secondary"
                }`}
              >
                <div className="flex items-center gap-3 mb-4">
                  <Image
                    src="/icons/nodejs.png"
                    alt="Node.js"
                    width={40}
                    height={40}
                    className="rounded-md object-contain"
                  />
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white orbitron-font">
                      {plan.name}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{plan.runtime}</p>
                  </div>
                </div>

                <div className="flex items-baseline gap-1 mb-5">
                  <span className="text-3xl font-bold orbitron-font icon-text-primary">
                    {convertPrice(plan.price)}
                  </span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">/mo</span>
                </div>

                <div className="space-y-2.5 mb-6 flex-1 text-sm text-gray-600 dark:text-gray-300">
                  <div className="flex items-center gap-2.5">
                    <Bot className="w-4 h-4 icon-primary" />
                    <span>{plan.ram} Memory</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Cpu className="w-4 h-4 icon-primary" />
                    <span>{plan.cpu}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <HardDrive className="w-4 h-4 icon-primary" />
                    <span>{plan.storage}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Shield className="w-4 h-4 icon-primary" />
                    <span>24/7 DDoS Protected</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    openOrderModal({
                      planCode: plan.id,
                      planName: plan.name,
                      category: "discord",
                      priceNum: plan.price,
                      cpu: plan.cpu,
                      ram: plan.ram,
                      storage: plan.storage,
                      osOrSoftware: plan.runtime,
                    })
                  }
                  className="orbitron-font w-full button-primary text-button-primary py-3 px-4 rounded-xl text-sm font-medium flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Order Now</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      <PanelShowcaseSection />
      <FeaturesSection />
      <FaqSection />
      <Footer />
    </div>
  );
}
