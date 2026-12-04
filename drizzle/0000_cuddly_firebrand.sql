CREATE TABLE "audit_logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"actor_email" text NOT NULL,
	"action" text NOT NULL,
	"target" text NOT NULL,
	"details_json" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "coupons" (
	"id" serial PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"percent_off" integer NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"max_redemptions" integer,
	"redeemed_count" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "coupons_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "engineering_audits" (
	"id" serial PRIMARY KEY NOT NULL,
	"audit_code" text NOT NULL,
	"engine" text NOT NULL,
	"target_name" text NOT NULL,
	"target_type" text NOT NULL,
	"evidence_id" text NOT NULL,
	"sha256" text NOT NULL,
	"status" text DEFAULT 'VERIFIED' NOT NULL,
	"summary" text NOT NULL,
	"details_json" jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "engineering_audits_audit_code_unique" UNIQUE("audit_code")
);
--> statement-breakpoint
CREATE TABLE "hosting_plans" (
	"id" serial PRIMARY KEY NOT NULL,
	"plan_code" text NOT NULL,
	"category" text NOT NULL,
	"sub_category" text NOT NULL,
	"name" text NOT NULL,
	"badge" text,
	"cpu_model" text NOT NULL,
	"cpu_cores" text NOT NULL,
	"ram" text NOT NULL,
	"storage" text NOT NULL,
	"bandwidth" text NOT NULL,
	"price_monthly" double precision NOT NULL,
	"locations" jsonb NOT NULL,
	"features" jsonb NOT NULL,
	"image" text NOT NULL,
	"recommended" boolean DEFAULT false NOT NULL,
	"in_stock" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "hosting_plans_plan_code_unique" UNIQUE("plan_code")
);
--> statement-breakpoint
CREATE TABLE "orders" (
	"id" serial PRIMARY KEY NOT NULL,
	"order_number" text NOT NULL,
	"customer_email" text NOT NULL,
	"customer_name" text NOT NULL,
	"plan_code" text NOT NULL,
	"plan_name" text NOT NULL,
	"category" text NOT NULL,
	"location" text NOT NULL,
	"os_or_software" text NOT NULL,
	"hostname" text NOT NULL,
	"billing_cycle" text DEFAULT 'monthly' NOT NULL,
	"coupon_code" text,
	"discount_amount" double precision DEFAULT 0 NOT NULL,
	"total_amount" double precision NOT NULL,
	"currency" text DEFAULT 'USD' NOT NULL,
	"payment_method" text NOT NULL,
	"status" text DEFAULT 'pending_payment' NOT NULL,
	"provisioned_instance_id" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "orders_order_number_unique" UNIQUE("order_number")
);
--> statement-breakpoint
CREATE TABLE "payments" (
	"id" serial PRIMARY KEY NOT NULL,
	"order_number" text NOT NULL,
	"amount" double precision NOT NULL,
	"currency" text DEFAULT 'USD' NOT NULL,
	"method" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"provider_ref" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "server_instances" (
	"id" serial PRIMARY KEY NOT NULL,
	"instance_id" text NOT NULL,
	"name" text NOT NULL,
	"hostname" text NOT NULL,
	"category" text NOT NULL,
	"plan_code" text NOT NULL,
	"panel_type" text NOT NULL,
	"os_or_software" text NOT NULL,
	"location" text NOT NULL,
	"country_code" text NOT NULL,
	"ip_address" text,
	"ipv6_address" text,
	"status" text DEFAULT 'running' NOT NULL,
	"cpu_specs" text NOT NULL,
	"ram_specs" text NOT NULL,
	"storage_specs" text NOT NULL,
	"bandwidth_specs" text NOT NULL,
	"cpu_load_percent" integer DEFAULT 24 NOT NULL,
	"ram_used_percent" integer DEFAULT 42 NOT NULL,
	"ddos_mitigation_pps" integer DEFAULT 0 NOT NULL,
	"ddos_protected" boolean DEFAULT true NOT NULL,
	"price_monthly" double precision NOT NULL,
	"owner_email" text DEFAULT '' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "server_instances_instance_id_unique" UNIQUE("instance_id")
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" serial PRIMARY KEY NOT NULL,
	"token_hash" text NOT NULL,
	"user_id" integer NOT NULL,
	"expires_at" timestamp NOT NULL,
	"ip" text,
	"user_agent" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "sessions_token_hash_unique" UNIQUE("token_hash")
);
--> statement-breakpoint
CREATE TABLE "support_tickets" (
	"id" serial PRIMARY KEY NOT NULL,
	"ticket_number" text NOT NULL,
	"subject" text NOT NULL,
	"department" text NOT NULL,
	"priority" text DEFAULT 'High' NOT NULL,
	"status" text DEFAULT 'Open' NOT NULL,
	"customer_email" text NOT NULL,
	"instance_id" text,
	"messages" jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "support_tickets_ticket_number_unique" UNIQUE("ticket_number")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"password_hash" text NOT NULL,
	"name" text NOT NULL,
	"role" text DEFAULT 'customer' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE INDEX "audit_logs_actor_idx" ON "audit_logs" USING btree ("actor_email");--> statement-breakpoint
CREATE INDEX "orders_customer_email_idx" ON "orders" USING btree ("customer_email");--> statement-breakpoint
CREATE INDEX "payments_order_number_idx" ON "payments" USING btree ("order_number");--> statement-breakpoint
CREATE INDEX "server_instances_owner_idx" ON "server_instances" USING btree ("owner_email");--> statement-breakpoint
CREATE INDEX "sessions_token_hash_idx" ON "sessions" USING btree ("token_hash");--> statement-breakpoint
CREATE INDEX "users_email_idx" ON "users" USING btree ("email");