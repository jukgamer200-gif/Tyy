import {
  pgTable,
  serial,
  text,
  integer,
  doublePrecision,
  boolean,
  timestamp,
  jsonb,
  index,
} from "drizzle-orm/pg-core";

export const hostingPlans = pgTable("hosting_plans", {
  id: serial("id").primaryKey(),
  planCode: text("plan_code").notNull().unique(),
  category: text("category").notNull(), // 'vps' | 'vds' | 'dedicated' | 'bare-metal' | 'minecraft' | 'game' | 'web' | 'discord'
  subCategory: text("sub_category").notNull(), // e.g., 'ryzen-7', 'ryzen-9', 'epyc-9654', 'minecraft', 'rust', 'cs2'
  name: text("name").notNull(),
  badge: text("badge"),
  cpuModel: text("cpu_model").notNull(),
  cpuCores: text("cpu_cores").notNull(),
  ram: text("ram").notNull(),
  storage: text("storage").notNull(),
  bandwidth: text("bandwidth").notNull(),
  priceMonthly: doublePrecision("price_monthly").notNull(),
  locations: jsonb("locations").$type<string[]>().notNull(),
  features: jsonb("features").$type<string[]>().notNull(),
  image: text("image").notNull(),
  recommended: boolean("recommended").default(false).notNull(),
  inStock: boolean("in_stock").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const serverInstances = pgTable("server_instances", {
  id: serial("id").primaryKey(),
  instanceId: text("instance_id").notNull().unique(), // e.g. 'rexa-kvm-8921' or 'ptero-mc-4410'
  name: text("name").notNull(),
  hostname: text("hostname").notNull(),
  category: text("category").notNull(), // 'vps' | 'vds' | 'dedicated' | 'minecraft' | 'game' | 'web' | 'discord'
  planCode: text("plan_code").notNull(),
  panelType: text("panel_type").notNull(), // 'KVM VirtFusion' | 'Pterodactyl Panel' | 'IPMI Bare Metal' | 'cPanel / DirectAdmin'
  osOrSoftware: text("os_or_software").notNull(),
  location: text("location").notNull(),
  countryCode: text("country_code").notNull(),
  ipAddress: text("ip_address"),
  ipv6Address: text("ipv6_address"),
  status: text("status").notNull().default("running"), // 'running' | 'stopped' | 'restarting' | 'provisioning'
  cpuSpecs: text("cpu_specs").notNull(),
  ramSpecs: text("ram_specs").notNull(),
  storageSpecs: text("storage_specs").notNull(),
  bandwidthSpecs: text("bandwidth_specs").notNull(),
  cpuLoadPercent: integer("cpu_load_percent").notNull().default(24),
  ramUsedPercent: integer("ram_used_percent").notNull().default(42),
  ddosMitigationPps: integer("ddos_mitigation_pps").notNull().default(0),
  ddosProtected: boolean("ddos_protected").notNull().default(true),
  priceMonthly: doublePrecision("price_monthly").notNull(),
  ownerEmail: text("owner_email").notNull().default(""),
  provider: text("provider").notNull().default("seed"), // 'seed' | 'simulated' | 'pterodactyl' | 'kvm-http' | 'unconfigured'
  providerRef: text("provider_ref"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [index("server_instances_owner_idx").on(table.ownerEmail)]);

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  orderNumber: text("order_number").notNull().unique(),
  customerEmail: text("customer_email").notNull(),
  customerName: text("customer_name").notNull(),
  planCode: text("plan_code").notNull(),
  planName: text("plan_name").notNull(),
  category: text("category").notNull(),
  location: text("location").notNull(),
  osOrSoftware: text("os_or_software").notNull(),
  hostname: text("hostname").notNull(),
  billingCycle: text("billing_cycle").notNull().default("monthly"), // 'monthly' | 'quarterly' | 'annual'
  couponCode: text("coupon_code"),
  discountAmount: doublePrecision("discount_amount").notNull().default(0),
  totalAmount: doublePrecision("total_amount").notNull(),
  currency: text("currency").notNull().default("USD"),
  paymentMethod: text("payment_method").notNull(), // 'card' | 'paypal' | 'crypto'
  status: text("status").notNull().default("pending_payment"), // 'pending_payment' | 'paid' | 'provisioned' | 'cancelled' | 'refunded'
  provisionedInstanceId: text("provisioned_instance_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [index("orders_customer_email_idx").on(table.customerEmail)]);

export const supportTickets = pgTable("support_tickets", {
  id: serial("id").primaryKey(),
  ticketNumber: text("ticket_number").notNull().unique(),
  subject: text("subject").notNull(),
  department: text("department").notNull(), // 'Technical Support' | 'Billing & Sales' | 'DDoS / Network NOC'
  priority: text("priority").notNull().default("High"),
  status: text("status").notNull().default("Open"), // 'Open' | 'Answered' | 'Resolved'
  customerEmail: text("customer_email").notNull(),
  instanceId: text("instance_id"),
  messages: jsonb("messages")
    .$type<Array<{ sender: "user" | "support"; author: string; text: string; timestamp: string }>>()
    .notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const engineeringAudits = pgTable("engineering_audits", {
  id: serial("id").primaryKey(),
  auditCode: text("audit_code").notNull().unique(),
  engine: text("engine").notNull(), // 'REA v6.10.1' | 'NSA Ghidra 12.2' | 'Multi-Agent Coordinator'
  targetName: text("target_name").notNull(),
  targetType: text("target_type").notNull(), // 'web-bundle' | 'elf-x86_64' | 'agent-pipeline'
  evidenceId: text("evidence_id").notNull(),
  sha256: text("sha256").notNull(),
  status: text("status").notNull().default("VERIFIED"),
  summary: text("summary").notNull(),
  detailsJson: jsonb("details_json").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const users = pgTable(
  "users",
  {
    id: serial("id").primaryKey(),
    email: text("email").notNull().unique(),
    passwordHash: text("password_hash").notNull(),
    name: text("name").notNull(),
    role: text("role").notNull().default("customer"), // 'customer' | 'admin'
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("users_email_idx").on(table.email)]
);

export const sessions = pgTable(
  "sessions",
  {
    id: serial("id").primaryKey(),
    tokenHash: text("token_hash").notNull().unique(),
    userId: integer("user_id").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    ip: text("ip"),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("sessions_token_hash_idx").on(table.tokenHash)]
);

export const payments = pgTable(
  "payments",
  {
    id: serial("id").primaryKey(),
    orderNumber: text("order_number").notNull(),
    amount: doublePrecision("amount").notNull(),
    currency: text("currency").notNull().default("USD"),
    method: text("method").notNull(), // 'card' | 'paypal' | 'crypto' (demo gateway)
    status: text("status").notNull().default("pending"), // 'pending' | 'paid' | 'failed' | 'refunded'
    providerRef: text("provider_ref"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("payments_order_number_idx").on(table.orderNumber)]
);

export const coupons = pgTable("coupons", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  percentOff: integer("percent_off").notNull(),
  active: boolean("active").notNull().default(true),
  maxRedemptions: integer("max_redemptions"),
  redeemedCount: integer("redeemed_count").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: serial("id").primaryKey(),
    actorEmail: text("actor_email").notNull(),
    action: text("action").notNull(),
    target: text("target").notNull(),
    detailsJson: jsonb("details_json"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("audit_logs_actor_idx").on(table.actorEmail)]
);
