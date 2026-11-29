import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0b0f] transition-colors duration-300">
      <Navbar />
      <div className="pt-36 pb-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-tl-2xl rounded-br-2xl mb-4 button-primary">
          <span className="text-xs font-semibold orbitron-font">DATA PROTECTION</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white orbitron-font mb-6">
          Privacy <span className="icon-text-primary">Policy</span>
        </h1>
        <div className="space-y-6 text-sm text-gray-600 dark:text-gray-300 leading-relaxed p-6 sm:p-8 rounded-2xl border border-primary bg-white/20 dark:bg-white/[0.02]">
          <section>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white orbitron-font mb-2">
              1. Information Collection &amp; Isolation
            </h2>
            <p>
              RexaCloud collects only the account, billing, and server telemetry data necessary to provision and protect your hosting infrastructure. All KVM VPS, VDS, and Bare Metal storage volumes are strictly isolated.
            </p>
          </section>
          <section>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white orbitron-font mb-2">
              2. DDoS Mitigation &amp; Network Telemetry
            </h2>
            <p>
              Inline eBPF/XDP traffic scrubbing inspects packet headers in real time solely to drop malicious volumetric and application-layer floods without logging private payload contents.
            </p>
          </section>
        </div>
      </div>
      <Footer />
    </div>
  );
}
