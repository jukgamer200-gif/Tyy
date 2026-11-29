ALTER TABLE "server_instances" ADD COLUMN "provider" text DEFAULT 'seed' NOT NULL;--> statement-breakpoint
ALTER TABLE "server_instances" ADD COLUMN "provider_ref" text;