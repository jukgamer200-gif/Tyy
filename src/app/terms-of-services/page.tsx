import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0b0f] transition-colors duration-300">
      <Navbar />
      <div className="pt-36 pb-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-tl-2xl rounded-br-2xl mb-4 button-primary">
          <span className="text-xs font-semibold orbitron-font">LEGAL AGREEMENT</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white orbitron-font mb-6">
          Terms of <span className="icon-text-primary">Service</span>
        </h1>
        <div className="space-y-6 text-sm text-gray-600 dark:text-gray-300 leading-relaxed p-6 sm:p-8 rounded-2xl border border-primary bg-white/20 dark:bg-white/[0.02]">
          <section>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white orbitron-font mb-2">
              1. Acceptance of Terms
            </h2>
            <p>
              By provisioning or accessing any RexaCloud VPS, VDS, Bare Metal Dedicated Server, Minecraft/Game Server, Discord Bot, or Web Hosting instance, you agree to comply with these Terms of Service and our Acceptable Use Policy.
            </p>
          </section>
          <section>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white orbitron-font mb-2">
              2. Service Description &amp; Instant Provisioning
            </h2>
            <p>
              RexaCloud provides KVM-virtualized Cloud VPS, Dedicated Physical Core VDS, Single-Tenant Bare Metal Servers, and Pterodactyl-managed Game Servers with inline Anycast DDoS protection. Instances are automatically deployed upon order confirmation.
            </p>
          </section>
          <section>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white orbitron-font mb-2">
              3. 99.99% Service Level Agreement (SLA)
            </h2>
            <p>
              We guarantee 99.99% network and power availability across all Tier-4 datacenters (USA, Germany, Singapore, Netherlands). In the event of unscheduled downtime, automatic SLA service credits are issued to your Client Space account.
            </p>
          </section>
        </div>
      </div>
      <Footer />
    </div>
  );
}
