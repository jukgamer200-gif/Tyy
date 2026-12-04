"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ExternalLink,
  Server,
  Shield,
  Clock,
  Users,
  Check,
  ChevronRight,
} from "lucide-react";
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
import {
  GAMES_CONFIG,
  PARTNER_LOGOS,
  HOME_SIMPLE_PRICING,
} from "@/lib/rexacloud-data";
import { useRexa } from "@/components/providers/RexaProvider";
import { BrushUnderlineSvg, CurrencySelector } from "@/components/ui/CurrencySelector";

export default function HomePage() {
  const { convertPrice } = useRexa();
  const [heroIdx, setHeroIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % GAMES_CONFIG.games.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const currentHeroGame = GAMES_CONFIG.games[heroIdx] || GAMES_CONFIG.games[0];

  const heroFeatures = [
    {
      icon: Server,
      title: "Instant Setup",
      desc: "Get your server running in under 60 seconds",
    },
    {
      icon: Shield,
      title: "DDoS Protection",
      desc: "Enterprise-grade security for your servers",
    },
    {
      icon: Clock,
      title: "99.9% Uptime",
      desc: "Reliable hosting with guaranteed availability",
    },
    {
      icon: Users,
      title: "24/7 Support",
      desc: "Expert help whenever you need it",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0b0f] transition-colors duration-300">
      <Navbar />

      {/* Hero Section (Reference Module 31713 in 00n6ge0l_rxuu.js) */}
      <div className="bg-gray-50 dark:bg-[#0a0b0f] relative overflow-hidden">
        {/* Cycling Game/Service Banner Background */}
        <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentHeroGame.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2, ease: "easeInOut" }}
              className="absolute inset-0 w-full h-full"
            >
              <Image
                src={currentHeroGame.banner}
                alt={`${currentHeroGame.displayName} banner`}
                fill
                priority
                sizes="100vw"
                className="object-cover object-center opacity-35 dark:opacity-30"
              />
            </motion.div>
          </AnimatePresence>
          <div className="absolute inset-0 bg-gradient-to-b from-gray-50 via-gray-50/40 to-transparent dark:from-[#0a0b0f]/60 dark:via-[#0a0b0f]/20 dark:to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-50 via-gray-50/70 to-gray-50/40 dark:from-[#0a0b0f] dark:via-[#0a0b0f]/90 dark:to-[#0a0b0f]/40" />
        </div>

        <div className="relative z-10">
          <section className="flex items-center px-4 sm:px-6 lg:px-8 pt-36 sm:pt-48 pb-12">
            <div className="max-w-7xl mx-auto w-full">
              <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-center">
                {/* Left Hero Copy + 3D Rotating Title */}
                <div className="text-left">
                  <div className="mb-8">
                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-6 leading-tight orbitron-font">
                      <span>Host your own</span>
                      <AnimatePresence mode="wait">
                        <motion.span
                          key={currentHeroGame.displayName}
                          initial={{ opacity: 0, y: 28, rotateX: 90 }}
                          animate={{ opacity: 1, y: 0, rotateX: 0 }}
                          exit={{ opacity: 0, y: -28, rotateX: -90 }}
                          transition={{ duration: 0.7 }}
                          className="block text-secondary"
                          style={{ perspective: "1000px" }}
                        >
                          {currentHeroGame.displayName}{" "}
                          <span className="text-gray-900 dark:text-white">Servers</span>
                        </motion.span>
                      </AnimatePresence>
                    </h1>
                    <p className="text-base sm:text-xl text-gray-600 dark:text-gray-300 leading-relaxed">
                      Experience lightning-fast AMD Ryzen 9 9950X performance, unbeatable 99.99% reliability, and 24/7 support for Cloud VPS, VDS, Bare Metal, and all your favorite games.
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4 items-start mb-8">
                    <Link
                      href="/vps"
                      className="group button-primary text-button-primary px-5 py-3.5 rounded-md font-bold text-sm sm:text-base transition-all duration-300 flex items-center gap-2 backdrop-blur-sm no-underline"
                    >
                      <span className="orbitron-font">Get started</span>
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </Link>
                    <Link
                      href="/games"
                      className="inline-flex text-gray-700 dark:text-white px-6 py-3.5 rounded-lg orbitron-font text-sm sm:text-base transition-all duration-300 items-center gap-2 border border-primary hover:border-secondary"
                    >
                      <span>Explore Game Servers</span>
                      <ExternalLink className="w-4 h-4" />
                    </Link>
                  </div>

                  <div className="flex items-center gap-3 -mt-2 ml-2">
                    <span className="icon-primary text-lg font-bold">↳</span>
                    <span className="text-gray-600 dark:text-gray-300 text-sm">
                      Get started in under 30 seconds — Use code <strong className="icon-text-primary">WELCOME</strong> for 10% off!
                    </span>
                  </div>
                </div>

                {/* Right 2x2 Interactive Feature Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {heroFeatures.map((feat, idx) => {
                    const Icon = feat.icon;
                    return (
                      <motion.div
                        key={feat.title}
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.15 * idx }}
                        whileHover={{ scale: 1.02, y: -4 }}
                        className="bg-white/20 dark:bg-white/5 backdrop-blur-sm border border-primary rounded-md hover:border-secondary hover:hover-gradient group transition-all duration-300 relative cursor-pointer"
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1 p-4">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1 group-hover:text-icon-text-primary transition-colors orbitron-font">
                              {feat.title}
                            </h3>
                            <p className="text-gray-700 dark:text-gray-300 text-sm leading-tight group-hover:text-gray-900 dark:group-hover:text-white transition-colors">
                              {feat.desc}
                            </p>
                          </div>
                          <div className="w-12 h-12 border-l border-b border-primary rounded-tr-lg flex items-center justify-center flex-shrink-0">
                            <Icon className="w-6 h-6 icon-primary" />
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              {/* Infinite Partner Logo Marquee */}
              <div className="mt-16 md:mt-20 overflow-hidden relative h-16 sm:h-20">
                <div className="flex gap-20 absolute whitespace-nowrap animate-scroll will-change-transform items-center">
                  {[...PARTNER_LOGOS, ...PARTNER_LOGOS, ...PARTNER_LOGOS].map((p, idx) => (
                    <div
                      key={`${p.name}-${idx}`}
                      className="flex-shrink-0 w-[180px] hover:scale-110 transition-transform duration-300 flex items-center justify-center"
                    >
                      <Image
                        src={p.src}
                        alt={`${p.name} - Our trusted partner`}
                        width={128}
                        height={64}
                        className="h-11 sm:h-14 w-28 sm:w-32 object-contain opacity-30 grayscale hover:opacity-100 hover:grayscale-0 transition-all duration-300 filter brightness-0 dark:invert"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Embedded VPS Hosting Configurator Blueprint Section */}
      <VpsConfigurator mode="vps" />
      <OsSelectionSection />

      {/* Simple Pricing Plans Grid (Reference Module E in 00n6ge0l_rxuu.js) */}
      <div className="bg-gray-50 dark:bg-[#0a0b0f] py-20 px-4 sm:px-6 lg:px-8 relative">
        <div className="relative z-20 max-w-7xl mx-auto text-left mb-10">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-3 orbitron-font">
                Simple Pricing{" "}
                <span className="icon-text-primary relative inline-block">
                  Plans
                  <BrushUnderlineSvg />
                </span>
              </h2>
              <p className="text-sm max-w-xl text-gray-600 dark:text-gray-300">
                Choose the perfect plan for your needs. All plans include our core features with no hidden fees.
              </p>
            </div>
            <CurrencySelector className="w-full sm:w-64" />
          </div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-5 items-start">
            {HOME_SIMPLE_PRICING.map((plan, idx) => (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 35 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.08 * idx }}
                className={`relative backdrop-blur-sm border border-primary rounded-3xl pt-0 hover:border-secondary hover:hover-gradient transition-all duration-300 overflow-hidden ${
                  plan.popular ? "border-secondary hover-gradient" : "bg-white/20 dark:bg-white/[0.02]"
                }`}
              >
                <div className="relative h-36 sm:h-40 overflow-hidden rounded-t-3xl mb-4">
                  <Image
                    src={plan.image}
                    alt={plan.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="rounded-t-3xl object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-900 dark:from-[#0a0b0f] via-gray-900/70 dark:via-[#0a0b0f]/70 to-transparent" />
                  <div className="absolute inset-0 flex flex-col items-start justify-end p-4 text-left z-10">
                    <h3 className="text-xl sm:text-2xl font-bold text-white orbitron-font">
                      {plan.title}
                    </h3>
                    <p className="text-gray-200 dark:text-gray-300 text-xs sm:text-sm">
                      {plan.description}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5">
                  <div className="text-left mb-6">
                    <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mb-1">
                      Starting at
                    </p>
                    <span className="text-3xl sm:text-4xl orbitron-font font-bold text-gray-900 dark:text-white">
                      {convertPrice(plan.basePrice)}
                    </span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">/month</span>
                  </div>

                  <ul className="space-y-2.5 mb-7">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-center gap-3">
                        <Check className="w-5 h-5 icon-text-primary bg-blue-500/10 dark:bg-blue-500/20 rounded-xl flex-shrink-0 p-1" />
                        <span className="text-gray-600 dark:text-gray-300 text-sm">
                          {feat}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <Link
                    href={plan.link}
                    className={`w-full py-3 px-6 rounded-2xl font-semibold transition-all duration-300 flex items-center justify-between group ${
                      plan.buttonStyle === "primary"
                        ? "button-primary text-button-primary border border-transparent hover:bg-[var(--hover-gradient)] hover:text-[var(--icon-text-primary)] hover:border-[var(--border-secondary)]"
                        : "border border-secondary hover:bg-[var(--hover-gradient)] text-icon-text-primary"
                    }`}
                  >
                    <span className="w-full orbitron-font text-center text-sm">
                      {plan.buttonText}
                    </span>
                    <ChevronRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-8">
            <p className="orbitron-font text-sm text-gray-600 dark:text-gray-400">
              Need a custom high-density cluster?{" "}
              <Link
                href="/client-area"
                className="icon-text-primary hover:underline font-semibold"
              >
                Contact our sales &amp; infrastructure team
              </Link>
            </p>
          </div>
        </div>
      </div>

      <FeaturesSection />
      <LocationsSection />
      <PanelShowcaseSection />
      <FaqSection />
      <Footer />
    </div>
  );
}
