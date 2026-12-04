"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Mail, Phone, Gamepad2, MessageSquare } from "lucide-react";

export function Footer() {
  const quickLinks = [
    { name: "Client Area", href: "/client-area" },
    { name: "Minecraft Hosting", href: "/minecraft" },
    { name: "VPS Hosting", href: "/vps" },
    { name: "VDS Hosting", href: "/vds" },
    { name: "Dedicated & Bare Metal", href: "/dedicated" },
    { name: "Game Server Hosting", href: "/games" },
    { name: "Web Hosting", href: "/webhosting" },
    { name: "REA + Ghidra Lab", href: "/engineering" },
  ];

  const legalLinks = [
    { name: "Terms of Service", href: "/terms-of-services" },
    { name: "Privacy Policy", href: "/privacy-policy" },
  ];

  const contactItems = [
    {
      icon: Mail,
      label: "Email",
      value: "support@rexacloud.io",
      href: "mailto:support@rexacloud.io",
    },
    {
      icon: Phone,
      label: "NOC Hotline",
      value: "+1 (800) 555-REXA",
      href: "tel:+18005557392",
    },
    {
      icon: Gamepad2,
      label: "Game & Cloud Panel",
      value: "panel.rexacloud.io",
      href: "/client-area",
    },
  ];

  return (
    <div className="relative bg-gray-50 dark:bg-[#0a0b0f]">
      {/* Overlapping Discord Banner (Reference Module 28129) */}
      <div className="relative z-30 -mb-24 sm:-mb-32 py-12 px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="relative z-10 max-w-7xl mx-auto"
        >
          <div className="relative backdrop-blur-sm bg-blue-500 dark:bg-blue-700/85 overflow-hidden rounded-3xl p-8 md:p-12 shadow-2xl">
            {/* Scattered watermark icons */}
            <div className="absolute inset-0 opacity-10 pointer-events-none">
              <div className="absolute top-4 left-4">
                <MessageSquare className="w-16 h-16 text-white" />
              </div>
              <div className="absolute top-8 right-8">
                <MessageSquare className="w-12 h-12 text-white" />
              </div>
              <div className="absolute bottom-4 left-1/4">
                <MessageSquare className="w-8 h-8 text-white" />
              </div>
              <div className="absolute bottom-8 right-1/4">
                <MessageSquare className="w-10 h-10 text-white" />
              </div>
            </div>

            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="text-center md:text-left">
                <div className="flex items-center justify-center md:justify-start gap-3 mb-3">
                  <h2 className="text-3xl md:text-4xl font-bold text-white orbitron-font">
                    Join Our{" "}
                    <span className="text-blue-200 dark:text-blue-300">Discord</span>
                  </h2>
                </div>
                <p className="text-lg sm:text-xl text-white mb-1 font-medium">
                  Connect with our community of gamers and developers
                </p>
                <p className="text-sm sm:text-base text-white/90">
                  Get instant 24/7 support, share server configs, and stay updated with RexaCloud infrastructure releases
                </p>
              </div>
              <div className="flex-shrink-0">
                <Link
                  href="/discord"
                  className="block transition-all duration-300 hover:scale-105"
                >
                  <Image
                    src="/joinus.png"
                    alt="Join Discord"
                    width={200}
                    height={64}
                    className="w-auto h-12 md:h-16 object-contain"
                  />
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Main 4-Column Footer */}
      <footer className="bg-gray-100 dark:bg-[#0a0b0f] border-t border-primary relative z-10 pt-20 sm:pt-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
            {/* Brand Bio + Operational Status */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="md:col-span-2 lg:pr-12"
            >
              <div className="mb-6 flex items-center space-x-3">
                <Image
                  src="/meta/Logo.png"
                  alt="RexaCloud Logo"
                  width={48}
                  height={48}
                  className="h-11 w-auto object-contain"
                />
                <span className="text-xl font-bold text-gray-900 dark:text-white orbitron-font">
                  REXA<span className="icon-text-primary">CLOUD</span>
                </span>
              </div>
              <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed mb-6 max-w-md">
                Premium hosting solutions for gamers and developers. Experience unmatched performance with our AMD Ryzen 9 9950X, EPYC bare metal, and 4.0 Tbps Anycast DDoS-protected infrastructure.
              </p>
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>All systems operational (99.99% SLA)</span>
              </div>
            </motion.div>

            {/* Quick Links */}
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-gray-900 dark:text-white orbitron-font mb-4">
                Quick Links
              </h3>
              <ul className="space-y-2.5">
                {quickLinks.map((item) => (
                  <li key={item.name}>
                    <Link
                      href={item.href}
                      className="text-sm text-gray-600 dark:text-gray-400 hover:text-icon-text-primary dark:hover:text-icon-text-primary transition-colors duration-200"
                    >
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact Us */}
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-gray-900 dark:text-white orbitron-font mb-4">
                Contact Us
              </h3>
              <ul className="space-y-3">
                {contactItems.map((c) => {
                  const Icon = c.icon;
                  return (
                    <li key={c.label}>
                      <Link
                        href={c.href}
                        className="group flex items-start gap-3 text-sm"
                      >
                        <div className="w-8 h-8 rounded-lg border border-primary flex items-center justify-center flex-shrink-0 mt-0.5 group-hover:border-secondary">
                          <Icon className="w-4 h-4 icon-primary" />
                        </div>
                        <div>
                          <span className="block text-xs text-gray-400">{c.label}</span>
                          <span className="text-gray-600 dark:text-gray-300 group-hover:text-icon-text-primary transition-colors">
                            {c.value}
                          </span>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-primary flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-gray-500 text-xs sm:text-sm">
              © {new Date().getFullYear()} RexaCloud Infrastructure LLC. All rights reserved.
            </div>
            <div className="flex items-center gap-6">
              {legalLinks.map((l) => (
                <Link
                  key={l.name}
                  href={l.href}
                  className="text-xs sm:text-sm text-gray-500 hover:text-icon-text-primary transition-colors duration-200"
                >
                  {l.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
