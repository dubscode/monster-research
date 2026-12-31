CREATE TABLE "matches" (
	"id" text PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"moved_at" timestamp with time zone DEFAULT now() NOT NULL,
	"code" text NOT NULL,
	"version" integer DEFAULT 0 NOT NULL,
	"host_id" text NOT NULL,
	"guest_id" text,
	"host" jsonb NOT NULL,
	"game" jsonb,
	"reactions" jsonb DEFAULT '[null,null]'::jsonb NOT NULL,
	CONSTRAINT "matches_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE INDEX "matches_created_at_idx" ON "matches" USING btree ("created_at");