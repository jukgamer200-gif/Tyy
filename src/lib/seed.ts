import { db, pool } from "@/db";
import {
  hostingPlans,
  serverInstances,
  orders,
  supportTickets,
  engineeringAudits,
  users,
  coupons,
} from "@/db/schema";
import { hashPassword } from "@/lib/auth";
import { count } from "drizzle-orm";
import { VPS_CONFIG, VDS_CONFIG, DEDICATED_CONFIG, GAMES_CONFIG, WEBHOSTING_PLANS, DISCORD_BOT_PLANS } from "./rexacloud-data";

let seededPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (seededPromise) {
    return seededPromise;
  }
  seededPromise = runSeed().catch((err) => {
    seededPromise = null;
    console.error("Database seed error:", err);
  });
  return seededPromise;
}

async function runSeed() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS hosting_plans (
      id SERIAL PRIMARY KEY,
      plan_code TEXT NOT NULL UNIQUE,
      category TEXT NOT NULL,
      sub_category TEXT NOT NULL,
      name TEXT NOT NULL,
      badge TEXT,
      cpu_model TEXT NOT NULL,
      cpu_cores TEXT NOT NULL,
      ram TEXT NOT NULL,
      storage TEXT NOT NULL,
      bandwidth TEXT NOT NULL,
      price_monthly DOUBLE PRECISION NOT NULL,
      locations JSONB NOT NULL,
      features JSONB NOT NULL,
      image TEXT NOT NULL,
      recommended BOOLEAN NOT NULL DEFAULT false,
      in_stock BOOLEAN NOT NULL DEFAULT true,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS server_instances (
      id SERIAL PRIMARY KEY,
      instance_id TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      hostname TEXT NOT NULL,
      category TEXT NOT NULL,
      plan_code TEXT NOT NULL,
      panel_type TEXT NOT NULL,
      os_or_software TEXT NOT NULL,
      location TEXT NOT NULL,
      country_code TEXT NOT NULL,
      ip_address TEXT NOT NULL,
      ipv6_address TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'running',
      owner_email TEXT NOT NULL DEFAULT '',
      provider TEXT NOT NULL DEFAULT 'seed',
      provider_ref TEXT,
      cpu_specs TEXT NOT NULL,
      ram_specs TEXT NOT NULL,
      storage_specs TEXT NOT NULL,
      bandwidth_specs TEXT NOT NULL,
      cpu_load_percent INTEGER NOT NULL DEFAULT 24,
      ram_used_percent INTEGER NOT NULL DEFAULT 42,
      ddos_mitigation_pps INTEGER NOT NULL DEFAULT 0,
      ddos_protected BOOLEAN NOT NULL DEFAULT true,
      price_monthly DOUBLE PRECISION NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS orders (
      id SERIAL PRIMARY KEY,
      order_number TEXT NOT NULL UNIQUE,
      customer_email TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      plan_code TEXT NOT NULL,
      plan_name TEXT NOT NULL,
      category TEXT NOT NULL,
      location TEXT NOT NULL,
      os_or_software TEXT NOT NULL,
      hostname TEXT NOT NULL,
      billing_cycle TEXT NOT NULL DEFAULT 'monthly',
      coupon_code TEXT,
      discount_amount DOUBLE PRECISION NOT NULL DEFAULT 0,
      total_amount DOUBLE PRECISION NOT NULL,
      currency TEXT NOT NULL DEFAULT 'USD',
      payment_method TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active',
      provisioned_instance_id TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer',
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id SERIAL PRIMARY KEY,
      token_hash TEXT NOT NULL UNIQUE,
      user_id INTEGER NOT NULL,
      expires_at TIMESTAMP NOT NULL,
      ip TEXT,
      user_agent TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS payments (
      id SERIAL PRIMARY KEY,
      order_number TEXT NOT NULL,
      amount DOUBLE PRECISION NOT NULL,
      currency TEXT NOT NULL DEFAULT 'USD',
      method TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      provider_ref TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS coupons (
      id SERIAL PRIMARY KEY,
      code TEXT NOT NULL UNIQUE,
      percent_off INTEGER NOT NULL,
      active BOOLEAN NOT NULL DEFAULT true,
      max_redemptions INTEGER,
      redeemed_count INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id SERIAL PRIMARY KEY,
      actor_email TEXT NOT NULL,
      action TEXT NOT NULL,
      target TEXT NOT NULL,
      details_json JSONB,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS support_tickets (
      id SERIAL PRIMARY KEY,
      ticket_number TEXT NOT NULL UNIQUE,
      subject TEXT NOT NULL,
      department TEXT NOT NULL,
      priority TEXT NOT NULL DEFAULT 'High',
      status TEXT NOT NULL DEFAULT 'Open',
      customer_email TEXT NOT NULL,
      instance_id TEXT,
      messages JSONB NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS engineering_audits (
      id SERIAL PRIMARY KEY,
      audit_code TEXT NOT NULL UNIQUE,
      engine TEXT NOT NULL,
      target_name TEXT NOT NULL,
      target_type TEXT NOT NULL,
      evidence_id TEXT NOT NULL,
      sha256 TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'VERIFIED',
      summary TEXT NOT NULL,
      details_json JSONB NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `);

  const [{ value: existingUsers }] = await db.select({ value: count() }).from(users);
  if (existingUsers === 0) {
    const demoPassword = process.env.REXA_DEMO_CUSTOMER_PASSWORD ?? "RexaDemo!2026";
    const adminPassword = process.env.REXA_DEMO_ADMIN_PASSWORD ?? "RexaAdmin!2026";
    await db.insert(users).values([
      {
        email: "demo@rexacloud.io",
        passwordHash: hashPassword(demoPassword),
        name: "Demo Customer",
        role: "customer",
      },
      {
        email: "admin@rexacloud.io",
        passwordHash: hashPassword(adminPassword),
        name: "RexaCloud Admin",
        role: "admin",
      },
    ]);
  }

  const [{ value: existingCoupons }] = await db.select({ value: count() }).from(coupons);
  if (existingCoupons === 0) {
    await db.insert(coupons).values([
      { code: "WELCOME", percentOff: 10, active: true, maxRedemptions: null, redeemedCount: 0 },
      { code: "REXA10", percentOff: 10, active: true, maxRedemptions: null, redeemedCount: 0 },
      { code: "NOVA20", percentOff: 20, active: true, maxRedemptions: null, redeemedCount: 0 },
    ]);
  }

  const [{ value: existingPlans }] = await db.select({ value: count() }).from(hostingPlans);
  if (existingPlans === 0) {
    const planRows = [
      ...VPS_CONFIG.plans["ryzen-7"].map((p) => ({
        planCode: p.id,
        category: "vps",
        subCategory: "ryzen-7",
        name: p.name,
        badge: p.badge,
        cpuModel: "AMD Ryzen 7 7700X",
        cpuCores: p.cpu,
        ram: p.ram,
        storage: `${p.storage} ${p.storageDetail}`,
        bandwidth: p.bandwidth,
        priceMonthly: p.priceNum,
        locations: ["usa", "germany"],
        features: ["Full Root KVM Access", "NVMe SSD Storage", "2.4 Tbps DDoS Protection", "30s Instant Setup"],
        image: p.image,
        recommended: Boolean(p.recommended),
        inStock: true,
      })),
      ...VPS_CONFIG.plans["ryzen-9"].map((p) => ({
        planCode: p.id,
        category: "vps",
        subCategory: "ryzen-9",
        name: p.name,
        badge: p.badge,
        cpuModel: "AMD Ryzen 9 9950X",
        cpuCores: p.cpu,
        ram: p.ram,
        storage: `${p.storage} ${p.storageDetail}`,
        bandwidth: p.bandwidth,
        priceMonthly: p.priceNum,
        locations: ["usa", "germany", "singapore"],
        features: ["Zen 5 5.75GHz Clock", "Gen5 NVMe Storage", "4.0 Tbps DDoS Protection", "15s Instant Setup"],
        image: p.image,
        recommended: Boolean(p.recommended),
        inStock: true,
      })),
      ...VDS_CONFIG.plans["ryzen-9-vds"].map((p) => ({
        planCode: p.id,
        category: "vds",
        subCategory: "ryzen-9-vds",
        name: p.name,
        badge: p.badge,
        cpuModel: "AMD Ryzen 9 9950X",
        cpuCores: `${p.cpu} ${p.cpuDetail}`,
        ram: `${p.ram} ${p.ramDetail}`,
        storage: `${p.storage} ${p.storageDetail}`,
        bandwidth: p.bandwidth,
        priceMonthly: p.priceNum,
        locations: ["usa", "germany", "singapore"],
        features: ["100% Dedicated Physical Cores", "Zero Overselling SLA", "Hardware Pass-through Ready"],
        image: p.image,
        recommended: Boolean(p.recommended),
        inStock: true,
      })),
      ...GAMES_CONFIG.games.flatMap((game) => [
        ...game.plans.budget.map((p) => ({
          planCode: p.id,
          category: game.id,
          subCategory: "budget",
          name: p.name,
          badge: ("recommended" in p && p.recommended) ? "RECOMMENDED" : null,
          cpuModel: p.cpu,
          cpuCores: p.cpu,
          ram: p.ram,
          storage: p.storage,
          bandwidth: "Unmetered",
          priceMonthly: p.price,
          locations: ["usa", "germany", "singapore"],
          features: ["Instant Activation", "Pterodactyl-Compatible Panel", "DDoS Protected"],
          image: "/cpu/ryzen7.png",
          recommended: Boolean(("recommended" in p && p.recommended)),
          inStock: true,
        })),
        ...game.plans.premium.map((p) => ({
          planCode: p.id,
          category: game.id,
          subCategory: "premium",
          name: p.name,
          badge: ("recommended" in p && p.recommended) ? "RECOMMENDED" : null,
          cpuModel: p.cpu,
          cpuCores: p.cpu,
          ram: p.ram,
          storage: p.storage,
          bandwidth: "Unmetered",
          priceMonthly: p.price,
          locations: ["usa", "germany", "singapore"],
          features: ["Instant Activation", "Premium Ryzen 9 9950X Nodes", "DDoS Protected"],
          image: "/cpu/ryzen9.png",
          recommended: Boolean(("recommended" in p && p.recommended)),
          inStock: true,
        })),
      ]),
      ...WEBHOSTING_PLANS.map((p) => ({
        planCode: p.id,
        category: "webhosting",
        subCategory: "standard",
        name: p.name,
        badge: p.recommended ? "RECOMMENDED" : null,
        cpuModel: "Shared LiteSpeed",
        cpuCores: "Shared",
        ram: "Shared",
        storage: p.storage,
        bandwidth: p.bandwidth,
        priceMonthly: p.price,
        locations: ["usa", "germany", "singapore"],
        features: [p.tier, p.domains, p.databases, p.ssl],
        image: "/banners/webhosting.png",
        recommended: Boolean(p.recommended),
        inStock: true,
      })),
      ...DISCORD_BOT_PLANS.map((p) => ({
        planCode: p.id,
        category: "discord",
        subCategory: "standard",
        name: p.name,
        badge: p.recommended ? "RECOMMENDED" : null,
        cpuModel: p.cpu,
        cpuCores: p.cpu,
        ram: p.ram,
        storage: p.storage,
        bandwidth: "Unmetered",
        priceMonthly: p.price,
        locations: ["usa", "germany", "singapore"],
        features: [p.runtime, p.ram + " DDR5", "24/7 Uptime Monitor"],
        image: "/banners/node.webp",
        recommended: Boolean(p.recommended),
        inStock: true,
      })),
      ...DEDICATED_CONFIG.plans.map((p) => ({
        planCode: p.id,
        category: p.tier,
        subCategory: p.cpuTypeId,
        name: p.name,
        badge: p.badge ?? null,
        cpuModel: p.cpuTypeName,
        cpuCores: p.cpu,
        ram: p.ram,
        storage: p.storage,
        bandwidth: p.bandwidth,
        priceMonthly: p.priceNum,
        locations: p.planLocations.map((l) => l.id),
        features: p.features,
        image: p.cpuTypeImage,
        recommended: p.badge === "RECOMMENDED" || p.badge === "BEST VALUE",
        inStock: true,
      })),
    ];

    await db.insert(hostingPlans).values(planRows).onConflictDoNothing();
  }

  const [{ value: existingServers }] = await db.select({ value: count() }).from(serverInstances);
  if (existingServers === 0) {
    await db
      .insert(serverInstances)
      .values([
        {
          instanceId: "rexa-kvm-pvps3",
          name: "PVPS3 — Ryzen 9 Cloud Node",
          hostname: "vps-ryzen9-fra01.rexacloud.io",
          category: "vps",
          planCode: "PVPS3",
          panelType: "KVM VirtFusion",
          osOrSoftware: "Ubuntu 24.04 LTS",
          location: "Frankfurt, Germany",
          countryCode: "DE",
          ipAddress: "185.244.192.48",
          ipv6Address: "2a0e:97c0:3f1::48/64",
          status: "running",
          cpuSpecs: "2 Core(s) AMD Ryzen 9 9950X",
          ramSpecs: "8 GB DDR5 ECC",
          storageSpecs: "100 GB Gen5 NVMe SSD",
          bandwidthSpecs: "3 TB @ 10 Gbps",
          cpuLoadPercent: 28,
          ramUsedPercent: 46,
          ddosMitigationPps: 14200,
          ddosProtected: true,
          priceMonthly: 14.9,
          ownerEmail: "demo@rexacloud.io",
        },
        {
          instanceId: "ptero-mc-prem2",
          name: "RexaCraft SMP Network (PaperMC 1.21.4)",
          hostname: "play.rexacraft.gg:25565",
          category: "minecraft",
          planCode: "minecraft-premium-2",
          panelType: "Pterodactyl Panel",
          osOrSoftware: "Minecraft Paper 1.21.4 (Java 21)",
          location: "Dallas, USA",
          countryCode: "US",
          ipAddress: "45.142.214.109",
          ipv6Address: "2605:6400:10::109/64",
          status: "running",
          cpuSpecs: "Unmetered Ryzen 9 9950X",
          ramSpecs: "8 GB DDR5",
          storageSpecs: "Unmetered Gen5 NVMe",
          bandwidthSpecs: "Unmetered + RakNet/TCP Shield",
          cpuLoadPercent: 39,
          ramUsedPercent: 68,
          ddosMitigationPps: 89400,
          ddosProtected: true,
          priceMonthly: 10.0,
          ownerEmail: "demo@rexacloud.io",
        },
        {
          instanceId: "rexa-vds-rvds2",
          name: "RVDS-32G — Dedicated Core Slice",
          hostname: "vds-sgp01.rexacloud.io",
          category: "vds",
          planCode: "RVDS2",
          panelType: "KVM VirtFusion",
          osOrSoftware: "Debian 12 Bookworm",
          location: "Singapore",
          countryCode: "SG",
          ipAddress: "103.174.88.210",
          ipv6Address: "2401:c080:1400::210/64",
          status: "running",
          cpuSpecs: "6 Dedicated Ryzen 9 9950X Cores",
          ramSpecs: "32 GB DDR5 ECC",
          storageSpecs: "500 GB Gen5 NVMe",
          bandwidthSpecs: "20 TB @ 25 Gbps",
          cpuLoadPercent: 18,
          ramUsedPercent: 34,
          ddosMitigationPps: 4100,
          ddosProtected: true,
          priceMonthly: 64.0,
          ownerEmail: "demo@rexacloud.io",
        },
        {
          instanceId: "rexa-bm-9950x",
          name: "RexaMetal R9-9950X Extreme Bare Metal",
          hostname: "bm-us-east-01.rexacloud.io",
          category: "bare-metal",
          planCode: "DED-R9-9950X",
          panelType: "IPMI Bare Metal + Proxmox VE",
          osOrSoftware: "Proxmox VE 8.3 (ISO Mounted)",
          location: "New York / Ashburn, USA",
          countryCode: "US",
          ipAddress: "198.251.83.14",
          ipv6Address: "2604:4300:a::14/64",
          status: "running",
          cpuSpecs: "16C / 32T AMD Ryzen 9 9950X",
          ramSpecs: "192 GB DDR5 ECC",
          storageSpecs: "2x 4TB Gen5 NVMe RAID-1",
          bandwidthSpecs: "25 Gbps Unmetered",
          cpuLoadPercent: 52,
          ramUsedPercent: 61,
          ddosMitigationPps: 250000,
          ddosProtected: true,
          priceMonthly: 249.0,
          ownerEmail: "demo@rexacloud.io",
        },
      ])
      .onConflictDoNothing();
  }

  const [{ value: existingOrders }] = await db.select({ value: count() }).from(orders);
  if (existingOrders === 0) {
    await db
      .insert(orders)
      .values([
        {
          orderNumber: "RX-2026-8841",
          customerEmail: "demo@rexacloud.io",
          customerName: "Demo Customer",
          planCode: "PVPS3",
          planName: "PVPS3 (AMD Ryzen 9)",
          category: "vps",
          location: "Germany",
          osOrSoftware: "Ubuntu 24.04 LTS",
          hostname: "vps-ryzen9-fra01.rexacloud.io",
          billingCycle: "monthly",
          couponCode: "WELCOME",
          discountAmount: 1.49,
          totalAmount: 13.41,
          currency: "USD",
          paymentMethod: "card",
          status: "provisioned",
          provisionedInstanceId: "rexa-kvm-pvps3",
        },
        {
          orderNumber: "RX-2026-8842",
          customerEmail: "demo@rexacloud.io",
          customerName: "Demo Customer",
          planCode: "minecraft-premium-2",
          planName: "Minecraft 8GB Premium",
          category: "minecraft",
          location: "USA",
          osOrSoftware: "Minecraft Paper 1.21.4",
          hostname: "play.rexacraft.gg",
          billingCycle: "monthly",
          couponCode: null,
          discountAmount: 0,
          totalAmount: 10.0,
          currency: "USD",
          paymentMethod: "paypal",
          status: "provisioned",
          provisionedInstanceId: "ptero-mc-prem2",
        },
      ])
      .onConflictDoNothing();
  }

  const [{ value: existingTickets }] = await db.select({ value: count() }).from(supportTickets);
  if (existingTickets === 0) {
    await db
      .insert(supportTickets)
      .values([
        {
          ticketNumber: "TKT-9041",
          subject: "BGP Anycast Session & Custom eBPF Game Filter on Bare Metal",
          department: "DDoS / Network NOC",
          priority: "High",
          status: "Answered",
          customerEmail: "architect@rexacloud.io",
          instanceId: "rexa-bm-9950x",
          messages: [
            {
              sender: "user",
              author: "Demo Customer",
              text: "Hey, can you enable the A2S + RakNet L7 eBPF profile on our R9-9950X bare metal node in Ashburn?",
              timestamp: "2026-11-29 08:40 UTC",
            },
            {
              sender: "support",
              author: "Marcus V. — RexaCloud Principal NOC",
              text: "Done! We attached the RexaShield eBPF XDP profile (verified via Ghidra 12.2 node agent audit) to 198.251.83.14/29. Attack traffic is now scrubbed inline with <0.2ms overhead.",
              timestamp: "2026-11-29 08:42 UTC",
            },
          ],
        },
      ])
      .onConflictDoNothing();
  }

  const [{ value: existingAudits }] = await db.select({ value: count() }).from(engineeringAudits);
  if (existingAudits === 0) {
    await db
      .insert(engineeringAudits)
      .values([
        {
          auditCode: "REA-WEB-001",
          engine: "REA v6.10.1 (rea-agents)",
          targetName: "https://nova.dezerx.com/vps (21 Turbopack Chunks)",
          targetType: "web-bundle",
          evidenceId: "ev_3f673fe6ca5bcaa74baf630432e53449bab5d61b8d56b9c1b6b32747cdbf888b",
          sha256: "746ee5ee24f69131e9872e5c22d265503ad8635077d05f4e8579692859c1403b",
          status: "VERIFIED",
          summary:
            "Reconstructed complete JavaScript Application Graph & semantic boundaries across 21 Next.js Turbopack chunks and 66 static assets.",
          detailsJson: {
            command: "rea analyze-javascript-application /tmp/nova-ref/chunks --json",
            modulesRecovered: [
              "11761: VPS Page Root",
              "21799: OS Selection Grid",
              "8865: VPS Plans & Locations Config",
              "55672: Navbar, Promo Banner, Confetti, Mega-Dropdowns",
              "79872: Bento & Default Features + DDoS SVG Chart",
              "59682: WebGL 3D Interactive Globe & Map",
              "66144: Panel Showcase Auto-Progress Tabs",
              "61428: Sticky Minecraft Render + FAQ Accordion",
            ],
          },
        },
        {
          auditCode: "GHIDRA-ELF-002",
          engine: "NSA Ghidra 12.2 PUBLIC + REA Decompiler Provider",
          targetName: "rexacloud_node_agent (x86_64 ELF Binary)",
          targetType: "elf-x86_64",
          evidenceId: "ev_3b98343fade5bd4db267c9c5cf7d3a3bb5ecf1faaf318573c77015bfb6018644",
          sha256: "7c6fdc604d4bf9f1a21e29b7fcaea6b83bb7e04ee376755c29e3bf478fafa428",
          status: "VERIFIED",
          summary:
            "Headless Ghidra 12.2 (OpenJDK 25.0.5.1) imported and analyzed the rexacloud_node_agent x86_64 ELF; REA procedure_pseudo_code decompiled calculate_ddos_mitigation_score. verify_kvm_hypervisor_token has no decompile evidence on disk and is NOT claimed as verified.",
          detailsJson: {
            ghidraInstallDir: "/usr/local/ghidra_12.2_PUBLIC",
            javaVersion: "OpenJDK Temurin-25.0.5.1+2 LTS",
            headlessCommand:
              "analyzeHeadless /tmp/ghidra-test/project RexaCloudAudit -import rexacloud_node_agent -overwrite",
            decompiledProcedure: "calculate_ddos_mitigation_score",
            unverifiedProcedures: ["verify_kvm_hypervisor_token", "main"],
            evidenceFile: "engineering/ghidra/rea-ghidra-decompile-evidence.json",
            pseudocode:
              "uint32_t calculate_ddos_mitigation_score(uint32_t pps,uint32_t syn_ratio,uint32_t bpf_drop_rate)\n\n{\n  int iVar1;\n \n                    /* Unresolved local var: uint32_t base@[???]\n                       Unresolved local var: uint32_t penalty@[???] */\n  iVar1 = (pps / 1000) * 3;\n  if (0x50 < bpf_drop_rate) {\n    iVar1 = iVar1 + 500;\n  }\n  return iVar1 + syn_ratio * 0xc;\n}",
          },
        },
        {
          auditCode: "MULTI-AGENT-003",
          engine: "Multi-Agent Task Board (workspace artifacts)",
          targetName: "REXACLOUD Fullstack Production Workspace",
          targetType: "agent-pipeline",
          evidenceId: "team-manifest.json (committed workspace artifact)",
          sha256: "see git history of engineering/multi-agent/team-manifest.json",
          status: "RECORDED",
          summary:
            "Task board records 11 planned agent roles across 4 stages. Agent completion flags in team-manifest.json are self-reported by the build pipeline and are NOT independently verified by REA/Ghidra; only the REA- and Ghidra-linked audits carry verified evidence.",
          detailsJson: {
            manifestPath: "engineering/multi-agent/team-manifest.json",
            orchestratorPath: "engineering/multi-agent/orchestrator.mjs",
            agentsCount: 11,
            stagesCount: 4,
            independentVerification: false,
          },
        },
      ])
      .onConflictDoNothing();
  }
}
